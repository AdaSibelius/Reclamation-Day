import fs from 'node:fs';
import path from 'node:path';
import { cropAndResizeRgba, decodePng } from './lib/image-codec.ts';
import {
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  px,
  rect,
  strokeBox,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/gov');
const PAPER_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/paper');
const TAG = 'build-gov-ui';

const P = {
  cream: [226, 221, 208, 255] as Rgba,       // #E2DDD0 Poseidon warm cream bond
  card: [234, 230, 218, 255] as Rgba,        // #EAE6DA
  well: [212, 206, 189, 255] as Rgba,        // #D4CEBD
  tabRest: [198, 191, 169, 255] as Rgba,     // #C6BFA9
  tabActive: [242, 238, 228, 255] as Rgba,   // #F2EEE4
  press: [184, 176, 155, 255] as Rgba,
  navy: [36, 56, 77, 255] as Rgba,           // #24384D slate-navy
  brass: [158, 125, 52, 255] as Rgba,        // #9E7D34 tarnished brass
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E
};

const M = {
  ivory: [231, 228, 217, 255] as Rgba,       // #E7E4D9 Med-Tek warm ivory canvas
  grid: [220, 216, 202, 255] as Rgba,        // #DCD8CA ultra-subtle 16px clinical grid
  card: [242, 239, 231, 255] as Rgba,        // #F2EFE7 spotless solid card ivory
  vacantBg: [236, 233, 223, 255] as Rgba,    // #ECE9DF recessed vacant card ivory
  well: [218, 215, 204, 255] as Rgba,        // #DAD7CC
  band: [212, 223, 221, 255] as Rgba,        // #D4DFDD low-saturation clinical-teal band
  bandTick: [200, 213, 211, 255] as Rgba,    // #C8D5D3 subtle vertical grid tick
  hover: [221, 229, 227, 255] as Rgba,       // #DDE5E3 crisp clinical hover fill
  press: [202, 214, 211, 255] as Rgba,       // #CAD6D3 pressed fill
  hairline: [133, 126, 113, 255] as Rgba,    // #857E71 muted warm hairline rule
  slateTeal: [40, 75, 85, 255] as Rgba,      // #284B55 Med-Tek slate-teal (distinct from West Tek)
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 administrative crimson stamp
  stampBg: [239, 228, 224, 255] as Rgba,     // #EFE4E0
  crtBg: [5, 12, 7, 255] as Rgba,            // #050C07 recessed aperture
  crtBezel: [20, 24, 20, 255] as Rgba,       // #141814
  crtHair: [17, 138, 56, 255] as Rgba,       // #118A38
};

function emit(name: string, w: number, h: number, rgba: Uint8Array, dir = OUT_DIR): void {
  writeDds(dir, name, w, h, rgba, TAG);
}

function makePoseidonRule(): Uint8Array {
  const buf = makeBuf(538, 6);
  rect(buf, 538, 6, 0, 0, 538, 3, P.navy);
  rect(buf, 538, 6, 0, 4, 538, 2, P.brass);
  return buf;
}

function makeMedtekRule(): Uint8Array {
  const buf = makeBuf(538, 5);
  rect(buf, 538, 5, 0, 0, 538, 2, M.slateTeal);
  rect(buf, 538, 5, 0, 4, 538, 1, M.hairline);
  return buf;
}

function makeBarFill(fill: Rgba, edge: Rgba = P.ink): Uint8Array {
  const buf = makeBuf(64, 12, fill);
  rect(buf, 64, 12, 0, 0, 64, 1, edge);
  rect(buf, 64, 12, 0, 11, 64, 1, edge);
  return buf;
}

function makeStamp(): Uint8Array {
  const buf = makeBuf(64, 24, M.stampBg);
  strokeBox(buf, 64, 24, 0, 0, 64, 24, 1, M.crimson);
  rect(buf, 64, 24, 2, 2, 4, 1, M.crimson);
  rect(buf, 64, 24, 58, 2, 4, 1, M.crimson);
  rect(buf, 64, 24, 2, 21, 4, 1, M.crimson);
  rect(buf, 64, 24, 58, 21, 4, 1, M.crimson);
  return buf;
}

function makeMedtekGridCanvas(): Uint8Array {
  const w = 64;
  const h = 64;
  const buf = makeBuf(w, h, M.ivory);
  for (let y = 16; y < h; y += 16) rect(buf, w, h, 2, y, w - 4, 1, M.grid);
  for (let x = 16; x < w; x += 16) rect(buf, w, h, x, 2, 1, h - 4, M.grid);
  strokeBox(buf, w, h, 0, 0, w, h, 1, M.hairline);
  return buf;
}

function makeMedtekSectionBand(): Uint8Array {
  const w = 64;
  const h = 24;
  const buf = makeBuf(w, h, M.band);
  for (let x = 16; x < w; x += 16) rect(buf, w, h, x, 1, 1, h - 2, M.bandTick);
  rect(buf, w, h, 0, 0, w, 1, M.hairline);
  rect(buf, w, h, 0, h - 1, w, 1, M.hairline);
  return buf;
}

function drawDashedRect(buf: Uint8Array, w: number, h: number, ins: number, c: Rgba): void {
  for (let x = ins; x <= w - 1 - ins; x++) {
    if ((x - ins) % 7 < 4) {
      px(buf, w, h, x, ins, c);
      px(buf, w, h, x, h - 1 - ins, c);
    }
  }
  for (let y = ins; y <= h - 1 - ins; y++) {
    if ((y - ins) % 7 < 4) {
      px(buf, w, h, ins, y, c);
      px(buf, w, h, w - 1 - ins, y, c);
    }
  }
}

function makeMedtekDashedCard(): Uint8Array {
  const buf = makeBuf(64, 64, M.vacantBg);
  drawDashedRect(buf, 64, 64, 1, M.hairline);
  return buf;
}

function makeMedtekVacantSlot(): Uint8Array {
  const w = 58;
  const h = 68;
  const buf = makeBuf(w, h, M.ivory);
  drawDashedRect(buf, w, h, 2, M.hairline);
  rect(buf, w, h, Math.floor(w / 2) - 8, Math.floor(h / 2) - 1, 16, 2, M.slateTeal);
  rect(buf, w, h, Math.floor(w / 2) - 1, Math.floor(h / 2) - 8, 2, 16, M.slateTeal);
  return buf;
}

function buildMedtekLogo(pngPath: string): void {
  const src = decodePng(pngPath);
  let x0 = src.width;
  let y0 = src.height;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const idx = (y * src.width + x) * src.channels;
      const lum = ((src.pixels[idx] ?? 255) + (src.pixels[idx + 1] ?? 255) + (src.pixels[idx + 2] ?? 255)) / 3;
      if (lum < 210) {
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
    }
  }
  const pad = Math.max(2, Math.round((x1 - x0) * 0.03));
  const sx = Math.max(0, x0 - pad);
  const sy = Math.max(0, y0 - pad);
  const sw = Math.min(src.width - sx, x1 - x0 + 1 + pad * 2);
  const sh = Math.min(src.height - sy, y1 - y0 + 1 + pad * 2);
  const size = 64;
  const rgba = cropAndResizeRgba(src, sx, sy, sw, sh, size, size);
  // Matte white background & inner Erlenmeyer flask cutout cleanly to transparent alpha.
  for (let i = 0; i < size * size; i++) {
    const p = i * 4;
    const r = rgba[p] ?? 255;
    const g = rgba[p + 1] ?? 255;
    const b = rgba[p + 2] ?? 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const t = Math.max(0, Math.min(1, (242 - lum) / (242 - 72)));
    rgba[p] = M.slateTeal[0];
    rgba[p + 1] = M.slateTeal[1];
    rgba[p + 2] = M.slateTeal[2];
    rgba[p + 3] = Math.round(t * 255);
  }
  emit('fo_medtek_logo.dds', size, size, rgba, PAPER_DIR);
}

function main(): void {
  emit('fo_poseidon_canvas.dds', 64, 64, makeFramedPlate(64, 64, P.cream, 2, P.ink, 3, P.navy));
  emit('fo_poseidon_card.dds', 64, 64, makeFramedPlate(64, 64, P.card, 1, P.muted));
  emit('fo_poseidon_well.dds', 64, 64, makeFramedPlate(64, 64, P.well, 1, P.navy));
  emit('fo_poseidon_rule.dds', 538, 6, makePoseidonRule());
  emit('fo_poseidon_bar_fill.dds', 64, 12, makeBarFill(P.navy));

  emit(
    'fo_poseidon_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: P.tabRest, sideRule: { t: 1, color: P.muted }, topRule: { t: 1, color: P.muted }, bottomRule: { t: 2, color: P.navy } },
      { fill: P.press, sideRule: { t: 1, color: P.ink }, topRule: { t: 1, color: P.ink }, bottomRule: { t: 2, color: P.navy } },
      { fill: P.cream, sideRule: { t: 1, color: P.navy }, topRule: { t: 2, color: P.brass }, bottomRule: { t: 2, color: P.navy } },
      {
        fill: P.tabActive,
        sideRule: { t: 2, color: P.navy },
        topRule: { t: 4, color: P.navy },
        draw: (b, sw, sh, ox, fw) => rect(b, sw, sh, ox + 2, 4, fw - 4, 2, P.brass),
      },
    ]),
  );

  emit(
    'fo_poseidon_btn_flat.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: P.card, border: P.muted },
      { fill: P.press, border: P.ink },
      { fill: P.well, border: P.navy, insetBorder: { inset: 2, color: P.brass } },
      { fill: P.tabRest, border: P.muted },
    ]),
  );

  emit('fo_medtek_canvas.dds', 64, 64, makeMedtekGridCanvas());
  emit('fo_medtek_card.dds', 64, 64, makeFramedPlate(64, 64, M.card, 1, M.hairline));
  emit('fo_medtek_card_dashed.dds', 64, 64, makeMedtekDashedCard());
  emit('fo_medtek_vacant_slot.dds', 58, 68, makeMedtekVacantSlot());
  emit('fo_medtek_section_band.dds', 64, 24, makeMedtekSectionBand());
  emit('fo_medtek_well.dds', 64, 64, makeFramedPlate(64, 64, M.well, 1, M.hairline));
  emit('fo_medtek_rule.dds', 538, 5, makeMedtekRule());
  emit('fo_medtek_stamp.dds', 64, 24, makeStamp());
  emit('fo_medtek_bar_fill.dds', 64, 12, makeBarFill(M.slateTeal, M.hairline));
  emit('fo_medtek_crt_recess.dds', 64, 64, makeFramedPlate(64, 64, M.crtBg, 2, M.crtBezel, 3, M.crtHair));

  emit(
    'fo_medtek_btn_flat.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: M.card, border: M.hairline },
      { fill: M.press, border: M.slateTeal, leftTick: { w: 3, insetY: 1, color: M.slateTeal } },
      { fill: M.hover, border: M.slateTeal, leftTick: { w: 3, insetY: 1, color: M.slateTeal } },
      { fill: M.vacantBg, border: M.hairline },
    ]),
  );

  const logoIdx = process.argv.indexOf('--medtek-logo');
  const logoArg = logoIdx >= 0 ? process.argv[logoIdx + 1] : undefined;
  const logoOut = path.join(PAPER_DIR, 'fo_medtek_logo.dds');
  if (logoArg && fs.existsSync(logoArg)) {
    buildMedtekLogo(logoArg);
  } else if (fs.existsSync(logoOut)) {
    console.log('[build-gov-ui] Keeping existing fo_medtek_logo.dds');
  } else {
    console.warn('[build-gov-ui] Warning: fo_medtek_logo.dds missing; pass --medtek-logo <png>');
  }
}

main();
