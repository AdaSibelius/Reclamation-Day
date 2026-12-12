import fs from 'node:fs';
import path from 'node:path';
import { makeRng, type BalanceScenario, type RegimeName, type RunResult } from '../lib/sim-engine.ts';

interface ScorchedParams {
  evt1InocA: number;
  evt1DefB: number;
  evt1DefC: number;
  evt2InocA: number;
  evt3DefA: number;
  fundInoc: number;
  fundGold: number;
  fundFreq: number;
  fortInoc: number;
  fortDef: number;
  fortGold: number;
  fortDefThresh: number;
  fortFreq: number;
  shareInoc: number;
  shareFreq: number;
  modusDef: number;
  modusInoc: number;
  modusGold: number;
  modusFreq: number;
  war1Thresh: number;
  war1Inoc: number;
  war1Def: number;
  war2Thresh: number;
  war2Inoc: number;
  war2Def: number;
  plagueInoc: number;
  plagueDef: number;
  plagueDefCap: number;
  peaceDefCool: number;
  peaceNeedsPlagueFree: boolean;
}

interface TagState {
  isWv: boolean;
  atWar: boolean;
  gold: number;
  inocUntil: number;
  shareUntil: number;
  fortUntil: number;
  modusUntil: number;
  nextFund: number;
  nextFort: number;
  nextShare: number;
  nextModus: number;
  cdFund: number;
  cdFort: number;
  cdShare: number;
  cdModus: number;
  cdNuke: number;
}

function readModFile(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').replace(/^\uFEFF/, '');
}

function matchInt(text: string, re: RegExp, fallback: number, label: string): number {
  const m = re.exec(text);
  if (!m?.[1]) {
    console.warn(`[sim:scorched] Fallback ${fallback} for '${label}'`);
    return fallback;
  }
  return Number.parseInt(m[1], 10);
}

function loadLiveParams(): ScorchedParams {
  const evts = readModFile('mod/in_game/events/fo_scorched_events.txt');
  const acts = readModFile('mod/in_game/common/generic_actions/fo_scorched_actions.txt');
  const effs = readModFile('mod/in_game/common/scripted_effects/fo_scorched_effects.txt');
  const b1 = evts.slice(evts.indexOf('fo_scorched.1 ='), evts.indexOf('fo_scorched.2 ='));
  const b2 = evts.slice(evts.indexOf('fo_scorched.2 ='), evts.indexOf('fo_scorched.3 ='));
  const b3 = evts.slice(evts.indexOf('fo_scorched.3 ='), evts.indexOf('fo_scorched.4 ='));
  const aFund = acts.slice(acts.indexOf('fo_action_fund_inoculation ='), acts.indexOf('fo_action_fortify_fissures ='));
  const aFort = acts.slice(acts.indexOf('fo_action_fortify_fissures ='), acts.indexOf('fo_action_share_field_data ='));
  const aShare = acts.slice(acts.indexOf('fo_action_share_field_data ='), acts.indexOf('fo_action_modus_telemetry_deal ='));
  const aModus = acts.slice(acts.indexOf('fo_action_modus_telemetry_deal ='));
  const eWar1Start = effs.indexOf('limit = { var:fo_appalachian_wars');
  const eWar2Idx = effs.indexOf('limit = { var:fo_appalachian_wars >=', eWar1Start + 35);
  const eWar1 = effs.slice(eWar1Start, eWar2Idx);
  const eWar2 = effs.slice(eWar2Idx, effs.indexOf('disease_is_active = disease:fo_scorched_plague'));
  const ePlague = effs.slice(effs.indexOf('disease_is_active = disease:fo_scorched_plague'), effs.indexOf('has_country_modifier = fo_inoculation_campaign'));
  const ePeace = effs.slice(effs.indexOf('has_country_modifier = fo_medical_telemetry_shared'), effs.indexOf('clamp_variable'));
  const capM = /var:fo_inoculation_progress < (\d+)/.exec(ePlague);
  return {
    evt1InocA: matchInt(b1, /fo_inoculation_progress add = (\d+)/, 1, 'evt1InocA'),
    evt1DefB: matchInt(b1, /fo_modus_defcon subtract = (\d+)/, 1, 'evt1DefB'),
    evt1DefC: matchInt(b1, /fo_modus_defcon add = (\d+)/, 2, 'evt1DefC'),
    evt2InocA: matchInt(b2, /fo_inoculation_progress add = (\d+)/, 3, 'evt2InocA'),
    evt3DefA: matchInt(b3, /fo_modus_defcon add = (\d+)/, 3, 'evt3DefA'),
    fundInoc: matchInt(aFund, /fo_inoculation_progress add = (\d+)/, 6, 'fundInoc'),
    fundGold: matchInt(aFund, /gold >= (\d+)/, 40, 'fundGold'),
    fundFreq: matchInt(aFund, /ai_tick_frequency = (\d+)/, 24, 'fundFreq'),
    fortInoc: matchInt(aFort, /fo_inoculation_progress add = (\d+)/, 1, 'fortInoc'),
    fortDef: matchInt(aFort, /fo_modus_defcon subtract = (\d+)/, 9, 'fortDef'),
    fortGold: matchInt(aFort, /gold >= (\d+)/, 35, 'fortGold'),
    fortDefThresh: matchInt(aFort, /var:fo_modus_defcon >= (\d+)/, 45, 'fortDefThresh'),
    fortFreq: matchInt(aFort, /ai_tick_frequency = (\d+)/, 24, 'fortFreq'),
    shareInoc: matchInt(aShare, /fo_inoculation_progress add = (\d+)/, 2, 'shareInoc'),
    shareFreq: matchInt(aShare, /ai_tick_frequency = (\d+)/, 36, 'shareFreq'),
    modusDef: matchInt(aModus, /fo_modus_defcon add = (\d+)/, 6, 'modusDef'),
    modusInoc: matchInt(aModus, /fo_inoculation_progress subtract = (\d+)/, 1, 'modusInoc'),
    modusGold: matchInt(aModus, /gold >= (\d+)/, 40, 'modusGold'),
    modusFreq: matchInt(aModus, /ai_tick_frequency = (\d+)/, 36, 'modusFreq'),
    war1Thresh: matchInt(eWar1, /var:fo_appalachian_wars >= (\d+)/, 2, 'war1Thresh'),
    war1Inoc: /fo_inoculation_progress subtract = (\d+)/.exec(eWar1)?.[1] ? Number.parseInt(/fo_inoculation_progress subtract = (\d+)/.exec(eWar1)![1]!, 10) : 0,
    war1Def: matchInt(eWar1, /fo_modus_defcon add = (\d+)/, 1, 'war1Def'),
    war2Thresh: matchInt(eWar2, /var:fo_appalachian_wars >= (\d+)/, 4, 'war2Thresh'),
    war2Inoc: /fo_inoculation_progress subtract = (\d+)/.exec(eWar2)?.[1] ? Number.parseInt(/fo_inoculation_progress subtract = (\d+)/.exec(eWar2)![1]!, 10) : 0,
    war2Def: matchInt(eWar2, /fo_modus_defcon add = (\d+)/, 1, 'war2Def'),
    plagueInoc: matchInt(ePlague, /fo_inoculation_progress subtract = (\d+)/, 1, 'plagueInoc'),
    plagueDef: matchInt(ePlague, /fo_modus_defcon add = (\d+)/, 1, 'plagueDef'),
    plagueDefCap: capM?.[1] ? Number.parseInt(capM[1], 10) : 100,
    peaceDefCool: matchInt(ePeace, /fo_modus_defcon subtract = (\d+)/, 1, 'peaceDefCool'),
    peaceNeedsPlagueFree: ePeace.includes('NOT = { disease_is_active = disease:fo_scorched_plague }'),
  };
}

const REGIME_CONF: Record<RegimeName, { startWarP: number; endWarP: number; incomeMean: number }> = {
  peaceful: { startWarP: 0.008, endWarP: 0.14, incomeMean: 2.2 },
  baseline: { startWarP: 0.025, endWarP: 0.09, incomeMean: 1.8 },
  chaotic: { startWarP: 0.055, endWarP: 0.06, incomeMean: 1.6 },
};

const clamp = (v: number): number => Math.max(0, Math.min(100, v));

export function createScorchedCrisisScenario(): BalanceScenario {
  const p = loadLiveParams();
  return {
    id: 'fo_sit_scorched_crisis',
    title: 'The Scorched Crisis',
    describeParams: () => [
      `Events (8 WV tags): \`fo_scorched.1\` (+${p.evt1InocA} inoc / -${p.evt1DefB}..+${p.evt1DefC} defcon), \`.2\` (+${p.evt2InocA} inoc max), \`.3\` (+${p.evt3DefA} defcon max)`,
      `Actions (12 regional tags, 5y cd): \`fund_inoculation\` (+${p.fundInoc} inoc, freq=${p.fundFreq}m), \`fortify_fissures\` (+${p.fortInoc} inoc / -${p.fortDef} defcon, freq=${p.fortFreq}m), \`share_field_data\` (+${p.shareInoc} inoc, freq=${p.shareFreq}m), \`modus_deal\` (+${p.modusDef} defcon / -${p.modusInoc} inoc, freq=${p.modusFreq}m)`,
      `Monthly pulse: war>=${p.war1Thresh} (-${p.war1Inoc}/+${p.war1Def}), war>=${p.war2Thresh} (-${p.war2Inoc}/+${p.war2Def}), plague (-${p.plagueInoc}/+${p.plagueDef} if inoc<${p.plagueDefCap}), campaign (+1 inoc), peaceful shared (+1 inoc), peace (-${p.peaceDefCool} defcon)`,
    ],
    runCampaign(seed: number, regime: RegimeName, maxMonths: number): RunResult {
      const rng = makeRng(seed);
      const rc = REGIME_CONF[regime];
      const tags: TagState[] = Array.from({ length: 12 }, (_, i) => ({
        isWv: i < 8,
        atWar: false,
        gold: 22 + rng() * 25,
        inocUntil: 0,
        shareUntil: 0,
        fortUntil: 0,
        modusUntil: 0,
        nextFund: Math.floor(rng() * p.fundFreq),
        nextFort: Math.floor(rng() * p.fortFreq),
        nextShare: Math.floor(rng() * p.shareFreq),
        nextModus: Math.floor(rng() * p.modusFreq),
        cdFund: 0,
        cdFort: 0,
        cdShare: 0,
        cdModus: 0,
        cdNuke: 0,
      }));
      let inoc = 0, defcon = 10, peakDefcon = 10, reachedDefcon1 = false, plagueLeft = 42;
      let firedVaccine = false, firedEnclave = false;
      const counts: Record<string, number> = { fund: 0, fortify: 0, share: 0, modus: 0, nuke: 0 };
      const inc = (k: string): void => { counts[k] = (counts[k] ?? 0) + 1; };

      for (const t of tags) {
        if (!t.isWv) continue;
        const r = rng();
        if (r < 0.45) { t.inocUntil = 60; inoc = clamp(inoc + p.evt1InocA); }
        else if (r < 0.78) { t.fortUntil = 60; defcon = clamp(defcon - p.evt1DefB); }
        else { defcon = clamp(defcon + p.evt1DefC); }
      }

      for (let m = 1; m <= maxMonths; m++) {
        let wvWars = 0, hasCamp = false, hasShare = false;
        for (const t of tags) {
          t.atWar = t.atWar ? rng() >= rc.endWarP : rng() < rc.startWarP;
          t.gold = Math.max(0, t.gold + rc.incomeMean * (t.atWar ? 0.4 : 1.0));
          if (t.isWv && t.atWar) wvWars++;
          if (t.isWv && t.inocUntil > m) hasCamp = true;
          if (t.isWv && t.shareUntil > m) hasShare = true;
        }
        if (wvWars >= p.war1Thresh) { inoc -= p.war1Inoc; defcon += p.war1Def; if (wvWars >= p.war2Thresh) { inoc -= p.war2Inoc; defcon += p.war2Def; } }
        if (plagueLeft > 0) { inoc -= p.plagueInoc; if (inoc < p.plagueDefCap) defcon += p.plagueDef; plagueLeft--; }
        if (hasCamp) inoc += 1;
        if (wvWars <= 0 && hasShare) inoc += 1;
        if (wvWars <= 0 && (!p.peaceNeedsPlagueFree || plagueLeft <= 0)) defcon -= p.peaceDefCool;
        inoc = clamp(inoc);
        defcon = clamp(defcon);
        if (defcon > peakDefcon) peakDefcon = defcon;
        if (defcon >= 100) reachedDefcon1 = true;

        if (!firedVaccine && inoc >= 25) {
          firedVaccine = true;
          for (const t of tags) if (t.isWv) inoc = clamp(inoc + (rng() < 0.6 ? p.evt2InocA : 2));
        }
        if (!firedEnclave && defcon >= 35) {
          firedEnclave = true;
          for (const t of tags) {
            if (!t.isWv) continue;
            const r = rng();
            if (r < (regime === 'chaotic' ? 0.6 : 0.35)) { t.modusUntil = m + 120; defcon = clamp(defcon + p.evt3DefA); }
            else if (r < 0.75) defcon = clamp(defcon - 2);
            else defcon = clamp(defcon + 1);
          }
        }
        if (defcon >= 50 && plagueLeft <= 0) plagueLeft = 36 + Math.floor(rng() * 24);

        for (const t of tags) {
          if (t.modusUntil > m && defcon >= 100 && t.gold >= 50 && t.cdNuke <= m && rng() < 0.25) {
            t.gold -= 50; t.cdNuke = m + 60; inc('nuke');
            return { months: m, outcome: 'fo_sit_scorched_crisis_nuke', peakDefcon: 100, reachedDefcon1: true, actionCounts: counts };
          }
          if (m >= t.nextFund) {
            t.nextFund += p.fundFreq;
            if (t.cdFund <= m && t.inocUntil <= m && t.gold >= p.fundGold) {
              t.gold -= 35; t.cdFund = m + 60; t.inocUntil = m + 36; inoc = clamp(inoc + p.fundInoc); inc('fund');
            }
          }
          if (m >= t.nextFort) {
            t.nextFort += p.fortFreq;
            if (t.cdFort <= m && t.fortUntil <= m && t.gold >= p.fortGold && defcon >= p.fortDefThresh) {
              t.gold -= 20; t.cdFort = m + 60; t.fortUntil = m + 36; inoc = clamp(inoc + p.fortInoc); defcon = clamp(defcon - p.fortDef); inc('fortify');
            }
          }
          if (m >= t.nextShare) {
            t.nextShare += p.shareFreq;
            if (t.cdShare <= m && !t.atWar && t.shareUntil <= m && t.isWv && m >= 12) {
              t.cdShare = m + 60; t.shareUntil = m + 36; inoc = clamp(inoc + p.shareInoc); inc('share');
            }
          }
          if (m >= t.nextModus) {
            t.nextModus += p.modusFreq;
            if (t.cdModus <= m && t.modusUntil <= m && t.gold >= 15 && (t.atWar || t.gold >= p.modusGold)) {
              t.gold -= 15; t.cdModus = m + 60; t.modusUntil = m + 60; defcon = clamp(defcon + p.modusDef); inoc = clamp(inoc - p.modusInoc); inc('modus');
            }
          }
        }
        if (inoc >= 100) return { months: m, outcome: 'fo_sit_scorched_crisis_end', peakDefcon, reachedDefcon1, actionCounts: counts };
      }
      return { months: maxMonths, outcome: 'fo_sit_scorched_crisis_endemic', peakDefcon, reachedDefcon1, actionCounts: counts };
    },
  };
}
