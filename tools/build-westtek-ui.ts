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

function main(): void {
  emit('fo_westtek_canvas.dds', 64, 64, makeQuadCanvas());
  emit('fo_westtek_mat.dds', 64, 64, makeDraftingMat());
  emit('fo_westtek_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.teal));
  emit('fo_westtek_bar_teal.dds', 64, 12, makeBarTeal());

  emit('fo_westtek_node_avail.dds', 64, 64, makeFramedPlate(64, 64, C.paper, 1, C.ink, 3, C.muted));
  emit('fo_westtek_node_done.dds', 64, 64, makeFramedPlate(64, 64, C.donePaper, 2, C.teal));

  const active = makeFramedPlate(64, 64, C.paper, 3, C.teal);
  strokeBox(active, 64, 64, 4, 4, 56, 56, 1, C.ink);
  emit('fo_westtek_node_active.dds', 64, 64, active);

  const locked = makeFramedPlate(64, 64, C.lockedPaper, 1, C.muted);
  rect(locked, 64, 64, 1, 1, 62, 3, C.crimson);
  emit('fo_westtek_node_locked.dds', 64, 64, locked);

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
