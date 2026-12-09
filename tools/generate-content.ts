import fs from 'node:fs';
import path from 'node:path';
import { TIER3_BULK, callOllama } from './lib/ollama-client.ts';

type ContentType = 'loc' | 'names' | 'descriptions' | 'events';

interface GenArgs {
  type: ContentType;
  topic: string;
  out?: string;
  mock: boolean;
}

function parseArgs(argv: string[]): GenArgs {
  let type: ContentType = 'loc';
  let topic = 'wasteland_sample';
  let out: string | undefined;
  let mock = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--mock') mock = true;
    else if (arg === '--type' && argv[i + 1]) {
      const t = argv[++i];
      if (t === 'loc' || t === 'names' || t === 'descriptions' || t === 'events') type = t;
    } else if (arg === '--topic' && argv[i + 1]) {
      topic = argv[++i] ?? topic;
    } else if (arg === '--out' && argv[i + 1]) {
      out = argv[++i];
    }
  }
  return { type, topic, out, mock };
}

function sanitizeSlug(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'sample';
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
  const slug = sanitizeSlug(args.topic);

  let rendered: string;
  if (args.mock) {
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
