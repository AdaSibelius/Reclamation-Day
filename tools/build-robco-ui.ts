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

function makeContinuousCrtBezel(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.86 : 1.0;
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const dEdge = Math.min(dx, dy);
      const inCornerPlate = dx < 24 && dy < 24 && dx + dy < 36;
      const rivet =
        Math.abs(dx - 10) <= 2 && Math.abs(dy - 10) <= 2 && !(Math.abs(dx - 10) === 2 && Math.abs(dy - 10) === 2);

      if (dEdge < 2) {
        setPx(rgba, w, x, y, 11, 16, 13);
      } else if (dEdge < 14 || inCornerPlate) {
        const grain = ((x + y * 3) % 5 === 0 ? 3 : 0) - (dx < 4 || dy < 4 ? 3 : 0);
        if (rivet) {
          const hi = dx <= 10 && dy <= 10;
          setPx(rgba, w, x, y, hi ? 64 : 15, hi ? 78 : 20, hi ? 71 : 18);
        } else if (dEdge === 13 || (inCornerPlate && dx + dy === 35)) {
          setPx(rgba, w, x, y, 46, 58, 52);
        } else {
          setPx(rgba, w, x, y, 28 + grain, 36 + grain, 32 + grain);
        }
      } else if (dEdge < 17) {
        setPx(rgba, w, x, y, 8, 12, 10);
      } else {
        setPx(rgba, w, x, y, Math.round(5 * scan), Math.round(12 * scan), Math.round(7 * scan), 255);
      }
    }
  }
  return rgba;
}

function makeTerminalRule(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (y === 0) {
        const isTick = x < 16 || x >= w - 16;
        setPx(rgba, w, x, y, isTick ? 24 : 17, isTick ? 255 : 138, isTick ? 98 : 56, 255);
      } else {
        setPx(rgba, w, x, y, 8, 22, 13, 180);
      }
    }
  }
  return rgba;
}

function makeInvertedOptionStrip(): Uint8Array {
  const frameW = 128;
  const w = frameW * 4;
  const h = 32;
  const rgba = new Uint8Array(w * h * 4);

  for (let f = 0; f < 4; f++) {
    for (let y = 0; y < h; y++) {
      for (let lx = 0; lx < frameW; lx++) {
        const x = f * frameW + lx;
        if (f === 0 || f === 3) {
          setPx(rgba, w, x, y, 5, 12, 7, 0);
        } else if (f === 1) {
          setPx(rgba, w, x, y, 24, 255, 98, 255);
        } else {
          setPx(rgba, w, x, y, 200, 247, 212, 255);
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
  writeDds('fo_robco_terminal_inner.dds', 620, 480, makeContinuousCrtBezel(620, 480));
  writeDds('fo_robco_rule.dds', 560, 2, makeTerminalRule(560, 2));
  writeDds('fo_robco_option_btn.dds', 512, 32, makeInvertedOptionStrip());
}

main();
