import path from 'node:path';
import {
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  rect,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/survey');
const TAG = 'build-survey-ui';

const C = {
  canvas: [219, 213, 196, 255] as Rgba,      // #DBD5C4 Survey Buff Card Stock
  card: [226, 221, 206, 255] as Rgba,        // #E2DDCE Raised Card Stock
  inset: [208, 201, 182, 255] as Rgba,       // #D0C9B6 Inset Data Field
  hover: [232, 227, 214, 255] as Rgba,
  press: [190, 182, 161, 255] as Rgba,
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 Primary Ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E Muted Label Ink
  sage: [59, 89, 71, 255] as Rgba,           // #3B5947 USGS Forest-Sage Accent
  sageSoft: [94, 122, 104, 255] as Rgba,
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 Devastation / Unrest Crimson
  rule: [148, 141, 126, 255] as Rgba,
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makeContourStrip(): Uint8Array {
  const w = 538;
  const h = 10;
  const buf = makeBuf(w, h, C.inset);
  rect(buf, w, h, 0, 0, w, 2, C.sage);
  rect(buf, w, h, 0, h - 1, w, 1, C.ink);
  for (let x = 0; x < w; x += 16) {
    const isMajor = x % 64 === 0;
    rect(buf, w, h, x, 2, isMajor ? 2 : 1, isMajor ? 6 : 4, isMajor ? C.sage : C.muted);
  }
  return buf;
}

function makeBarFill(fill: Rgba): Uint8Array {
  const buf = makeBuf(64, 14, fill);
  rect(buf, 64, 14, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 14, 0, 13, 64, 1, C.ink);
  return buf;
}

function main(): void {
  emit('fo_survey_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.canvas, 2, C.ink, 3, C.sage));
  emit('fo_survey_card.dds', 64, 64, makeFramedPlate(64, 64, C.card, 1, C.muted));
  emit('fo_survey_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.sage));
  emit('fo_survey_contour_strip.dds', 538, 10, makeContourStrip());
  emit('fo_survey_bar_fill_sage.dds', 64, 14, makeBarFill(C.sage));
  emit('fo_survey_bar_fill_red.dds', 64, 14, makeBarFill(C.crimson));

  emit(
    'fo_survey_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: [190, 181, 158, 255] as Rgba,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.sage },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.sage },
      },
      {
        fill: C.canvas,
        sideRule: { t: 1, color: C.sage },
        topRule: { t: 2, color: C.sageSoft },
        bottomRule: { t: 2, color: C.sage },
      },
      {
        fill: [243, 239, 228, 255] as Rgba,
        sideRule: { t: 2, color: C.sage },
        topRule: { t: 5, color: C.sage },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 2, 5, fw - 4, 1, C.ink);
        },
      },
    ]),
  );
}

main();
