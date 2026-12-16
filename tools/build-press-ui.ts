import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/press');
const LOADING_PRESS_DIR = path.resolve(process.cwd(), 'mod/loading_screen/gfx/interface/fo_ui/press');
type Rgba = readonly [number, number, number, number];

const C = {
  canvas: [214, 208, 194, 255] as Rgba, card: [220, 214, 200, 255] as Rgba,
  track: [200, 193, 178, 255] as Rgba, inset: [206, 199, 184, 255] as Rgba,
  tabPress: [184, 176, 160, 255] as Rgba, hatch: [179, 172, 157, 255] as Rgba,
  diag: [189, 181, 165, 255] as Rgba, ink: [28, 27, 25, 255] as Rgba,
  press: [46, 44, 40, 255] as Rgba, muted: [74, 70, 62, 255] as Rgba,
  slate: [110, 104, 92, 255] as Rgba, hair: [133, 126, 113, 255] as Rgba,
  red: [140, 38, 38, 255] as Rgba, clear: [0, 0, 0, 0] as Rgba,
};

function makeBuf(w: number, h: number, fill: Rgba = C.clear): Uint8Array {
  const buf = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    [buf[p], buf[p + 1], buf[p + 2], buf[p + 3]] = fill;
  }
  return buf;
}

function px(buf: Uint8Array, w: number, h: number, x: number, y: number, c: Rgba): void {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const p = (y * w + x) * 4;
  [buf[p], buf[p + 1], buf[p + 2], buf[p + 3]] = c;
}

function rect(buf: Uint8Array, w: number, h: number, x0: number, y0: number, rw: number, rh: number, c: Rgba): void {
  for (let y = y0; y < y0 + rh; y++) {
    for (let x = x0; x < x0 + rw; x++) px(buf, w, h, x, y, c);
  }
}

function strokeBox(
  buf: Uint8Array, w: number, h: number,
  x0: number, y0: number, rw: number, rh: number, t: number, c: Rgba,
): void {
  rect(buf, w, h, x0, y0, rw, t, c);
  rect(buf, w, h, x0, y0 + rh - t, rw, t, c);
  rect(buf, w, h, x0, y0, t, rh, c);
  rect(buf, w, h, x0 + rw - t, y0, t, rh, c);
}

function makeFramedPlate(w: number, h: number, fill: Rgba, outerT: number, outerC: Rgba, innerInset?: number, innerC?: Rgba): Uint8Array {
  const buf = makeBuf(w, h, fill);
  strokeBox(buf, w, h, 0, 0, w, h, outerT, outerC);
  if (innerInset !== undefined && innerC) {
    strokeBox(buf, w, h, innerInset, innerInset, w - innerInset * 2, h - innerInset * 2, 1, innerC);
  }
  return buf;
}

function makePlaceholderFrame(w: number, h: number): Uint8Array {
  const buf = makeFramedPlate(w, h, C.card, 2, C.ink, 5, C.muted);
  for (let x = 6; x < w - 6; x++) {
    const y1 = Math.round(6 + ((x - 6) * (h - 13)) / (w - 13));
    const y2 = h - 1 - y1;
    px(buf, w, h, x, y1, C.diag);
    px(buf, w, h, x, y2, C.diag);
  }
  const arm = 12;
  for (const [cx, dx] of [[2, 1], [w - 3, -1]] as const) {
    for (const [cy, dy] of [[2, 1], [h - 3, -1]] as const) {
      for (let i = 0; i < arm; i++) {
        px(buf, w, h, cx + dx * i, cy, C.ink);
        px(buf, w, h, cx, cy + dy * i, C.ink);
      }
    }
  }
  return buf;
}

function makeActionBtnStrip(): Uint8Array {
  const fw = 128, h = 34, w = fw * 4;
  const buf = makeBuf(w, h);
  const frames: Array<{ fill: Rgba; border: Rgba; dash?: Rgba; solidInset?: Rgba }> = [
    { fill: C.card, border: C.ink, dash: C.muted },
    { fill: C.ink, border: C.ink, solidInset: C.card },
    { fill: C.press, border: C.ink },
    { fill: C.track, border: C.hair, dash: C.hair },
  ];
  frames.forEach((f, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, f.fill);
    strokeBox(buf, w, h, ox, 0, fw, h, 1, f.border);
    if (f.solidInset) strokeBox(buf, w, h, ox + 3, 3, fw - 6, h - 6, 1, f.solidInset);
    if (f.dash) {
      for (let x = 3; x <= fw - 4; x++) {
        if (x % 8 < 4) {
          px(buf, w, h, ox + x, 3, f.dash);
          px(buf, w, h, ox + x, h - 4, f.dash);
        }
      }
      for (let y = 3; y <= h - 4; y++) {
        if (y % 6 < 3) {
          px(buf, w, h, ox + 3, y, f.dash);
          px(buf, w, h, ox + fw - 4, y, f.dash);
        }
      }
    }
  });
  return buf;
}

function makeTabBtnStrip(): Uint8Array {
  const fw = 128, h = 32, w = fw * 4;
  const buf = makeBuf(w, h);
  const specs: Array<{ fill: Rgba; side: Rgba; topT: number; bottomT: number }> = [
    { fill: C.track, side: C.muted, topT: 1, bottomT: 2 },
    { fill: C.tabPress, side: C.ink, topT: 1, bottomT: 1 },
    { fill: C.canvas, side: C.ink, topT: 1, bottomT: 2 },
    { fill: C.card, side: C.ink, topT: 3, bottomT: 0 },
  ];
  specs.forEach((s, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, s.fill);
    rect(buf, w, h, ox, 0, fw, s.topT, s.side);
    rect(buf, w, h, ox, 0, 1, h, s.side);
    rect(buf, w, h, ox + fw - 1, 0, 1, h, s.side);
    if (s.bottomT > 0) rect(buf, w, h, ox, h - s.bottomT, fw, s.bottomT, C.ink);
  });
  return buf;
}

function makeHatchedTrack(w: number, h: number): Uint8Array {
  const buf = makeFramedPlate(w, h, C.track, 1, C.ink);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if ((x + y) % 6 === 0) px(buf, w, h, x, y, C.hatch);
    }
  }
  return buf;
}

function makeIconBtnStrip(kind: 'back' | 'close'): Uint8Array {
  const fw = 28, h = 28, w = fw * 4;
  const buf = makeBuf(w, h);
  const frames: Array<{ fill: Rgba; border: Rgba; glyph: Rgba }> = [
    { fill: C.card, border: C.ink, glyph: C.ink },
    { fill: C.ink, border: C.ink, glyph: C.card },
    { fill: C.press, border: C.ink, glyph: C.card },
    { fill: C.track, border: C.hair, glyph: C.hair },
  ];
  frames.forEach((f, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, f.fill);
    strokeBox(buf, w, h, ox, 0, fw, h, 1, f.border);
    if (kind === 'close') {
      for (let i = -5; i <= 5; i++) {
        rect(buf, w, h, ox + 13 + i, 13 + i, 2, 2, f.glyph);
        rect(buf, w, h, ox + 13 + i, 13 - i, 2, 2, f.glyph);
      }
    } else {
      for (let i = 0; i <= 5; i++) {
        rect(buf, w, h, ox + 10 + i, 13 - i, 2, 2, f.glyph);
        rect(buf, w, h, ox + 10 + i, 13 + i, 2, 2, f.glyph);
      }
    }
  });
  return buf;
}

function makeChevron(dir: 'right' | 'down'): Uint8Array {
  const s = 16;
  const buf = makeBuf(s, s);
  for (let i = 0; i <= 5; i++) {
    if (dir === 'right') rect(buf, s, s, 5 + i, 3 + i, 1, 11 - i * 2, C.ink);
    else rect(buf, s, s, 3 + i, 5 + i, 11 - i * 2, 1, C.ink);
  }
  return buf;
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array, dir: string = OUT_DIR): void {
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(path.join(dir, name), dds);
  console.log(`[build-press-ui] Wrote ${name} (${w}x${h})`);
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(LOADING_PRESS_DIR, { recursive: true });
  writeDds('fo_press_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.canvas, 2, C.ink, 3, C.ink));
  writeDds('fo_press_card.dds', 64, 64, makeFramedPlate(64, 64, C.card, 1, C.ink));
  writeDds('fo_press_dispatch_box.dds', 64, 64, makeFramedPlate(64, 64, C.card, 2, C.ink, 4, C.ink));
  writeDds('fo_press_inset.dds', 64, 64, makeFramedPlate(64, 64, C.inset, 1, C.muted));
  writeDds('fo_press_placeholder_frame.dds', 534, 200, makePlaceholderFrame(534, 200));

  const ruleDbl = makeBuf(534, 5);
  rect(ruleDbl, 534, 5, 0, 0, 534, 2, C.ink);
  rect(ruleDbl, 534, 5, 0, 4, 534, 1, C.ink);
  writeDds('fo_press_rule_double.dds', 534, 5, ruleDbl);
  writeDds('fo_press_rule_thin.dds', 534, 1, makeBuf(534, 1, C.ink));

  const ruleV = makeBuf(2, 64);
  rect(ruleV, 2, 64, 0, 0, 1, 64, C.ink);
  writeDds('fo_press_rule_v.dds', 2, 64, ruleV);

  writeDds('fo_press_action_btn.dds', 512, 34, makeActionBtnStrip());
  writeDds('fo_press_tab_btn.dds', 512, 32, makeTabBtnStrip());
  writeDds('fo_press_bar_track.dds', 256, 16, makeHatchedTrack(256, 16));
  writeDds('fo_press_bar_fill_ink.dds', 64, 16, makeBuf(64, 16, C.ink));

  const redBar = makeBuf(64, 16, C.red);
  rect(redBar, 64, 16, 0, 0, 64, 1, C.ink);
  rect(redBar, 64, 16, 0, 15, 64, 1, C.ink);
  writeDds('fo_press_bar_fill_red.dds', 64, 16, redBar);
  const slateBar = makeBuf(64, 16, C.slate);
  rect(slateBar, 64, 16, 0, 0, 64, 1, C.ink);
  rect(slateBar, 64, 16, 0, 15, 64, 1, C.ink);
  writeDds('fo_press_bar_fill_slate.dds', 64, 16, slateBar);
  const sTrack = makeBuf(8, 32, C.track);
  rect(sTrack, 8, 32, 0, 0, 1, 32, C.hair);
  rect(sTrack, 8, 32, 7, 0, 1, 32, C.hair);
  writeDds('fo_press_scroll_track.dds', 8, 32, sTrack);
  const sThumb = makeBuf(16, 24);
  rect(sThumb, 16, 24, 1, 0, 6, 24, C.muted);
  rect(sThumb, 16, 24, 9, 0, 6, 24, C.ink);
  writeDds('fo_press_scroll_thumb.dds', 16, 24, sThumb);
  writeDds('fo_press_btn_back.dds', 112, 28, makeIconBtnStrip('back'));
  writeDds('fo_press_btn_close.dds', 112, 28, makeIconBtnStrip('close'));
  writeDds('fo_press_chevron_right.dds', 16, 16, makeChevron('right'));
  writeDds('fo_press_chevron_down.dds', 16, 16, makeChevron('down'));
  writeDds('fo_press_defcon_active.dds', 64, 24, makeBuf(64, 24, C.ink));
  writeDds('fo_press_defcon_alert.dds', 64, 24, makeBuf(64, 24, C.red));
  const hdr = makeBuf(64, 24, [48, 46, 42, 255]);
  rect(hdr, 64, 24, 0, 23, 64, 1, C.slate);
  writeDds('fo_press_tooltip_bg.dds', 64, 64, makeFramedPlate(64, 64, [28, 27, 25, 248], 1, C.card, 3, C.slate), LOADING_PRESS_DIR);
  writeDds('fo_press_tooltip_rule.dds', 256, 1, makeBuf(256, 1, C.slate), LOADING_PRESS_DIR);
  writeDds('fo_press_tooltip_inset.dds', 64, 64, makeFramedPlate(64, 64, [38, 36, 33, 255], 1, C.slate), LOADING_PRESS_DIR);
  writeDds('fo_press_tooltip_hdr.dds', 64, 24, hdr, LOADING_PRESS_DIR);
  writeDds('fo_press_tooltip_locked.dds', 64, 64, makeFramedPlate(64, 64, C.clear, 2, C.card), LOADING_PRESS_DIR);
  writeDds('fo_press_tooltip_stripe.dds', 64, 24, makeBuf(64, 24, [52, 49, 45, 115]), LOADING_PRESS_DIR);
  writeDds('fo_press_tooltip_lockbar.dds', 64, 4, makeBuf(64, 4, C.card), LOADING_PRESS_DIR);
}

main();
