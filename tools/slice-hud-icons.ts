import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const DEFAULT_SHEET =
  '/Users/emmett/.gemini/antigravity/brain/a4f1bdf4-4d1d-44b8-8e4c-6686b7442700/.user_uploaded/media_1797554513754_295f421b.jpg';
const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/hud/icons');
const AGE_ICON_OUT = path.resolve(process.cwd(), 'mod/main_menu/gfx/interface/icons/age/fo_age_1_scavengers.dds');
const NAMES = [
  'caps',
  'stability',
  'population',
  'legitimacy',
  'prestige',
  'political_influence',
  'diplomats',
  'war_exhaustion',
  'manpower',
  'sailors',
  'age_scavengers',
  'no_research',
] as const;

const COLS = 4;
const ROWS = 3;
const OUT_SIZE = 48;
const PAD = 3;

function keyBlackToAlpha(r: number, g: number, b: number): [number, number, number, number] {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const lo = 16;
  const hi = 52;
  if (lum <= lo) return [0, 0, 0, 0];
  if (lum >= hi) return [r, g, b, 255];
  const a = (lum - lo) / (hi - lo);
  return [
    Math.min(255, Math.round(r / a)),
    Math.min(255, Math.round(g / a)),
    Math.min(255, Math.round(b / a)),
    Math.round(a * 255),
  ];
}

function extractCellRgba(src: Uint8Array, sw: number, chn: number, cx: number, cy: number, cw: number, ch: number): Uint8Array {
  const cell = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const sp = ((cy + y) * sw + (cx + x)) * chn;
      const [r, g, b, a] = keyBlackToAlpha(src[sp] ?? 0, src[sp + 1] ?? 0, src[sp + 2] ?? 0);
      const dp = (y * cw + x) * 4;
      cell[dp] = r;
      cell[dp + 1] = g;
      cell[dp + 2] = b;
      cell[dp + 3] = a;
    }
  }
  return cell;
}

function findBounds(rgba: Uint8Array, w: number, h: number): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = w;
  let y0 = h;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if ((rgba[(y * w + x) * 4 + 3] ?? 0) > 24) {
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
    }
  }
  return x0 <= x1 ? { x0, y0, x1, y1 } : { x0: 0, y0: 0, x1: w - 1, y1: h - 1 };
}

function areaDownsampleFit(src: Uint8Array, sw: number, bx0: number, by0: number, bw: number, bh: number, outSize: number, pad: number): Uint8Array {
  const out = new Uint8Array(outSize * outSize * 4);
  const inner = outSize - pad * 2;
  const scale = Math.min(inner / bw, inner / bh);
  const dw = Math.max(1, Math.round(bw * scale));
  const dh = Math.max(1, Math.round(bh * scale));
  const ox = Math.floor((outSize - dw) / 2);
  const oy = Math.floor((outSize - dh) / 2);

  for (let dy = 0; dy < dh; dy++) {
    const sy0 = by0 + (dy * bh) / dh;
    const sy1 = by0 + ((dy + 1) * bh) / dh;
    for (let dx = 0; dx < dw; dx++) {
      const sx0 = bx0 + (dx * bw) / dw;
      const sx1 = bx0 + ((dx + 1) * bw) / dw;
      let ar = 0;
      let ag = 0;
      let ab = 0;
      let aa = 0;
      let wSum = 0;
      for (let y = Math.floor(sy0); y < Math.ceil(sy1); y++) {
        const wy = Math.min(y + 1, sy1) - Math.max(y, sy0);
        for (let x = Math.floor(sx0); x < Math.ceil(sx1); x++) {
          const wx = Math.min(x + 1, sx1) - Math.max(x, sx0);
          const wt = wx * wy;
          const p = (y * sw + x) * 4;
          const a = (src[p + 3] ?? 0) / 255;
          ar += (src[p] ?? 0) * a * wt;
          ag += (src[p + 1] ?? 0) * a * wt;
          ab += (src[p + 2] ?? 0) * a * wt;
          aa += a * wt;
          wSum += wt;
        }
      }
      const dp = ((oy + dy) * outSize + (ox + dx)) * 4;
      if (aa > 1e-4 && wSum > 0) {
        out[dp] = Math.min(255, Math.round(ar / aa));
        out[dp + 1] = Math.min(255, Math.round(ag / aa));
        out[dp + 2] = Math.min(255, Math.round(ab / aa));
        out[dp + 3] = Math.min(255, Math.round((aa / wSum) * 255));
      }
    }
  }
  return out;
}

const ESTATES_SHEET =
  '/Users/emmett/.gemini/antigravity/brain/a4f1bdf4-4d1d-44b8-8e4c-6686b7442700/.user_uploaded/media_1797555770690_535c1fd7.jpg';
const ESTATES_OUT_DIR = path.resolve(process.cwd(), 'mod/main_menu/gfx/interface/icons/estates');
const ESTATE_TARGETS = [
  { file: 'clergy_estate.dds', dir: ESTATES_OUT_DIR, size: 64, pad: 4 },
  { file: 'nobles_estate.dds', dir: ESTATES_OUT_DIR, size: 64, pad: 4 },
  { file: 'burghers_estate.dds', dir: ESTATES_OUT_DIR, size: 64, pad: 4 },
  { file: 'peasants_estate.dds', dir: ESTATES_OUT_DIR, size: 64, pad: 4 },
  { file: 'fo_hud_icon_estates_power.dds', dir: OUT_DIR, size: 48, pad: 3 },
] as const;

function sliceEstatesStrip(sheet: string): void {
  if (!fs.existsSync(sheet)) return;
  fs.mkdirSync(ESTATES_OUT_DIR, { recursive: true });
  const tmpPng = '/tmp/fo_hud_estates_sheet_tmp.png';
  try {
    execFileSync('sips', ['-s', 'format', 'png', sheet, '--out', tmpPng], { stdio: 'pipe' });
    const img = decodePng(tmpPng);
    const cw = Math.floor(img.width / ESTATE_TARGETS.length);
    ESTATE_TARGETS.forEach((t, idx) => {
      const cell = extractCellRgba(img.pixels, img.width, img.channels, idx * cw, 0, cw, img.height);
      const b = findBounds(cell, cw, img.height);
      const fitted = areaDownsampleFit(cell, cw, b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, t.size, t.pad);
      fs.writeFileSync(path.join(t.dir, t.file), encodeDdsBgra(t.size, t.size, fitted));
      console.log(`[slice-hud-icons] ${t.file} (${t.size}x${t.size}, crop ${b.x1 - b.x0 + 1}x${b.y1 - b.y0 + 1})`);
    });
  } finally {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

function main(): void {
  const sheet = process.argv[2] ?? DEFAULT_SHEET;
  if (!fs.existsSync(sheet)) throw new Error(`Missing icon sheet: ${sheet}`);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(AGE_ICON_OUT), { recursive: true });
  const tmpPng = '/tmp/fo_hud_icons_sheet_tmp.png';
  try {
    execFileSync('sips', ['-s', 'format', 'png', sheet, '--out', tmpPng], { stdio: 'pipe' });
    const img = decodePng(tmpPng);
    const cw = Math.floor(img.width / COLS);
    const ch = Math.floor(img.height / ROWS);
    NAMES.forEach((name, idx) => {
      const col = idx % COLS;
      const row = Math.floor(idx / COLS);
      const cell = extractCellRgba(img.pixels, img.width, img.channels, col * cw, row * ch, cw, ch);
      const b = findBounds(cell, cw, ch);
      const fitted = areaDownsampleFit(cell, cw, b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, OUT_SIZE, PAD);
      const fileName = `fo_hud_icon_${name}.dds`;
      fs.writeFileSync(path.join(OUT_DIR, fileName), encodeDdsBgra(OUT_SIZE, OUT_SIZE, fitted));
      console.log(`[slice-hud-icons] ${fileName} (${OUT_SIZE}x${OUT_SIZE}, crop ${b.x1 - b.x0 + 1}x${b.y1 - b.y0 + 1})`);
      if (name === 'age_scavengers') {
        const age64 = areaDownsampleFit(cell, cw, b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, 64, 4);
        fs.writeFileSync(AGE_ICON_OUT, encodeDdsBgra(64, 64, age64));
        console.log(`[slice-hud-icons] Also wrote age icon ${path.relative(process.cwd(), AGE_ICON_OUT)} (64x64)`);
      }
    });
  } finally {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
  sliceEstatesStrip(process.argv[3] ?? ESTATES_SHEET);
}

main();
