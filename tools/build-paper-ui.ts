import path from 'node:path';
import {
  CLEAR_RGBA,
  make4FrameStrip,
  makeBuf,
  makeChevron,
  makeFramedPlate,
  makeScrollbarPair,
  rect,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/paper');
const TAG = 'build-paper-ui';

const C = {
  canvas: [224, 218, 203, 255] as Rgba,
  card: [231, 226, 213, 255] as Rgba,
  well: [213, 206, 190, 255] as Rgba,
  stripe: [213, 206, 190, 140] as Rgba,
  hover: [207, 200, 183, 255] as Rgba,
  rowHover: [207, 200, 183, 185] as Rgba,
  press: [195, 187, 169, 255] as Rgba,
  rowPress: [195, 187, 169, 225] as Rgba,
  track: [204, 197, 181, 255] as Rgba,
  ink: [28, 27, 25, 255] as Rgba,
  inkHover: [46, 44, 40, 255] as Rgba,
  muted: [74, 70, 62, 255] as Rgba,
  rule: [142, 135, 121, 255] as Rgba,
  ruleLight: [178, 171, 156, 255] as Rgba,
  crimson: [140, 38, 38, 255] as Rgba,
  amber: [176, 118, 32, 255] as Rgba,
  white: [255, 255, 255, 255] as Rgba,
};

function drawNavGlyph(buf: Uint8Array, sw: number, sh: number, ox: number, kind: 'back' | 'close', c: Rgba): void {
  if (kind === 'close') {
    for (let i = -5; i <= 5; i++) {
      rect(buf, sw, sh, ox + 13 + i, 13 + i, 2, 2, c);
      rect(buf, sw, sh, ox + 13 + i, 13 - i, 2, 2, c);
    }
    return;
  }
  for (let i = 0; i <= 5; i++) {
    rect(buf, sw, sh, ox + 10 + i, 13 - i, 2, 2, c);
    rect(buf, sw, sh, ox + 10 + i, 13 + i, 2, 2, c);
  }
}

function drawCheckmark(buf: Uint8Array, sw: number, sh: number, ox: number, c: Rgba): void {
  for (let i = 0; i <= 4; i++) rect(buf, sw, sh, ox + 4 + i, 10 + i, 2, 2, c);
  for (let i = 1; i <= 7; i++) rect(buf, sw, sh, ox + 8 + i, 14 - i, 2, 2, c);
}

function makeIconBtnStrip(kind: 'back' | 'close'): Uint8Array {
  return make4FrameStrip(28, 28, [
    { fill: C.card, border: C.ink, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.ink) },
    { fill: C.ink, border: C.ink, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.card) },
    { fill: C.inkHover, border: C.ink, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.card) },
    { fill: C.track, border: C.rule, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.rule) },
  ]);
}

function makeBarFill(fill: Rgba): Uint8Array {
  const buf = makeBuf(64, 14, fill);
  rect(buf, 64, 14, 0, 0, 64, 1, C.ink);
  rect(buf, 64, 14, 0, 13, 64, 1, C.ink);
  return buf;
}

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function main(): void {
  emit('fo_paper_bg.dds', 64, 64, makeFramedPlate(64, 64, C.canvas, 2, C.ink, 3, C.rule));
  emit('fo_paper_card.dds', 64, 64, makeFramedPlate(64, 64, C.card, 1, C.ink));
  emit('fo_paper_well.dds', 64, 64, makeFramedPlate(64, 64, C.well, 1, C.muted));

  const tblHdr = makeBuf(64, 28, C.well);
  rect(tblHdr, 64, 28, 0, 0, 64, 1, C.ink);
  rect(tblHdr, 64, 28, 0, 26, 64, 2, C.ink);
  emit('fo_paper_table_hdr.dds', 64, 28, tblHdr);

  const ruleDbl = makeBuf(538, 5);
  rect(ruleDbl, 538, 5, 0, 0, 538, 2, C.ink);
  rect(ruleDbl, 538, 5, 0, 4, 538, 1, C.ink);
  emit('fo_paper_rule_double.dds', 538, 5, ruleDbl);
  emit('fo_paper_rule_ink.dds', 538, 1, makeBuf(538, 1, C.ink));
  emit('fo_paper_rule_muted.dds', 538, 1, makeBuf(538, 1, C.ruleLight));
  emit('fo_paper_rule_v.dds', 1, 32, makeBuf(1, 32, C.ruleLight));

  emit(
    'fo_paper_action_btn.dds',
    512,
    34,
    make4FrameStrip(128, 34, [
      { fill: C.card, border: C.ink, insetBorder: { inset: 3, color: C.ruleLight } },
      { fill: C.ink, border: C.ink, insetBorder: { inset: 3, color: C.card } },
      { fill: C.inkHover, border: C.ink },
      { fill: C.track, border: C.rule },
    ]),
  );

  emit(
    'fo_paper_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: C.well, sideRule: { t: 1, color: C.muted }, topRule: { t: 1, color: C.muted }, bottomRule: { t: 2, color: C.ink } },
      { fill: C.press, sideRule: { t: 1, color: C.ink }, topRule: { t: 1, color: C.ink }, bottomRule: { t: 1, color: C.ink } },
      { fill: C.hover, sideRule: { t: 1, color: C.ink }, topRule: { t: 1, color: C.ink }, bottomRule: { t: 2, color: C.ink } },
      { fill: C.card, sideRule: { t: 1, color: C.ink }, topRule: { t: 3, color: C.ink } },
    ]),
  );

  emit('fo_paper_btn_back.dds', 112, 28, makeIconBtnStrip('back'));
  emit('fo_paper_btn_close.dds', 112, 28, makeIconBtnStrip('close'));

  emit(
    'fo_paper_checkbox.dds',
    80,
    20,
    make4FrameStrip(20, 20, [
      { fill: C.card, border: C.ink },
      { fill: C.hover, border: C.ink, insetBorder: { inset: 3, color: C.rule } },
      { fill: C.card, border: C.ink, draw: (b, sw, sh, ox) => drawCheckmark(b, sw, sh, ox, C.ink) },
      { fill: C.hover, border: C.ink, draw: (b, sw, sh, ox) => drawCheckmark(b, sw, sh, ox, C.ink) },
    ]),
  );

  emit(
    'fo_paper_row_btn.dds',
    512,
    30,
    make4FrameStrip(128, 30, [
      { fill: CLEAR_RGBA, bottomRule: { t: 1, color: C.ruleLight } },
      { fill: C.rowHover, bottomRule: { t: 1, color: C.ink }, leftTick: { w: 2, insetY: 1, color: C.ink } },
      { fill: C.rowPress, border: C.ink, leftTick: { w: 2, insetY: 1, color: C.ink } },
      { fill: CLEAR_RGBA, bottomRule: { t: 1, color: C.ruleLight } },
    ]),
  );

  emit('fo_paper_row_stripe.dds', 64, 28, makeBuf(64, 28, C.stripe));
  emit('fo_paper_hover_tick.dds', 2, 28, makeBuf(2, 28, C.white));

  const scroll = makeScrollbarPair({ trackFill: C.track, trackEdge: C.rule, thumbRest: C.muted, thumbActive: C.ink });
  emit('fo_paper_scroll_track.dds', scroll.trackW, scroll.trackH, scroll.track);
  emit('fo_paper_scroll_thumb.dds', scroll.thumbW, scroll.thumbH, scroll.thumb);
  emit('fo_paper_chevron_right.dds', 16, 16, makeChevron(16, 'right', C.ink));
  emit('fo_paper_chevron_down.dds', 16, 16, makeChevron(16, 'down', C.ink));

  emit('fo_paper_bar_track.dds', 256, 14, makeFramedPlate(256, 14, C.track, 1, C.ink));
  emit('fo_paper_bar_fill_ink.dds', 64, 14, makeBarFill(C.ink));
  emit('fo_paper_bar_fill_crimson.dds', 64, 14, makeBarFill(C.crimson));
  emit('fo_paper_bar_fill_amber.dds', 64, 14, makeBarFill(C.amber));
}

main();
