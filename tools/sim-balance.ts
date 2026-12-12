import fs from 'node:fs';
import path from 'node:path';
import {
  formatScenarioReport,
  summarizeRuns,
  type BalanceScenario,
  type RegimeName,
  type RegimeSummary,
} from './lib/sim-engine.ts';
import { createScorchedCrisisScenario } from './sim/scorched-crisis.ts';

interface CliOpts {
  scenarioId: string;
  runs: number;
  seed: number;
  regime: RegimeName | 'all';
}

function parseArgs(argv: string[]): CliOpts {
  let scenarioId = 'all';
  let runs = 300;
  let seed = 2103;
  let regime: RegimeName | 'all' = 'all';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--scenario' && argv[i + 1]) scenarioId = argv[++i]!;
    else if (arg === '--runs' && argv[i + 1]) runs = Math.max(10, Number.parseInt(argv[++i]!, 10) || 300);
    else if (arg === '--seed' && argv[i + 1]) seed = Number.parseInt(argv[++i]!, 10) || 2103;
    else if (arg === '--regime' && argv[i + 1]) {
      const val = argv[++i];
      if (val === 'peaceful' || val === 'baseline' || val === 'chaotic' || val === 'all') regime = val;
    }
  }
  return { scenarioId, runs, seed, regime };
}

function runScenario(scenario: BalanceScenario, opts: CliOpts): { summaries: RegimeSummary[]; markdown: string } {
  const regimes: RegimeName[] = opts.regime === 'all' ? ['peaceful', 'baseline', 'chaotic'] : [opts.regime];
  const summaries: RegimeSummary[] = [];

  for (let rIdx = 0; rIdx < regimes.length; rIdx++) {
    const reg = regimes[rIdx]!;
    const results = [];
    for (let i = 0; i < opts.runs; i++) {
      results.push(scenario.runCampaign(opts.seed + rIdx * 100000 + i, reg, 1188));
    }
    summaries.push(summarizeRuns(reg, results));
  }
  return { summaries, markdown: formatScenarioReport(scenario, summaries) };
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  const registry: BalanceScenario[] = [
    createScorchedCrisisScenario(),
    // Register additional Situation scenario modules here as they gain active mechanics.
  ];

  const selected = opts.scenarioId === 'all' ? registry : registry.filter((s) => s.id === opts.scenarioId);
  if (selected.length === 0) {
    console.error(`[sim:balance] Unknown scenario '${opts.scenarioId}'. Available: ${registry.map((s) => s.id).join(', ')}`);
    process.exit(1);
  }

  const sections: string[] = [
    '# EU5 Fallout — Balance Simulation Report',
    '',
    `- **Runs per Regime**: ${opts.runs}`,
    `- **Base Seed**: ${opts.seed}`,
    '',
  ];

  for (const scenario of selected) {
    const { markdown } = runScenario(scenario, opts);
    sections.push(markdown);
    console.log(markdown);
  }

  const outPath = path.resolve(process.cwd(), 'tests/artifacts/balance-sim.md');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, sections.join('\n'), 'utf8');
  console.log(`[sim:balance] Wrote report to tests/artifacts/balance-sim.md`);
}

main();
