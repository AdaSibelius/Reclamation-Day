import fs from 'node:fs';
import path from 'node:path';
import { relPath, walkFiles } from './lib/fs-utils.ts';

interface RefError {
  file: string;
  line: number;
  message: string;
}

interface ModIndex {
  tags: Set<string>;
  modifiers: Set<string>;
  staticModifiers: Set<string>;
  cultures: Set<string>;
  cultureGroups: Set<string>;
  religions: Set<string>;
  religionGroups: Set<string>;
  goods: Set<string>;
  buildings: Set<string>;
  diseases: Set<string>;
  situations: Set<string>;
  ios: Set<string>;
  ages: Set<string>;
  advances: Set<string>;
  genericActions: Set<string>;
  events: Set<string>;
  locKeys: Set<string>;
}

const COMMON_BASES = ['mod/in_game/common', 'mod/main_menu/common', 'mod/common'];

function expandDirs(subpaths: string[]): string[] {
  return COMMON_BASES.flatMap((base) => subpaths.map((sub) => `${base}/${sub}`));
}

function collectTopLevelIds(dirs: string[], pattern: RegExp): Set<string> {
  const ids = new Set<string>();
  for (const dir of dirs) {
    for (const filePath of walkFiles(path.resolve(process.cwd(), dir), new Set(['.txt']))) {
      const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
      let depth = 0;
      for (const rawLine of lines) {
        const clean = rawLine.replace(/#.*$/, '').trim();
        if (!clean) continue;
        if (depth === 0) {
          const m = /^([A-Za-z0-9_]+)\s*=/.exec(clean);
          if (m?.[1] && pattern.test(m[1])) ids.add(m[1]);
        }
        for (const ch of clean) {
          if (ch === '{') depth++;
          else if (ch === '}') depth = Math.max(0, depth - 1);
        }
      }
    }
  }
  return ids;
}

function collectEventIds(): Set<string> {
  const ids = new Set<string>();
  for (const dir of ['mod/in_game/events', 'mod/events']) {
    for (const filePath of walkFiles(path.resolve(process.cwd(), dir), new Set(['.txt']))) {
      const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
      let depth = 0;
      for (const rawLine of lines) {
        const clean = rawLine.replace(/#.*$/, '').trim();
        if (!clean) continue;
        if (depth === 0) {
          const blockMatch = /^(fo_[A-Za-z0-9_]+\.\d+)\s*=/.exec(clean);
          if (blockMatch?.[1]) ids.add(blockMatch[1]);
        } else {
          const idMatch = /^id\s*=\s*(fo_[A-Za-z0-9_.]+)/.exec(clean);
          if (idMatch?.[1]) ids.add(idMatch[1]);
        }
        for (const ch of clean) {
          if (ch === '{') depth++;
          else if (ch === '}') depth = Math.max(0, depth - 1);
        }
      }
    }
  }
  return ids;
}

function collectLocKeys(): Set<string> {
  const keys = new Set<string>();
  const ymlFiles = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.yml'])).filter((f) =>
    relPath(f).includes('/localization/'),
  );
  for (const filePath of ymlFiles) {
    const text = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    for (const rawLine of text.split(/\r?\n/)) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const m = /^([A-Za-z0-9_.]+):\d*\s+"/.exec(trimmed);
      if (m?.[1]) keys.add(m[1]);
    }
  }
  return keys;
}

function validateReferences(index: ModIndex): RefError[] {
  const errors: RefError[] = [];
  const allTxt = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.txt']));

  for (const filePath of allTxt) {
    const file = relPath(filePath);
    const isEvent = file.includes('/events/');
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const clean = (lines[i] ?? '').replace(/#.*$/, '').trim();
      if (!clean) continue;

      if (isEvent) {
        const locRef = /^(?:title|desc|name)\s*=\s*(fo_[A-Za-z0-9_.]+)/.exec(clean);
        if (locRef?.[1] && !index.locKeys.has(locRef[1])) {
          errors.push({ file, line: i + 1, message: `Missing localization key '${locRef[1]}'` });
        }
      }

      const evtRef = /\b(?:trigger_event|trigger_event_non_silently)\s*=\s*(?:id\s*=\s*)?(fo_[A-Za-z0-9_.]+)/.exec(clean);
      if (evtRef?.[1] && !index.events.has(evtRef[1])) {
        errors.push({ file, line: i + 1, message: `Dangling event reference '${evtRef[1]}'` });
      }

      const modRef = /\b(?:add_modifier|add_country_modifier|has_modifier|remove_modifier)\s*=\s*(?:(?:name|modifier)\s*=\s*)?(fo_[A-Za-z0-9_]+)/.exec(clean)
        ?? /^\s*modifier\s*=\s*(fo_[A-Za-z0-9_]+)/.exec(clean);
      if (modRef?.[1] && !index.modifiers.has(modRef[1]) && !index.staticModifiers.has(modRef[1])) {
        errors.push({ file, line: i + 1, message: `Dangling modifier reference '${modRef[1]}'` });
      }
    }
  }

  for (const tag of index.tags) {
    if (!index.locKeys.has(tag)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Country tag '${tag}' missing localization key '${tag}'` });
    }
    if (!index.locKeys.has(`${tag}_ADJ`)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Country tag '${tag}' missing adjective key '${tag}_ADJ'` });
    }
  }

  for (const id of index.staticModifiers) {
    if (!index.locKeys.has(`STATIC_MODIFIER_NAME_${id}`)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Static modifier '${id}' missing 'STATIC_MODIFIER_NAME_${id}'` });
    }
  }

  for (const id of index.ages) {
    if (!index.locKeys.has(`age_format_${id}`)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Age '${id}' missing 'age_format_${id}'` });
    }
  }

  for (const id of index.religions) {
    if (!index.locKeys.has(`${id}_ADJ`)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Religion '${id}' missing '${id}_ADJ'` });
    }
  }

  for (const id of [
    ...index.modifiers,
    ...index.cultures,
    ...index.cultureGroups,
    ...index.religions,
    ...index.religionGroups,
    ...index.goods,
    ...index.buildings,
    ...index.diseases,
    ...index.situations,
    ...index.ios,
    ...index.ages,
    ...index.advances,
    ...index.genericActions,
  ]) {
    if (!index.locKeys.has(id)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Defined ID '${id}' has no localization key` });
    }
  }

  for (const id of index.genericActions) {
    if (!index.locKeys.has(`${id}_desc`)) {
      errors.push({ file: 'mod/**/localization', line: 1, message: `Generic action '${id}' missing '${id}_desc'` });
    }
  }

  checkOccupiedLocationNames(index, errors);

  return errors;
}

function checkOccupiedLocationNames(index: ModIndex, errors: RefError[]): void {
  const setupFile = path.resolve(process.cwd(), 'mod/main_menu/setup/2102/10_countries.txt');
  if (!fs.existsSync(setupFile)) return;
  const lines = fs.readFileSync(setupFile, 'utf8').split(/\r?\n/);
  let inCore = false;
  for (let i = 0; i < lines.length; i++) {
    const clean = (lines[i] ?? '').replace(/#.*$/, '').trim();
    if (!clean) continue;
    if (/^own_control_core\s*=\s*\{/.test(clean)) inCore = true;
    if (!inCore) continue;
    const segment = clean.replace(/^own_control_core\s*=\s*\{/, '').replace(/\}.*$/, '').trim();
    for (const tok of segment.split(/\s+/).filter(Boolean)) {
      if (!index.locKeys.has(tok)) {
        errors.push({ file: 'mod/main_menu/setup/2102/10_countries.txt', line: i + 1, message: `Occupied location '${tok}' missing Fallout localization key` });
      }
    }
    if (clean.includes('}')) inCore = false;
  }
}

function main(): void {
  const index: ModIndex = {
    tags: collectTopLevelIds([...expandDirs(['countries', 'country_definitions']), 'mod/in_game/setup/countries'], /^[A-Z]{3}$/),
    modifiers: collectTopLevelIds(expandDirs(['modifiers']), /^fo_[A-Za-z0-9_]+$/),
    staticModifiers: collectTopLevelIds(expandDirs(['static_modifiers']), /^fo_[A-Za-z0-9_]+$/),
    cultures: collectTopLevelIds(expandDirs(['cultures']), /^fo_[A-Za-z0-9_]+$/),
    cultureGroups: collectTopLevelIds(expandDirs(['culture_groups']), /^fo_[A-Za-z0-9_]+$/),
    religions: collectTopLevelIds(expandDirs(['religions']), /^fo_[A-Za-z0-9_]+$/),
    religionGroups: collectTopLevelIds(expandDirs(['religion_groups']), /^fo_[A-Za-z0-9_]+$/),
    goods: collectTopLevelIds(expandDirs(['goods']), /^fo_[A-Za-z0-9_]+$/),
    buildings: collectTopLevelIds(expandDirs(['building_types']), /^fo_[A-Za-z0-9_]+$/),
    diseases: collectTopLevelIds(expandDirs(['diseases']), /^fo_[A-Za-z0-9_]+$/),
    situations: collectTopLevelIds(expandDirs(['situations']), /^fo_[A-Za-z0-9_]+$/),
    ios: collectTopLevelIds(expandDirs(['international_organizations']), /^fo_[A-Za-z0-9_]+$/),
    ages: collectTopLevelIds(expandDirs(['age']), /^fo_[A-Za-z0-9_]+$/),
    advances: collectTopLevelIds(expandDirs(['advances']), /^fo_[A-Za-z0-9_]+$/),
    genericActions: collectTopLevelIds(expandDirs(['generic_actions']), /^fo_[A-Za-z0-9_]+$/),
    events: collectEventIds(),
    locKeys: collectLocKeys(),
  };

  const errors = validateReferences(index);
  if (errors.length > 0) {
    console.error(`[check:refs] FAILED with ${errors.length} integrity error(s):`);
    for (const err of errors) console.error(`  ${err.file}:${err.line} - ${err.message}`);
    process.exit(1);
  }

  console.log(
    `[check:refs] PASS (tags=${index.tags.size}, modifiers=${index.modifiers.size + index.staticModifiers.size}, cultures=${index.cultures.size}, religions=${index.religions.size}, goods=${index.goods.size}, buildings=${index.buildings.size}, diseases=${index.diseases.size}, situations=${index.situations.size}, ios=${index.ios.size}, ages=${index.ages.size}, advances=${index.advances.size}, actions=${index.genericActions.size}, events=${index.events.size}, locKeys=${index.locKeys.size}).`,
  );
}

main();
