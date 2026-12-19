import path from 'node:path';
import {
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  px,
  rect,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/whitespring');
const TAG = 'build-whitespring-ui';

const C = {
  ivory: [223, 217, 200, 255] as Rgba,       // #DFD9C8 heavy federal ivory stationery
  inset: [211, 204, 185, 255] as Rgba,       // #D3CCB9 inset brief box
  hover: [234, 228, 214, 255] as Rgba,       // #EAE4D6
  press: [190, 182, 162, 255] as Rgba,       // #BEB6A2
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 primary ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E muted ink
  navy: [43, 62, 84, 255] as Rgba,           // #2B3E54 congressional navy accent
  navyHi: [62, 86, 115, 255] as Rgba,        // #3E5673
  navyDark: [30, 44, 60, 255] as Rgba,       // #1E2C3C
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 hostile / war / classified
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makeSealRule(): Uint8Array {
  const buf = makeBuf(64, 8, C.ivory);
  rect(buf, 64, 8, 0, 1, 64, 2, C.navy);
  rect(buf, 64, 8, 0, 4, 64, 1, C.ink);
  // Centered 3-dot federal emblem pip
  px(buf, 64, 8, 28, 6, C.navy);
  px(buf, 64, 8, 29, 6, C.navy);
  px(buf, 64, 8, 31, 6, C.crimson);
  px(buf, 64, 8, 32, 6, C.crimson);
  px(buf, 64, 8, 34, 6, C.navy);
  px(buf, 64, 8, 35, 6, C.navy);
  return buf;
}

function makeHdr(): Uint8Array {
  const buf = makeBuf(64, 32, C.navy);
  rect(buf, 64, 32, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 32, 0, 1, 64, 1, C.navyHi);
  rect(buf, 64, 32, 0, 30, 64, 2, C.ink);
  for (let x = 8; x < 64; x += 16) {
    px(buf, 64, 32, x, 28, C.ivory);
  }
  return buf;
}

function makeBar(fill: Rgba): Uint8Array {
  const buf = makeBuf(64, 12, fill);
  rect(buf, 64, 12, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 12, 0, 11, 64, 1, C.ink);
  return buf;
}

function main(): void {
  emit('fo_whitespring_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.ivory, 2, C.ink, 3, C.navy));
  emit('fo_whitespring_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.navy));
  emit('fo_whitespring_seal_rule.dds', 64, 8, makeSealRule());
  emit('fo_whitespring_hdr.dds', 64, 32, makeHdr());
  emit('fo_whitespring_bar_navy.dds', 64, 12, makeBar(C.navy));
  emit('fo_whitespring_bar_crimson.dds', 64, 12, makeBar(C.crimson));

  emit(
    'fo_whitespring_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.inset,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.navy },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.navy },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.navy },
        topRule: { t: 2, color: C.navy },
        bottomRule: { t: 2, color: C.navy },
      },
      {
        fill: C.ivory,
        sideRule: { t: 1, color: C.navy },
        topRule: { t: 3, color: C.navy },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.ink);
        },
      },
    ]),
  );

  emit(
    'fo_whitespring_action_btn.dds',
    512,
    34,
    make4FrameStrip(128, 34, [
      { fill: C.hover, border: C.ink, insetBorder: { inset: 3, color: C.navy } },
      { fill: C.navy, border: C.ink, insetBorder: { inset: 3, color: C.hover } },
      { fill: C.navyDark, border: C.ink },
      { fill: C.inset, border: C.navy, insetBorder: { inset: 3, color: C.ivory } },
    ]),
  );
}

main();
