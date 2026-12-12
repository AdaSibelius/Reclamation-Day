import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

interface TelemetrySample {
  date: string;
  situation: string;
  inoc?: number;
  defcon?: number;
  wars?: number;
  action?: string;
  outcome?: string;
}

interface NativeTestResult {
  name: string;
  result: 'PASS' | 'FAIL';
  date: string;
  detail: string;
}

interface SitStats {
  samples: number;
  firstDate: string;
  lastDate: string;
  lastInoc?: number;
  peakInoc?: number;
  lastDefcon?: number;
  peakDefcon?: number;
  outcomes: string[];
}

function parseArgs(argv: string[]): { filePath?: string; dryRun: boolean } {
  let filePath: string | undefined;
  let dryRun = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') dryRun = true;
    else if (arg === '--file' && argv[i + 1]) filePath = argv[++i];
    else if (arg && !arg.startsWith('-') && !filePath) filePath = arg;
  }
  return { filePath: filePath ?? process.env.EU5_TELEMETRY_LOG, dryRun };
}

function parseKvLine(line: string): TelemetrySample | undefined {
  const idx = line.indexOf('[FO_TELEMETRY]');
  if (idx === -1) return undefined;
  const payload = line.slice(idx + '[FO_TELEMETRY]'.length).trim();
  const sample: TelemetrySample = { date: 'unknown', situation: 'unknown' };
  for (const token of payload.split(/\s+/)) {
    const eq = token.indexOf('=');
    if (eq === -1) continue;
    const k = token.slice(0, eq);
    const v = token.slice(eq + 1);
    if (k === 'date') sample.date = v;
    else if (k === 'sit' || k === 'situation') sample.situation = v;
    else if (k === 'inoc') sample.inoc = Number.parseFloat(v);
    else if (k === 'defcon') sample.defcon = Number.parseFloat(v);
    else if (k === 'wars') sample.wars = Number.parseInt(v, 10);
    else if (k === 'action') sample.action = v;
    else if (k === 'outcome') sample.outcome = v;
  }
  return sample;
}

const TEST_RE = /\[TEST_NAME\]\[([^\]]+)\]\[RESULT\]\[(PASS|FAIL)\]\[DATE\]\[([^\]]+)\](?:\[SUCCEEDED\]\[([^\]]+)\])?/;

async function main(): Promise<void> {
  const { filePath, dryRun } = parseArgs(process.argv.slice(2));
  if (dryRun || !filePath) {
    console.log('[check:telemetry] Ready. Usage: npm run check:telemetry -- --file "/path/to/game.log"');
    console.log('  Parses streaming [FO_TELEMETRY] lines and EU5 native [TEST_NAME] results into tests/artifacts/telemetry-audit.md.');
    process.exit(0);
  }

  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    console.error(`[check:telemetry] File not found: ${resolved}`);
    process.exit(1);
  }

  const sitMap = new Map<string, SitStats>();
  const actionCounts = new Map<string, number>();
  const nativeTests: NativeTestResult[] = [];
  let scannedLines = 0;

  const rl = readline.createInterface({ input: fs.createReadStream(resolved, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const line of rl) {
    scannedLines++;
    const testMatch = TEST_RE.exec(line);
    if (testMatch?.[1] && testMatch[2] && testMatch[3]) {
      nativeTests.push({ name: testMatch[1], result: testMatch[2] as 'PASS' | 'FAIL', date: testMatch[3], detail: testMatch[4] ?? '-' });
      continue;
    }
    const sample = parseKvLine(line);
    if (!sample) continue;
    if (sample.action) actionCounts.set(sample.action, (actionCounts.get(sample.action) ?? 0) + 1);
    const st = sitMap.get(sample.situation) ?? { samples: 0, firstDate: sample.date, lastDate: sample.date, outcomes: [] };
    st.samples++;
    st.lastDate = sample.date;
    if (sample.inoc !== undefined && Number.isFinite(sample.inoc)) {
      st.lastInoc = sample.inoc;
      st.peakInoc = st.peakInoc === undefined ? sample.inoc : Math.max(st.peakInoc, sample.inoc);
    }
    if (sample.defcon !== undefined && Number.isFinite(sample.defcon)) {
      st.lastDefcon = sample.defcon;
      st.peakDefcon = st.peakDefcon === undefined ? sample.defcon : Math.max(st.peakDefcon, sample.defcon);
    }
    if (sample.outcome) st.outcomes.push(`${sample.outcome} (${sample.date})`);
    sitMap.set(sample.situation, st);
  }

  const md: string[] = [
    '# EU5 Observer & Telemetry Audit',
    '',
    `- **Source**: \`${resolved}\``,
    `- **Scanned Lines**: ${scannedLines.toLocaleString()}`,
    `- **Native Test Assertions**: ${nativeTests.length}`,
    `- **Telemetry Situations**: ${sitMap.size}`,
    '',
    '## Native `common/tests/` Results',
    '| Test ID | Result | Date | Branch / Detail |',
    '| :--- | :--- | :--- | :--- |',
    ...(nativeTests.length > 0
      ? nativeTests.map((t) => `| \`${t.name}\` | ${t.result} | ${t.date} | ${t.detail} |`)
      : ['| _None recorded_ | - | - | Run EU5 in `-debug_mode` (`observe`) with `common/tests/fo_*` active. |']),
    '',
    '## `[FO_TELEMETRY]` Situation Trajectories',
    '| Situation | Samples | Span | Last / Peak Inoc | Last / Peak DEFCON | Outcomes |',
    '| :--- | ---: | :--- | :--- | :--- | :--- |',
    ...(sitMap.size > 0
      ? [...sitMap.entries()].map(([id, s]) =>
          `| \`${id}\` | ${s.samples} | ${s.firstDate} -> ${s.lastDate} | ${s.lastInoc ?? '-'} / ${s.peakInoc ?? '-'} | ${s.lastDefcon ?? '-'} / ${s.peakDefcon ?? '-'} | ${s.outcomes.join(', ') || '-'} |`,
        )
      : ['| _None recorded_ | 0 | - | - | - | Verify `debug_log` output before adding pulse logs. |']),
    '',
    '## Action Frequency',
    ...(actionCounts.size > 0
      ? [...actionCounts.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `- \`${k}\`: ${v}`)
      : ['- None recorded.']),
    '',
  ];

  const outPath = path.resolve(process.cwd(), 'tests/artifacts/telemetry-audit.md');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, md.join('\n'), 'utf8');
  console.log(`[check:telemetry] Scanned ${scannedLines.toLocaleString()} lines: ${nativeTests.length} native test(s), ${sitMap.size} situation stream(s).`);
  console.log('[check:telemetry] Wrote tests/artifacts/telemetry-audit.md');
}

main().catch((err) => {
  console.error('[check:telemetry] Error:', err);
  process.exit(1);
});
