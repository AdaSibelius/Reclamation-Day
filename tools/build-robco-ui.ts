import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');

function setPx(buf: Uint8Array, w: number, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  const p = (y * w + x) * 4;
  buf[p] = r;
  buf[p + 1] = g;
  buf[p + 2] = b;
  buf[p + 3] = a;
}

function makeTerminalInner(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.86 : 1.0;
    for (let x = 0; x < w; x++) {
      const dEdge = Math.min(x, w - 1 - x, y, h - 1 - y);
      const rivet =
        (x >= 9 && x <= 12 && y >= 9 && y <= 12) ||
        (x >= w - 13 && x <= w - 10 && y >= 9 && y <= 12) ||
        (x >= 9 && x <= 12 && y >= h - 13 && y <= h - 10) ||
        (x >= w - 13 && x <= w - 10 && y >= h - 13 && y <= h - 10);
      if (dEdge < 2) setPx(rgba, w, x, y, 16, 26, 20);
      else if (dEdge < 6) setPx(rgba, w, x, y, 36, 54, 42);
      else if (dEdge < 8) setPx(rgba, w, x, y, 56, 212, 110);
      else if (dEdge === 8) setPx(rgba, w, x, y, 14, 42, 24);
      else if (rivet) setPx(rgba, w, x, y, 74, 148, 96);
      else setPx(rgba, w, x, y, Math.round(6 * scan), Math.round(16 * scan), Math.round(10 * scan), 252);
    }
  }
  return rgba;
}

function makeHeaderBar(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.88 : 1.0;
    for (let x = 0; x < w; x++) {
      const dX = Math.min(x, w - 1 - x);
      const dY = Math.min(y, h - 1 - y);
      const dEdge = Math.min(dX, dY);
      const leftLed = x >= 14 && x <= 22 && y >= 21 && y <= 31;
      const rightLed = x >= w - 23 && x <= w - 15 && y >= 21 && y <= 31;
      if (dEdge < 2) setPx(rgba, w, x, y, 18, 28, 22);
      else if (dEdge < 5) setPx(rgba, w, x, y, 38, 62, 46);
      else if (dEdge < 7) setPx(rgba, w, x, y, 68, 228, 122);
      else if (leftLed || rightLed) setPx(rgba, w, x, y, 88, 255, 144);
      else setPx(rgba, w, x, y, Math.round(8 * scan), Math.round(24 * scan), Math.round(14 * scan), 252);
    }
  }
  return rgba;
}

function makeCrtFrame(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dX = Math.min(x, w - 1 - x);
      const dY = Math.min(y, h - 1 - y);
      const dEdge = Math.min(dX, dY);
      const cornerReticle =
        ((dX >= 10 && dX <= 26 && dY >= 10 && dY <= 11) || (dY >= 10 && dY <= 26 && dX >= 10 && dX <= 11));
      if (dEdge < 3) setPx(rgba, w, x, y, 26, 42, 32, 255);
      else if (dEdge < 5) setPx(rgba, w, x, y, 62, 224, 118, 255);
      else if (dEdge < 7) setPx(rgba, w, x, y, 12, 38, 22, 200);
      else if (cornerReticle) setPx(rgba, w, x, y, 86, 248, 142, 185);
      else if (y % 3 === 0) setPx(rgba, w, x, y, 24, 120, 56, 20);
      else setPx(rgba, w, x, y, 0, 0, 0, 0);
    }
  }
  return rgba;
}

function makeDescPanel(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.9 : 1.0;
    for (let x = 0; x < w; x++) {
      const dEdge = Math.min(x, w - 1 - x, y, h - 1 - y);
      if (dEdge < 2) setPx(rgba, w, x, y, 42, 162, 84, 255);
      else if (x >= 4 && x <= 7 && y >= 6 && y <= h - 7) setPx(rgba, w, x, y, 26, 94, 48, 255);
      else setPx(rgba, w, x, y, Math.round(5 * scan), Math.round(13 * scan), Math.round(8 * scan), 250);
    }
  }
  return rgba;
}

function makeOptionButtonStrip(): Uint8Array {
  const frameW = 128;
  const w = frameW * 4;
  const h = 36;
  const rgba = new Uint8Array(w * h * 4);
  const palettes = [
    { bg: [8, 24, 14], border: [46, 184, 92] },
    { bg: [20, 74, 38], border: [96, 255, 152] },
    { bg: [32, 108, 56], border: [148, 255, 186] },
    { bg: [10, 18, 13], border: [26, 68, 40] },
  ];

  for (let f = 0; f < 4; f++) {
    const pal = palettes[f]!;
    for (let y = 0; y < h; y++) {
      const scan = y % 2 === 0 ? 0.9 : 1.0;
      for (let lx = 0; lx < frameW; lx++) {
        const x = f * frameW + lx;
        const dEdge = Math.min(lx, frameW - 1 - lx, y, h - 1 - y);
        if (dEdge === 0) setPx(rgba, w, x, y, 10, 18, 13);
        else if (dEdge <= 2) setPx(rgba, w, x, y, pal.border[0]!, pal.border[1]!, pal.border[2]!);
        else {
          setPx(
            rgba,
            w,
            x,
            y,
            Math.round(pal.bg[0]! * scan),
            Math.round(pal.bg[1]! * scan),
            Math.round(pal.bg[2]! * scan),
            246,
          );
        }
      }
    }
  }
  return rgba;
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array): void {
  const dst = path.join(OUT_DIR, name);
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(dst, dds);
  console.log(`[build-robco-ui] Wrote ${name} (${w}x${h}, ${dds.length} bytes)`);
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeDds('fo_robco_terminal_inner.dds', 580, 440, makeTerminalInner(580, 440));
  writeDds('fo_robco_header_bar.dds', 595, 54, makeHeaderBar(595, 54));
  writeDds('fo_robco_crt_frame.dds', 540, 220, makeCrtFrame(540, 220));
  writeDds('fo_robco_desc_panel.dds', 540, 220, makeDescPanel(540, 220));
  writeDds('fo_robco_option_btn.dds', 512, 36, makeOptionButtonStrip());
}

main();
