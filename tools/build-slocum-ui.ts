import fs from 'node:fs';
import path from 'node:path';
import { decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/slocum');
const DEFAULT_LOGO = '/Users/emmett/.gemini/antigravity/brain/9ece1b5f-554c-4be4-a78b-7b5989e71ad0/.user_uploaded/media_1797097913936_123975dd.png';
type Rgba = readonly [number, number, number, number];

const C = {
  cream: [226, 222, 201, 255] as Rgba,
  mint: [224, 231, 221, 255] as Rgba,
  catBg: [212, 221, 208, 255] as Rgba,
  barTrack: [199, 209, 195, 255] as Rgba,
  catHover: [201, 212, 196, 255] as Rgba,
  catPress: [190, 202, 184, 255] as Rgba,
  catDis: [219, 226, 216, 255] as Rgba,
  rowHover: [210, 220, 208, 255] as Rgba,
  rowPress: [197, 209, 194, 255] as Rgba,
  ink: [28, 27, 25, 255] as Rgba,
  pressInk: [46, 44, 40, 255] as Rgba,
  muted: [74, 70, 62, 255] as Rgba,
  ledger: [188, 199, 184, 255] as Rgba,
  ledgerV: [178, 192, 174, 255] as Rgba,
  red: [140, 38, 38, 255] as Rgba,
  redHover: [115, 30, 30, 255] as Rgba,
  clear: [0, 0, 0, 0] as Rgba,
};

function makeBuf(w: number, h: number, fill: Rgba = C.clear): Uint8Array {
  const buf = new Uint8Array(w * h * 4);
  if (fill === C.clear) return buf;
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    buf[p] = fill[0]; buf[p + 1] = fill[1]; buf[p + 2] = fill[2]; buf[p + 3] = fill[3];
  }
  return buf;
}

function px(buf: Uint8Array, w: number, h: number, x: number, y: number, c: Rgba): void {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const p = (y * w + x) * 4;
  buf[p] = c[0]; buf[p + 1] = c[1]; buf[p + 2] = c[2]; buf[p + 3] = c[3];
}

function rect(buf: Uint8Array, w: number, h: number, x0: number, y0: number, rw: number, rh: number, c: Rgba): void {
  for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) px(buf, w, h, x, y, c);
}

function strokeBox(buf: Uint8Array, w: number, h: number, x0: number, y0: number, rw: number, rh: number, c: Rgba): void {
  rect(buf, w, h, x0, y0, rw, 1, c); rect(buf, w, h, x0, y0 + rh - 1, rw, 1, c);
  rect(buf, w, h, x0, y0, 1, rh, c); rect(buf, w, h, x0 + rw - 1, y0, 1, rh, c);
}

function downsamplePremul2x2(srcPath: string): { w: number; h: number; rgba: Uint8Array } {
  const src = decodePng(srcPath);
  const w = Math.floor(src.width / 2);
  const h = Math.floor(src.height / 2);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let pr = 0, pg = 0, pb = 0, pa = 0;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const i = ((y * 2 + dy) * src.width + (x * 2 + dx)) * src.channels;
          const a = src.channels === 4 ? (src.pixels[i + 3] ?? 0) : 255;
          pr += (src.pixels[i] ?? 0) * a;
          pg += (src.pixels[i + 1] ?? 0) * a;
          pb += (src.pixels[i + 2] ?? 0) * a;
          pa += a;
        }
      }
      const p = (y * w + x) * 4;
      const avgA = Math.round(pa / 4);
      out[p + 3] = avgA;
      if (pa > 0) {
        out[p] = Math.min(255, Math.round(pr / pa));
        out[p + 1] = Math.min(255, Math.round(pg / pa));
        out[p + 2] = Math.min(255, Math.round(pb / pa));
      }
    }
  }
  return { w, h, rgba: out };
}

function makePerfRule(w: number, h: number): Uint8Array {
  const buf = makeBuf(w, h, C.cream);
  rect(buf, w, h, 0, 0, 1, h, C.ink);
  rect(buf, w, h, w - 1, 0, 1, h, C.ink);
  for (let x = 2; x < w - 2; x++) {
    if ((x - 2) % 10 < 6) { px(buf, w, h, x, 1, C.ink); px(buf, w, h, x, 2, C.muted); }
  }
  return buf;
}

function makeCatBtnStrip(): Uint8Array {
  const fw = 128, h = 30, w = fw * 4;
  const buf = makeBuf(w, h);
  const frames: Array<{ fill: Rgba; rule: Rgba }> = [
    { fill: C.catBg, rule: C.ink },
    { fill: C.catHover, rule: C.ink },
    { fill: C.catPress, rule: C.ink },
    { fill: C.catDis, rule: C.ledger },
  ];
  frames.forEach((f, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, f.fill);
    rect(buf, w, h, ox, 0, fw, 1, f.rule);
    rect(buf, w, h, ox, h - 1, fw, 1, f.rule);
  });
  return buf;
}

function makeRowBtnStrip(): Uint8Array {
  const fw = 128, h = 30, w = fw * 4;
  const buf = makeBuf(w, h);
  const frames: Array<{ fill: Rgba; bot: Rgba; box?: Rgba; tick?: Rgba }> = [
    { fill: C.mint, bot: C.ledger },
    { fill: C.rowHover, bot: C.ink, tick: C.red },
    { fill: C.rowPress, bot: C.ink, box: C.ink },
    { fill: C.mint, bot: C.ledger },
  ];
  frames.forEach((f, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, f.fill);
    if (f.box) strokeBox(buf, w, h, ox, 0, fw, h, f.box);
    else rect(buf, w, h, ox, h - 1, fw, 1, f.bot);
    if (f.tick) rect(buf, w, h, ox, 1, 2, h - 2, f.tick);
  });
  return buf;
}

function drawBtnGlyph(buf: Uint8Array, w: number, h: number, ox: number, kind: 'settings' | 'mode' | 'pin', c: Rgba): void {
  if (kind === 'settings') {
    for (const [y, kx] of [[6, 7], [10, 12], [14, 9]] as const) {
      rect(buf, w, h, ox + 5, y, 12, 2, c);
      rect(buf, w, h, ox + kx, y - 1, 2, 4, c);
    }
  } else if (kind === 'mode') {
    for (let i = 0; i < 4; i++) {
      rect(buf, w, h, ox + 7 - i, 10 - i, 1, 1 + i * 2, c);
      rect(buf, w, h, ox + 14 + i, 10 - i, 1, 1 + i * 2, c);
    }
    rect(buf, w, h, ox + 9, 10, 4, 2, c);
  } else {
    rect(buf, w, h, ox + 8, 5, 6, 2, c);
    rect(buf, w, h, ox + 9, 7, 4, 4, c);
    rect(buf, w, h, ox + 6, 11, 10, 2, c);
    rect(buf, w, h, ox + 10, 13, 2, 5, c);
  }
}

function makeCtrlBtnStrip(kind: 'settings' | 'mode' | 'pin' | 'pin_active'): Uint8Array {
  const fw = 22, h = 22, w = fw * 4;
  const buf = makeBuf(w, h);
  const active = kind === 'pin_active';
  const frames: Array<{ fill: Rgba; border: Rgba; glyph: Rgba }> = [
    { fill: active ? C.red : C.cream, border: C.ink, glyph: active ? C.cream : C.ink },
    { fill: active ? C.redHover : C.ink, border: C.ink, glyph: C.cream },
    { fill: C.pressInk, border: C.ink, glyph: C.cream },
    { fill: C.catBg, border: C.ledger, glyph: C.ledger },
  ];
  frames.forEach((f, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, f.fill);
    strokeBox(buf, w, h, ox, 0, fw, h, f.border);
    drawBtnGlyph(buf, w, h, ox, active ? 'pin' : kind, f.glyph);
  });
  return buf;
}

function makeChevron(dir: 'right' | 'down'): Uint8Array {
  const s = 14;
  const buf = makeBuf(s, s);
  for (let i = 0; i <= 4; i++) {
    if (dir === 'right') rect(buf, s, s, 4 + i, 2 + i, 1, 9 - i * 2, C.ink);
    else rect(buf, s, s, 2 + i, 4 + i, 9 - i * 2, 1, C.ink);
  }
  return buf;
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array): void {
  fs.writeFileSync(path.join(OUT_DIR, name), encodeDdsBgra(w, h, rgba));
  console.log(`[build-slocum-ui] Wrote ${name} (${w}x${h})`);
}

function main(): void {
  const logoArgIdx = process.argv.indexOf('--logo');
  const logoPath = logoArgIdx >= 0 && process.argv[logoArgIdx + 1] ? process.argv[logoArgIdx + 1]! : DEFAULT_LOGO;
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const logoOut = path.join(OUT_DIR, 'fo_slocum_logo.dds');
  if (fs.existsSync(logoPath)) {
    const logo = downsamplePremul2x2(logoPath);
    writeDds('fo_slocum_logo.dds', logo.w, logo.h, logo.rgba);
  } else if (fs.existsSync(logoOut)) {
    console.log(`[build-slocum-ui] Logo PNG not found at ${logoPath}; keeping existing fo_slocum_logo.dds`);
  } else {
    throw new Error(`Logo source PNG missing at ${logoPath}`);
  }

  writeDds('fo_slocum_perf_rule.dds', 414, 6, makePerfRule(414, 6));
  const hdr = makeBuf(64, 64, C.cream);
  rect(hdr, 64, 64, 0, 0, 1, 64, C.ink); rect(hdr, 64, 64, 63, 0, 1, 64, C.ink);
  writeDds('fo_slocum_header_bg.dds', 64, 64, hdr);

  const body = makeBuf(64, 64, C.mint);
  rect(body, 64, 64, 0, 0, 1, 64, C.ink); rect(body, 64, 64, 63, 0, 1, 64, C.ink); rect(body, 64, 64, 0, 63, 64, 1, C.ink);
  writeDds('fo_slocum_pad_body.dds', 64, 64, body);

  const catHdr = makeBuf(64, 30, C.catBg);
  rect(catHdr, 64, 30, 0, 0, 64, 1, C.ink); rect(catHdr, 64, 30, 0, 29, 64, 1, C.ink);
  writeDds('fo_slocum_cat_hdr.dds', 64, 30, catHdr);

  const ruleRed = makeBuf(414, 2, C.cream);
  rect(ruleRed, 414, 2, 0, 0, 414, 1, C.red);
  writeDds('fo_slocum_rule_red.dds', 414, 2, ruleRed);
  writeDds('fo_slocum_rule_ink.dds', 414, 1, makeBuf(414, 1, C.ink));
  writeDds('fo_slocum_rule_ledger.dds', 414, 1, makeBuf(414, 1, C.ledger));
  writeDds('fo_slocum_rule_ledger_v.dds', 1, 32, makeBuf(1, 32, C.ledgerV));
  writeDds('fo_slocum_bar_track.dds', 64, 4, makeBuf(64, 4, C.barTrack));
  writeDds('fo_slocum_bar_ink.dds', 64, 4, makeBuf(64, 4, C.ink));
  writeDds('fo_slocum_bar_red.dds', 64, 4, makeBuf(64, 4, C.red));

  writeDds('fo_slocum_cat_btn.dds', 512, 30, makeCatBtnStrip());
  writeDds('fo_slocum_row_btn.dds', 512, 30, makeRowBtnStrip());
  const slot = makeBuf(30, 30, C.catBg);
  rect(slot, 30, 30, 0, 0, 1, 30, C.ledger); rect(slot, 30, 30, 0, 29, 30, 1, C.ledger);
  writeDds('fo_slocum_icon_slot.dds', 30, 30, slot);

  const cnt = makeBuf(32, 22, C.mint); strokeBox(cnt, 32, 22, 0, 0, 32, 22, C.muted);
  writeDds('fo_slocum_count_box.dds', 32, 22, cnt);

  writeDds('fo_slocum_btn_settings.dds', 88, 22, makeCtrlBtnStrip('settings'));
  writeDds('fo_slocum_btn_mode.dds', 88, 22, makeCtrlBtnStrip('mode'));
  writeDds('fo_slocum_btn_pin.dds', 88, 22, makeCtrlBtnStrip('pin'));
  writeDds('fo_slocum_btn_pin_active.dds', 88, 22, makeCtrlBtnStrip('pin_active'));
  writeDds('fo_slocum_chevron_right.dds', 14, 14, makeChevron('right'));
  writeDds('fo_slocum_chevron_down.dds', 14, 14, makeChevron('down'));

  const sTrack = makeBuf(8, 32, C.catBg);
  rect(sTrack, 8, 32, 0, 0, 1, 32, C.ledger); rect(sTrack, 8, 32, 7, 0, 1, 32, C.ledger);
  writeDds('fo_slocum_scroll_track.dds', 8, 32, sTrack);
  const sThumb = makeBuf(16, 24);
  rect(sThumb, 16, 24, 1, 0, 6, 24, C.muted); rect(sThumb, 16, 24, 9, 0, 6, 24, C.ink);
  writeDds('fo_slocum_scroll_thumb.dds', 16, 24, sThumb);
}

main();
