import path from 'node:path';
import {
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  rect,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/crt');
const TAG = 'build-crt-ui';

const C = {
  screen: [5, 12, 7, 255] as Rgba,           // #050C07
  rest: [7, 20, 11, 235] as Rgba,            // #07140B
  hover: [12, 41, 21, 255] as Rgba,          // #0C2915
  active: [17, 64, 33, 255] as Rgba,         // #114021
  press: [24, 92, 46, 255] as Rgba,          // #185C2E
  phosphor: [24, 255, 98, 255] as Rgba,      // #18FF62
  muted: [17, 138, 56, 255] as Rgba,         // #118A38
  dim: [11, 66, 29, 255] as Rgba,            // #0B421D
  mint: [184, 255, 206, 255] as Rgba,        // #B8FFCE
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

function makeIconBtnStrip(kind: 'back' | 'close'): Uint8Array {
  return make4FrameStrip(28, 28, [
    { fill: C.rest, border: C.muted, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.phosphor) },
    { fill: C.phosphor, border: C.phosphor, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.screen) },
    { fill: C.mint, border: C.mint, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.screen) },
    { fill: C.screen, border: C.dim, draw: (b, sw, sh, ox) => drawNavGlyph(b, sw, sh, ox, kind, C.dim) },
  ]);
}

function makeBarFill(): Uint8Array {
  const buf = makeBuf(64, 10, C.phosphor);
  rect(buf, 64, 10, 0, 0, 64, 1, C.mint);
  rect(buf, 64, 10, 0, 9, 64, 1, C.muted);
  return buf;
}

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function main(): void {
  emit(
    'fo_crt_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: C.rest, sideRule: { t: 1, color: C.dim }, topRule: { t: 1, color: C.dim }, bottomRule: { t: 2, color: C.muted } },
      { fill: C.press, sideRule: { t: 1, color: C.phosphor }, topRule: { t: 2, color: C.mint }, bottomRule: { t: 2, color: C.phosphor } },
      { fill: C.hover, sideRule: { t: 1, color: C.muted }, topRule: { t: 1, color: C.phosphor }, bottomRule: { t: 2, color: C.phosphor } },
      { fill: C.active, sideRule: { t: 1, color: C.phosphor }, topRule: { t: 3, color: C.phosphor }, bottomRule: { t: 1, color: C.muted } },
    ]),
  );

  emit(
    'fo_crt_btn_flat.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: C.rest, border: C.muted },
      { fill: C.press, border: C.mint },
      { fill: C.hover, border: C.phosphor },
      { fill: C.screen, border: C.dim },
    ]),
  );

  emit('fo_crt_btn_back.dds', 112, 28, makeIconBtnStrip('back'));
  emit('fo_crt_btn_close.dds', 112, 28, makeIconBtnStrip('close'));
  emit('fo_crt_bar_track.dds', 256, 10, makeFramedPlate(256, 10, C.screen, 1, C.muted));
  emit('fo_crt_bar_fill.dds', 64, 10, makeBarFill());
}

main();
