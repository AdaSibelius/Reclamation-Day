import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgra } from './lib/image-codec.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui');

function setPx(buf: Uint8Array, w: number, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  if (x < 0 || y < 0 || x >= w) return;
  const p = (y * w + x) * 4;
  if (p + 3 >= buf.length) return;
  buf[p] = r;
  buf[p + 1] = g;
  buf[p + 2] = b;
  buf[p + 3] = a;
}

function makeHazardStrip(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x === 0 || x === w - 1 || y === 0 || y === h - 1) {
        setPx(rgba, w, x, y, 20, 24, 20);
      } else {
        const stripe = ((x + y) % 14) < 7;
        setPx(rgba, w, x, y, stripe ? 217 : 20, stripe ? 168 : 24, stripe ? 43 : 20);
      }
    }
  }
  return rgba;
}

function makeLed(size: number, core: [number, number, number], rim: [number, number, number]): Uint8Array {
  const rgba = new Uint8Array(size * size * 4);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d > 7.5) continue;
      if (d > 6.0) setPx(rgba, size, x, y, 20, 24, 20);
      else if (d > 4.6) setPx(rgba, size, x, y, x < c && y < c ? 74 : 24, x < c && y < c ? 84 : 29, x < c && y < c ? 72 : 24);
      else if (d > 3.6) setPx(rgba, size, x, y, rim[0], rim[1], rim[2]);
      else if (x < c - 0.5 && y < c - 0.5) setPx(rgba, size, x, y, Math.min(255, core[0] + 90), Math.min(255, core[1] + 90), Math.min(255, core[2] + 90));
      else setPx(rgba, size, x, y, core[0], core[1], core[2]);
    }
  }
  return rgba;
}

function makeJumperWires(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  const wires: Array<[number, [number, number, number]]> = [
    [12, [184, 56, 56]],
    [29, [217, 138, 43]],
    [46, [24, 168, 74]],
    [63, [78, 127, 168]],
  ];
  for (const [cy, col] of wires) {
    for (let x = 0; x < w; x++) {
      setPx(rgba, w, x, cy - 2, 20, 24, 20);
      setPx(rgba, w, x, cy - 1, col[0], col[1], col[2]);
      setPx(rgba, w, x, cy, col[0], col[1], col[2]);
      setPx(rgba, w, x, cy + 1, col[0], col[1], col[2]);
      setPx(rgba, w, x, cy + 2, 20, 24, 20);
    }
  }
  return rgba;
}

function writeDds(name: string, w: number, h: number, rgba: Uint8Array): void {
  const dst = path.join(OUT_DIR, name);
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(dst, dds);
  console.log(`[build-pipboy-controls] Wrote ${name} (${w}x${h}, ${dds.length} bytes)`);
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeDds('fo_pipboy_hazard_strip.dds', 14, 136, makeHazardStrip(14, 136));
  writeDds('fo_pipboy_led_lit.dds', 16, 16, makeLed(16, [24, 255, 98], [17, 138, 56]));
  writeDds('fo_pipboy_led_red.dds', 16, 16, makeLed(16, [140, 38, 38], [89, 24, 24]));
  writeDds('fo_pipboy_wires.dds', 14, 76, makeJumperWires(14, 76));
}

main();
