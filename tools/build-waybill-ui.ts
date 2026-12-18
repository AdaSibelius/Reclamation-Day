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

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/waybill');
const TAG = 'build-waybill-ui';

const C = {
  buff: [217, 209, 190, 255] as Rgba,        // #D9D1BE kraft buff waybill paper
  inset: [206, 197, 176, 255] as Rgba,       // #CEC5B0 inset cargo box
  hover: [226, 218, 200, 255] as Rgba,
  press: [185, 175, 151, 255] as Rgba,
  stampBg: [232, 217, 206, 255] as Rgba,
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 primary ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E muted label ink
  rust: [156, 74, 39, 255] as Rgba,          // #9C4A27 freight rust-ochre
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 shortage/deficit crimson
  hole: [58, 53, 46, 255] as Rgba,
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makePerforatedEdge(): Uint8Array {
  const w = 538;
  const h = 10;
  const buf = makeBuf(w, h, C.buff);
  rect(buf, w, h, 0, 0, w, 1, C.muted);
  rect(buf, w, h, 0, 8, w, 2, C.rust);
  for (let x = 4; x < w - 4; x += 12) {
    rect(buf, w, h, x, 3, 4, 3, C.hole);
    px(buf, w, h, x + 5, 4, C.muted);
    px(buf, w, h, x + 6, 4, C.muted);
  }
  return buf;
}

function makeStampRust(): Uint8Array {
  const w = 64;
  const h = 24;
  const buf = makeBuf(w, h, C.stampBg);
  strokeBox(buf, w, h, 0, 0, w, h, 1, C.rust);
  rect(buf, w, h, 2, 2, 4, 1, C.rust);
  rect(buf, w, h, w - 6, 2, 4, 1, C.rust);
  rect(buf, w, h, 2, h - 3, 4, 1, C.rust);
  rect(buf, w, h, w - 6, h - 3, 4, 1, C.rust);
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
  emit('fo_waybill_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.buff, 2, C.ink, 3, C.rust));
  emit('fo_waybill_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.muted));
  emit('fo_waybill_perf.dds', 538, 10, makePerforatedEdge());
  emit('fo_waybill_stamp_rust.dds', 64, 24, makeStampRust());
  emit('fo_waybill_bar_fill_rust.dds', 64, 12, makeBarFill(C.rust));
  emit('fo_waybill_bar_fill_red.dds', 64, 12, makeBarFill(C.crimson));

  emit(
    'fo_waybill_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.inset,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.rust },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.rust },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.rust },
        topRule: { t: 2, color: C.rust },
        bottomRule: { t: 2, color: C.rust },
      },
      {
        fill: C.buff,
        sideRule: { t: 1, color: C.rust },
        topRule: { t: 3, color: C.rust },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.ink);
        },
      },
    ]),
  );
}

main();
