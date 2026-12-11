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
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const dEdge = Math.min(dx, dy);
      const inCornerPlate = dx < 24 && dy < 24 && dx + dy < 36;
      const onRivetRing =
        Math.abs(dx - 10) <= 2 && Math.abs(dy - 10) <= 2 && !(Math.abs(dx - 10) === 2 && Math.abs(dy - 10) === 2);

      if (dEdge < 2) {
        setPx(rgba, w, x, y, 10, 14, 12);
      } else if (dEdge < 14 || inCornerPlate) {
        const grain = ((x + y * 3) % 5 === 0 ? 4 : 0) - (dx < 4 || dy < 4 ? 4 : 0);
        if (onRivetRing) {
          const isHighlight = dx <= 10 && dy <= 10;
          setPx(rgba, w, x, y, isHighlight ? 64 : 14, isHighlight ? 80 : 20, isHighlight ? 72 : 17);
        } else if (dEdge === 13 || (inCornerPlate && dx + dy === 35)) {
          setPx(rgba, w, x, y, 46, 58, 52);
        } else {
          setPx(rgba, w, x, y, 24 + grain, 31 + grain, 28 + grain);
        }
      } else if (dEdge < 16) {
        setPx(rgba, w, x, y, 9, 17, 12);
      } else if (dEdge === 16) {
        setPx(rgba, w, x, y, 17, 138, 56);
      } else {
        setPx(rgba, w, x, y, Math.round(5 * scan), Math.round(12 * scan), Math.round(7 * scan), 252);
      }
    }
  }
  return rgba;
}

function makeHeaderBar(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.86 : 1.0;
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const topY = y;
      const botY = h - 1 - y;
      const inOuterSteel = dx < 12 || topY < 6 || botY < 2;
      const rivet =
        (dx >= 7 && dx <= 10 && topY >= 8 && topY <= 11) ||
        (dx >= 7 && dx <= 10 && botY >= 5 && botY <= 8);

      if (dx < 2 || topY < 2 || botY === 0) {
        setPx(rgba, w, x, y, 10, 14, 12);
      } else if (inOuterSteel) {
        const grain = (x + y * 3) % 5 === 0 ? 4 : 0;
        if (rivet) setPx(rgba, w, x, y, 64, 80, 72);
        else if (dx === 11 || topY === 5 || botY === 1) setPx(rgba, w, x, y, 46, 58, 52);
        else setPx(rgba, w, x, y, 24 + grain, 31 + grain, 28 + grain);
      } else if (dx <= 14 || topY <= 7 || botY <= 3) {
        setPx(rgba, w, x, y, 24, 255, 98);
      } else if (dx === 15 || topY === 8 || botY === 4) {
        setPx(rgba, w, x, y, 17, 138, 56);
      } else {
        setPx(rgba, w, x, y, Math.round(13 * scan), Math.round(43 * scan), Math.round(22 * scan), 252);
      }
    }
  }
  return rgba;
}

function makeStatusPip(size: number): Uint8Array {
  const rgba = new Uint8Array(size * size * 4);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r2 = (x - c) * (x - c) + (y - c) * (y - c);
      if (r2 > 76) setPx(rgba, size, x, y, 0, 0, 0, 0);
      else if (r2 > 54) setPx(rgba, size, x, y, 24, 31, 28, 255);
      else if (r2 > 38) setPx(rgba, size, x, y, 46, 58, 52, 255);
      else if (r2 > 22) setPx(rgba, size, x, y, 17, 138, 56, 255);
      else if (x - c < -0.5 && y - c < -0.5) setPx(rgba, size, x, y, 200, 247, 212, 255);
      else setPx(rgba, size, x, y, 24, 255, 98, 255);
    }
  }
  return rgba;
}

function makeCrtFrame(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const dy = Math.min(y, h - 1 - y);
      const dEdge = Math.min(dx, dy);
      const bracket =
        (dx >= 9 && dx <= 25 && dy >= 9 && dy <= 10) || (dy >= 9 && dy <= 25 && dx >= 9 && dx <= 10);

      if (dEdge < 3) setPx(rgba, w, x, y, 24, 31, 28, 255);
      else if (dEdge === 3) {
        const hi = x < w / 2 && y < h / 2;
        setPx(rgba, w, x, y, hi ? 10 : 46, hi ? 15 : 58, hi ? 12 : 52, 255);
      } else if (dEdge <= 5) setPx(rgba, w, x, y, 17, 138, 56, 255);
      else if (dEdge === 6) setPx(rgba, w, x, y, 24, 255, 98, 230);
      else if (dEdge <= 8) setPx(rgba, w, x, y, 5, 12, 7, 175);
      else if (bracket) setPx(rgba, w, x, y, 24, 255, 98, 215);
      else if (y % 3 === 0) setPx(rgba, w, x, y, 24, 255, 98, 12);
      else setPx(rgba, w, x, y, 0, 0, 0, 0);
    }
  }
  return rgba;
}

function makeDescPanel(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const scan = y % 2 === 0 ? 0.9 : 1.0;
    const grad = 1 - Math.abs(y / (h - 1) - 0.5) * 0.28;
    const botY = h - 1 - y;
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - 1 - x);
      const tick = (dx >= 5 && dx <= 12 && y === 4) || (y >= 4 && y <= 11 && dx === 5);

      // Integrated bottom hazard-stripe divider (y = h-13 .. h-3)
      if (botY >= 2 && botY <= 12) {
        const endCap = x < 16 || x >= w - 16;
        if (botY === 2 || botY === 12) setPx(rgba, w, x, y, 17, 138, 56, 255);
        else if (botY === 3 || botY === 11) setPx(rgba, w, x, y, 46, 58, 52, 255);
        else if (endCap) {
          const tip = x < 6 || x >= w - 6;
          setPx(rgba, w, x, y, tip ? 24 : 17, tip ? 255 : 138, tip ? 98 : 56, 255);
        } else {
          const stripe = ((x + y) % 14) < 7;
          setPx(rgba, w, x, y, stripe ? 17 : 8, stripe ? 138 : 20, stripe ? 56 : 12, 255);
        }
      } else if (dx === 0 || y === 0 || botY < 2) {
        setPx(rgba, w, x, y, 8, 13, 10, 255);
      } else if (dx <= 2 || y <= 2) {
        const hi = x >= w - 3;
        setPx(rgba, w, x, y, hi ? 46 : 16, hi ? 58 : 24, hi ? 52 : 19, 255);
      } else if (dx === 3 || y === 3) {
        setPx(rgba, w, x, y, 17, 138, 56, 255);
      } else if (tick) {
        setPx(rgba, w, x, y, 24, 255, 98, 220);
      } else {
        setPx(
          rgba,
          w,
          x,
          y,
          Math.round(10 * grad * scan),
          Math.round(26 * grad * scan),
          Math.round(15 * grad * scan),
          250,
        );
      }
    }
  }
  return rgba;
}

function makeOptionButtonStrip(): Uint8Array {
  const frameW = 128;
  const w = frameW * 4;
  const h = 38;
  const rgba = new Uint8Array(w * h * 4);
  const states = [
    { bg: [11, 36, 19], border: [17, 138, 56], leftBar: [24, 255, 98], barW: 3, alpha: 242 },
    { bg: [20, 66, 35], border: [24, 255, 98], leftBar: [24, 255, 98], barW: 4, alpha: 252 },
    { bg: [30, 99, 53], border: [200, 247, 212], leftBar: [200, 247, 212], barW: 4, alpha: 255 },
    { bg: [7, 19, 11], border: [24, 41, 30], leftBar: [17, 138, 56], barW: 3, alpha: 225 },
  ];

  for (let f = 0; f < 4; f++) {
    const st = states[f]!;
    for (let y = 0; y < h; y++) {
      const scan = y % 2 === 0 ? 0.92 : 1.0;
      for (let lx = 0; lx < frameW; lx++) {
        const x = f * frameW + lx;
        const onOuterBorder = lx === 0 || lx === frameW - 1 || y === 0 || y === h - 1;
        const onLeftAccent = lx >= 1 && lx <= st.barW && y >= 1 && y <= h - 2;
        if (onLeftAccent) setPx(rgba, w, x, y, st.leftBar[0]!, st.leftBar[1]!, st.leftBar[2]!, 255);
        else if (onOuterBorder || (f === 1 && (lx === frameW - 2 || y === 1 || y === h - 2))) {
          setPx(rgba, w, x, y, st.border[0]!, st.border[1]!, st.border[2]!, 255);
        } else {
          setPx(
            rgba,
            w,
            x,
            y,
            Math.round(st.bg[0]! * scan),
            Math.round(st.bg[1]! * scan),
            Math.round(st.bg[2]! * scan),
            st.alpha,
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
  writeDds('fo_robco_terminal_inner.dds', 590, 480, makeTerminalInner(590, 480));
  writeDds('fo_robco_header_bar.dds', 590, 48, makeHeaderBar(590, 48));
  writeDds('fo_robco_status_pip.dds', 18, 18, makeStatusPip(18));
  writeDds('fo_robco_crt_frame.dds', 540, 220, makeCrtFrame(540, 220));
  writeDds('fo_robco_desc_panel.dds', 540, 200, makeDescPanel(540, 200));
  writeDds('fo_robco_option_btn.dds', 512, 38, makeOptionButtonStrip());
}

main();
