import fs from 'node:fs';
import path from 'node:path';
import { cropAndResizeRgba, decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const SRC_PNG =
  '/Users/emmett/.gemini/antigravity/brain/465b100d-64f8-46e9-8182-0abc95421aea/scratch/f76_defcon_sign.png';
const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');

// Source y-ranges for DEFCON bands (360x800 official F76_Defcon_Sign.png)
const BANDS: Record<number, [number, number]> = {
  5: [178, 286],
  4: [286, 395],
  3: [395, 504],
  2: [504, 613],
  1: [613, 740],
};

function renderDefconBoard(srcRgba: Uint8Array, w: number, h: number, activeLevel: number): Uint8Array {
  const out = new Uint8Array(w * h * 4);
  const scaleY = 800 / h;
  const scaleX = 360 / w;
  const [ay0, ay1] = BANDS[activeLevel] ?? [178, 286];

  for (let y = 0; y < h; y++) {
    const sy = y * scaleY;
    const scan = y % 2 === 0 ? 0.92 : 1.0;
    const inAnyBand = sy >= 178 && sy < 740;
    const inActive = sy >= ay0 && sy < ay1;

    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const sx = x * scaleX;
      const outerFrame = x < 2 || x >= w - 2 || y < 2 || y >= h - 2;
      if (outerFrame) {
        out[p] = activeLevel === 1 ? 210 : 48;
        out[p + 1] = activeLevel === 1 ? 56 : 190;
        out[p + 2] = activeLevel === 1 ? 56 : 96;
        out[p + 3] = 255;
        continue;
      }

      const r = srcRgba[p] ?? 0;
      const g = srcRgba[p + 1] ?? 0;
      const b = srcRgba[p + 2] ?? 0;
      const a = srcRgba[p + 3] ?? 0;

      // Active highlight box around lit DEFCON slot
      const activeBorder =
        inActive &&
        sx >= 118 &&
        sx <= 242 &&
        (Math.abs(sy - ay0) < 3.5 || Math.abs(sy - ay1) < 3.5 || Math.abs(sx - 118) < 3.5 || Math.abs(sx - 242) < 3.5);

      if (activeBorder) {
        out[p] = activeLevel === 1 ? 255 : 248;
        out[p + 1] = activeLevel === 1 ? 72 : 235;
        out[p + 2] = activeLevel === 1 ? 72 : 110;
        out[p + 3] = 255;
        continue;
      }

      if (a < 40) {
        // Dark CRT terminal backdrop behind transparent margins
        out[p] = Math.round(7 * scan);
        out[p + 1] = Math.round(22 * scan);
        out[p + 2] = Math.round(13 * scan);
        out[p + 3] = 248;
        continue;
      }

      const mul = !inAnyBand ? 0.95 : inActive ? 1.25 : 0.28;
      let nr = Math.min(255, Math.round(r * mul));
      let ng = Math.min(255, Math.round(g * mul));
      let nb = Math.min(255, Math.round(b * mul));
      if (inActive && activeLevel === 1) {
        nr = Math.min(255, Math.round(nr * 1.15 + 45));
        ng = Math.round(ng * 0.45);
        nb = Math.round(nb * 0.45);
      }
      out[p] = nr;
      out[p + 1] = ng;
      out[p + 2] = nb;
      out[p + 3] = 255;
    }
  }
  return out;
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const srcPath = process.argv[2] ?? SRC_PNG;
  const png = decodePng(srcPath);
  const w = 160;
  const h = 356;
  const scaled = cropAndResizeRgba(png, 0, 0, png.width, png.height, w, h);

  for (const level of [5, 4, 3, 2, 1]) {
    const rgba = renderDefconBoard(scaled, w, h, level);
    const dds = encodeDdsBgra(w, h, rgba);
    const name = `fo_defcon_board_${level}.dds`;
    fs.writeFileSync(path.join(OUT_DIR, name), dds);
    console.log(`[build-defcon-sprites] Wrote ${name} (${w}x${h}, ${dds.length} bytes)`);
  }
}

main();
