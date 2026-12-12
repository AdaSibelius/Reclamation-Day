export type RegimeName = 'peaceful' | 'baseline' | 'chaotic';

export interface RunResult {
  months: number;
  outcome: string;
  peakDefcon: number;
  reachedDefcon1: boolean;
  actionCounts: Record<string, number>;
}

export interface RegimeSummary {
  regime: RegimeName;
  runs: number;
  medianMonths: number;
  p90Months: number;
  outcomeCounts: Record<string, number>;
  defcon1Rate: number;
  instantWinRate: number;
  avgActions: Record<string, number>;
}

export interface BalanceScenario {
  readonly id: string;
  readonly title: string;
  describeParams(): string[];
  runCampaign(seed: number, regime: RegimeName, maxMonths: number): RunResult;
}

export function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function percentile(sortedValues: number[], p: number): number {
  if (sortedValues.length === 0) return 0;
  const idx = Math.min(sortedValues.length - 1, Math.max(0, Math.floor((sortedValues.length - 1) * p)));
  return sortedValues[idx] ?? 0;
}

export function summarizeRuns(regime: RegimeName, results: RunResult[]): RegimeSummary {
  const sortedMonths = results.map((r) => r.months).sort((a, b) => a - b);
  const outcomeCounts: Record<string, number> = {};
  const actionTotals: Record<string, number> = {};
  let defcon1Hits = 0;
  let instantWins = 0;

  for (const r of results) {
    outcomeCounts[r.outcome] = (outcomeCounts[r.outcome] ?? 0) + 1;
    if (r.reachedDefcon1) defcon1Hits++;
    if (r.months < 12) instantWins++;
    for (const [k, v] of Object.entries(r.actionCounts)) {
      actionTotals[k] = (actionTotals[k] ?? 0) + v;
    }
  }

  const runs = Math.max(1, results.length);
  const avgActions: Record<string, number> = {};
  for (const [k, total] of Object.entries(actionTotals)) {
    avgActions[k] = Number((total / runs).toFixed(2));
  }

  return {
    regime,
    runs: results.length,
    medianMonths: percentile(sortedMonths, 0.5),
    p90Months: percentile(sortedMonths, 0.9),
    outcomeCounts,
    defcon1Rate: (defcon1Hits / runs) * 100,
    instantWinRate: (instantWins / runs) * 100,
    avgActions,
  };
}

export function evaluateHealthWarnings(summaries: RegimeSummary[]): string[] {
  const warnings: string[] = [];
  for (const s of summaries) {
    if (s.instantWinRate > 15) {
      warnings.push(`[${s.regime}] ${s.instantWinRate.toFixed(1)}% campaigns resolve in < 12 months (>15% pile-on threshold).`);
    }
    const endemic = ((s.outcomeCounts['fo_sit_scorched_crisis_endemic'] ?? 0) / Math.max(1, s.runs)) * 100;
    if (s.regime === 'baseline' && endemic > 25) {
      warnings.push(`[baseline] ${endemic.toFixed(1)}% campaigns stall until age timeout (>25% deadlock threshold).`);
    }
    if (s.regime === 'chaotic' && s.defcon1Rate <= 0) {
      warnings.push(`[chaotic] 0.0% campaigns reached DEFCON 1 (alternate nuke path may be unattainable).`);
    }
    if (s.regime === 'peaceful' && s.defcon1Rate > 50) {
      warnings.push(`[peaceful] ${s.defcon1Rate.toFixed(1)}% campaigns hit DEFCON 1 (>50% runaway escalation threshold).`);
    }
  }
  return warnings;
}

export function formatScenarioReport(scenario: BalanceScenario, summaries: RegimeSummary[]): string {
  const lines: string[] = [
    `## ${scenario.title} (\`${scenario.id}\`)`,
    '',
    '### Live Parsed Mod Parameters',
    ...scenario.describeParams().map((p) => `- ${p}`),
    '',
    '### Monte Carlo Summary',
    '| Regime | Runs | Median Mo | P90 Mo | <12mo % | DEFCON 1 % | Outcomes | Avg Actions / Campaign |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- |',
  ];

  for (const s of summaries) {
    const outs = Object.entries(s.outcomeCounts)
      .map(([k, v]) => `${k}: ${((v / Math.max(1, s.runs)) * 100).toFixed(1)}%`)
      .join(', ');
    const acts = Object.entries(s.avgActions)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    lines.push(
      `| ${s.regime} | ${s.runs} | ${s.medianMonths} | ${s.p90Months} | ${s.instantWinRate.toFixed(1)}% | ${s.defcon1Rate.toFixed(1)}% | ${outs} | ${acts} |`,
    );
  }

  const warnings = evaluateHealthWarnings(summaries);
  lines.push('', '### Health Checks');
  if (warnings.length === 0) {
    lines.push('- PASS: No instant pile-ons, baseline deadlocks, or runaway peaceful DEFCON spikes detected.');
  } else {
    for (const w of warnings) lines.push(`- WARN: ${w}`);
  }
  lines.push('');
  return lines.join('\n');
}
