import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');

const FONT_5X7: Record<string, number[]> = {
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '-': [0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  ' ': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  '2': [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  '0': [0x0e, 0x13, 0x15, 0x15, 0x19, 0x11, 0x0e],
};

function setPx(buf: Uint8Array, w: number, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  if (x < 0 || y < 0 || x >= w) return;
  const p = (y * w + x) * 4;
  if (p + 3 >= buf.length) return;
  buf[p] = r;
  buf[p + 1] = g;
  buf[p + 2] = b;
  buf[p + 3] = a;
}

function drawRectBevel(
  buf: Uint8Array,
  w: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  fill: [number, number, number],
  hi: [number, number, number],
  sh: [number, number, number],
): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (x === x0 || y === y0) setPx(buf, w, x, y, hi[0], hi[1], hi[2]);
      else if (x === x1 || y === y1) setPx(buf, w, x, y, sh[0], sh[1], sh[2]);
      else setPx(buf, w, x, y, fill[0], fill[1], fill[2]);
    }
  }
}

function makePipBoyChassis(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  const rad = 22;
  const gx0 = 49;
  const gx1 = w - 50;
  const gy0 = 49;
  const gy1 = h - 50;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = x < rad ? rad : x > w - 1 - rad ? w - 1 - rad : x;
      const cy = y < rad ? rad : y > h - 1 - rad ? h - 1 - rad : y;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > rad) {
        setPx(rgba, w, x, y, 0, 0, 0, 0);
        continue;
      }

      if (x >= gx0 && x <= gx1 && y >= gy0 && y <= gy1) {
        const dIn = Math.min(x - gx0, gx1 - x, y - gy0, gy1 - y);
        if (dIn < 6) setPx(rgba, w, x, y, 18, 22, 19);
        else if (dIn < 9) setPx(rgba, w, x, y, 7, 11, 8);
        else setPx(rgba, w, x, y, 5, 12, 7);
        continue;
      }

      const dOut = rad - dist;
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const isTopLeft = x + y < (w + h) * 0.5 && (dx < 5 || dy < 5);
      const seam = dx === 44 || dy === 44;

      if (dOut < 2.2) {
        setPx(rgba, w, x, y, 18, 22, 19);
      } else if (dOut < 4.5 || isTopLeft) {
        const hi = x < w * 0.55 || y < h * 0.45;
        setPx(rgba, w, x, y, hi ? 78 : 26, hi ? 89 : 31, hi ? 76 : 26);
      } else if (seam) {
        setPx(rgba, w, x, y, 26, 31, 26);
      } else {
        setPx(rgba, w, x, y, 53, 61, 52);
      }

      // 4 recessed corner hex bolts centered at (24, 24)
      for (const [bx, by] of [[24, 24], [w - 25, 24], [24, h - 25], [w - 25, h - 25]] as const) {
        const bd = Math.hypot(x - bx, y - by);
        if (bd <= 10.5) {
          if (bd > 8.5) setPx(rgba, w, x, y, 24, 29, 24);
          else if (bd > 6.5) setPx(rgba, w, x, y, x < bx ? 84 : 32, x < bx ? 95 : 38, x < bx ? 82 : 32);
          else if (Math.abs(x - y - (bx - by)) <= 1.2) setPx(rgba, w, x, y, 16, 20, 17);
          else setPx(rgba, w, x, y, 68, 78, 66);
        }
      }
    }
  }
  return rgba;
}

function makeTopModule(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  drawRectBevel(rgba, w, 2, 2, w - 3, h - 3, [46, 54, 45], [78, 89, 76], [24, 29, 24]);

  // Speaker grille louver (x=14..148, y=9..32)
  drawRectBevel(rgba, w, 14, 9, 148, 32, [28, 33, 28], [20, 24, 20], [72, 82, 70]);
  for (let row = 0; row < 4; row++) {
    const sy = 12 + row * 5;
    for (let x = 20; x <= 142; x++) {
      setPx(rgba, w, x, sy, 10, 13, 10);
      setPx(rgba, w, x, sy + 1, 12, 16, 12);
      setPx(rgba, w, x, sy + 2, 66, 76, 64);
    }
  }

  // Amber-red power LED (#E04F26) at x=170, y=21
  for (let y = 11; y <= 31; y++) {
    for (let x = 160; x <= 180; x++) {
      const d = Math.hypot(x - 170, y - 21);
      if (d > 8.5) continue;
      if (d > 6.2) setPx(rgba, w, x, y, 24, 29, 24);
      else if (d > 4.5) setPx(rgba, w, x, y, 110, 36, 16);
      else if (x < 169 && y < 20) setPx(rgba, w, x, y, 255, 148, 102);
      else setPx(rgba, w, x, y, 224, 79, 38);
    }
  }

  // Stamped PIP-BOY 2000 badge (x=196..364, y=9..32)
  drawRectBevel(rgba, w, 196, 9, 364, 32, [34, 40, 34], [78, 89, 76], [18, 22, 19]);
  const text = 'PIP-BOY 2000';
  let curX = 212;
  for (const ch of text) {
    const rows = FONT_5X7[ch] ?? FONT_5X7[' ']!;
    for (let r = 0; r < 7; r++) {
      const mask = rows[r] ?? 0;
      for (let c = 0; c < 5; c++) {
        if ((mask >> (4 - c)) & 1) {
          const px = curX + c * 2;
          const py = 14 + r * 2;
          setPx(rgba, w, px + 1, py + 1, 18, 22, 19);
          setPx(rgba, w, px, py, 168, 182, 165);
          setPx(rgba, w, px + 1, py, 168, 182, 165);
          setPx(rgba, w, px, py + 1, 148, 162, 145);
        }
      }
    }
    curX += ch === ' ' ? 8 : 12;
  }
  return rgba;
}

function makeControlModule(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  drawRectBevel(rgba, w, 2, 2, w - 3, h - 3, [46, 54, 45], [78, 89, 76], [24, 29, 24]);

  // Two knurled rotary dials
  for (const [cx, ang] of [[28, -0.7], [74, 0.5]] as const) {
    for (let y = 4; y <= 35; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const d = Math.hypot(x - cx, y - 20);
        if (d > 15) continue;
        if (d > 13) setPx(rgba, w, x, y, 20, 24, 20);
        else if (d > 10.5) setPx(rgba, w, x, y, y < 20 ? 82 : 34, y < 20 ? 92 : 40, y < 20 ? 80 : 34);
        else {
          const ridge = Math.abs(Math.sin(Math.atan2(y - 20, x - cx) * 8)) > 0.7 ? 12 : 0;
          setPx(rgba, w, x, y, 48 + ridge, 56 + ridge, 47 + ridge);
        }
      }
    }
    for (let t = 2; t <= 10; t++) {
      setPx(rgba, w, Math.round(cx + Math.cos(ang) * t), Math.round(20 + Math.sin(ang) * t), 224, 150, 96);
    }
  }

  // Three square tactile push-buttons
  const buttons: Array<[number, [number, number, number]]> = [
    [116, [72, 82, 70]],
    [154, [168, 66, 34]],
    [192, [64, 76, 62]],
  ];
  for (const [bx, cap] of buttons) {
    drawRectBevel(rgba, w, bx, 8, bx + 26, 31, [20, 24, 20], [14, 17, 14], [64, 74, 62]);
    drawRectBevel(rgba, w, bx + 3, 11, bx + 23, 28, cap, [Math.min(255, cap[0] + 34), Math.min(255, cap[1] + 34), Math.min(255, cap[2] + 34)], [24, 28, 24]);
  }
  return rgba;
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array): void {
  const dst = path.join(OUT_DIR, name);
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(dst, dds);
  console.log(`[build-pipboy-ui] Wrote ${name} (${w}x${h}, ${dds.length} bytes)`);
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeDds('fo_pipboy2000_chassis.dds', 680, 520, makePipBoyChassis(680, 520));
  writeDds('fo_pipboy2000_top_module.dds', 380, 42, makeTopModule(380, 42));
  writeDds('fo_pipboy2000_controls.dds', 236, 40, makeControlModule(236, 40));
}

main();
