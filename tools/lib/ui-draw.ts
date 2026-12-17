import fs from 'node:fs';
import path from 'node:path';
import { encodeDdsBgra } from './image-codec.ts';

export type Rgba = readonly [number, number, number, number];
export const CLEAR_RGBA: Rgba = [0, 0, 0, 0];

export interface FrameSpec {
  readonly fill: Rgba;
  readonly border?: Rgba;
  readonly borderT?: number;
  readonly topRule?: { readonly t: number; readonly color: Rgba };
  readonly bottomRule?: { readonly t: number; readonly color: Rgba };
  readonly sideRule?: { readonly t: number; readonly color: Rgba };
  readonly insetBorder?: { readonly inset: number; readonly color: Rgba; readonly dashed?: boolean };
  readonly leftTick?: { readonly w: number; readonly insetY?: number; readonly color: Rgba };
  readonly draw?: (buf: Uint8Array, sheetW: number, sheetH: number, ox: number, fw: number) => void;
}

export interface ScrollbarPair {
  readonly trackW: number;
  readonly trackH: number;
  readonly track: Uint8Array;
  readonly thumbW: number;
  readonly thumbH: number;
  readonly thumb: Uint8Array;
}

/** Allocates a `w * h * 4` RGBA pixel buffer filled with `fill`. */
export function makeBuf(w: number, h: number, fill: Rgba = CLEAR_RGBA): Uint8Array {
  const buf = new Uint8Array(w * h * 4);
  if (fill[0] === 0 && fill[1] === 0 && fill[2] === 0 && fill[3] === 0) return buf;
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    buf[p] = fill[0];
    buf[p + 1] = fill[1];
    buf[p + 2] = fill[2];
    buf[p + 3] = fill[3];
  }
  return buf;
}

/** Writes a single RGBA pixel with bounds checking. */
export function px(buf: Uint8Array, w: number, h: number, x: number, y: number, c: Rgba): void {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const p = (y * w + x) * 4;
  buf[p] = c[0];
  buf[p + 1] = c[1];
  buf[p + 2] = c[2];
  buf[p + 3] = c[3];
}

/** Fills a clamped axis-aligned rectangle in an RGBA buffer. */
export function rect(
  buf: Uint8Array,
  w: number,
  h: number,
  x0: number,
  y0: number,
  rw: number,
  rh: number,
  c: Rgba,
): void {
  const sx = Math.max(0, x0);
  const sy = Math.max(0, y0);
  const ex = Math.min(w, x0 + rw);
  const ey = Math.min(h, y0 + rh);
  for (let y = sy; y < ey; y++) {
    for (let x = sx; x < ex; x++) {
      const p = (y * w + x) * 4;
      buf[p] = c[0];
      buf[p + 1] = c[1];
      buf[p + 2] = c[2];
      buf[p + 3] = c[3];
    }
  }
}

/** Strokes an inner rectangular border of thickness `t`. */
export function strokeBox(
  buf: Uint8Array,
  w: number,
  h: number,
  x0: number,
  y0: number,
  rw: number,
  rh: number,
  t: number,
  c: Rgba,
): void {
  if (t <= 0 || rw <= 0 || rh <= 0) return;
  rect(buf, w, h, x0, y0, rw, t, c);
  rect(buf, w, h, x0, y0 + rh - t, rw, t, c);
  rect(buf, w, h, x0, y0, t, rh, c);
  rect(buf, w, h, x0 + rw - t, y0, t, rh, c);
}

/** Builds a framed 9-slice plate with an optional 1px inner inset frame. */
export function makeFramedPlate(
  w: number,
  h: number,
  fill: Rgba,
  outerT: number,
  outerC: Rgba,
  innerInset?: number,
  innerC?: Rgba,
): Uint8Array {
  const buf = makeBuf(w, h, fill);
  strokeBox(buf, w, h, 0, 0, w, h, outerT, outerC);
  if (innerInset !== undefined && innerC) {
    strokeBox(buf, w, h, innerInset, innerInset, w - innerInset * 2, h - innerInset * 2, 1, innerC);
  }
  return buf;
}

function drawDashedInset(
  buf: Uint8Array,
  w: number,
  h: number,
  ox: number,
  fw: number,
  ins: number,
  c: Rgba,
): void {
  for (let x = ins; x <= fw - 1 - ins; x++) {
    if (x % 8 < 4) {
      px(buf, w, h, ox + x, ins, c);
      px(buf, w, h, ox + x, h - 1 - ins, c);
    }
  }
  for (let y = ins; y <= h - 1 - ins; y++) {
    if (y % 6 < 3) {
      px(buf, w, h, ox + ins, y, c);
      px(buf, w, h, ox + fw - 1 - ins, y, c);
    }
  }
}

/** Builds a 4x1 horizontal frame strip (`fw * 4` by `h`) for buttons, tabs, checkboxes, and rows. */
export function make4FrameStrip(
  fw: number,
  h: number,
  frames: readonly [FrameSpec, FrameSpec, FrameSpec, FrameSpec],
): Uint8Array {
  const w = fw * 4;
  const buf = makeBuf(w, h);
  frames.forEach((f, idx) => {
    const ox = idx * fw;
    rect(buf, w, h, ox, 0, fw, h, f.fill);
    if (f.border) strokeBox(buf, w, h, ox, 0, fw, h, f.borderT ?? 1, f.border);
    if (f.sideRule) {
      rect(buf, w, h, ox, 0, f.sideRule.t, h, f.sideRule.color);
      rect(buf, w, h, ox + fw - f.sideRule.t, 0, f.sideRule.t, h, f.sideRule.color);
    }
    if (f.topRule) rect(buf, w, h, ox, 0, fw, f.topRule.t, f.topRule.color);
    if (f.bottomRule) rect(buf, w, h, ox, h - f.bottomRule.t, fw, f.bottomRule.t, f.bottomRule.color);
    if (f.insetBorder) {
      const ins = f.insetBorder.inset;
      if (f.insetBorder.dashed) drawDashedInset(buf, w, h, ox, fw, ins, f.insetBorder.color);
      else strokeBox(buf, w, h, ox + ins, ins, fw - ins * 2, h - ins * 2, 1, f.insetBorder.color);
    }
    if (f.leftTick) {
      const iy = f.leftTick.insetY ?? 0;
      rect(buf, w, h, ox, iy, f.leftTick.w, h - iy * 2, f.leftTick.color);
    }
    if (f.draw) f.draw(buf, w, h, ox, fw);
  });
  return buf;
}

/** Builds a centered solid triangle chevron sprite (`right` or `down`). */
export function makeChevron(size: number, dir: 'right' | 'down', color: Rgba, bg: Rgba = CLEAR_RGBA): Uint8Array {
  const buf = makeBuf(size, size, bg);
  const base = (size - 5) | 1;
  const steps = (base - 1) / 2;
  const padMain = Math.floor((size - (steps + 1)) / 2);
  const padCross = Math.floor((size - base) / 2);
  for (let i = 0; i <= steps; i++) {
    if (dir === 'right') rect(buf, size, size, padMain + i, padCross + i, 1, base - i * 2, color);
    else rect(buf, size, size, padCross + i, padMain + i, base - i * 2, 1, color);
  }
  return buf;
}

/** Builds an 8x32 vertical scrollbar track and a 16x24 two-frame thumb strip. */
export function makeScrollbarPair(opts: {
  trackFill: Rgba;
  trackEdge: Rgba;
  thumbRest: Rgba;
  thumbActive: Rgba;
  trackW?: number;
  trackH?: number;
  thumbH?: number;
}): ScrollbarPair {
  const trackW = opts.trackW ?? 8;
  const trackH = opts.trackH ?? 32;
  const thumbW = trackW * 2;
  const thumbH = opts.thumbH ?? 24;

  const track = makeBuf(trackW, trackH, opts.trackFill);
  rect(track, trackW, trackH, 0, 0, 1, trackH, opts.trackEdge);
  rect(track, trackW, trackH, trackW - 1, 0, 1, trackH, opts.trackEdge);

  const thumb = makeBuf(thumbW, thumbH);
  rect(thumb, thumbW, thumbH, 1, 0, trackW - 2, thumbH, opts.thumbRest);
  rect(thumb, thumbW, thumbH, trackW + 1, 0, trackW - 2, thumbH, opts.thumbActive);

  return { trackW, trackH, track, thumbW, thumbH, thumb };
}

/** Encodes an RGBA buffer as uncompressed 32-bit BGRA `.dds` and writes it to `outDir`. */
export function writeDds(
  outDir: string,
  name: string,
  w: number,
  h: number,
  rgba: Uint8Array,
  tag = 'ui-draw',
): void {
  fs.mkdirSync(outDir, { recursive: true });
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(path.join(outDir, name), dds);
  console.log(`[${tag}] Wrote ${name} (${w}x${h})`);
}
