import fs from 'node:fs';
import path from 'node:path';

const API_BASE = 'https://fallout.wiki/api.php';

interface FetchArgs {
  title: string;
  intro: boolean;
  out?: string;
  mock: boolean;
}

interface WikiPage {
  pageid?: number;
  title?: string;
  extract?: string;
  missing?: string;
}

interface SearchHit {
  title?: string;
  snippet?: string;
}

interface MediaWikiResponse {
  query?: {
    pages?: Record<string, WikiPage>;
    search?: SearchHit[];
  };
}

function parseArgs(argv: string[]): FetchArgs {
  let title = '';
  let intro = false;
  let out: string | undefined;
  let mock = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--intro') intro = true;
    else if (arg === '--mock') mock = true;
    else if (arg === '--title' && argv[i + 1]) title = argv[++i] ?? '';
    else if (arg === '--out' && argv[i + 1]) out = argv[++i];
    else if (arg && !arg.startsWith('-') && !title) title = arg;
  }

  if (!title.trim()) {
    throw new Error('Missing --title "<Page Title>". Usage: npm run fetch:lore -- --title "Vault 76"');
  }
  return { title: title.trim(), intro, out, mock };
}

function slugify(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'lore_entry';
}

function isDisambiguation(text: string): boolean {
  const head = text.slice(0, 300).toLowerCase();
  return head.includes('may refer to:') || head.includes('can refer to:') || text.trim().length < 80;
}

async function queryExtractByTitle(title: string, intro: boolean): Promise<{ resolvedTitle: string; extract: string } | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    prop: 'extracts',
    explaintext: '1',
    redirects: '1',
    titles: title,
  });
  if (intro) params.set('exintro', '1');

  const url = `${API_BASE}?${params.toString()}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'EU5-Fallout-ReclamationDay/0.1 (local lore cache)' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    throw new Error(`Wiki API HTTP ${res.status} for '${title}' (${url}).`);
  }

  const data = (await res.json()) as MediaWikiResponse;
  const page = Object.values(data.query?.pages ?? {})[0];
  if (!page || page.missing !== undefined || !page.extract?.trim()) return null;
  return { resolvedTitle: page.title?.trim() || title, extract: page.extract.trim() };
}

async function searchWikiTitles(query: string): Promise<string[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    list: 'search',
    srsearch: query,
    srlimit: '5',
  });
  const url = `${API_BASE}?${params.toString()}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'EU5-Fallout-ReclamationDay/0.1 (local lore cache)' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as MediaWikiResponse;
  return (data.query?.search ?? [])
    .map((hit) => hit.title?.trim() ?? '')
    .filter((t) => Boolean(t) && !t.toLowerCase().includes('disambiguation'));
}

async function fetchWikiExtract(title: string, intro: boolean): Promise<{ resolvedTitle: string; extract: string }> {
  const exact = await queryExtractByTitle(title, intro);
  if (exact && !isDisambiguation(exact.extract)) return exact;

  const candidates = await searchWikiTitles(title);
  for (const candidate of candidates) {
    if (exact && candidate === exact.resolvedTitle) continue;
    const hit = await queryExtractByTitle(candidate, intro);
    if (hit && !isDisambiguation(hit.extract)) return hit;
  }

  if (exact) return exact;
  throw new Error(`Wiki page not found or empty extract for '${title}' (even after search fallback).`);
}

function renderMarkdown(resolvedTitle: string, extract: string, sourceUrl: string): string {
  return [
    `# ${resolvedTitle}`,
    '',
    `- **Source**: ${sourceUrl}`,
    `- **Cached**: ${new Date().toISOString()}`,
    '',
    extract,
    '',
  ].join('\n');
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const slug = slugify(args.title);
  const { resolvedTitle, extract } = args.mock
    ? {
        resolvedTitle: args.title,
        extract: `[MOCK] Offline stub extract for '${args.title}'. Run without --mock (with BypassSandbox: true) to cache from fallout.wiki.`,
      }
    : await fetchWikiExtract(args.title, args.intro);

  const sourceUrl = `https://fallout.wiki/wiki/${encodeURIComponent(resolvedTitle.replace(/ /g, '_'))}`;
  const md = renderMarkdown(resolvedTitle, extract, sourceUrl);

  if (args.mock && !args.out) {
    console.log(`[fetch:lore] mock preview for '${resolvedTitle}'\n${md}`);
    return;
  }

  const relOut = args.out ?? `docs/lore/${slug}.md`;
  const target = path.resolve(process.cwd(), relOut);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, md, 'utf8');
  console.log(`[fetch:lore] Cached '${resolvedTitle}' -> ${relOut} (${extract.length} chars).`);
}

main().catch((err: unknown) => {
  console.error(`[fetch:lore] FATAL: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
