import zlib from 'node:zlib';

function boxDownsample(src: Uint8Array, w: number, h: number): { w: number; h: number; data: Uint8Array } {
  const nw = Math.max(1, w >> 1);
  const nh = Math.max(1, h >> 1);
  const dst = new Uint8Array(nw * nh * 4);
  for (let y = 0; y < nh; y++) {
    const sy0 = Math.min(h - 1, y * 2);
    const sy1 = Math.min(h - 1, sy0 + 1);
    for (let x = 0; x < nw; x++) {
      const sx0 = Math.min(w - 1, x * 2);
      const sx1 = Math.min(w - 1, sx0 + 1);
      const i00 = (sy0 * w + sx0) * 4;
      const i10 = (sy0 * w + sx1) * 4;
      const i01 = (sy1 * w + sx0) * 4;
      const i11 = (sy1 * w + sx1) * 4;
      const o = (y * nw + x) * 4;
      for (let c = 0; c < 4; c++) {
        const sum = (src[i00 + c] ?? 0) + (src[i10 + c] ?? 0) + (src[i01 + c] ?? 0) + (src[i11 + c] ?? 0);
        dst[o + c] = (sum + 2) >> 2;
      }
    }
  }
  return { w: nw, h: nh, data: dst };
}

function rgbaToBgra(rgba: Uint8Array): Buffer {
  const n = rgba.length >> 2;
  const out = Buffer.allocUnsafe(rgba.length);
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    out[p] = rgba[p + 2] ?? 0;
    out[p + 1] = rgba[p + 1] ?? 0;
    out[p + 2] = rgba[p] ?? 0;
    out[p + 3] = rgba[p + 3] ?? 255;
  }
  return out;
}

/**
 * Encodes an uncompressed 32-bit BGRA DDS with a full power-of-two mipmap chain,
 * matching EU5 1.4.10's native `flatmap_detail.dds` header format (`pf_flags = 0x41`).
 */
export function encodeDdsBgraMipmapped(width: number, height: number, rgbaPixels: Uint8Array): Buffer {
  const mips: Buffer[] = [rgbaToBgra(rgbaPixels)];
  let curW = width;
  let curH = height;
  let curData = rgbaPixels;
  while (curW > 1 || curH > 1) {
    const next = boxDownsample(curData, curW, curH);
    curW = next.w;
    curH = next.h;
    curData = next.data;
    mips.push(rgbaToBgra(curData));
  }

  const header = Buffer.alloc(128);
  header.write('DDS ', 0, 'ascii');
  header.writeUInt32LE(124, 4); // dwSize
  header.writeUInt32LE(0x0002100f, 8); // CAPS | HEIGHT | WIDTH | PITCH | PIXELFORMAT | MIPMAPCOUNT
  header.writeUInt32LE(height, 12);
  header.writeUInt32LE(width, 16);
  header.writeUInt32LE(width * 4, 20); // pitch
  header.writeUInt32LE(mips.length, 28); // dwMipMapCount
  header.writeUInt32LE(32, 76); // ddspf.dwSize
  header.writeUInt32LE(0x41, 80); // DDPF_RGB | DDPF_ALPHAPIXELS
  header.writeUInt32LE(32, 88); // dwRGBBitCount
  header.writeUInt32LE(0x00ff0000, 92); // R mask
  header.writeUInt32LE(0x0000ff00, 96); // G mask
  header.writeUInt32LE(0x000000ff, 100); // B mask
  header.writeUInt32LE(0xff000000, 104); // A mask
  header.writeUInt32LE(0x00401008, 108); // DDSCAPS_COMPLEX | DDSCAPS_TEXTURE | DDSCAPS_MIPMAP

  return Buffer.concat([header, ...mips]);
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = (CRC_TABLE[(c ^ (buf[i] ?? 0)) & 0xff] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const ty = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([ty, data])), 0);
  return Buffer.concat([len, ty, data, crc]);
}

export function encodePngRgb(width: number, height: number, rgb: Uint8Array): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  const stride = width * 3 + 1;
  const raw = Buffer.allocUnsafe(height * stride);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    raw.set(rgb.subarray(y * width * 3, (y + 1) * width * 3), y * stride + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}
