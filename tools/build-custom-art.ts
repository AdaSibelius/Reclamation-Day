import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { cropAndResizeRgba, decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const ARTIFACT_DIR =
  '/Users/emmett/.gemini/antigravity/brain/465b100d-64f8-46e9-8182-0abc95421aea/.user_uploaded';

const EVENT_ILLUSTRATIONS: Array<{ src: string; dst: string; cropY?: { y0: number; y1: number } }> = [
  { src: 'media_1797030228564_491227d3.jpg', dst: 'fo_scorched_earth.dds', cropY: { y0: 36, y1: 476 } },
  { src: 'media_1797030228562_6f26a6e6.jpg', dst: 'fo_hudson_vaccine.dds' },
  { src: 'media_1797030228560_1ce4b540.jpg', dst: 'fo_enclave_calling.dds' },
  { src: 'media_1797030356713_3d6285a1.jpg', dst: 'fo_scorched_broken.dds' },
  { src: 'media_1797030485221_f7517eb5.jpg', dst: 'fo_mushroom_cloud.dds' },
  { src: 'media_1797030727672_a08fcc7b.jpg', dst: 'fo_sleeping_giant.dds' },
];

const EVENT_ART_DIR = path.resolve(process.cwd(), 'mod/main_menu/gfx/interface/illustrations/fo_events');
const RPD_FLAG_SRC = path.join(ARTIFACT_DIR, 'media_1797025675322_97f2288e.jpg');
const RPD_FLAG_DST = path.resolve(process.cwd(), 'mod/main_menu/gfx/coat_of_arms/textured_emblems/fo_flag_rpd.dds');

function convertToTempPng(srcPath: string, tmpPngPath: string): void {
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source art asset: ${srcPath}`);
  }
  execFileSync('sips', ['-s', 'format', 'png', srcPath, '--out', tmpPngPath], { stdio: 'pipe' });
}

function writeEventIllustrationDds(tmpPngPath: string, item: { dst: string; cropY?: { y0: number; y1: number } }): void {
  const cropBox = item.cropY ? { x0: 0, y0: item.cropY.y0, x1: 1024, y1: item.cropY.y1 } : undefined;
  const src = decodePng(tmpPngPath, cropBox);
  const targetH = 440;
  const targetW = 1080;
  const rawFitW = Math.round((src.width * targetH) / src.height);
  const fitW = Math.min(targetW, rawFitW);
  const fitH = rawFitW > targetW ? Math.round((src.height * targetW) / src.width) : targetH;
  const scaled = cropAndResizeRgba(src, 0, 0, src.width, src.height, fitW, fitH);

  const canvas = new Uint8Array(targetW * targetH * 4);
  for (let y = 0; y < targetH; y++) {
    const scan = y % 2 === 0 ? 0.86 : 1.0;
    for (let x = 0; x < targetW; x++) {
      const d = (y * targetW + x) * 4;
      canvas[d] = Math.round(5 * scan);
      canvas[d + 1] = Math.round(12 * scan);
      canvas[d + 2] = Math.round(7 * scan);
      canvas[d + 3] = 255;
    }
  }

  const offsetX = Math.max(0, Math.floor((targetW - fitW) / 2));
  const offsetY = Math.max(0, Math.floor((targetH - fitH) / 2));
  for (let y = 0; y < fitH && offsetY + y < targetH; y++) {
    const absY = offsetY + y;
    const scan = absY % 2 === 0 ? 0.86 : 1.0;
    const crtR = Math.round(5 * scan);
    const crtG = Math.round(12 * scan);
    const crtB = Math.round(7 * scan);
    for (let x = 0; x < fitW && offsetX + x < targetW; x++) {
      const s = (y * fitW + x) * 4;
      const d = (absY * targetW + (offsetX + x)) * 4;
      const r = scaled[s] ?? 0;
      const g = scaled[s + 1] ?? 0;
      const b = scaled[s + 2] ?? 0;
      if (r < 14 && g < 20 && b < 14) {
        canvas[d] = crtR;
        canvas[d + 1] = crtG;
        canvas[d + 2] = crtB;
      } else {
        canvas[d] = Math.max(crtR, Math.round(r * scan));
        canvas[d + 1] = Math.max(crtG, Math.round(g * scan));
        canvas[d + 2] = Math.max(crtB, Math.round(b * scan));
      }
      canvas[d + 3] = 255;
    }
  }

  const dstPath = path.join(EVENT_ART_DIR, item.dst);
  fs.mkdirSync(EVENT_ART_DIR, { recursive: true });
  fs.writeFileSync(dstPath, encodeDdsBgra(targetW, targetH, canvas));
  console.log(`[build:art] Wrote ${path.relative(process.cwd(), dstPath)} (${targetW}x${targetH})`);
}

function writeRespondersFlagDds(tmpPngPath: string): void {
  const src = decodePng(tmpPngPath);
  const rgba = cropAndResizeRgba(src, 0, 0, src.width, src.height, 384, 256);
  fs.mkdirSync(path.dirname(RPD_FLAG_DST), { recursive: true });
  fs.writeFileSync(RPD_FLAG_DST, encodeDdsBgra(384, 256, rgba));
  console.log(`[build:art] Wrote ${path.relative(process.cwd(), RPD_FLAG_DST)} (384x256)`);
}

function main(): void {
  const tmpPng = '/tmp/fo_custom_art_tmp.png';
  try {
    for (const item of EVENT_ILLUSTRATIONS) {
      convertToTempPng(path.join(ARTIFACT_DIR, item.src), tmpPng);
      writeEventIllustrationDds(tmpPng, item);
    }
    convertToTempPng(RPD_FLAG_SRC, tmpPng);
    writeRespondersFlagDds(tmpPng);
  } finally {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

main();
