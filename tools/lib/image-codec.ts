import fs from 'node:fs';
import zlib from 'node:zlib';

export interface CropBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface DecodedPng {
  width: number;
  height: number;
  channels: number;
  pixels: Uint8Array;
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

function unfilterRow(
  filterType: number,
  rawRow: Uint8Array,
  prevRow: Uint8Array,
  outRow: Uint8Array,
  bpp: number,
): void {
  const len = outRow.length;
  if (filterType === 0) {
    outRow.set(rawRow);
  } else if (filterType === 1) {
    for (let i = 0; i < len; i++) {
      const left = i >= bpp ? (outRow[i - bpp] ?? 0) : 0;
      outRow[i] = ((rawRow[i] ?? 0) + left) & 0xff;
    }
  } else if (filterType === 2) {
    for (let i = 0; i < len; i++) {
      outRow[i] = ((rawRow[i] ?? 0) + (prevRow[i] ?? 0)) & 0xff;
    }
  } else if (filterType === 3) {
    for (let i = 0; i < len; i++) {
      const left = i >= bpp ? (outRow[i - bpp] ?? 0) : 0;
      const up = prevRow[i] ?? 0;
      outRow[i] = ((rawRow[i] ?? 0) + ((left + up) >> 1)) & 0xff;
    }
  } else if (filterType === 4) {
    for (let i = 0; i < len; i++) {
      const left = i >= bpp ? (outRow[i - bpp] ?? 0) : 0;
      const up = prevRow[i] ?? 0;
      const upLeft = i >= bpp ? (prevRow[i - bpp] ?? 0) : 0;
      outRow[i] = ((rawRow[i] ?? 0) + paethPredictor(left, up, upLeft)) & 0xff;
    }
  } else {
    throw new Error(`Unsupported PNG scanline filter type: ${filterType}`);
  }
}

export function decodePng(filePath: string, cropBox?: CropBox): DecodedPng {
  const buf = fs.readFileSync(filePath);
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error(`Not a valid PNG signature: ${filePath}`);
  }

  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks: Buffer[] = [];
  let offset = 8;

  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8] ?? 0;
      colorType = buf[dataStart + 9] ?? 0;
      const interlace = buf[dataStart + 12] ?? 0;
      if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6) || interlace !== 0) {
        throw new Error(`Unsupported PNG format (${width}x${height} depth=${bitDepth} type=${colorType} interlace=${interlace}) in ${filePath}`);
      }
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  const channels = colorType === 6 ? 4 : 3;
  const x0 = cropBox ? Math.max(0, cropBox.x0) : 0;
  const y0 = cropBox ? Math.max(0, cropBox.y0) : 0;
  const x1 = cropBox ? Math.min(width, cropBox.x1) : width;
  const y1 = cropBox ? Math.min(height, cropBox.y1) : height;
  const outW = x1 - x0;
  const outH = y1 - y0;
  const outPixels = new Uint8Array(outW * outH * channels);

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const rowBytes = width * channels;
  const stride = rowBytes + 1;
  let prevRow = new Uint8Array(rowBytes);
  let curRow = new Uint8Array(rowBytes);

  for (let y = 0; y < y1; y++) {
    const rowStart = y * stride;
    const filterType = raw[rowStart] ?? 0;
    const rawSlice = raw.subarray(rowStart + 1, rowStart + stride);
    unfilterRow(filterType, rawSlice, prevRow, curRow, channels);
    if (y >= y0) {
      const dstOffset = (y - y0) * outW * channels;
      outPixels.set(curRow.subarray(x0 * channels, x1 * channels), dstOffset);
    }
    const tmp = prevRow;
    prevRow = curRow;
    curRow = tmp;
  }

  return { width: outW, height: outH, channels, pixels: outPixels };
}

export function cropAndResizeRgba(
  src: DecodedPng,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dstW: number,
  dstH: number,
): Uint8Array {
  const out = new Uint8Array(dstW * dstH * 4);
  for (let dy = 0; dy < dstH; dy++) {
    const fy = sy + ((dy + 0.5) * sh) / dstH - 0.5;
    const y0 = Math.max(0, Math.min(src.height - 1, Math.floor(fy)));
    const y1 = Math.max(0, Math.min(src.height - 1, y0 + 1));
    const ty = fy - y0;
    for (let dx = 0; dx < dstW; dx++) {
      const fx = sx + ((dx + 0.5) * sw) / dstW - 0.5;
      const x0 = Math.max(0, Math.min(src.width - 1, Math.floor(fx)));
      const x1 = Math.max(0, Math.min(src.width - 1, x0 + 1));
      const tx = fx - x0;
      const dstIdx = (dy * dstW + dx) * 4;
      for (let c = 0; c < 4; c++) {
        const readC = (px: number, py: number): number =>
          c === 3 && src.channels === 3 ? 255 : (src.pixels[(py * src.width + px) * src.channels + c] ?? 255);
        const v00 = readC(x0, y0);
        const v10 = readC(x1, y0);
        const v01 = readC(x0, y1);
        const v11 = readC(x1, y1);
        const top = v00 + (v10 - v00) * tx;
        const bot = v01 + (v11 - v01) * tx;
        out[dstIdx + c] = Math.round(top + (bot - top) * ty) & 0xff;
      }
    }
  }
  return out;
}

export function encodeDdsBgra(width: number, height: number, rgbaPixels: Uint8Array): Buffer {
  const header = Buffer.alloc(128);
  header.write('DDS ', 0, 'ascii');
  header.writeUInt32LE(124, 4); // dwSize
  header.writeUInt32LE(0x0002100f, 8); // CAPS | HEIGHT | WIDTH | PITCH | PIXELFORMAT
  header.writeUInt32LE(height, 12);
  header.writeUInt32LE(width, 16);
  header.writeUInt32LE(width * 4, 20); // pitch
  header.writeUInt32LE(1, 28); // dwMipMapCount
  header.writeUInt32LE(32, 76); // ddspf.dwSize
  header.writeUInt32LE(0x41, 80); // DDPF_RGB | DDPF_ALPHAPIXELS
  header.writeUInt32LE(32, 88); // dwRGBBitCount
  header.writeUInt32LE(0x00ff0000, 92); // R mask
  header.writeUInt32LE(0x0000ff00, 96); // G mask
  header.writeUInt32LE(0x000000ff, 100); // B mask
  header.writeUInt32LE(0xff000000, 104); // A mask
  header.writeUInt32LE(0x1000, 108); // DDSCAPS_TEXTURE

  const body = Buffer.allocUnsafe(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const p = i * 4;
    body[p] = rgbaPixels[p + 2] ?? 0; // B
    body[p + 1] = rgbaPixels[p + 1] ?? 0; // G
    body[p + 2] = rgbaPixels[p] ?? 0; // R
    body[p + 3] = rgbaPixels[p + 3] ?? 255; // A
  }
  return Buffer.concat([header, body]);
}
