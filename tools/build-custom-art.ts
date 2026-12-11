import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { cropAndResizeRgba, decodePng, encodeDdsBgra } from './lib/image-codec.ts';

const ARTIFACT_DIR =
  '/Users/emmett/.gemini/antigravity/brain/465b100d-64f8-46e9-8182-0abc95421aea/.user_uploaded';

const EVENT_ART_SRC = path.join(ARTIFACT_DIR, 'media_1797025619335_5dafeeec.jpg');
const RPD_FLAG_SRC = path.join(ARTIFACT_DIR, 'media_1797025675322_97f2288e.jpg');

const EVENT_ART_DST = path.resolve(
  process.cwd(),
  'mod/main_menu/gfx/interface/illustrations/fo_events/fo_scorched_earth.dds',
);
const RPD_FLAG_DST = path.resolve(
  process.cwd(),
  'mod/main_menu/gfx/coat_of_arms/textured_emblems/fo_flag_rpd.dds',
);

function convertToTempPng(srcPath: string, tmpPngPath: string): void {
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source art asset: ${srcPath}`);
  }
  execFileSync('sips', ['-s', 'format', 'png', srcPath, '--out', tmpPngPath], {
    stdio: 'pipe',
  });
}

function writeScorchedEventDds(tmpPngPath: string): void {
  const src = decodePng(tmpPngPath);
  const targetH = 440;
  const targetW = 1080;
  const fitW = Math.round((src.width * targetH) / src.height);
  const scaled = cropAndResizeRgba(src, 0, 0, src.width, src.height, fitW, targetH);

  const canvas = new Uint8Array(targetW * targetH * 4);
  for (let i = 0; i < targetW * targetH; i++) {
    canvas[i * 4 + 3] = 255;
  }

  const offsetX = Math.max(0, Math.floor((targetW - fitW) / 2));
  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < fitW && offsetX + x < targetW; x++) {
      const s = (y * fitW + x) * 4;
      const d = (y * targetW + (offsetX + x)) * 4;
      canvas[d] = scaled[s] ?? 0;
      canvas[d + 1] = scaled[s + 1] ?? 0;
      canvas[d + 2] = scaled[s + 2] ?? 0;
      canvas[d + 3] = 255;
    }
  }

  fs.mkdirSync(path.dirname(EVENT_ART_DST), { recursive: true });
  fs.writeFileSync(EVENT_ART_DST, encodeDdsBgra(targetW, targetH, canvas));
  console.log(`[build:art] Wrote ${path.relative(process.cwd(), EVENT_ART_DST)} (${targetW}x${targetH})`);
}

function writeRespondersFlagDds(tmpPngPath: string): void {
  const src = decodePng(tmpPngPath);
  const targetW = 384;
  const targetH = 256;
  const rgba = cropAndResizeRgba(src, 0, 0, src.width, src.height, targetW, targetH);

  fs.mkdirSync(path.dirname(RPD_FLAG_DST), { recursive: true });
  fs.writeFileSync(RPD_FLAG_DST, encodeDdsBgra(targetW, targetH, rgba));
  console.log(`[build:art] Wrote ${path.relative(process.cwd(), RPD_FLAG_DST)} (${targetW}x${targetH})`);
}

function main(): void {
  const tmpEvent = '/tmp/fo_scorched_earth.png';
  const tmpFlag = '/tmp/fo_flag_rpd.png';
  try {
    convertToTempPng(EVENT_ART_SRC, tmpEvent);
    convertToTempPng(RPD_FLAG_SRC, tmpFlag);
    writeScorchedEventDds(tmpEvent);
    writeRespondersFlagDds(tmpFlag);
  } finally {
    if (fs.existsSync(tmpEvent)) fs.unlinkSync(tmpEvent);
    if (fs.existsSync(tmpFlag)) fs.unlinkSync(tmpFlag);
  }
}

main();
