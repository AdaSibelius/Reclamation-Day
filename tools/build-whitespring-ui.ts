import path from 'node:path';
import {
  CLEAR_RGBA,
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  px,
  rect,
  strokeBox,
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
  brass: [179, 138, 46, 255] as Rgba,        // #B38A2E muted federal brass-gold
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626 hostile / war / classified
  stampBg: [230, 217, 210, 255] as Rgba,     // #E6D9D2 pale blush parchment for crimson stamps
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

/** Flat navy + muted brass double rule for the Whitespring masthead & dossier briefs. */
function makeSealRule(): Uint8Array {
  const buf = makeBuf(64, 8, C.ivory);
  rect(buf, 64, 8, 0, 1, 64, 2, C.navy);
  rect(buf, 64, 8, 0, 4, 64, 1, C.brass);
  rect(buf, 64, 8, 0, 6, 64, 1, C.ink);
  return buf;
}

/** Clean flat navy header bar with crisp brass inner top hairline and ink outer borders (no tiling dots). */
function makeHdr(): Uint8Array {
  const buf = makeBuf(64, 32, C.navy);
  rect(buf, 64, 32, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 32, 0, 1, 64, 1, C.brass);
  rect(buf, 64, 32, 0, 30, 64, 1, C.brass);
  rect(buf, 64, 32, 0, 31, 64, 1, C.ink);
  return buf;
}

/** Minimalist flat 32x32 Congressional shield-and-star seal in navy, muted brass, and ivory. */
function makeSeal(): Uint8Array {
  const s = 32;
  const buf = makeBuf(s, s, CLEAR_RGBA);

  // Outer shield silhouette (flat geometric scanlines, symmetrical)
  for (let y = 3; y <= 28; y++) {
    let halfW = 11;
    if (y <= 5) halfW = 9 + (y - 3);
    else if (y >= 17) halfW = Math.max(0, Math.round(11 * (1 - Math.pow((y - 17) / 12, 1.5))));
    const x0 = 16 - halfW;
    const w = halfW * 2;
    if (w <= 0) continue;
    rect(buf, s, s, x0, y, w, 1, C.navy);
    // Outer ink edge + brass rim
    px(buf, s, s, x0, y, C.ink);
    px(buf, s, s, x0 + w - 1, y, C.ink);
    if (y === 3 || y === 4) rect(buf, s, s, x0 + 1, y, Math.max(0, w - 2), 1, y === 3 ? C.ink : C.brass);
    else if (w >= 4) {
      px(buf, s, s, x0 + 1, y, C.brass);
      px(buf, s, s, x0 + w - 2, y, C.brass);
    }
  }
  // Horizontal brass chief bar separating upper crest from lower star field
  rect(buf, s, s, 7, 10, 18, 1, C.brass);
  rect(buf, s, s, 7, 6, 6, 4, C.brass);
  rect(buf, s, s, 13, 6, 6, 4, C.ivory);
  rect(buf, s, s, 19, 6, 6, 4, C.brass);

  // Subtle vertical stripes in lower base + ivory 5-point pixel star
  for (const sx of [10, 13, 18, 21]) {
    rect(buf, s, s, sx, 12, 1, 12, C.navyHi);
  }
  const star: readonly [number, number, number][] = [
    [15, 13, 2],
    [15, 14, 2],
    [14, 15, 4],
    [11, 16, 10],
    [12, 17, 8],
    [13, 18, 6],
    [13, 19, 6],
    [12, 20, 3],
    [17, 20, 3],
    [12, 21, 2],
    [18, 21, 2],
  ];
  for (const [x, y, w] of star) rect(buf, s, s, x, y, w, 1, C.ivory);
  return buf;
}

function makeStampBox(): Uint8Array {
  const buf = makeBuf(64, 24, C.stampBg);
  strokeBox(buf, 64, 24, 0, 0, 64, 24, 1, C.crimson);
  strokeBox(buf, 64, 24, 2, 2, 60, 20, 1, C.crimson);
  return buf;
}

function makeBar(fill: Rgba): Uint8Array {
  const buf = makeBuf(64, 12, fill);
  rect(buf, 64, 12, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 12, 0, 11, 64, 1, C.ink);
  return buf;
}

function main(): void {
  emit('fo_whitespring_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.ivory, 2, C.ink, 3, C.brass));
  emit('fo_whitespring_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.navy, 2, C.brass));
  emit('fo_whitespring_seal_rule.dds', 64, 8, makeSealRule());
  emit('fo_whitespring_hdr.dds', 64, 32, makeHdr());
  emit('fo_whitespring_seal.dds', 32, 32, makeSeal());
  emit('fo_whitespring_stamp_box.dds', 64, 24, makeStampBox());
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
        topRule: { t: 2, color: C.brass },
        bottomRule: { t: 2, color: C.navy },
      },
      {
        fill: C.ivory,
        sideRule: { t: 1, color: C.navy },
        topRule: { t: 3, color: C.navy },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.brass);
          rect(b, sw, sh, ox + 1, 4, fw - 2, 1, C.ink);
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
      { fill: C.navy, border: C.ink, insetBorder: { inset: 3, color: C.brass } },
      { fill: C.navyDark, border: C.ink },
      { fill: C.inset, border: C.navy, insetBorder: { inset: 3, color: C.ivory } },
    ]),
  );
}

main();
