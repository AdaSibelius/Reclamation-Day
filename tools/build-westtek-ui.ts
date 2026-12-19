import path from 'node:path';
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

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/westtek');
const AGE_ICON_DIR = path.resolve(process.cwd(), 'mod/main_menu/gfx/interface/icons/age');
const AGE_ILLUS_DIR = path.resolve(process.cwd(), 'mod/main_menu/gfx/interface/illustrations/advances');
const TAG = 'build-westtek-ui';

const C = {
  paper: [223, 218, 203, 255] as Rgba,       // #DFDACB quad-rule lab paper
  grid: [204, 198, 180, 255] as Rgba,        // #CCC6B4 subtle grid rule
  mat: [200, 194, 178, 255] as Rgba,         // #C8C2B2 low-glare drafting mat
  matTick: [183, 176, 160, 255] as Rgba,
  inset: [212, 206, 190, 255] as Rgba,       // #D4CEBE inset card
  hover: [232, 227, 212, 255] as Rgba,
  press: [186, 180, 165, 255] as Rgba,
  donePaper: [211, 223, 217, 255] as Rgba,   // subtle teal-tinted researched card
  lockedPaper: [204, 199, 185, 255] as Rgba, // muted locked card
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 primary ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E muted ink
  teal: [42, 92, 85, 255] as Rgba,           // #2A5C55 West Tek lab teal
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 classified crimson
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makeQuadCanvas(): Uint8Array {
  const buf = makeFramedPlate(64, 64, C.paper, 2, C.ink, 3, C.teal);
  for (let i = 16; i < 64; i += 16) {
    rect(buf, 64, 64, 4, i, 56, 1, C.grid);
    rect(buf, 64, 64, i, 4, 1, 56, C.grid);
  }
  return buf;
}

function makeDraftingMat(): Uint8Array {
  const buf = makeBuf(64, 64, C.mat);
  rect(buf, 64, 64, 0, 0, 64, 1, C.matTick);
  rect(buf, 64, 64, 0, 0, 1, 64, C.matTick);
  for (let x = 0; x < 64; x += 32) {
    for (let y = 0; y < 64; y += 32) {
      px(buf, 64, 64, x + 1, y, C.muted);
      px(buf, 64, 64, x, y + 1, C.muted);
    }
  }
  return buf;
}

function makeBarTeal(): Uint8Array {
  const buf = makeBuf(64, 12, C.teal);
  rect(buf, 64, 12, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 12, 0, 11, 64, 1, C.ink);
  return buf;
}

function makePillDark(): Uint8Array {
  return makeFramedPlate(64, 24, [34, 54, 50, 255] as Rgba, 1, C.ink);
}

function makeAgeIcon(glyph: 'compass' | 'pylon'): Uint8Array {
  const s = 64;
  const gold: Rgba = [208, 178, 102, 255];
  const ivory: Rgba = [234, 227, 210, 255];
  const dark: Rgba = [34, 44, 41, 255];
  const buf = makeBuf(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = x - 31.5;
      const dy = y - 31.5;
      const d = Math.hypot(dx, dy);
      if (d <= 29) px(buf, s, s, x, y, d >= 25 ? gold : dark);
    }
  }
  if (glyph === 'compass') {
    rect(buf, s, s, 30, 14, 4, 36, ivory);
    rect(buf, s, s, 14, 30, 36, 4, ivory);
    rect(buf, s, s, 26, 26, 12, 12, gold);
  } else {
    rect(buf, s, s, 28, 14, 8, 36, ivory);
    rect(buf, s, s, 18, 22, 28, 4, gold);
    rect(buf, s, s, 21, 34, 22, 4, gold);
    rect(buf, s, s, 16, 48, 32, 4, ivory);
  }
  return buf;
}

function makeAgeBanner(accent: Rgba): Uint8Array {
  const w = 256;
  const h = 128;
  const buf = makeFramedPlate(w, h, C.mat, 2, C.ink);
  for (let x = 16; x < w; x += 16) rect(buf, w, h, x, 2, 1, h - 4, C.matTick);
  for (let y = 16; y < h; y += 16) rect(buf, w, h, 2, y, w - 4, 1, C.matTick);
  rect(buf, w, h, 12, h - 22, w - 24, 6, accent);
  rect(buf, w, h, 12, h - 14, w - 24, 2, C.ink);
  rect(buf, w, h, 24, 22, 84, 4, accent);
  rect(buf, w, h, 24, 32, 52, 3, C.muted);
  return buf;
}

function main(): void {
  emit('fo_westtek_canvas.dds', 64, 64, makeQuadCanvas());
  emit('fo_westtek_mat.dds', 64, 64, makeDraftingMat());
  emit('fo_westtek_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.teal));
  emit('fo_westtek_bar_teal.dds', 64, 12, makeBarTeal());
  emit('fo_westtek_pill_dark.dds', 64, 24, makePillDark());

  emit('fo_westtek_node_avail.dds', 64, 64, makeFramedPlate(64, 64, C.paper, 1, C.ink));
  emit('fo_westtek_node_done.dds', 64, 64, makeFramedPlate(64, 64, C.donePaper, 2, C.teal));

  const active = makeFramedPlate(64, 64, C.paper, 3, C.teal);
  strokeBox(active, 64, 64, 4, 4, 56, 56, 1, C.ink);
  emit('fo_westtek_node_active.dds', 64, 64, active);

  const locked = makeFramedPlate(64, 64, C.lockedPaper, 1, C.muted);
  rect(locked, 64, 64, 1, 1, 62, 3, C.crimson);
  emit('fo_westtek_node_locked.dds', 64, 64, locked);

  writeDds(AGE_ICON_DIR, 'fo_age_2_reclamation.dds', 64, 64, makeAgeIcon('compass'), TAG);
  writeDds(AGE_ICON_DIR, 'fo_age_3_reconstruction.dds', 64, 64, makeAgeIcon('pylon'), TAG);
  writeDds(AGE_ILLUS_DIR, 'fo_age_1_scavengers.dds', 256, 128, makeAgeBanner(C.teal), TAG);
  writeDds(AGE_ILLUS_DIR, 'fo_age_2_reclamation.dds', 256, 128, makeAgeBanner([158, 125, 52, 255]), TAG);
  writeDds(AGE_ILLUS_DIR, 'fo_age_3_reconstruction.dds', 256, 128, makeAgeBanner([35, 65, 92, 255]), TAG);

  emit(
    'fo_westtek_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.inset,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.teal },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.teal },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.teal },
        topRule: { t: 2, color: C.teal },
        bottomRule: { t: 2, color: C.teal },
      },
      {
        fill: C.paper,
        sideRule: { t: 1, color: C.teal },
        topRule: { t: 3, color: C.teal },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.ink);
        },
      },
    ]),
  );
}

main();
