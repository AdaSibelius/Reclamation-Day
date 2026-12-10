import fs from 'node:fs';
import path from 'node:path';

const WIKI_APIS = [
  { api: 'https://fallout.fandom.com/api.php', baseUrl: 'https://fallout.fandom.com/wiki/' },
  { api: 'https://fallout.wiki/api.php', baseUrl: 'https://fallout.wiki/wiki/' },
];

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

async function queryExtractByTitle(apiBase: string, title: string, intro: boolean): Promise<{ resolvedTitle: string; extract: string } | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    prop: 'extracts',
    explaintext: '1',
    redirects: '1',
    titles: title,
  });
  if (intro) params.set('exintro', '1');

  const url = `${apiBase}?${params.toString()}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'EU5-Fallout-ReclamationDay/0.1 (local lore cache)' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) return null;

  const data = (await res.json()) as MediaWikiResponse;
  const page = Object.values(data.query?.pages ?? {})[0];
  if (!page || page.missing !== undefined || !page.extract?.trim()) return null;
  return { resolvedTitle: page.title?.trim() || title, extract: page.extract.trim() };
}

async function searchWikiTitles(apiBase: string, query: string): Promise<string[]> {
  for (const srsearch of [`intitle:${query}`, query]) {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      list: 'search',
      srsearch,
      srlimit: '5',
    });
    const url = `${apiBase}?${params.toString()}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'EU5-Fallout-ReclamationDay/0.1 (local lore cache)' },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) continue;
    const data = (await res.json()) as MediaWikiResponse;
    const hits = (data.query?.search ?? [])
      .map((hit) => hit.title?.trim() ?? '')
      .filter((t) => Boolean(t) && !t.toLowerCase().includes('disambiguation'));
    if (hits.length > 0) return hits;
  }
  return [];
}

async function fetchWikiExtract(title: string, intro: boolean): Promise<{ resolvedTitle: string; extract: string; sourceUrl: string }> {
  for (const wiki of WIKI_APIS) {
    const exact = await queryExtractByTitle(wiki.api, title, intro);
    if (exact && !isDisambiguation(exact.extract)) {
      return { ...exact, sourceUrl: `${wiki.baseUrl}${encodeURIComponent(exact.resolvedTitle.replace(/ /g, '_'))}` };
    }
    const candidates = await searchWikiTitles(wiki.api, title);
    for (const candidate of candidates) {
      if (exact && candidate === exact.resolvedTitle) continue;
      const hit = await queryExtractByTitle(wiki.api, candidate, intro);
      if (hit && !isDisambiguation(hit.extract)) {
        return { ...hit, sourceUrl: `${wiki.baseUrl}${encodeURIComponent(hit.resolvedTitle.replace(/ /g, '_'))}` };
      }
    }
    if (exact) {
      return { ...exact, sourceUrl: `${wiki.baseUrl}${encodeURIComponent(exact.resolvedTitle.replace(/ /g, '_'))}` };
    }
  }
  throw new Error(`Wiki page not found or empty extract for '${title}' across Fandom & fallout.wiki.`);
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
  const { resolvedTitle, extract, sourceUrl } = args.mock
    ? {
        resolvedTitle: args.title,
        extract: `[MOCK] Offline stub extract for '${args.title}'. Run without --mock (with BypassSandbox: true) to cache from fallout.fandom.com / fallout.wiki.`,
        sourceUrl: `https://fallout.fandom.com/wiki/${encodeURIComponent(args.title.replace(/ /g, '_'))}`,
      }
    : await fetchWikiExtract(args.title, args.intro);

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
