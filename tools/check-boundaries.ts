import fs from 'node:fs';
import path from 'node:path';
import { countLines, relPath, walkFiles } from './lib/fs-utils.ts';

const TARGET_LINES = 250;
const MAX_LINES = 300;
const STRUCTURAL_KEYS = new Set(['namespace', 'replace_path', 'supported_version', 'name', 'version', 'tags']);
const DOCUMENTED_OVERRIDE_FILES = new Set([
  'mod/main_menu/common/bookmarks/00_bookmarks.txt', 'mod/main_menu/common/scenarios/00_scenarios.txt',
  'mod/main_menu/localization/english/replace/fo_appalachia_locations_l_english.yml',
  'mod/main_menu/localization/english/replace/fo_estates_l_english.yml',
  'mod/main_menu/localization/english/replace/fo_government_and_reclamation_l_english.yml',
  'mod/main_menu/localization/english/replace/fo_outliner_categories_l_english.yml',
  'mod/in_game/common/customizable_localization/country_name_construction.txt',
  'mod/in_game/gui/z_fo_country_dossier.gui', 'mod/in_game/gui/eventwindow.gui',
  'mod/in_game/gui/fo_robco_event_body.gui', 'mod/in_game/gui/fo_robco_event_options.gui',
  'mod/in_game/gui/fo_event_compat_types.gui', 'mod/in_game/gui/panels/situation/common.gui',
  'mod/in_game/gui/outliner.gui', 'mod/in_game/gui/outliner_entries.gui',
  'mod/loading_screen/gui/fo_textformatting.gui', 'mod/loading_screen/gui/z_fo_tooltip_base.gui',
  'mod/main_menu/gui/shared/z_fo_tooltip_chrome.gui', 'mod/main_menu/gui/shared/z_fo_tooltip_lists.gui',
  'mod/in_game/gui/z_fo_character_frames.gui', 'mod/in_game/gui/economy_lateralview.gui', 'mod/in_game/gui/credit.gui', 'mod/in_game/gui/z_fo_hud_topbar.gui', 'mod/in_game/gui/z_fo_hud_left.gui', 'mod/in_game/gui/z_fo_hud_right.gui', 'mod/in_game/gui/z_fo_hud_bot.gui',
]);

function hasUtf8Bom(buf: Buffer): boolean {
  return buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
}

function hasDoubleUtf8Bom(buf: Buffer): boolean {
  return (
    buf.length >= 6 &&
    buf[0] === 0xef &&
    buf[1] === 0xbb &&
    buf[2] === 0xbf &&
    buf[3] === 0xef &&
    buf[4] === 0xbb &&
    buf[5] === 0xbf
  );
}

interface Finding {
  level: 'error' | 'warning';
  file: string;
  message: string;
}

function checkModMetadata(findings: Finding[]): number {
  const metaPath = path.resolve(process.cwd(), 'mod/.metadata/metadata.json');
  if (!fs.existsSync(metaPath)) return 0;

  const file = relPath(metaPath);
  try {
    const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as Record<string, unknown>;
    for (const key of ['name', 'id', 'version', 'supported_game_version']) {
      if (typeof parsed[key] !== 'string' || !parsed[key].trim()) {
        findings.push({ level: 'error', file, message: `Missing or empty required metadata string '${key}'` });
      }
    }
    const custom = parsed.game_custom_data;
    if (custom !== undefined) {
      if (typeof custom !== 'object' || custom === null) {
        findings.push({ level: 'error', file, message: `'game_custom_data' must be a JSON object` });
      } else {
        const rp = (custom as Record<string, unknown>).replace_paths;
        if (rp !== undefined && (!Array.isArray(rp) || rp.some((x) => typeof x !== 'string'))) {
          findings.push({ level: 'error', file, message: `'game_custom_data.replace_paths' must be an array of strings` });
        }
      }
    }
  } catch (err) {
    findings.push({ level: 'error', file, message: `Invalid JSON: ${err instanceof Error ? err.message : String(err)}` });
  }
  return 1;
}

function checkLineLimits(findings: Finding[]): number {
  const toolFiles = walkFiles(path.resolve(process.cwd(), 'tools'), new Set(['.ts']));
  const modTxtFiles = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.txt', '.gui'])).filter(
    (f) => !relPath(f).includes('/map_data/'),
  );
  const targets = [...toolFiles, ...modTxtFiles];

  for (const filePath of targets) {
    const lines = countLines(fs.readFileSync(filePath, 'utf8'));
    const file = relPath(filePath);
    if (lines > MAX_LINES) {
      findings.push({ level: 'error', file, message: `${lines} lines exceeds hard ceiling (${MAX_LINES})` });
    } else if (lines > TARGET_LINES) {
      findings.push({ level: 'warning', file, message: `${lines} lines exceeds target (${TARGET_LINES})` });
    }
  }
  for (const filePath of modTxtFiles) {
    const file = relPath(filePath);
    const buf = fs.readFileSync(filePath);
    const bomPresent = hasUtf8Bom(buf);
    if (hasDoubleUtf8Bom(buf)) {
      findings.push({
        level: 'error',
        file,
        message: 'Duplicate UTF-8 BOM (0xEF 0xBB 0xBF repeated) — breaks EU5 pdx_gui_factory/lexer parsing',
      });
    } else if (file.startsWith('mod/main_menu/setup/')) {
      if (bomPresent) {
        findings.push({ level: 'error', file, message: 'Unexpected UTF-8 BOM — EU5 pdx_persistent_reader rejects BOM in main_menu/setup/' });
      }
    } else if (!bomPresent) {
      findings.push({ level: 'error', file, message: 'Missing required UTF-8 BOM (0xEF 0xBB 0xBF) for EU5 lexer' });
    }
  }
  return targets.length;
}

function checkScriptNamespaces(findings: Finding[]): number {
  const roots = [
    'mod/loading_screen/common',
    'mod/main_menu/common',
    'mod/in_game/common',
    'mod/in_game/events',
    'mod/in_game/setup/countries',
    'mod/common',
    'mod/events',
  ];
  const files = roots.flatMap((dir) => walkFiles(path.resolve(process.cwd(), dir), new Set(['.txt'])));

  for (const filePath of files) {
    const file = relPath(filePath);
    const buf = fs.readFileSync(filePath);
    const lines = buf.toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
    const isCountryDir = file.includes('/countries/') || file.includes('/country_definitions/') || file.includes('/coat_of_arms/');
    const isDefinesDir = file.includes('/common/defines/');
    const isOnActionDir = file.includes('/common/on_action/');
    const isOverride = DOCUMENTED_OVERRIDE_FILES.has(file);
    const isEventDir = file.includes('/events/');
    let depth = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const clean = (lines[idx] ?? '').replace(/#.*$/, '').trim();
      if (!clean) continue;

      if (depth === 0) {
        const nsMatch = /^namespace\s*=\s*([A-Za-z0-9_]+)/.exec(clean);
        if (nsMatch?.[1] && !nsMatch[1].startsWith('fo_')) {
          findings.push({ level: 'error', file, message: `Line ${idx + 1}: namespace '${nsMatch[1]}' must start with 'fo_'` });
        }
        const topAssign = /^([A-Za-z0-9_.]+)\s*=/.exec(clean);
        const key = topAssign?.[1];
        if (key && !STRUCTURAL_KEYS.has(key) && !isOverride) {
          const validTag = isCountryDir && /^[A-Z]{3}$/.test(key);
          const validDefine = isDefinesDir && /^N[A-Z][A-Za-z0-9_]*$/.test(key);
          const validOnAction = isOnActionDir && /^(?:on_|yearly_|monthly_)[a-z0-9_]+$/.test(key);
          if (!key.startsWith('fo_') && !validTag && !validDefine && !validOnAction) {
            findings.push({ level: 'error', file, message: `Line ${idx + 1}: top-level ID '${key}' violates fo_ / 3-letter tag rule` });
          }
        }
      } else if (isEventDir) {
        const idMatch = /^id\s*=\s*([A-Za-z0-9_.]+)/.exec(clean);
        if (idMatch?.[1] && !idMatch[1].startsWith('fo_')) {
          findings.push({ level: 'error', file, message: `Line ${idx + 1}: event id '${idMatch[1]}' must start with 'fo_'` });
        }
      }

      for (const ch of clean) {
        if (ch === '{') depth++;
        else if (ch === '}') depth = Math.max(0, depth - 1);
      }
    }
  }
  return files.length;
}

function checkLocalizationFiles(findings: Finding[]): number {
  const ymlFiles = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.yml'])).filter((f) =>
    relPath(f).includes('/localization/'),
  );
  const decoder = new TextDecoder('utf-8', { fatal: true });

  for (const filePath of ymlFiles) {
    const file = relPath(filePath);
    const buf = fs.readFileSync(filePath);
    const hasBom = buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
    if (!hasBom) {
      findings.push({ level: 'error', file, message: 'Missing required UTF-8 BOM (0xEF 0xBB 0xBF)' });
    }

    let text: string;
    try {
      text = decoder.decode(hasBom ? buf.subarray(3) : buf);
    } catch {
      findings.push({ level: 'error', file, message: 'Invalid UTF-8 byte sequence' });
      continue;
    }

    const lines = text.split(/\r?\n/);
    let foundHeader = false;
    for (let idx = 0; idx < lines.length; idx++) {
      const trimmed = (lines[idx] ?? '').trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (!foundHeader) {
        foundHeader = true;
        const needsEnglish = file.includes('/english/') || file.endsWith('_l_english.yml');
        if (needsEnglish && trimmed !== 'l_english:') {
          findings.push({ level: 'error', file, message: `Line ${idx + 1}: expected 'l_english:' header, found '${trimmed}'` });
        } else if (!/^l_[a-z_]+:$/.test(trimmed)) {
          findings.push({ level: 'error', file, message: `Line ${idx + 1}: invalid localization header '${trimmed}'` });
        }
        continue;
      }

      const keyMatch = /^([A-Za-z0-9_.]+):\d*\s+"/.exec(trimmed);
      const key = keyMatch?.[1];
      const validStaticModKey = key ? /^STATIC_MODIFIER_(NAME|DESC)_fo_[A-Za-z0-9_]+$/.test(key) : false;
      const validAgeFormatKey = key ? /^age_format_fo_[A-Za-z0-9_]+$/.test(key) : false;
      const isOverrideLoc = DOCUMENTED_OVERRIDE_FILES.has(file);
      if (key && !isOverrideLoc && !key.startsWith('fo_') && !validStaticModKey && !validAgeFormatKey && !/^[A-Z]{3}(_ADJ|_desc|_NAME|_scenario|_scenario_desc)?$/.test(key)) {
        findings.push({ level: 'error', file, message: `Line ${idx + 1}: loc key '${key}' must start with 'fo_' or <TAG>` });
      }
    }
    if (!foundHeader) {
      findings.push({ level: 'error', file, message: 'Missing localization language header (e.g. l_english:)' });
    }
  }
  return ymlFiles.length;
}

function main(): void {
  const findings: Finding[] = [];
  const metaChecked = checkModMetadata(findings);
  const lineCounted = checkLineLimits(findings);
  const scriptCounted = checkScriptNamespaces(findings);
  const locCounted = checkLocalizationFiles(findings);

  const warnings = findings.filter((f) => f.level === 'warning');
  const errors = findings.filter((f) => f.level === 'error');
  for (const w of warnings) console.warn(`[check:boundaries] WARN  ${w.file}: ${w.message}`);

  if (errors.length > 0) {
    console.error(`[check:boundaries] FAILED with ${errors.length} error(s):`);
    for (const e of errors) console.error(`  ${e.file}: ${e.message}`);
    process.exit(1);
  }

  console.log(
    `[check:boundaries] PASS (metadata=${metaChecked}, size=${lineCounted}, script=${scriptCounted}, yml=${locCounted}, warnings=${warnings.length}).`,
  );
}

main();
