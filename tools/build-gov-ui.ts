import path from 'node:path';
import {
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  rect,
  strokeBox,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/gov');
const TAG = 'build-gov-ui';

const P = {
  cream: [226, 221, 208, 255] as Rgba,       // #E2DDD0 Poseidon warm cream bond
  card: [234, 230, 218, 255] as Rgba,        // #EAE6DA
  well: [212, 206, 189, 255] as Rgba,        // #D4CEBD
  tabRest: [198, 191, 169, 255] as Rgba,     // #C6BFA9
  tabActive: [242, 238, 228, 255] as Rgba,   // #F2EEE4
  press: [184, 176, 155, 255] as Rgba,
  navy: [36, 56, 77, 255] as Rgba,           // #24384D slate-navy
  brass: [158, 125, 52, 255] as Rgba,        // #9E7D34 tarnished brass
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E
};

const M = {
  ivory: [229, 227, 218, 255] as Rgba,       // #E5E3DA Med-Tek chart ivory
  card: [236, 234, 226, 255] as Rgba,        // #ECEAE2
  well: [214, 212, 201, 255] as Rgba,        // #D6D4C9
  press: [186, 196, 190, 255] as Rgba,
  teal: [31, 94, 91, 255] as Rgba,           // #1F5E5B clinical teal
  slateBlue: [46, 74, 94, 255] as Rgba,      // #2E4A5E
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626
  stampBg: [239, 228, 224, 255] as Rgba,     // #EFE4E0
  crtBg: [5, 12, 7, 255] as Rgba,            // #050C07 recessed aperture
  crtBezel: [20, 24, 20, 255] as Rgba,       // #141814
  crtHair: [17, 138, 56, 255] as Rgba,       // #118A38
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makePoseidonRule(): Uint8Array {
  const buf = makeBuf(538, 6);
  rect(buf, 538, 6, 0, 0, 538, 3, P.navy);
  rect(buf, 538, 6, 0, 4, 538, 2, P.brass);
  return buf;
}

function makeMedtekRule(): Uint8Array {
  const buf = makeBuf(538, 5);
  rect(buf, 538, 5, 0, 0, 538, 2, M.teal);
  rect(buf, 538, 5, 0, 4, 538, 1, M.slateBlue);
  return buf;
}

function makeBarFill(fill: Rgba): Uint8Array {
  const buf = makeBuf(64, 12, fill);
  rect(buf, 64, 12, 0, 0, 64, 1, P.ink);
  rect(buf, 64, 12, 0, 11, 64, 1, P.ink);
  return buf;
}

function makeStamp(): Uint8Array {
  const buf = makeBuf(64, 24, M.stampBg);
  strokeBox(buf, 64, 24, 0, 0, 64, 24, 1, M.crimson);
  rect(buf, 64, 24, 2, 2, 4, 1, M.crimson);
  rect(buf, 64, 24, 58, 2, 4, 1, M.crimson);
  rect(buf, 64, 24, 2, 21, 4, 1, M.crimson);
  rect(buf, 64, 24, 58, 21, 4, 1, M.crimson);
  return buf;
}

function main(): void {
  emit('fo_poseidon_canvas.dds', 64, 64, makeFramedPlate(64, 64, P.cream, 2, P.ink, 3, P.navy));
  emit('fo_poseidon_card.dds', 64, 64, makeFramedPlate(64, 64, P.card, 1, P.muted));
  emit('fo_poseidon_well.dds', 64, 64, makeFramedPlate(64, 64, P.well, 1, P.navy));
  emit('fo_poseidon_rule.dds', 538, 6, makePoseidonRule());
  emit('fo_poseidon_bar_fill.dds', 64, 12, makeBarFill(P.navy));

  emit(
    'fo_poseidon_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: P.tabRest, sideRule: { t: 1, color: P.muted }, topRule: { t: 1, color: P.muted }, bottomRule: { t: 2, color: P.navy } },
      { fill: P.press, sideRule: { t: 1, color: P.ink }, topRule: { t: 1, color: P.ink }, bottomRule: { t: 2, color: P.navy } },
      { fill: P.cream, sideRule: { t: 1, color: P.navy }, topRule: { t: 2, color: P.brass }, bottomRule: { t: 2, color: P.navy } },
      {
        fill: P.tabActive,
        sideRule: { t: 2, color: P.navy },
        topRule: { t: 4, color: P.navy },
        draw: (b, sw, sh, ox, fw) => rect(b, sw, sh, ox + 2, 4, fw - 4, 2, P.brass),
      },
    ]),
  );

  emit(
    'fo_poseidon_btn_flat.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: P.card, border: P.muted },
      { fill: P.press, border: P.ink },
      { fill: P.well, border: P.navy, insetBorder: { inset: 2, color: P.brass } },
      { fill: P.tabRest, border: P.muted },
    ]),
  );

  emit('fo_medtek_canvas.dds', 64, 64, makeFramedPlate(64, 64, M.ivory, 2, P.ink, 3, M.teal));
  emit('fo_medtek_card.dds', 64, 64, makeFramedPlate(64, 64, M.card, 1, M.slateBlue));
  emit('fo_medtek_well.dds', 64, 64, makeFramedPlate(64, 64, M.well, 1, M.teal));
  emit('fo_medtek_rule.dds', 538, 5, makeMedtekRule());
  emit('fo_medtek_stamp.dds', 64, 24, makeStamp());
  emit('fo_medtek_bar_fill.dds', 64, 12, makeBarFill(M.teal));
  emit('fo_medtek_crt_recess.dds', 64, 64, makeFramedPlate(64, 64, M.crtBg, 2, M.crtBezel, 3, M.crtHair));

  emit(
    'fo_medtek_btn_flat.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      { fill: M.card, border: M.slateBlue },
      { fill: M.press, border: P.ink },
      { fill: M.well, border: M.teal, insetBorder: { inset: 2, color: M.teal } },
      { fill: M.well, border: P.muted },
    ]),
  );
}

main();
