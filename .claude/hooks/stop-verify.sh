#!/bin/bash
# Enforces the AGENTS.md / GEMINI.md end-of-turn gate for Claude Code.
# Runs `npm run verify` when the working tree has changes; blocks stopping on failure.
# Allows a second stop attempt (stop_hook_active) so the AGENTS.md §6 escalation rule can apply.
cd "$CLAUDE_PROJECT_DIR" || exit 0

input=$(cat)
if echo "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  echo "[ESCALATION REQUIRED]: Agent looping on npm run verify failure (see AGENTS.md §6)." >&2
  exit 0
fi

if [ -z "$(git status --porcelain)" ]; then
  exit 0
fi

out=$(npm run verify 2>&1)
if [ $? -ne 0 ]; then
  {
    echo "End-of-turn gate failed: 'npm run verify' must pass with 0 errors (GEMINI.md §3)."
    echo "$out" | tail -n 30
  } >&2
  exit 2
fi
exit 0
