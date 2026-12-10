import fs from 'node:fs';
import path from 'node:path';
import { walkFiles } from './lib/fs-utils.ts';
import { TIER3_BULK, callOllama } from './lib/ollama-client.ts';

type ContentType = 'loc' | 'names' | 'descriptions' | 'events';

interface KeySpec {
  key: string;
  hint?: string;
  exact?: string;
}

function isValidModLocKey(key: string): boolean {
  return (
    key.startsWith('fo_') ||
    /^STATIC_MODIFIER_(NAME|DESC)_fo_[A-Za-z0-9_]+$/.test(key) ||
    /^[A-Z]{3}(_ADJ|_desc|_NAME|_scenario|_scenario_desc)?$/.test(key)
  );
}

interface GenArgs {
  type: ContentType;
  topic: string;
  keysFile?: string;
  loreDir?: string;
  out?: string;
  mock: boolean;
}

function parseArgs(argv: string[]): GenArgs {
  let type: ContentType = 'loc';
  let topic = 'wasteland_sample';
  let keysFile: string | undefined;
  let loreDir: string | undefined;
  let out: string | undefined;
  let mock = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--mock') mock = true;
    else if (arg === '--type' && argv[i + 1]) {
      const t = argv[++i];
      if (t === 'loc' || t === 'names' || t === 'descriptions' || t === 'events') type = t;
    } else if (arg === '--topic' && argv[i + 1]) topic = argv[++i] ?? topic;
    else if (arg === '--keys-file' && argv[i + 1]) keysFile = argv[++i];
    else if (arg === '--lore-dir' && argv[i + 1]) loreDir = argv[++i];
    else if (arg === '--out' && argv[i + 1]) out = argv[++i];
  }
  return { type, topic, keysFile, loreDir, out, mock };
}

function loadLoreContext(loreDir?: string): string {
  if (!loreDir) return '';
  const files = walkFiles(path.resolve(process.cwd(), loreDir), new Set(['.md']));
  if (files.length === 0) return '';
  return files
    .map((f) => fs.readFileSync(f, 'utf8').trim().slice(0, 800))
    .join('\n\n---\n\n');
}

function parseJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new Error(`Model did not return a JSON object:\n${raw.slice(0, 300)}`);
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
}

function formatLocYaml(specs: KeySpec[], values: Record<string, unknown>): string {
  const lines = ['l_english:'];
  for (const spec of specs) {
    if (!isValidModLocKey(spec.key)) {
      throw new Error(`Invalid key '${spec.key}': must start with 'fo_' or 'STATIC_MODIFIER_(NAME|DESC)_fo_'.`);
    }
    const rawVal = values[spec.key];
    if (typeof rawVal !== 'string' || !rawVal.trim()) {
      throw new Error(`Missing or empty generated string for key '${spec.key}'.`);
    }
    const sanitized = rawVal.replace(/\r?\n+/g, ' ').replace(/"/g, '\\"').trim();
    lines.push(` ${spec.key}: "${sanitized}"`);
  }
  return `\uFEFF${lines.join('\n')}\n`;
}

async function generateFromKeysFile(args: GenArgs): Promise<string> {
  if (!args.keysFile) throw new Error('Missing --keys-file path.');
  const specs = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), args.keysFile), 'utf8')) as KeySpec[];
  if (!Array.isArray(specs) || specs.length === 0) {
    throw new Error(`Keys file '${args.keysFile}' must contain a non-empty JSON array.`);
  }
  const merged: Record<string, unknown> = {};
  const promptSpecs: KeySpec[] = [];
  for (const s of specs) {
    if (!s.key || !isValidModLocKey(s.key) || (!s.hint && !s.exact)) {
      throw new Error(`Invalid spec entry in '${args.keysFile}': ${JSON.stringify(s)}`);
    }
    if (s.exact) merged[s.key] = s.exact;
    else promptSpecs.push(s);
  }

  if (args.mock) {
    for (const s of promptSpecs) merged[s.key] = `${s.hint ?? s.key} (Mock)`;
    return formatLocYaml(specs, merged);
  }

  const lore = loadLoreContext(args.loreDir);
  const BATCH_SIZE = 8;

  for (let i = 0; i < promptSpecs.length; i += BATCH_SIZE) {
    const batch = promptSpecs.slice(i, i + BATCH_SIZE);
    const prompt = [
      lore ? `Verified Fallout Wiki context:\n${lore}\n` : '',
      'Return ONLY a valid JSON object mapping EVERY key in this list to a concise, authentic Fallout 2102 English string.',
      'Rules: keys NOT ending in _desc or _briefing must be crisp 1-4 word display titles (no "Fallout:" prefix); keys ending in _desc or _briefing must be 1-2 grounded in-universe sentences.',
      JSON.stringify(batch, null, 2),
    ].join('\n');

    const raw = await callOllama({
      model: TIER3_BULK,
      system: 'You write grounded retro-futurist Fallout localization for Europa Universalis V. Output strict JSON object only.',
      prompt,
      jsonMode: true,
      timeoutMs: 60_000,
    });
    Object.assign(merged, parseJsonObject(raw));
  }
  return formatLocYaml(specs, merged);
}

function buildMockOutput(type: ContentType, slug: string): string {
  if (type === 'loc') {
    return `\uFEFFl_english:\n fo_${slug}_name:0 "${slug} (Mock)"\n fo_${slug}_desc:0 "Deterministic mock Fallout localization entry for ${slug}."\n`;
  }
  if (type === 'names') {
    return `# Mock Fallout name list for ${slug}\nfo_${slug}_names = {\n  "Aradesh"\n  "Tandi"\n  "Cabot"\n}\n`;
  }
  return `# Mock ${type} output for fo_${slug}\nfo_${slug}_entry = {\n  # Generated deterministically in --mock mode\n}\n`;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const slug = args.topic.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'sample';

  let rendered: string;
  if (args.keysFile) {
    rendered = await generateFromKeysFile(args);
  } else if (args.mock) {
    rendered = buildMockOutput(args.type, slug);
  } else {
    const raw = await callOllama({
      model: TIER3_BULK,
      system:
        'You generate declarative Europa Universalis V Fallout mod content. Always prefix IDs and loc keys with fo_. For loc type, output only l_english: YAML lines.',
      prompt: `Generate ${args.type} content for Fallout topic '${slug}'. Prefix all identifiers with fo_.`,
    });
    rendered = args.type === 'loc' ? `\uFEFF${raw.startsWith('l_english:') ? raw : `l_english:\n${raw}`}\n` : `${raw}\n`;
  }

  if (args.out) {
    const target = path.resolve(process.cwd(), args.out);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, rendered, 'utf8');
    console.log(`[generate:content] Wrote ${args.type} (${args.mock ? 'mock' : TIER3_BULK}) to ${args.out}`);
    return;
  }
  console.log(`[generate:content] type=${args.type} model=${args.mock ? 'mock' : TIER3_BULK}\n${rendered}`);
}

main().catch((err: unknown) => {
  console.error(`[generate:content] FATAL: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
