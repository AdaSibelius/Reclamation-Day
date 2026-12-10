import fs from 'node:fs';
import path from 'node:path';
import { cropAndResizeRgba, decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const DEFAULT_SRC_PNG =
  '/Users/emmett/.gemini/antigravity/brain/465b100d-64f8-46e9-8182-0abc95421aea/scratch/modus_faces.png';
const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');

function addScanlineAndBezel(rgba: Uint8Array, w: number, h: number, tintRed: boolean): Uint8Array {
  const out = new Uint8Array(rgba);
  for (let y = 0; y < h; y++) {
    const scan = y % 3 === 0 ? 0.84 : 1.0;
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const border = x < 2 || x >= w - 2 || y < 2 || y >= h - 2;
      if (border) {
        out[p] = tintRed ? 220 : 58;
        out[p + 1] = tintRed ? 48 : 225;
        out[p + 2] = tintRed ? 42 : 112;
        out[p + 3] = 255;
      } else {
        out[p] = Math.round((out[p] ?? 0) * scan);
        out[p + 1] = Math.round((out[p + 1] ?? 0) * scan);
        out[p + 2] = Math.round((out[p + 2] ?? 0) * scan);
        out[p + 3] = 255;
      }
    }
  }
  return out;
}

function makeCrtPanel(w: number, h: number, innerBorder: boolean): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.88 : 1.0;
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const outer = x < 2 || x >= w - 2 || y < 2 || y >= h - 2;
      const inner = innerBorder && (x === 5 || x === w - 6 || y === 5 || y === h - 6);
      if (outer) {
        rgba[p] = 44; rgba[p + 1] = 185; rgba[p + 2] = 92; rgba[p + 3] = 255;
      } else if (inner) {
        rgba[p] = 22; rgba[p + 1] = 88; rgba[p + 2] = 48; rgba[p + 3] = 255;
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

function makeGreenBar(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const glow = 1 - Math.abs(y / (h - 1) - 0.5) * 0.45;
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      rgba[p] = Math.round(64 * glow);
      rgba[p + 1] = Math.round(236 * glow);
      rgba[p + 2] = Math.round(118 * glow);
      rgba[p + 3] = 255;
    }
  }
  return rgba;
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array): void {
  const target = path.join(OUT_DIR, name);
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(target, dds);
  console.log(`[build-ui-sprites] Wrote ${name} (${w}x${h}, ${dds.length} bytes)`);
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const srcPath = process.argv[2] ?? DEFAULT_SRC_PNG;
  const png = decodePng(srcPath);
  const qw = Math.floor(png.width / 2);
  const qh = Math.floor(png.height / 2);

  const slices: Array<{ file: string; sx: number; sy: number; red: boolean }> = [
    { file: 'fo_modus_face_calm.dds', sx: qw, sy: 0, red: false },
    { file: 'fo_modus_face_curious.dds', sx: 0, sy: 0, red: false },
    { file: 'fo_modus_face_glitch.dds', sx: 0, sy: qh, red: false },
    { file: 'fo_modus_face_alert.dds', sx: qw, sy: qh, red: true },
  ];

  for (const s of slices) {
    const face = cropAndResizeRgba(png, s.sx + 20, s.sy + 10, qw - 40, qh - 20, 192, 192);
    writeDds(s.file, 192, 192, addScanlineAndBezel(face, 192, 192, s.red));
  }

  writeDds('fo_crt_monitor_bg.dds', 540, 220, makeCrtPanel(540, 220, true));
  writeDds('fo_crt_card_bg.dds', 256, 128, makeCrtPanel(256, 128, false));
  writeDds('fo_crt_bar_green.dds', 64, 16, makeGreenBar(64, 16));
}

main();
