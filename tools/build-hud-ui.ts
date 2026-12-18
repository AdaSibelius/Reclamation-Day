import path from 'node:path';
import {
  CLEAR_RGBA,
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  px,
  rect,
  strokeBox,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/hud');
const TAG = 'build-hud-ui';

const C = {
  face: [34, 36, 35, 255] as Rgba,         // #222423 Bakelite Console Face
  faceHover: [46, 49, 47, 255] as Rgba,
  facePress: [22, 24, 23, 255] as Rgba,
  faceDown: [38, 41, 39, 255] as Rgba,
  well: [26, 28, 27, 255] as Rgba,         // #1A1C1B Recessed Meter Well
  bevel: [56, 59, 57, 255] as Rgba,        // #383B39 Console Top/Left Bevel
  trim: [16, 18, 17, 255] as Rgba,         // #101211 Chassis Trim / Shadow
  brass: [201, 138, 46, 255] as Rgba,      // #C98A2E Brushed Brass
  brassHi: [226, 172, 86, 255] as Rgba,
  brassDark: [130, 86, 26, 255] as Rgba,
  amber: [217, 138, 43, 255] as Rgba,      // #D98A2B Active Lamp
  amberGlow: [255, 198, 112, 255] as Rgba,
  crimson: [140, 38, 38, 255] as Rgba,     // #8C2626 Warning Lamp
  crimsonGlow: [210, 84, 84, 255] as Rgba,
  crimsonDark: [84, 22, 22, 255] as Rgba,
  ivoryEdge: [42, 44, 42, 255] as Rgba,
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function drawBevel(buf: Uint8Array, w: number, h: number, x0: number, y0: number, rw: number, rh: number, inset = false): void {
  const top = inset ? C.trim : C.bevel;
  const bot = inset ? C.bevel : C.trim;
  rect(buf, w, h, x0, y0, rw, 1, top);
  rect(buf, w, h, x0, y0, 1, rh, top);
  rect(buf, w, h, x0, y0 + rh - 1, rw, 1, bot);
  rect(buf, w, h, x0 + rw - 1, y0, 1, rh, bot);
}

function drawIvoryDrum(buf: Uint8Array, w: number, h: number, x0: number, y0: number, rw: number, rh: number): void {
  const span = Math.max(1, rh - 3);
  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      if (y === 0 || y === rh - 1) {
        px(buf, w, h, x0 + x, y0 + y, C.trim);
      } else if (x === 0 || x === rw - 1) {
        px(buf, w, h, x0 + x, y0 + y, C.ivoryEdge);
      } else {
        const t = (y - 1) / span;
        const cyl = Math.sin(Math.PI * t);
        const r = Math.round(188 + cyl * 54);
        const g = Math.round(182 + cyl * 54);
        const b = Math.round(169 + cyl * 54);
        px(buf, w, h, x0 + x, y0 + y, [r, g, b, 255]);
      }
    }
  }
}

function makeConsoleBar(): Uint8Array {
  const buf = makeBuf(64, 40, C.face);
  rect(buf, 64, 40, 0, 0, 64, 1, C.bevel);
  rect(buf, 64, 40, 0, 1, 64, 1, [44, 47, 45, 255]);
  rect(buf, 64, 40, 0, 37, 64, 1, C.well);
  rect(buf, 64, 40, 0, 38, 64, 2, C.trim);
  return buf;
}

function makeBezelPlate(): Uint8Array {
  const buf = makeFramedPlate(64, 64, C.face, 2, C.trim);
  drawBevel(buf, 64, 64, 2, 2, 60, 60, false);
  return buf;
}

function makeWell(): Uint8Array {
  const buf = makeFramedPlate(64, 36, C.well, 1, C.trim);
  drawBevel(buf, 64, 36, 1, 1, 62, 34, true);
  return buf;
}

function makeIvoryMeter(): Uint8Array {
  const buf = makeFramedPlate(64, 22, C.trim, 1, C.trim);
  drawIvoryDrum(buf, 64, 22, 1, 1, 62, 20);
  rect(buf, 64, 22, 1, 21, 62, 1, C.bevel);
  return buf;
}

function makeDateDrums(): Uint8Array {
  const w = 152;
  const h = 30;
  const buf = makeFramedPlate(w, h, C.trim, 1, C.trim);
  drawBevel(buf, w, h, 1, 1, w - 2, h - 2, true);
  rect(buf, w, h, 2, 2, w - 4, h - 4, C.well);
  drawIvoryDrum(buf, w, h, 4, 3, 40, 24);
  drawIvoryDrum(buf, w, h, 48, 3, 46, 24);
  drawIvoryDrum(buf, w, h, 98, 3, 50, 24);
  return buf;
}

function makeLamp(core: Rgba, glow: Rgba, rim: Rgba): Uint8Array {
  const size = 12;
  const buf = makeBuf(size, size, CLEAR_RGBA);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d > 5.4) continue;
      if (d > 4.4) px(buf, size, size, x, y, C.trim);
      else if (d > 3.3) px(buf, size, size, x, y, rim);
      else if (x < c - 0.5 && y < c - 0.5) px(buf, size, size, x, y, glow);
      else px(buf, size, size, x, y, core);
    }
  }
  return buf;
}

function makeSpeedPip(): Uint8Array {
  const fw = 20;
  const h = 26;
  const w = fw * 3;
  const buf = makeBuf(w, h, CLEAR_RGBA);
  const fills: readonly [Rgba, Rgba][] = [
    [C.well, C.trim],
    [C.amber, C.brassHi],
    [C.crimson, C.crimsonGlow],
  ];
  fills.forEach(([fill, hi], i) => {
    const ox = i * fw;
    rect(buf, w, h, ox + 1, 2, fw - 2, h - 4, C.trim);
    rect(buf, w, h, ox + 2, 3, fw - 4, h - 6, fill);
    rect(buf, w, h, ox + 3, 4, fw - 6, 2, hi);
    strokeBox(buf, w, h, ox + 1, 2, fw - 2, h - 4, 1, i === 0 ? C.bevel : C.trim);
  });
  return buf;
}

function makeFlagPlate(): Uint8Array {
  const w = 66;
  const h = 46;
  const buf = makeFramedPlate(w, h, C.well, 1, C.trim);
  strokeBox(buf, w, h, 1, 1, w - 2, h - 2, 1, C.brass);
  strokeBox(buf, w, h, 2, 2, w - 4, h - 4, 1, C.trim);
  for (const [rx, ry] of [[1, 1], [w - 3, 1], [1, h - 3], [w - 3, h - 3]] as const) {
    rect(buf, w, h, rx, ry, 2, 2, C.brassHi);
  }
  return buf;
}

function main(): void {
  emit('fo_hud_console_bar.dds', 64, 40, makeConsoleBar());
  emit('fo_hud_bezel_plate.dds', 64, 64, makeBezelPlate());
  emit('fo_hud_well.dds', 64, 36, makeWell());
  emit('fo_hud_flag_plate.dds', 66, 46, makeFlagPlate());
  emit('fo_hud_ivory_meter.dds', 64, 22, makeIvoryMeter());
  emit('fo_hud_date_drums.dds', 152, 30, makeDateDrums());
  emit('fo_hud_lamp_amber.dds', 12, 12, makeLamp(C.amber, C.amberGlow, C.brassDark));
  emit('fo_hud_lamp_red.dds', 12, 12, makeLamp(C.crimson, C.crimsonGlow, C.crimsonDark));
  emit('fo_hud_speed_pip.dds', 60, 26, makeSpeedPip());

  const brassDraw = (hi: Rgba, lo: Rgba) => (b: Uint8Array, sw: number, sh: number, ox: number, fw: number) => {
    rect(b, sw, sh, ox + 2, 2, fw - 4, 1, hi);
    rect(b, sw, sh, ox + 2, sh - 3, fw - 4, 1, lo);
  };
  emit(
    'fo_hud_brass_btn.dds',
    144,
    32,
    make4FrameStrip(36, 32, [
      { fill: C.brass, border: C.trim, borderT: 2, draw: brassDraw(C.brassHi, C.brassDark) },
      { fill: C.brassHi, border: C.trim, borderT: 2, draw: brassDraw(C.amberGlow, C.brass) },
      { fill: C.brassDark, border: C.trim, borderT: 2, draw: brassDraw(C.trim, C.brass) },
      { fill: C.well, border: C.trim, borderT: 2, draw: brassDraw(C.bevel, C.trim) },
    ]),
  );

  emit(
    'fo_hud_nav_btn.dds',
    256,
    34,
    make4FrameStrip(64, 34, [
      { fill: C.face, sideRule: { t: 1, color: C.trim }, topRule: { t: 1, color: C.bevel }, bottomRule: { t: 2, color: C.trim } },
      { fill: C.faceHover, sideRule: { t: 1, color: C.trim }, topRule: { t: 2, color: C.brass }, bottomRule: { t: 2, color: C.trim } },
      { fill: C.facePress, sideRule: { t: 1, color: C.trim }, topRule: { t: 2, color: C.trim }, bottomRule: { t: 1, color: C.bevel } },
      { fill: C.faceDown, sideRule: { t: 1, color: C.brassDark }, topRule: { t: 3, color: C.amber }, bottomRule: { t: 2, color: C.brass } },
    ]),
  );

  emit(
    'fo_hud_mapmode_btn.dds',
    160,
    40,
    make4FrameStrip(40, 40, [
      { fill: C.face, border: C.trim, borderT: 2, draw: brassDraw(C.bevel, C.well) },
      { fill: C.faceHover, border: C.brass, borderT: 2, draw: brassDraw(C.brassHi, C.well) },
      { fill: C.facePress, border: C.trim, borderT: 2, draw: brassDraw(C.trim, C.bevel) },
      { fill: C.well, border: C.amber, borderT: 2, draw: brassDraw(C.amberGlow, C.brassDark) },
    ]),
  );
}

main();
