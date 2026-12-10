import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { TIER1_CRITIC, callOllama } from './lib/ollama-client.ts';
import { walkFiles } from './lib/fs-utils.ts';

function gitBranch(): string {
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'uninitialized';
  }
}

function buildSnapshot(): string {
  const modTxt = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.txt'])).length;
  const modYml = walkFiles(path.resolve(process.cwd(), 'mod'), new Set(['.yml'])).length;
  const loreDocs = walkFiles(path.resolve(process.cwd(), 'docs/lore'), new Set(['.md'])).length;
  const toolTs = walkFiles(path.resolve(process.cwd(), 'tools'), new Set(['.ts'])).length;
  const auditExists = fs.existsSync(path.resolve(process.cwd(), 'tests/artifacts/errorlog-audit.md'));
  const timestamp = new Date().toISOString();

  return [
    `- **Last Sync**: ${timestamp} (branch: \`${gitBranch()}\`)`,
    `- **Mod Script Files (\`.txt\`)**: ${modTxt}`,
    `- **Localization Files (\`.yml\`)**: ${modYml}`,
    `- **Cached Lore Entries (\`docs/lore/*.md\`)**: ${loreDocs}`,
    `- **Tooling Scripts (\`.ts\`)**: ${toolTs}`,
    `- **Error Log Audit**: ${auditExists ? 'Present (`tests/artifacts/errorlog-audit.md`)' : 'Not yet generated (`tests/artifacts/errorlog-audit.md`)'}`,
  ].join('\n');
}

function updateStateFile(snapshot: string): void {
  const statePath = path.resolve(process.cwd(), 'STATE.md');
  const content = fs.readFileSync(statePath, 'utf8');
  const startTag = '<!-- SYNC_SNAPSHOT_START -->';
  const endTag = '<!-- SYNC_SNAPSHOT_END -->';
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error('STATE.md is missing SYNC_SNAPSHOT_START / SYNC_SNAPSHOT_END markers.');
  }

  const updated = `${content.slice(0, startIdx + startTag.length)}\n${snapshot}\n${content.slice(endIdx)}`;
  fs.writeFileSync(statePath, updated, 'utf8');
}

async function main(): Promise<void> {
  const argv = new Set(process.argv.slice(2));
  const write = argv.has('--write');
  const critic = argv.has('--critic');
  const mock = argv.has('--mock');

  const snapshot = buildSnapshot();
  if (write) {
    updateStateFile(snapshot);
    console.log('[sync:state] Updated STATE.md snapshot.');
  } else {
    console.log(`[sync:state] Snapshot:\n${snapshot}`);
  }

  if (critic) {
    const critique = await callOllama({
      model: TIER1_CRITIC,
      system: 'Review project snapshot and output 3 concise engineering priorities.',
      prompt: snapshot,
      mock,
    });
    console.log(`[sync:state] Critic (${TIER1_CRITIC}):\n${critique}`);
  }
}

main().catch((err: unknown) => {
  console.error(`[sync:state] FATAL: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
