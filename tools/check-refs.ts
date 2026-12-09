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
  cultures: Set<string>;
  religions: Set<string>;
  goods: Set<string>;
  events: Set<string>;
  locKeys: Set<string>;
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
  for (const filePath of walkFiles(path.resolve(process.cwd(), 'mod/events'), new Set(['.txt']))) {
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const clean = rawLine.replace(/#.*$/, '').trim();
      const m = /^id\s*=\s*(fo_[A-Za-z0-9_.]+)/.exec(clean);
      if (m?.[1]) ids.add(m[1]);
    }
  }
  return ids;
}

function collectLocKeys(): Set<string> {
  const keys = new Set<string>();
  for (const filePath of walkFiles(path.resolve(process.cwd(), 'mod/localization'), new Set(['.yml']))) {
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
    const isEvent = file.startsWith('mod/events/');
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

      const evtRef = /\btrigger_event\s*=\s*(?:id\s*=\s*)?(fo_[A-Za-z0-9_.]+)/.exec(clean);
      if (evtRef?.[1] && !index.events.has(evtRef[1])) {
        errors.push({ file, line: i + 1, message: `Dangling event reference '${evtRef[1]}'` });
      }

      const modRef = /\b(?:add_modifier|has_modifier|remove_modifier)\s*=\s*(?:name\s*=\s*)?(fo_[A-Za-z0-9_]+)/.exec(clean);
      if (modRef?.[1] && !index.modifiers.has(modRef[1])) {
        errors.push({ file, line: i + 1, message: `Dangling modifier reference '${modRef[1]}'` });
      }
    }
  }

  for (const id of [...index.modifiers, ...index.cultures, ...index.religions, ...index.goods]) {
    if (!index.locKeys.has(id)) {
      errors.push({ file: 'mod/localization', line: 1, message: `Defined ID '${id}' has no localization key` });
    }
  }

  return errors;
}

function main(): void {
  const index: ModIndex = {
    tags: collectTopLevelIds(['mod/common/countries', 'mod/common/country_definitions'], /^[A-Z]{3}$/),
    modifiers: collectTopLevelIds(['mod/common/modifiers', 'mod/common/static_modifiers'], /^fo_[A-Za-z0-9_]+$/),
    cultures: collectTopLevelIds(['mod/common/cultures'], /^fo_[A-Za-z0-9_]+$/),
    religions: collectTopLevelIds(['mod/common/religions'], /^fo_[A-Za-z0-9_]+$/),
    goods: collectTopLevelIds(['mod/common/goods'], /^fo_[A-Za-z0-9_]+$/),
    events: collectEventIds(),
    locKeys: collectLocKeys(),
  };

  const errors = validateReferences(index);
  if (errors.length > 0) {
    console.error(`[check:refs] FAILED with ${errors.length} integrity error(s):`);
    for (const err of errors) {
      console.error(`  ${err.file}:${err.line} - ${err.message}`);
    }
    process.exit(1);
  }

  console.log(
    `[check:refs] PASS (tags=${index.tags.size}, modifiers=${index.modifiers.size}, cultures=${index.cultures.size}, religions=${index.religions.size}, goods=${index.goods.size}, events=${index.events.size}, locKeys=${index.locKeys.size}).`,
  );
}

main();
