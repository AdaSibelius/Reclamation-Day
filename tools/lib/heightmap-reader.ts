import fs from 'node:fs';
import zlib from 'node:zlib';
import { encodePngRgb } from './dds-mipmap.ts';

export interface Heightmap16 {
  width: number;
  height: number;
  data: Uint16Array;
}

export const WATER_LEVEL_U16 = Math.round(65535 * 0.08340625); // 5466 (EU5 00_defines.txt)
export const CONTOUR_FLOOR = 0.152;
export const CONTOUR_SCALE = 26.0;

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

export function readHeightmap16(filePath: string): Heightmap16 {
  const buf = fs.readFileSync(filePath);
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error(`Invalid PNG signature: ${filePath}`);
  }
  let width = 0;
  let height = 0;
  const idats: Buffer[] = [];
  let off = 8;
  while (off + 8 <= buf.length) {
    const ln = buf.readUInt32BE(off);
    const ty = buf.subarray(off + 4, off + 8).toString('ascii');
    if (ty === 'IHDR') {
      width = buf.readUInt32BE(off + 8);
      height = buf.readUInt32BE(off + 12);
      const bd = buf[off + 16] ?? 0;
      const ct = buf[off + 17] ?? 0;
      if (bd !== 16 || ct !== 0) {
        throw new Error(`Expected 16-bit grayscale heightmap PNG, got depth=${bd} colorType=${ct}`);
      }
    } else if (ty === 'IDAT') {
      idats.push(buf.subarray(off + 8, off + 8 + ln));
    } else if (ty === 'IEND') {
      break;
    }
    off += 12 + ln;
  }

  const raw = zlib.inflateSync(Buffer.concat(idats));
  const rowBytes = width * 2;
  const stride = rowBytes + 1;
  let prev = new Uint8Array(rowBytes);
  let cur = new Uint8Array(rowBytes);
  const data = new Uint16Array(width * height);

  for (let y = 0; y < height; y++) {
    const rs = y * stride;
    const ft = raw[rs] ?? 0;
    if (ft === 0) {
      cur.set(raw.subarray(rs + 1, rs + stride));
    } else if (ft === 1) {
      for (let i = 0; i < rowBytes; i++) cur[i] = ((raw[rs + 1 + i] ?? 0) + (i >= 2 ? (cur[i - 2] ?? 0) : 0)) & 0xff;
    } else if (ft === 2) {
      for (let i = 0; i < rowBytes; i++) cur[i] = ((raw[rs + 1 + i] ?? 0) + (prev[i] ?? 0)) & 0xff;
    } else if (ft === 3) {
      for (let i = 0; i < rowBytes; i++) {
        const l = i >= 2 ? (cur[i - 2] ?? 0) : 0;
        cur[i] = ((raw[rs + 1 + i] ?? 0) + ((l + (prev[i] ?? 0)) >> 1)) & 0xff;
      }
    } else if (ft === 4) {
      for (let i = 0; i < rowBytes; i++) {
        const l = i >= 2 ? (cur[i - 2] ?? 0) : 0;
        const u = prev[i] ?? 0;
        const ul = i >= 2 ? (prev[i - 2] ?? 0) : 0;
        cur[i] = ((raw[rs + 1 + i] ?? 0) + paeth(l, u, ul)) & 0xff;
      }
    } else {
      throw new Error(`Unsupported PNG filter ${ft}`);
    }
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      data[rowOff + x] = ((cur[x * 2] ?? 0) << 8) | (cur[x * 2 + 1] ?? 0);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return { width, height, data };
}

function contourBand(u16: number): number {
  const h01 = u16 / 65535;
  return Math.sqrt(Math.max(0, h01 - CONTOUR_FLOOR)) * CONTOUR_SCALE;
}

function blendPixel(rgb: Uint8Array, idx: number, r: number, g: number, b: number, a: number): void {
  const inv = 1 - a;
  rgb[idx] = Math.round((rgb[idx] ?? 0) * inv + r * a);
  rgb[idx + 1] = Math.round((rgb[idx + 1] ?? 0) * inv + g * a);
  rgb[idx + 2] = Math.round((rgb[idx + 2] ?? 0) * inv + b * a);
}

/**
 * Renders a 1:1 Appalachia & Chesapeake diagnostic preview matching `terrain.fxh` math.
 */
export function renderAppalachiaPreview(hm: Heightmap16, outPath: string): { landPixels: number; contourPixels: number } {
  const x0 = 1950;
  const y0 = 1220;
  const w = 800;
  const h = 560;
  const rgb = new Uint8Array(w * h * 3);
  const seaDist = new Int16Array(w * h).fill(999);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = hm.data[(y0 + y) * hm.width + (x0 + x)] ?? 0;
      if (v > WATER_LEVEL_U16) seaDist[y * w + x] = 0;
    }
  }
  // 2-pass Manhattan/Chamfer distance transform from land into sea for coastal bathymetry preview
  for (let y = 1; y < h; y++) {
    for (let x = 1; x < w; x++) {
      const i = y * w + x;
      if ((seaDist[i] ?? 0) > 0) {
        seaDist[i] = Math.min(seaDist[i] ?? 999, (seaDist[i - 1] ?? 999) + 1, (seaDist[i - w] ?? 999) + 1);
      }
    }
  }
  for (let y = h - 2; y >= 0; y--) {
    for (let x = w - 2; x >= 0; x--) {
      const i = y * w + x;
      if ((seaDist[i] ?? 0) > 0) {
        seaDist[i] = Math.min(seaDist[i] ?? 999, (seaDist[i + 1] ?? 999) + 1, (seaDist[i + w] ?? 999) + 1);
      }
    }
  }

  let landPixels = 0;
  let contourPixels = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gi = (y0 + y) * hm.width + (x0 + x);
      const v = hm.data[gi] ?? 0;
      const o = (y * w + x) * 3;
      if (v <= WATER_LEVEL_U16) {
        rgb[o] = 0x23;
        rgb[o + 1] = 0x41;
        rgb[o + 2] = 0x5c;
        const d = seaDist[y * w + x] ?? 999;
        if (d <= 24) {
          const shelf = (1 - d / 24) * 0.22;
          blendPixel(rgb, o, 0x43, 0x66, 0x80, shelf);
          if (d === 3 || d === 8 || d === 15) blendPixel(rgb, o, 0x16, 0x2b, 0x3e, 0.45);
        }
      } else {
        landPixels++;
        rgb[o] = 0xc8;
        rgb[o + 1] = 0xc2;
        rgb[o + 2] = 0xb2;
        const bC = Math.floor(contourBand(v));
        const bR = Math.floor(contourBand(hm.data[gi + 1] ?? v));
        const bD = Math.floor(contourBand(hm.data[gi + hm.width] ?? v));
        if (bC !== bR || bC !== bD) {
          contourPixels++;
          const major = Math.max(bC, bR, bD) % 4 === 0;
          blendPixel(rgb, o, 0x6e, 0x68, 0x5b, major ? 0.44 : 0.22);
        }
      }
      // Subtle Poseidon utility coordinate grid (48px pitch, crosshair ticks at intersections)
      const gx = x % 48;
      const gy = y % 48;
      const nearX = gx === 0 || gx === 47;
      const nearY = gy === 0 || gy === 47;
      if (gx === 0 || gy === 0) blendPixel(rgb, o, 0x85, 0x7e, 0x71, 0.14);
      if ((gx === 0 && (gy <= 3 || gy >= 45)) || (gy === 0 && (gx <= 3 || gx >= 45)) || (nearX && nearY)) {
        blendPixel(rgb, o, 0x6f, 0x68, 0x5c, 0.22);
      }
    }
  }
  fs.writeFileSync(outPath, encodePngRgb(w, h, rgb));
  return { landPixels, contourPixels };
}
