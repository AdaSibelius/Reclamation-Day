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
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const dEdge = Math.min(dx, dy);
      const inCornerPlate = dx < 22 && dy < 22 && dx + dy < 32;
      const rivet =
        Math.abs(dx - 9) <= 1 && Math.abs(dy - 9) <= 1;

      if (dEdge < 2) {
        setPx(rgba, w, x, y, 11, 16, 13);
      } else if (dEdge < 12 || inCornerPlate) {
        if (rivet) {
          const hi = dx <= 9 && dy <= 9;
          setPx(rgba, w, x, y, hi ? 64 : 15, hi ? 78 : 20, hi ? 71 : 18);
        } else if (dEdge === 11 || (inCornerPlate && dx + dy === 31)) {
          setPx(rgba, w, x, y, 46, 58, 52);
        } else {
          setPx(rgba, w, x, y, 28, 36, 32);
        }
      } else if (dEdge === 12) {
        setPx(rgba, w, x, y, 9, 14, 11);
      } else {
        setPx(rgba, w, x, y, 5, 12, 7, 255);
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

function makeQuestHudBackdrop(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  const arm = 18;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const onBracket =
        (dx <= 1 && dy < arm) || (dy <= 1 && dx < arm);
      const onOuterHairline = dx === 0 || dy === 0;
      if (onBracket) {
        setPx(rgba, w, x, y, 24, 255, 98, 255);
      } else if (onOuterHairline) {
        setPx(rgba, w, x, y, 17, 138, 56, 115);
      } else {
        setPx(rgba, w, x, y, 6, 14, 9, 235);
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
  writeDds('fo_quest_hud_bg.dds', 320, 200, makeQuestHudBackdrop(320, 200));
}

main();
