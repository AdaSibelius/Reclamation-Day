import fs from 'node:fs';
import path from 'node:path';
import { countLines, relPath, walkFiles } from './lib/fs-utils.ts';

const TARGET_LINES = 250;
const MAX_LINES = 300;
const STRUCTURAL_KEYS = new Set(['namespace', 'replace_path', 'supported_version', 'name', 'version', 'tags']);

interface Finding {
  level: 'error' | 'warning';
  file: string;
  message: string;
}

function checkLineLimits(findings: Finding[]): number {
  const toolFiles = walkFiles(path.resolve(process.cwd(), 'tools'), new Set(['.ts']));
  const modTxtFiles = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.txt'])).filter(
    (f) => !relPath(f).startsWith('mod/map_data/'),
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
  return targets.length;
}

function checkScriptNamespaces(findings: Finding[]): number {
  const commonFiles = walkFiles(path.resolve(process.cwd(), 'mod/common'), new Set(['.txt']));
  const eventFiles = walkFiles(path.resolve(process.cwd(), 'mod/events'), new Set(['.txt']));
  const files = [...commonFiles, ...eventFiles];

  for (const filePath of files) {
    const file = relPath(filePath);
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    const isCountryDir = file.includes('/countries/') || file.includes('/country_definitions/');
    const isEventDir = file.startsWith('mod/events/');
    let depth = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const clean = (lines[idx] ?? '').replace(/#.*$/, '').trim();
      if (!clean) continue;

      if (depth === 0) {
        const nsMatch = /^namespace\s*=\s*([A-Za-z0-9_]+)/.exec(clean);
        if (nsMatch?.[1] && !nsMatch[1].startsWith('fo_')) {
          findings.push({ level: 'error', file, message: `Line ${idx + 1}: namespace '${nsMatch[1]}' must start with 'fo_'` });
        }

        const topAssign = /^([A-Za-z0-9_]+)\s*=/.exec(clean);
        const key = topAssign?.[1];
        if (key && !STRUCTURAL_KEYS.has(key)) {
          const validTag = isCountryDir && /^[A-Z]{3}$/.test(key);
          if (!key.startsWith('fo_') && !validTag) {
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
  const ymlFiles = walkFiles(path.resolve(process.cwd(), 'mod/localization'), new Set(['.yml']));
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
      if (key && !key.startsWith('fo_') && !/^[A-Z]{3}(_ADJ|_desc|_NAME)?$/.test(key)) {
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
  const lineCounted = checkLineLimits(findings);
  const scriptCounted = checkScriptNamespaces(findings);
  const locCounted = checkLocalizationFiles(findings);

  const warnings = findings.filter((f) => f.level === 'warning');
  const errors = findings.filter((f) => f.level === 'error');

  for (const w of warnings) {
    console.warn(`[check:boundaries] WARN  ${w.file}: ${w.message}`);
  }
  if (errors.length > 0) {
    console.error(`[check:boundaries] FAILED with ${errors.length} error(s):`);
    for (const e of errors) {
      console.error(`  ${e.file}: ${e.message}`);
    }
    process.exit(1);
  }

  console.log(
    `[check:boundaries] PASS (${lineCounted} size-checked, ${scriptCounted} script(s), ${locCounted} .yml file(s), ${warnings.length} warning(s)).`,
  );
}

main();
