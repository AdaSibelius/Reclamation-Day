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

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/blueline');
const TAG = 'build-blueline-ui';

const C = {
  vellum: [221, 216, 203, 255] as Rgba,      // #DDD8CB drafting vellum paper
  inset: [210, 205, 192, 255] as Rgba,       // #D2CDC0 inset spec box
  hover: [230, 225, 214, 255] as Rgba,
  press: [188, 183, 170, 255] as Rgba,
  grid: [200, 198, 188, 255] as Rgba,        // subtle diazo drafting rule
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 primary ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E muted ink
  blue: [35, 65, 92, 255] as Rgba,           // #23415C diazo Prussian-blue
  blueLight: [60, 96, 128, 255] as Rgba,
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 missing input / deficit
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makeCanvas(): Uint8Array {
  const buf = makeFramedPlate(64, 64, C.vellum, 2, C.ink, 3, C.blue);
  for (let i = 16; i < 64; i += 16) {
    rect(buf, 64, 64, 4, i, 56, 1, C.grid);
    rect(buf, 64, 64, i, 4, 1, 56, C.grid);
  }
  return buf;
}

function makeInset(): Uint8Array {
  const buf = makeFramedPlate(64, 64, C.inset, 1, C.blue);
  strokeBox(buf, 64, 64, 2, 2, 60, 60, 1, C.grid);
  return buf;
}

function makeTitleblock(): Uint8Array {
  const w = 64;
  const h = 32;
  const buf = makeBuf(w, h, C.blue);
  rect(buf, w, h, 0, 0, w, 1, C.ink);
  rect(buf, w, h, 0, h - 2, w, 2, C.ink);
  rect(buf, w, h, 1, 2, w - 2, 1, C.blueLight);
  for (let x = 8; x < w; x += 16) {
    px(buf, w, h, x, h - 4, C.blueLight);
  }
  return buf;
}

function makeBarFill(fill: Rgba): Uint8Array {
  const w = 64;
  const h = 12;
  const buf = makeBuf(w, h, fill);
  rect(buf, w, h, 0, 0, w, 1, C.ink);
  rect(buf, w, h, 0, h - 1, w, 1, C.ink);
  return buf;
}

function main(): void {
  emit('fo_blueline_canvas.dds', 64, 64, makeCanvas());
  emit('fo_blueline_inset.dds', 64, 64, makeInset());
  emit('fo_blueline_titleblock.dds', 64, 32, makeTitleblock());
  emit('fo_blueline_bar_fill_blue.dds', 64, 12, makeBarFill(C.blue));
  emit('fo_blueline_bar_fill_red.dds', 64, 12, makeBarFill(C.crimson));

  emit(
    'fo_blueline_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.inset,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.blue },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.blue },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.blue },
        topRule: { t: 2, color: C.blue },
        bottomRule: { t: 2, color: C.blue },
      },
      {
        fill: C.vellum,
        sideRule: { t: 1, color: C.blue },
        topRule: { t: 3, color: C.blue },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.ink);
        },
      },
    ]),
  );
}

main();
