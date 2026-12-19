import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgraMipmapped } from './lib/dds-mipmap.ts';
import { readHeightmap16, renderAppalachiaPreview } from './lib/heightmap-reader.ts';

const ROOT = process.cwd();
const DEFAULT_VANILLA_HEIGHTMAP =
  '/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game/in_game/gfx/terrain2/heightmap.png';

/** Deterministic 2D tileable value-noise hash (zero external deps, zero grunge). */
function hash2(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ seed;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function tileableNoise(u: number, v: number, freq: number, seed: number): number {
  const fx = u * freq;
  const fy = v * freq;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const v00 = hash2(ix, iy, freq, seed);
  const v10 = hash2(ix + 1, iy, freq, seed);
  const v01 = hash2(ix, iy + 1, freq, seed);
  const v11 = hash2(ix + 1, iy + 1, freq, seed);
  const top = v00 + (v10 - v00) * sx;
  const bot = v01 + (v11 - v01) * sx;
  return top + (bot - top) * sy;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

/**
 * Generates `mod/in_game/gfx/map/flatmap/flatmap_detail.dds` (512x512 BGRA, 10 mips):
 * - R: Ultra-fine matte drafting-paper vellum tooth (land multiplier, zero stains/grunge)
 * - G: Clean matte survey-blue ocean fiber (sea multiplier)
 * - B: Neutral 235
 * - A: Fine mid-century coastal shelf engraving stipple (used by FlatMapDetail.a)
 */
function buildFlatmapDetail(size: number): Uint8Array {
  const rgba = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Fine isotropic drafting-paper fiber (2 high-freq octaves + subtle laid-paper weave)
      const fineA = tileableNoise(u, v, 64, 101);
      const fineB = tileableNoise(u, v, 128, 211);
      const grain = hash2(x, y, size, 307);
      const weave = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 128) * Math.sin(v * Math.PI * 2 * 128);
      const landPaper = 224 + (fineA - 0.5) * 14 + (fineB - 0.5) * 10 + (grain - 0.5) * 8 + (weave - 0.5) * 4;

      // Smooth matte Prussian-blue sea finish (less tooth than land)
      const seaFine = tileableNoise(u, v, 48, 409);
      const seaPaper = 232 + (seaFine - 0.5) * 10 + (grain - 0.5) * 6;

      // Crisp clean horizontal micro-hatching for subtle shallow-water engraving
      const hatchWave = 0.5 + 0.5 * Math.sin(v * Math.PI * 2 * 64 + Math.sin(u * Math.PI * 2 * 8) * 0.6);
      const coastEngrave = 112 + (hatchWave - 0.5) * 48 + (fineA - 0.5) * 12;

      const idx = (y * size + x) * 4;
      rgba[idx] = clampByte(landPaper);
      rgba[idx + 1] = clampByte(seaPaper);
      rgba[idx + 2] = 235;
      rgba[idx + 3] = clampByte(coastEngrave);
    }
  }
  return rgba;
}

/**
 * Generates `mod/in_game/gfx/map/surround_map/surround_tile.dds` (512x512 BGRA, 10 mips):
 * Matte Poseidon Energy drafting-table border mat (#ADA696) with subtle engineering grid.
 */
function buildSurroundTile(size: number): Uint8Array {
  const rgba = new Uint8Array(size * size * 4);
  const pitch = 64;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const gy = y % pitch;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const gx = x % pitch;
      const n = (tileableNoise(u, v, 64, 521) - 0.5) * 5 + (hash2(x, y, size, 617) - 0.5) * 3;
      let r = 0xab + n;
      let g = 0xa4 + n;
      let b = 0x94 + n;
      if (gx === 0 || gy === 0) {
        r -= 11;
        g -= 11;
        b -= 10;
      }
      if ((gx === 0 && (gy <= 4 || gy >= pitch - 4)) || (gy === 0 && (gx <= 4 || gx >= pitch - 4))) {
        r -= 14;
        g -= 14;
        b -= 12;
      }
      const idx = (y * size + x) * 4;
      rgba[idx] = clampByte(r);
      rgba[idx + 1] = clampByte(g);
      rgba[idx + 2] = clampByte(b);
      rgba[idx + 3] = 255;
    }
  }
  return rgba;
}

function writeOut(rel: string, buf: Buffer): void {
  const full = path.resolve(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, buf);
  console.log(`[poseidon-map] wrote ${rel} (${(buf.length / 1024).toFixed(1)} KB)`);
}

function main(): void {
  const detailSize = 512;
  writeOut(
    'mod/in_game/gfx/map/flatmap/flatmap_detail.dds',
    encodeDdsBgraMipmapped(detailSize, detailSize, buildFlatmapDetail(detailSize)),
  );
  writeOut(
    'mod/in_game/gfx/map/surround_map/surround_tile.dds',
    encodeDdsBgraMipmapped(detailSize, detailSize, buildSurroundTile(detailSize)),
  );

  const argIdx = process.argv.indexOf('--heightmap');
  const hmPath = argIdx >= 0 && process.argv[argIdx + 1] ? process.argv[argIdx + 1]! : DEFAULT_VANILLA_HEIGHTMAP;
  if (fs.existsSync(hmPath)) {
    const hm = readHeightmap16(hmPath);
    const outPreview = path.resolve(ROOT, 'tests/artifacts/poseidon-map-preview.png');
    fs.mkdirSync(path.dirname(outPreview), { recursive: true });
    const stats = renderAppalachiaPreview(hm, outPreview);
    const pct = ((stats.contourPixels / Math.max(1, stats.landPixels)) * 100).toFixed(1);
    console.log(
      `[poseidon-map] calibrated from ${hm.width}x${hm.height} vanilla heightmap -> tests/artifacts/poseidon-map-preview.png (contour density=${pct}%)`,
    );
  } else {
    console.log(`[poseidon-map] vanilla heightmap not found at ${hmPath}; skipped Appalachia PNG preview.`);
  }
}

main();
