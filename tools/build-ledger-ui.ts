import path from 'node:path';
import {
  CLEAR_RGBA,
  make4FrameStrip,
  makeBuf,
  makeFramedPlate,
  rect,
  strokeBox,
  writeDds,
  type Rgba,
} from './lib/ui-draw.ts';

const OUT_DIR = path.resolve(process.cwd(), 'mod/in_game/gfx/interface/fo_ui/ledger');
const TAG = 'build-ledger-ui';

const C = {
  cream: [221, 217, 202, 255] as Rgba,       // #DDD9CA
  stripe: [210, 206, 189, 255] as Rgba,      // #D2CEBD
  stripeSoft: [210, 206, 189, 170] as Rgba,
  card: [228, 224, 210, 255] as Rgba,        // #E4E0D2
  hover: [232, 228, 215, 255] as Rgba,
  press: [196, 191, 169, 255] as Rgba,
  track: [200, 195, 176, 255] as Rgba,
  ink: [28, 27, 25, 255] as Rgba,            // #1C1B19
  muted: [74, 70, 62, 255] as Rgba,          // #4A463E
  rule: [152, 146, 130, 255] as Rgba,
  vaultBlue: [44, 82, 120, 255] as Rgba,     // #2C5278
  brass: [179, 138, 46, 255] as Rgba,        // #B38A2E
  crimson: [140, 38, 38, 255] as Rgba,       // #8C2626
  crimsonBg: [224, 198, 194, 255] as Rgba,
};

function emit(name: string, w: number, h: number, rgba: Uint8Array): void {
  writeDds(OUT_DIR, name, w, h, rgba, TAG);
}

function makeHeaderRule(): Uint8Array {
  const buf = makeBuf(538, 6);
  rect(buf, 538, 6, 0, 0, 538, 3, C.vaultBlue);
  rect(buf, 538, 6, 0, 4, 538, 2, C.brass);
  return buf;
}

function makeSliderTrack(): Uint8Array {
  const buf = makeBuf(128, 12, C.track);
  strokeBox(buf, 128, 12, 0, 0, 128, 12, 1, C.muted);
  for (let x = 16; x < 128; x += 16) {
    const h = x % 32 === 0 ? 4 : 2;
    rect(buf, 128, 12, x, 1, 1, h, C.muted);
    rect(buf, 128, 12, x, 11 - h, 1, h, C.muted);
  }
  return buf;
}

function makeSliderRange(): Uint8Array {
  const buf = makeBuf(128, 12, C.cream);
  rect(buf, 128, 12, 0, 0, 128, 1, C.vaultBlue);
  rect(buf, 128, 12, 0, 11, 128, 1, C.vaultBlue);
  for (let x = 16; x < 128; x += 16) {
    rect(buf, 128, 12, x, 1, 1, 2, C.rule);
    rect(buf, 128, 12, x, 9, 1, 2, C.rule);
  }
  return buf;
}

function makeSliderFill(): Uint8Array {
  const buf = makeBuf(128, 12, C.vaultBlue);
  rect(buf, 128, 12, 0, 0, 128, 1, C.ink);
  rect(buf, 128, 12, 0, 11, 128, 1, C.ink);
  rect(buf, 128, 12, 0, 1, 128, 1, C.brass);
  return buf;
}

function makeSliderThumb(): Uint8Array {
  const buf = makeBuf(12, 18, CLEAR_RGBA);
  rect(buf, 12, 18, 1, 1, 10, 16, C.brass);
  strokeBox(buf, 12, 18, 1, 1, 10, 16, 1, C.ink);
  rect(buf, 12, 18, 5, 4, 2, 10, C.ink);
  return buf;
}

function main(): void {
  emit('fo_ledger_canvas.dds', 64, 64, makeFramedPlate(64, 64, C.cream, 2, C.ink, 3, C.vaultBlue));
  emit('fo_ledger_card.dds', 64, 64, makeFramedPlate(64, 64, C.card, 1, C.muted));
  emit('fo_ledger_well.dds', 64, 64, makeFramedPlate(64, 64, C.stripe, 1, C.vaultBlue));
  emit('fo_ledger_stripe.dds', 64, 28, makeBuf(64, 28, C.stripeSoft));
  emit('fo_ledger_header_rule.dds', 538, 6, makeHeaderRule());
  emit('fo_ledger_bankrupt_bg.dds', 64, 36, makeFramedPlate(64, 36, C.crimsonBg, 2, C.crimson));

  emit('fo_ledger_slider_track.dds', 128, 12, makeSliderTrack());
  emit('fo_ledger_slider_range.dds', 128, 12, makeSliderRange());
  emit('fo_ledger_slider_fill.dds', 128, 12, makeSliderFill());
  emit('fo_ledger_slider_thumb.dds', 12, 18, makeSliderThumb());

  emit(
    'fo_ledger_tab_btn.dds',
    512,
    32,
    make4FrameStrip(128, 32, [
      {
        fill: C.stripe,
        sideRule: { t: 1, color: C.muted },
        topRule: { t: 1, color: C.muted },
        bottomRule: { t: 2, color: C.vaultBlue },
      },
      {
        fill: C.press,
        sideRule: { t: 1, color: C.ink },
        topRule: { t: 1, color: C.ink },
        bottomRule: { t: 2, color: C.vaultBlue },
      },
      {
        fill: C.hover,
        sideRule: { t: 1, color: C.vaultBlue },
        topRule: { t: 2, color: C.brass },
        bottomRule: { t: 2, color: C.vaultBlue },
      },
      {
        fill: C.cream,
        sideRule: { t: 1, color: C.vaultBlue },
        topRule: { t: 3, color: C.vaultBlue },
        draw: (b, sw, sh, ox, fw) => {
          rect(b, sw, sh, ox + 1, 3, fw - 2, 1, C.brass);
        },
      },
    ]),
  );
}

main();
