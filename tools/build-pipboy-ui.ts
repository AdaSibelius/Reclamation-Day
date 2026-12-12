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

function drawText(buf: Uint8Array, w: number, text: string, startX: number, startY: number, scale: number, col: [number, number, number]): void {
  let cx = startX;
  for (const ch of text) {
    const rows = FONT_5X7[ch] ?? FONT_5X7[' ']!;
    for (let r = 0; r < 7; r++) {
      const mask = rows[r] ?? 0;
      for (let c = 0; c < 5; c++) {
        if ((mask >> (4 - c)) & 1) {
          for (let sy = 0; sy < scale; sy++) {
            for (let sx = 0; sx < scale; sx++) {
              setPx(buf, w, cx + c * scale + sx, startY + r * scale + sy, col[0], col[1], col[2]);
            }
          }
        }
      }
    }
    cx += (ch === ' ' ? 4 : 6) * scale;
  }
}

function makeFlatBevelBox(
  w: number,
  h: number,
  rim: number,
  outer: [number, number, number],
  hi: [number, number, number],
  sh: [number, number, number],
  face: [number, number, number],
  innerFill: [number, number, number],
): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const d = Math.min(dx, dy);
      if (d < 2) setPx(rgba, w, x, y, outer[0], outer[1], outer[2]);
      else if (d < 4) {
        const isHi = x === dx || y === dy;
        const c = isHi ? hi : sh;
        setPx(rgba, w, x, y, c[0], c[1], c[2]);
      } else if (d < rim) {
        setPx(rgba, w, x, y, face[0], face[1], face[2]);
      } else if (d < rim + 2) {
        setPx(rgba, w, x, y, outer[0], outer[1], outer[2]);
      } else {
        setPx(rgba, w, x, y, innerFill[0], innerFill[1], innerFill[2]);
      }
    }
  }
  return rgba;
}

function makeCrtFrame(w: number, h: number): Uint8Array {
  const rgba = makeFlatBevelBox(w, h, 16, [20, 24, 20], [74, 84, 72], [24, 29, 24], [51, 59, 50], [5, 12, 7]);
  for (const [rx, ry] of [[8, 8], [w - 9, 8], [8, h - 9], [w - 9, h - 9]] as const) {
    for (let y = ry - 4; y <= ry + 4; y++) {
      for (let x = rx - 4; x <= rx + 4; x++) {
        const d = Math.hypot(x - rx, y - ry);
        if (d <= 3.5) setPx(rgba, w, x, y, d > 2.2 ? 20 : 88, d > 2.2 ? 24 : 99, d > 2.2 ? 20 : 86);
      }
    }
  }
  return rgba;
}

function makeCounterBar(w: number, h: number): Uint8Array {
  const rgba = makeFlatBevelBox(w, h, 4, [17, 21, 18], [58, 66, 56], [14, 17, 14], [28, 33, 28], [22, 27, 22]);
  for (let x = 28; x < w - 8; x += 22) {
    for (let y = 5; y <= 7; y++) setPx(rgba, w, x, y, 38, 45, 38);
    for (let y = h - 8; y <= h - 6; y++) setPx(rgba, w, x, y, 38, 45, 38);
  }
  // Crisp flat amber bell icon on left
  for (let y = 9; y <= 23; y++) {
    const hw = y < 12 ? 3 : y < 20 ? 5 : y === 21 ? 7 : 0;
    for (let x = 15 - hw; x <= 15 + hw; x++) setPx(rgba, w, x, y, 217, 138, 43);
  }
  for (let x = 13; x <= 17; x++) setPx(rgba, w, x, 24, 217, 138, 43);
  setPx(rgba, w, 15, 8, 217, 138, 43);
  return rgba;
}

function makeBadge(w: number, h: number): Uint8Array {
  const rgba = makeFlatBevelBox(w, h, 4, [20, 24, 20], [74, 84, 72], [24, 29, 24], [28, 33, 28], [28, 33, 28]);
  // Clean flat Future Boy portrait emblem (x=9..53, y=7..50)
  for (let y = 7; y <= 50; y++) {
    for (let x = 9; x <= 53; x++) {
      if (x === 9 || x === 53 || y === 7 || y === 50) setPx(rgba, w, x, y, 20, 24, 20);
      else setPx(rgba, w, x, y, 38, 46, 38);
    }
  }
  // Collar shoulders
  for (let y = 37; y <= 49; y++) {
    const span = Math.min(18, 10 + (y - 37));
    for (let x = 31 - span; x <= 31 + span; x++) {
      setPx(rgba, w, x, y, y <= 39 ? 217 : 43, y <= 39 ? 168 : 70, y <= 39 ? 78 : 102);
    }
  }
  // Head oval & hair wave
  for (let y = 13; y <= 38; y++) {
    for (let x = 20; x <= 42; x++) {
      const d = Math.hypot((x - 31) / 10.5, (y - 26) / 12);
      if (d <= 1.0) {
        if (d > 0.86) setPx(rgba, w, x, y, 20, 24, 20);
        else if (y < 21 || (y < 24 && x < 26)) setPx(rgba, w, x, y, 217, 168, 78);
        else setPx(rgba, w, x, y, 230, 194, 156);
      }
    }
  }
  // Crisp eyes & smile
  setPx(rgba, w, 27, 25, 20, 24, 20);
  setPx(rgba, w, 35, 25, 20, 24, 20);
  for (let x = 27; x <= 35; x++) setPx(rgba, w, x, x === 27 || x === 35 ? 31 : 32, 20, 24, 20);

  drawText(rgba, w, 'PIP-BOY', 62, 13, 2, [197, 209, 195]);
  for (let x = 62; x <= 156; x++) setPx(rgba, w, x, 31, 217, 138, 43);
  drawText(rgba, w, '2000', 84, 36, 2, [217, 138, 43]);
  return rgba;
}

function makeVacuumTubes(w: number, h: number): Uint8Array {
  const rgba = makeFlatBevelBox(w, h, 4, [17, 21, 18], [24, 29, 24], [74, 84, 72], [28, 33, 28], [17, 21, 18]);
  // Two flat-shaded warm amber vacuum tube silhouettes
  for (const cx of [54, 114]) {
    for (let y = 16; y <= 66; y++) {
      const topR = y < 32 ? Math.sqrt(Math.max(0, 16 * 16 - (32 - y) * (32 - y))) : 16;
      const hw = Math.round(topR);
      for (let x = cx - hw; x <= cx + hw; x++) {
        if (Math.abs(x - cx) >= hw - 1 || (y < 32 && Math.hypot(x - cx, 32 - y) > 14.5)) {
          setPx(rgba, w, x, y, 118, 72, 20);
        } else if (Math.abs(x - cx) <= 2 && y >= 26 && y <= 58) {
          setPx(rgba, w, x, y, 245, 198, 110);
        } else {
          setPx(rgba, w, x, y, 217, 138, 43);
        }
      }
    }
    for (let y = 67; y <= 78; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        setPx(rgba, w, x, y, x < cx - 15 || x > cx + 15 || y > 76 ? 24 : 74, x < cx - 15 || x > cx + 15 || y > 76 ? 29 : 84, x < cx - 15 || x > cx + 15 || y > 76 ? 24 : 72);
      }
    }
  }
  // Clean 1px diagonal diamond wire-mesh overlay
  for (let y = 6; y < h - 6; y++) {
    for (let x = 6; x < w - 6; x++) {
      if ((x + y) % 14 === 0 || (x - y + 256) % 14 === 0) {
        setPx(rgba, w, x, y, 40, 49, 40, 210);
      }
    }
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
  writeDds('fo_pipboy_crt_frame.dds', 600, 480, makeCrtFrame(600, 480));
  writeDds('fo_pipboy_panel.dds', 184, 160, makeFlatBevelBox(184, 160, 4, [20, 24, 20], [74, 84, 72], [24, 29, 24], [51, 59, 50], [36, 43, 36]));
  writeDds('fo_pipboy_counter.dds', 168, 34, makeCounterBar(168, 34));
  writeDds('fo_pipboy_badge.dds', 168, 58, makeBadge(168, 58));
  writeDds('fo_pipboy_tubes.dds', 168, 92, makeVacuumTubes(168, 92));
}

main();
