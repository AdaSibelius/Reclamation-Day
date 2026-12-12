import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { decodePng, encodeDdsBgra, type DecodedPng } from './lib/image-codec.ts';

const SRC_JPG = '/Users/emmett/.gemini/antigravity/brain/465b100d-64f8-46e9-8182-0abc95421aea/.user_uploaded/media_1797049995129_1a416fc6.jpg';
const OUT_ROOT = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_portraits');
const [W, H, SCALE, CX, EYE_Y, COLLAR_Y] = [256, 300, 0.62, 128, 128, 194];

interface Rect { x0: number; y0: number; x1: number; y1: number; }
interface Rgb { r: number; g: number; b: number; }

function readPx(img: DecodedPng, x: number, y: number): Rgb {
  const i = (y * img.width + x) * img.channels;
  return { r: img.pixels[i] ?? 0, g: img.pixels[i + 1] ?? 0, b: img.pixels[i + 2] ?? 0 };
}

function keyCell(
  img: DecodedPng,
  box: Rect,
  keep?: (sx: number, sy: number) => boolean,
  sealInterior?: (sx: number, sy: number) => boolean,
) {
  const pad = 2, cw = box.x1 - box.x0 + 1 + pad * 2, ch = box.y1 - box.y0 + 1 + pad * 2;
  const ox = box.x0 - pad, oy = box.y0 - pad;
  const isDark = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const sx = ox + x, sy = oy + y;
      if (sealInterior && sealInterior(sx, sy)) {
        const p = readPx(img, sx, sy);
        if (p.g < 42 && p.r < 42 && p.b < 42) isDark[y * cw + x] = 2;
      } else if (sx < box.x0 || sx > box.x1 || sy < box.y0 || sy > box.y1 || (keep && !keep(sx, sy))) {
        isDark[y * cw + x] = 1;
      } else {
        const p = readPx(img, sx, sy);
        if (p.g < 42 && p.r < 42 && p.b < 42) isDark[y * cw + x] = 1;
      }
    }
  }
  const ext = new Uint8Array(cw * ch), q = new Int32Array(cw * ch);
  let qh = 0, qt = 0;
  const push = (i: number) => { if (!ext[i] && isDark[i] === 1) { ext[i] = 1; q[qt++] = i; } };
  for (let x = 0; x < cw; x++) { push(x); push((ch - 1) * cw + x); }
  for (let y = 0; y < ch; y++) { push(y * cw); push(y * cw + cw - 1); }
  while (qh < qt) {
    const cur = q[qh++] ?? 0, cx = cur % cw, cy = (cur / cw) | 0;
    if (cx > 0) push(cur - 1);
    if (cx + 1 < cw) push(cur + 1);
    if (cy > 0) push(cur - cw);
    if (cy + 1 < ch) push(cur + cw);
  }
  const rgba = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const idx = y * cw + x, sx = ox + x, sy = oy + y;
      if (ext[idx] || sx < box.x0 || sx > box.x1 || sy < box.y0 || sy > box.y1 || (keep && !keep(sx, sy))) continue;
      const d = idx * 4;
      if (isDark[idx]) {
        rgba[d + 3] = 255;
      } else {
        const p = readPx(img, sx, sy);
        const edge = (x > 0 && ext[idx - 1]) || (x + 1 < cw && ext[idx + 1]) || (y > 0 && ext[idx - cw]) || (y + 1 < ch && ext[idx + cw]);
        rgba[d] = p.r; rgba[d + 1] = p.g; rgba[d + 2] = p.b;
        rgba[d + 3] = edge ? Math.max(0, Math.min(255, Math.round((p.g - 18) * 6))) : 255;
      }
    }
  }
  return { w: cw, h: ch, ox, oy, rgba };
}

function placeOnCanvas(
  cell: { w: number; h: number; ox: number; oy: number; rgba: Uint8Array },
  srcX: number, srcY: number, dstX: number, dstY: number,
  mask?: (sx: number, sy: number) => boolean,
): Uint8Array {
  const out = new Uint8Array(W * H * 4);
  for (let dy = 0; dy < H; dy++) {
    const sy = srcY + (dy - dstY) / SCALE;
    if (sy < cell.oy || sy > cell.oy + cell.h - 2) continue;
    for (let dx = 0; dx < W; dx++) {
      const sx = srcX + (dx - dstX) / SCALE;
      if (sx < cell.ox || sx > cell.ox + cell.w - 2 || (mask && !mask(sx, sy))) continue;
      const fx = sx - cell.ox, fy = sy - cell.oy;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      let ar = 0, ag = 0, ab = 0, aa = 0;
      for (const [ox, oy, wt] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]] as const) {
        const si = ((y0 + oy) * cell.w + x0 + ox) * 4;
        const a = (cell.rgba[si + 3] ?? 0) / 255;
        ar += (cell.rgba[si] ?? 0) * a * wt;
        ag += (cell.rgba[si + 1] ?? 0) * a * wt;
        ab += (cell.rgba[si + 2] ?? 0) * a * wt;
        aa += a * wt;
      }
      if (aa < 0.03) continue;
      const di = (dy * W + dx) * 4;
      out[di] = Math.min(255, Math.round(ar / aa));
      out[di + 1] = Math.min(255, Math.round(ag / aa));
      out[di + 2] = Math.min(255, Math.round(ab / aa));
      out[di + 3] = Math.min(255, Math.round(aa * 255));
    }
  }
  return out;
}

function buildBlink(cheek: Rgb, isGhoul: boolean): Uint8Array {
  const out = new Uint8Array(W * H * 4);
  const [rx, ry] = isGhoul ? [9.0, 11.5] : [8.0, 9.8];
  for (const ex of [105.7, 150.3]) {
    for (let y = EYE_Y - 14; y <= EYE_Y + 14; y++) {
      for (let x = Math.floor(ex - 12); x <= Math.ceil(ex + 12); x++) {
        const nx = (x - ex) / rx, ny = (y - EYE_Y) / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        const i = (y * W + x) * 4;
        const lidY = EYE_Y + 1.0 + 2.2 * (1 - nx * nx);
        const onLid = Math.abs(y - lidY) <= 1.25 || (isGhoul && Math.abs(nx) <= 0.7 && Math.abs(y - (EYE_Y - 4.5)) <= 0.85);
        out[i] = onLid ? 0 : cheek.r;
        out[i + 1] = onLid ? 0 : cheek.g;
        out[i + 2] = onLid ? 0 : cheek.b;
        out[i + 3] = 255;
      }
    }
  }
  return out;
}

function buildCorporateSuit(cheek: Rgb): Uint8Array {
  const out = new Uint8Array(W * H * 4);
  for (let y = 182; y < H; y++) {
    const t = Math.max(0, y - COLLAR_Y);
    const halfW = y < COLLAR_Y ? 18 : Math.min(92, 18 + Math.pow(t / 58, 0.72) * 74);
    const xL = Math.round(CX - halfW), xR = Math.round(CX + halfW);
    for (let x = xL; x <= xR; x++) {
      const dx = Math.abs(x - CX);
      const outer = Math.abs(x - xL) < 3 || Math.abs(x - xR) < 3;
      const collar = Math.abs(y - (COLLAR_Y + 1)) < 2.2 && dx < 22;
      const lapel = (Math.abs(dx - Math.max(0, 22 - (y - (COLLAR_Y + 1)) * 0.36)) < 2.3 && y >= COLLAR_Y + 1 && y <= 262)
        || (Math.abs(dx - (23 + (y - (COLLAR_Y + 5)) * 0.45)) < 2.2 && y >= COLLAR_Y + 5 && y <= 232)
        || (Math.abs(y - 232) < 2 && dx >= 14 && dx <= 35);
      const tieEdge = y >= COLLAR_Y + 4 && y <= 284 && dx <= (y < COLLAR_Y + 14 ? 5.5 : Math.max(2.5, 6.5 - Math.abs(y - 252) * 0.08))
        && dx >= (y < COLLAR_Y + 14 ? 3.2 : Math.max(1.0, 4.2 - Math.abs(y - 252) * 0.08));
      const pocket = x >= 152 && x <= 182 && y >= 252 && y <= 268 && (y <= 254 || y >= 266 || x <= 154 || x >= 180);
      const dark = outer || collar || lapel || tieEdge || pocket;
      const i = (y * W + x) * 4;
      out[i] = dark ? 0 : cheek.r; out[i + 1] = dark ? 0 : cheek.g; out[i + 2] = dark ? 0 : cheek.b; out[i + 3] = 255;
    }
  }
  return out;
}

function blackOutGoggleLenses(buf: Uint8Array): void {
  const seen = new Uint8Array(W * H);
  for (const [sx0, sy0] of [[106, 130], [150, 130]] as const) {
    const q = [sy0 * W + sx0];
    seen[sy0 * W + sx0] = 1;
    while (q.length > 0) {
      const cur = q.pop()!, cx = cur % W, cy = (cur / W) | 0, p = cur * 4;
      if ((buf[p + 3] ?? 0) < 120 || (buf[p + 1] ?? 0) < 110) continue;
      buf[p] = 0; buf[p + 1] = 0; buf[p + 2] = 0; buf[p + 3] = 255;
      for (const n of [cur - 1, cur + 1, cur - W, cur + W]) {
        const nx = n % W, ny = (n / W) | 0;
        if (nx >= 80 && nx <= 176 && ny >= 112 && ny <= 148 && !seen[n]) { seen[n] = 1; q.push(n); }
      }
    }
  }
}

function writeLayer(rel: string, w: number, h: number, rgba: Uint8Array): void {
  const dst = path.join(OUT_ROOT, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const dds = encodeDdsBgra(w, h, rgba);
  fs.writeFileSync(dst, dds);
  let opaque = 0;
  for (let i = 3; i < rgba.length; i += 4) if ((rgba[i] ?? 0) > 10) opaque++;
  console.log(`[build-portraits-2d] ${rel} (${w}x${h}, ${dds.length}B, opaque=${opaque})`);
}

function px(buf: Uint8Array, x: number, y: number): string {
  const i = (y * W + x) * 4;
  return `(${buf[i]},${buf[i + 1]},${buf[i + 2]},a=${buf[i + 3]})`;
}

function main(): void {
  const tmpPng = '/tmp/fo_portrait_sheet_src.png';
  execFileSync('sips', ['-s', 'format', 'png', SRC_JPG, '--out', tmpPng], { stdio: 'ignore' });
  try {
    const img = decodePng(tmpPng), cheek = readPx(img, 128, 208);
    const heads = [
      ['02_head/m_young.dds', { x0: 69, y0: 78, x1: 271, y1: 324 }, 170.0, 179.4],
      ['02_head/m_old.dds', { x0: 411, y0: 78, x1: 612, y1: 324 }, 511.5, 180.35],
      ['02_head/ghoul_m.dds', { x0: 752, y0: 78, x1: 953, y1: 324 }, 852.5, 181.4],
    ] as const;
    for (const [outPath, box, cx, ey] of heads) {
      const chinMask = (sx: number, sy: number) => sy <= 276 || (((sx - cx) / 42) ** 2 + ((sy - 265.5) / 26.2) ** 2 <= 1.0);
      const canvas = placeOnCanvas(keyCell(img, box), cx, ey, CX, EYE_Y, chinMask);
      writeLayer(outPath, W, H, canvas);
      if (outPath.endsWith('m_young.dds')) console.log(`  verify neck_trim(128,200)=${px(canvas, 128, 200)} chin_edge(128,195)=${px(canvas, 128, 195)}`);
    }

    const blinkH = buildBlink(cheek, false);
    writeLayer('03_blink/blink_human.dds', W, H, blinkH);
    writeLayer('03_blink/blink_ghoul.dds', W, H, buildBlink(cheek, true));
    console.log(`  verify blink lid(106,131)=${px(blinkH, 106, 131)} patch(106,124)=${px(blinkH, 106, 124)}`);

    for (const [outPath, box, cx] of [
      ['01_clothes/vault_suit.dds', { x0: 19, y0: 414, x1: 321, y1: 618 }, 170.0],
      ['01_clothes/responder_coat.dds', { x0: 360, y0: 414, x1: 663, y1: 618 }, 511.5],
      ['01_clothes/raider_spikes.dds', { x0: 704, y0: 414, x1: 1002, y1: 618 }, 853.0],
    ] as const) {
      const c = placeOnCanvas(keyCell(img, box, undefined, (sx, sy) => sy >= 440 && Math.abs(sx - cx) <= 64), cx, 434, CX, COLLAR_Y);
      writeLayer(outPath, W, H, c);
      console.log(`  verify bottom y=299: L58=${px(c, 58, 299)} C128=${px(c, 128, 299)} R198=${px(c, 198, 299)}`);
    }
    const suit = buildCorporateSuit(cheek);
    writeLayer('01_clothes/corporate_suit.dds', W, H, suit);
    console.log(`  verify bottom y=299: L58=${px(suit, 58, 299)} C128=${px(suit, 128, 299)} R198=${px(suit, 198, 299)}`);

    writeLayer('05_hair/pompadour_front.dds', W, H, placeOnCanvas(keyCell(img, { x0: 70, y0: 725, x1: 271, y1: 868 }), 170.5, 725, CX, 48));
    const bobCell = keyCell(img, { x0: 377, y0: 722, x1: 646, y1: 956 });
    writeLayer('05_hair/bob_front.dds', W, H, placeOnCanvas(bobCell, 511.5, 722, CX, 50, (_sx, sy) => sy <= 828));
    writeLayer('05_hair/bob_back.dds', W, H, placeOnCanvas(bobCell, 511.5, 722, CX, 50, (_sx, sy) => sy >= 822));

    const hgBox = { x0: 709, y0: 722, x1: 997, y1: 891 };
    const hatCell = keyCell(img, hgBox, (sx, sy) => sx < 778 || sx > 928 || sy <= 824);
    const gogCell = keyCell(img, hgBox, (sx, sy) => sx >= 778 && sx <= 928 && sy > 824);
    writeLayer('06_headgear/ranger_hat.dds', W, H, placeOnCanvas(hatCell, 853.0, 722, CX, 22));
    const gogCanvas = placeOnCanvas(gogCell, 853.0, 856, CX, EYE_Y);
    blackOutGoggleLenses(gogCanvas);
    writeLayer('06_headgear/welding_goggles.dds', W, H, gogCanvas);
    console.log(`  verify goggles L(106,130)=${px(gogCanvas, 106, 130)} R(150,130)=${px(gogCanvas, 150, 130)}`);
  } finally {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

main();
