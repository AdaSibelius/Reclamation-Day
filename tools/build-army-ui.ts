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

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/army');
const TAG = 'build-army-ui';

const C = {
  manila: [216, 212, 194, 255] as Rgba,      // #D8D4C2 requisition manila stock
  inset: [204, 200, 180, 255] as Rgba,       // #CCC8B4 inset form field
  hover: [226, 222, 206, 255] as Rgba,
  press: [182, 178, 158, 255] as Rgba,
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 primary ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E muted ink
  olive: [74, 84, 62, 255] as Rgba,          // #4A543E U.S. Army olive-drab
  oliveHi: [96, 108, 82, 255] as Rgba,
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 attrition / casualty / war
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makeCanvas(): Uint8Array {
  return makeFramedPlate(64, 64, C.manila, 2, C.ink, 3, C.olive);
}

function makePillDark(): Uint8Array {
  return makeFramedPlate(64, 24, [45, 52, 38, 255] as Rgba, 1, C.ink);
}

function makeClipHdr(): Uint8Array {
  const buf = makeBuf(64, 32, C.olive);
  rect(buf, 64, 32, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 32, 0, 30, 64, 2, C.ink);
  rect(buf, 64, 32, 1, 2, 62, 1, C.oliveHi);
  for (let x = 6; x < 64; x += 12) {
    px(buf, 64, 32, x, 28, C.oliveHi);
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
  emit('fo_army_canvas.dds', 64, 64, makeCanvas());
  emit('fo_army_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.olive));
  emit('fo_army_clip_hdr.dds', 64, 32, makeClipHdr());
  emit('fo_army_pill_dark.dds', 64, 24, makePillDark());
  emit('fo_army_bar_olive.dds', 64, 12, makeBar(C.olive));
  emit('fo_army_bar_red.dds', 64, 12, makeBar(C.crimson));

  emit(
    'fo_army_action_btn.dds',
    512,
    34,
    make4FrameStrip(128, 34, [
      { fill: C.hover, border: C.ink, insetBorder: { inset: 3, color: C.olive } },
      { fill: C.olive, border: C.ink, insetBorder: { inset: 3, color: C.hover } },
      { fill: [58, 66, 48, 255] as Rgba, border: C.ink },
      { fill: C.inset, border: C.olive, insetBorder: { inset: 3, color: C.manila } },
    ]),
  );

  emit(
    'fo_army_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.inset,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.olive },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.olive },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.olive },
        topRule: { t: 2, color: C.olive },
        bottomRule: { t: 2, color: C.olive },
      },
      {
        fill: C.manila,
        sideRule: { t: 1, color: C.olive },
        topRule: { t: 3, color: C.olive },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.ink);
        },
      },
    ]),
  );
}

main();
