import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { cropAndResizeRgba, decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');
const BADGE_SRC =
  '/Users/emmett/.gemini/antigravity/brain/465b100d-64f8-46e9-8182-0abc95421aea/.user_uploaded/media_1797039323522_e1bd79df.jpg';

function setPx(buf: Uint8Array, w: number, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  if (x < 0 || y < 0 || x >= w) return;
  const p = (y * w + x) * 4;
  if (p + 3 >= buf.length) return;
  buf[p] = r;
  buf[p + 1] = g;
  buf[p + 2] = b;
  buf[p + 3] = a;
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
  // Classic Pip-Boy 2000 recessed analog mechanical roller/odometer drum housing (#141714)
  const rgba = makeFlatBevelBox(w, h, 4, [12, 14, 12], [14, 17, 14], [59, 67, 58], [20, 23, 20], [20, 23, 20]);
  // Right drum aperture (x = 28..w-5, y = 4..h-5) with cylindrical vertical roller shading
  const innerTop = 4;
  const innerBot = h - 5;
  const innerSpan = Math.max(1, innerBot - innerTop);
  for (let y = innerTop; y <= innerBot; y++) {
    const t = (y - innerTop) / innerSpan;
    const cyl = Math.sin(Math.PI * t);
    const r = Math.round(12 + cyl * 25);
    const g = Math.round(15 + cyl * 27);
    const b = Math.round(12 + cyl * 25);
    for (let x = 28; x <= w - 5; x++) {
      setPx(rgba, w, x, y, r, g, b);
    }
  }
  // Vertical mechanical drum slot dividers every 24px inside aperture
  for (let x = 52; x < w - 8; x += 24) {
    for (let y = innerTop; y <= innerBot; y++) {
      setPx(rgba, w, x, y, 11, 13, 11);
      setPx(rgba, w, x + 1, y, 45, 51, 45);
    }
  }
  // 2px dark divider wall separating amber bell compartment from mechanical drums
  for (let y = innerTop; y <= innerBot; y++) {
    setPx(rgba, w, 26, y, 12, 14, 12);
    setPx(rgba, w, 27, y, 12, 14, 12);
  }
  // Crisp flat amber bell icon centered vertically in left compartment (x = 4..25, y = 10..26)
  for (let y = 11; y <= 24; y++) {
    const hw = y < 14 ? 3 : y < 22 ? 5 : y === 23 ? 7 : 0;
    for (let x = 15 - hw; x <= 15 + hw; x++) setPx(rgba, w, x, y, 217, 138, 43);
  }
  for (let x = 13; x <= 17; x++) setPx(rgba, w, x, 25, 217, 138, 43);
  setPx(rgba, w, 15, 10, 217, 138, 43);
  return rgba;
}

function makeTelemetryWell(w: number, h: number): Uint8Array {
  return makeFlatBevelBox(w, h, 4, [20, 24, 20], [24, 29, 24], [74, 84, 72], [28, 33, 28], [5, 12, 7]);
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array): void {
  const dst = path.join(OUT_DIR, name);
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(dst, dds);
  console.log(`[build-pipboy-ui] Wrote ${name} (${w}x${h}, ${dds.length} bytes)`);
}

function writeAttachedBadgeDds(): void {
  if (!fs.existsSync(BADGE_SRC)) {
    throw new Error(`Missing attached Pip-Boy 2000 badge image: ${BADGE_SRC}`);
  }
  const tmpPng = '/tmp/fo_pipboy_badge_tmp.png';
  try {
    execFileSync('sips', ['-s', 'format', 'png', BADGE_SRC, '--out', tmpPng], { stdio: 'pipe' });
    const src = decodePng(tmpPng);
    // Exact 4:3 (360x270) 2x scale for crisp 180x135 display without stretching or clipping.
    const rgba = cropAndResizeRgba(src, 0, 0, src.width, src.height, 360, 270);
    writeDds('fo_pipboy_badge.dds', 360, 270, rgba);
  } finally {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeDds('fo_pipboy_crt_frame.dds', 600, 480, makeCrtFrame(600, 480));
  writeDds('fo_pipboy_panel.dds', 196, 160, makeFlatBevelBox(196, 160, 4, [20, 24, 20], [74, 84, 72], [24, 29, 24], [51, 59, 50], [36, 43, 36]));
  writeDds('fo_pipboy_counter.dds', 180, 36, makeCounterBar(180, 36));
  writeDds('fo_pipboy_telemetry.dds', 180, 116, makeTelemetryWell(180, 116));
  writeAttachedBadgeDds();
}

main();
