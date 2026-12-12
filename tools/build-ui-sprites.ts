import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');

function makeCrtPanel(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.88 : 1.0;
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const outer = x < 2 || x >= w - 2 || y < 2 || y >= h - 2;
      if (outer) {
        rgba[p] = 44;
        rgba[p + 1] = 185;
        rgba[p + 2] = 92;
        rgba[p + 3] = 255;
      } else {
        rgba[p] = Math.round(7 * scan);
        rgba[p + 1] = Math.round(24 * scan);
        rgba[p + 2] = Math.round(14 * scan);
        rgba[p + 3] = 248;
      }
    }
  }
  return rgba;
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const dds = encodeDdsBgra(256, 128, makeCrtPanel(256, 128));
  fs.writeFileSync(path.join(OUT_DIR, 'fo_crt_card_bg.dds'), dds);
  console.log(`[build-ui-sprites] Wrote fo_crt_card_bg.dds (256x128, ${dds.length} bytes)`);
}

main();
