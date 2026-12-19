import path from 'node:path';
import {
  CLEAR_RGBA,
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  rect,
  strokeBox,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/census');
const TAG = 'build-census-ui';

const C = {
  manila: [221, 213, 191, 255] as Rgba,      // #DDD5BF punch-card manila buff
  inset: [209, 200, 176, 255] as Rgba,       // #D1C8B0 inset punch field
  hover: [232, 225, 206, 255] as Rgba,       // #E8E1CE
  press: [189, 179, 153, 255] as Rgba,       // #BDB399
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19 primary ink
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E muted ink
  cobalt: [52, 84, 110, 255] as Rgba,        // #34546E bureau cobalt-slate accent
  cobaltHi: [72, 112, 145, 255] as Rgba,     // #487091
  cobaltDark: [36, 59, 77, 255] as Rgba,     // #243B4D
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 plague / turmoil crimson
  alertTint: [224, 201, 196, 255] as Rgba,   // #E0C9C4 crimson-tinted card
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

/** Flat stepped clipped top-left corner + clean cobalt header band (punch slots live in separate unstretched sprite). */
function makeCardTop(): Uint8Array {
  const w = 128;
  const h = 28;
  const buf = makeBuf(w, h, C.cobalt);
  rect(buf, w, h, 0, 0, w, 1, C.ink);
  rect(buf, w, h, 0, 1, w, 1, C.cobaltHi);
  rect(buf, w, h, 0, h - 2, w, 2, C.ink);
  rect(buf, w, h, 0, 0, 1, h, C.ink);
  rect(buf, w, h, w - 1, 0, 1, h, C.ink);

  // 8px 45-degree pixel-staircase cutout on top-left corner
  const cut = 8;
  for (let y = 0; y < cut; y++) {
    const clearW = cut - y;
    rect(buf, w, h, 0, y, clearW, 1, CLEAR_RGBA);
    rect(buf, w, h, clearW, y, 1, 1, C.ink);
  }
  return buf;
}

/** Non-stretched 7-slot Hollerith punch-index strip placed inside the header clear of text and window buttons. */
function makePunchHoles(): Uint8Array {
  const w = 74;
  const h = 14;
  const buf = makeBuf(w, h, CLEAR_RGBA);
  for (let i = 0; i < 7; i++) {
    const sx = 2 + i * 10;
    rect(buf, w, h, sx, 2, 6, 10, C.manila);
    strokeBox(buf, w, h, sx, 2, 6, 10, 1, C.ink);
  }
  return buf;
}

/** Clean flat cobalt + ink double hairline rule (replaces stretched oval tile). */
function makePunchRule(): Uint8Array {
  const buf = makeBuf(64, 8, C.manila);
  rect(buf, 64, 8, 0, 1, 64, 2, C.cobalt);
  rect(buf, 64, 8, 0, 5, 64, 1, C.ink);
  return buf;
}

function makeBar(fill: Rgba): Uint8Array {
  const buf = makeBuf(64, 12, fill);
  rect(buf, 64, 12, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 12, 0, 11, 64, 1, C.ink);
  return buf;
}

function main(): void {
  emit('fo_census_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.manila, 2, C.ink, 3, C.cobalt));
  emit('fo_census_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.cobalt));
  emit('fo_census_card_top.dds', 128, 28, makeCardTop());
  emit('fo_census_punch_holes.dds', 74, 14, makePunchHoles());
  emit('fo_census_punch_rule.dds', 64, 8, makePunchRule());
  emit('fo_census_alert_card.dds', 64, 64, makeFramedPlate(64, 64, C.alertTint, 2, C.crimson));
  emit('fo_census_bar_cobalt.dds', 64, 12, makeBar(C.cobalt));
  emit('fo_census_bar_crimson.dds', 64, 12, makeBar(C.crimson));

  emit(
    'fo_census_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.inset,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.cobalt },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.cobalt },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.cobalt },
        topRule: { t: 2, color: C.cobalt },
        bottomRule: { t: 2, color: C.cobalt },
      },
      {
        fill: C.manila,
        sideRule: { t: 1, color: C.cobalt },
        topRule: { t: 3, color: C.cobalt },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.ink);
        },
      },
    ]),
  );

  emit(
    'fo_census_action_btn.dds',
    512,
    34,
    make4FrameStrip(128, 34, [
      { fill: C.hover, border: C.ink, insetBorder: { inset: 3, color: C.cobalt } },
      { fill: C.cobalt, border: C.ink, insetBorder: { inset: 3, color: C.hover } },
      { fill: C.cobaltDark, border: C.ink },
      { fill: C.inset, border: C.cobalt, insetBorder: { inset: 3, color: C.manila } },
    ]),
  );
}

main();
