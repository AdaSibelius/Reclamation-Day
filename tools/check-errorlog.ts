import fs from 'node:fs';
import path from 'node:path';

interface ErrorEntry {
  signature: string;
  severity: 'CRITICAL' | 'SCRIPT' | 'LOCALIZATION' | 'OTHER';
  count: number;
  sample: string;
}

function parseArgs(argv: string[]): { filePath?: string; dryRun: boolean } {
  let filePath: string | undefined;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--file' && argv[i + 1]) {
      filePath = argv[++i];
    } else if (arg && !arg.startsWith('-') && !filePath) {
      filePath = arg;
    }
  }
  return { filePath: filePath ?? process.env.EU5_ERROR_LOG, dryRun };
}

function classify(line: string): ErrorEntry['severity'] {
  const lower = line.toLowerCase();
  if (lower.includes('crash') || lower.includes('fatal') || lower.includes('assert')) return 'CRITICAL';
  if (lower.includes('localization') || lower.includes('loc key')) return 'LOCALIZATION';
  if (lower.includes('script') || lower.includes('trigger') || lower.includes('effect') || lower.includes('brace')) {
    return 'SCRIPT';
  }
  return 'OTHER';
}

function normalizeSignature(line: string): string {
  return line
    .replace(/^\[\d{2}:\d{2}:\d{2}\]\s*/, '')
    .replace(/\[[^\]]+\]:\s*/, '')
    .replace(/line:\s*\d+/gi, 'line:<N>')
    .trim();
}

function main(): void {
  const { filePath, dryRun } = parseArgs(process.argv.slice(2));
  if (dryRun || !filePath) {
    console.log('[check:errorlog] Ready. Usage: npm run check:errorlog -- --file /path/to/error.log');
    console.log('  Or set EU5_ERROR_LOG=/path/to/error.log. Output writes to tests/artifacts/errorlog-audit.md.');
    process.exit(0);
  }

  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    console.error(`[check:errorlog] File not found: ${resolved}`);
    process.exit(1);
  }

  const lines = fs.readFileSync(resolved, 'utf8').split(/\r?\n/).filter((l) => l.trim().length > 0);
  const map = new Map<string, ErrorEntry>();

  for (const line of lines) {
    const sig = normalizeSignature(line);
    const existing = map.get(sig);
    if (existing) {
      existing.count++;
    } else {
      map.set(sig, { signature: sig, severity: classify(line), count: 1, sample: line.trim() });
    }
  }

  const sorted = [...map.values()].sort((a, b) => b.count - a.count);
  const outPath = path.resolve(process.cwd(), 'tests/artifacts/errorlog-audit.md');
  const mdLines = [
    '# EU5 Error Log Audit',
    '',
    `- **Source**: \`${resolved}\``,
    `- **Total Lines**: ${lines.length}`,
    `- **Unique Signatures**: ${sorted.length}`,
    '',
    '| Count | Severity | Signature |',
    '| ---: | :--- | :--- |',
    ...sorted.map((e) => `| ${e.count} | ${e.severity} | \`${e.signature.replace(/`/g, "'")}\` |`),
    '',
  ];

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, mdLines.join('\n'), 'utf8');
  console.log(`[check:errorlog] Wrote ${sorted.length} unique signature(s) to tests/artifacts/errorlog-audit.md.`);
}

main();
