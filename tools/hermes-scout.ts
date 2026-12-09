import fs from 'node:fs';
import path from 'node:path';
import { countLines, relPath, walkFiles } from './lib/fs-utils.ts';
import { TIER1_CRITIC, TIER2_SCOUT, callOllama } from './lib/ollama-client.ts';

type Mode = 'scout' | 'split' | 'critic';

function parseArgs(argv: string[]): { mode: Mode; target: string; mock: boolean } {
  let mode: Mode = 'scout';
  let target = 'mod';
  let mock = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--mock') mock = true;
    else if (arg === '--mode' && argv[i + 1]) {
      const m = argv[++i];
      if (m === 'scout' || m === 'split' || m === 'critic') mode = m;
    } else if (arg === '--target' && argv[i + 1]) {
      target = argv[++i] ?? target;
    }
  }
  return { mode, target, mock };
}

function gatherContext(targetPath: string): string {
  const resolved = path.resolve(process.cwd(), targetPath);
  if (!fs.existsSync(resolved)) {
    return `Target '${targetPath}' does not exist yet.`;
  }
  const stat = fs.statSync(resolved);
  if (stat.isFile()) {
    const content = fs.readFileSync(resolved, 'utf8');
    return `File: ${relPath(resolved)} (${countLines(content)} lines)\n\n${content.slice(0, 6000)}`;
  }
  const files = walkFiles(resolved).map((f) => {
    const lines = countLines(fs.readFileSync(f, 'utf8'));
    return `- ${relPath(f)} (${lines} lines)`;
  });
  return `Directory: ${relPath(resolved)} (${files.length} files)\n${files.join('\n')}`;
}

async function main(): Promise<void> {
  const { mode, target, mock } = parseArgs(process.argv.slice(2));
  const model = mode === 'critic' ? TIER1_CRITIC : TIER2_SCOUT;
  const context = gatherContext(target);

  const systemMap: Record<Mode, string> = {
    scout: 'You are an EU5 Paradox Jomini script scout. Summarize structure, symbols, and potential risks concisely.',
    split: 'You are an EU5 refactoring assistant. Propose how to split scripts >250 lines into clean additive fo_* modules.',
    critic: 'You are the Fallout EU5 Lore & Balance Critic. Audit for lore accuracy, systemic exploits, and roadmap alignment.',
  };

  const output = await callOllama({
    model,
    system: systemMap[mode],
    prompt: `Mode: ${mode}\n\n${context}`,
    mock,
  });

  console.log(`[hermes:${mode}] model=${model}\n${output}`);
}

main().catch((err: unknown) => {
  console.error(`[hermes-scout] FATAL: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
