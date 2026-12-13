# CLAUDE.md — Session Bootstrap & Governance Pointer

> **Workspace**: *Reclamation Day* — EU5 Fallout Total Conversion Mod (100% AI-coded & AI-maintained)
> **Engine**: Europa Universalis V (Paradox Jomini / Clausewitz, v1.4.10)
> **Co-Agent Note**: This repository is shared with Antigravity (`GEMINI.md`). Treat `AGENTS.md`, `ARCHITECTURE.md`, and `STATE.md` as the single source of truth. Never duplicate or diverge from their rules.

---

## 0. Auto-Loaded Governance (imports)
@AGENTS.md
@ARCHITECTURE.md
@STATE.md
@docs/DESIGN_INTENT.md
@docs/registry-map.md

> Enforcement: `.claude/settings.json` pre-allows the standard tooling and runs `.claude/hooks/stop-verify.sh` as a `Stop` hook (blocks finishing a turn while `npm run verify` fails). Keep it in sync with `GEMINI.md` §3.

---

## 1. Mandatory Session Startup
Before planning, editing, or generating any file, read:
1. `AGENTS.md` — Non-negotiable engineering rulebook, Pre-Flight checklist, namespacing, and local Ollama routing.
2. `ARCHITECTURE.md` — Tripartite EU5 directory layout, `replace_paths`/override registry, and vanilla schema notes.
3. `STATE.md` — Active phase, verification status, open live-test items, and engineering prescriptions.
4. `docs/DESIGN_INTENT.md` — Locked creative pillars (`2102.10.23` start, Continental North America scope, tone).
5. `docs/registry-map.md` — Canonical anti-duplication index of all `fo_*` IDs, 3-letter tags, UI assets, and tools.

Load task-specific references when relevant:
- **UI / CRT / Pip-Boy**: `docs/UI_THEME_CRT.md`, `docs/UI_THEME_PIPBOY.md`, `tools/PORTRAIT_PIPELINE.md`
- **Engine Quirks & Test IDs**: `docs/DEV_NOTES.md`
- **Map & Flavor**: `docs/map-blueprint.json`, `docs/FLAVOR_TEXT_BRIEF.md`

---

## 2. Hard Invariants (Quick Reference — Full Rules in `AGENTS.md`)
- **Pre-Flight Checklist**: Before editing `mod/` or `tools/`, output the 5-point Pre-Flight Impact Analysis from `AGENTS.md` §2 (domains, overrides vs. additive, cross-refs, `wc -l` check, `STATE.md` alignment).
- **Anti-Duplication & Namespacing**: Search `docs/registry-map.md` and `mod/` first. All custom IDs, modifiers, events, goods, cultures, religions, IOs, situations, and loc keys MUST use `fo_` (or registered 3-letter uppercase country tags).
- **Additive-First & Heightmap Lock**: Never copy-paste full vanilla files; use additive `fo_*.txt` files. Never author or override EU5's vanilla heightmap. Register any mandatory override in `ARCHITECTURE.md`.
- **Dual-Parser UTF-8 BOM Contract**:
  - `mod/main_menu/setup/<bookmark>/*.txt` -> **NO** UTF-8 BOM (`pdx_persistent_reader`).
  - All other `mod/**/*.txt` and `*.yml` files -> **MUST** have UTF-8 BOM (`lexer`).
- **Line Limits**: Target `<= 250` lines for all `.ts` and `.txt` files (hard fail at `300` lines).
- **Zero Paid Token Content & Anti-Rescue**: Do NOT hand-write bulk declarative `.yml`/`.txt` Fallout content with cloud tokens. Route bulk generation, scouting, and audits to local Ollama (`http://localhost:11434/v1/chat/completions`) via `npm run generate:content`, `npm run hermes:scout`, `npm run hermes:split`, or `npm run hermes:critic`. If a local script fails, **HALT** and report the exact error—never rescue by writing bulk content yourself.
- **Map Workflow**: All territory, tag color, pop, building, and tile-name changes MUST flow through `docs/map-blueprint.json` -> `npm run build:map` -> `npm run map:preview`.
- **Creative Direction Gate**: Present concise proposals and wait for user approval before implementing new factions, lore renames, government theming, map restructures, or Situation mechanics.
- **Escalation Trigger**: If `npm run verify` fails on the same issue twice consecutively, halt and output `[ESCALATION REQUIRED]: Agent looping on <issue>.`
- **Output Economy**: For files > 50 lines, show only diffs/changed blocks and file paths—never dump entire files into chat.

---

## 3. Claude Code Execution Notes
- Where `AGENTS.md` or `GEMINI.md` specifies `BypassSandbox: true` (an Antigravity flag) for local Ollama (`localhost:11434`), `npm run map:preview`, or `git push`, run those commands directly with local network/credential access enabled.
- The "Flash-to-Reasoning" escalation rule applies to Claude Code too: on a repeated `npm run verify` failure, halt and print `[ESCALATION REQUIRED]: Agent looping on <issue>.`
- Update `STATE.md` (and `docs/registry-map.md` for new IDs) at the end of your work so Antigravity sees what changed.
- When working concurrently with Antigravity, operate in a dedicated Git branch/worktree so neither agent overwrites the other's working tree. Use `claude/<topic>` branches (e.g. `git worktree add ../EU5-Fallout-claude -b claude/<topic>`). Full rules: `AGENTS.md` §14.
- Vanilla EU5 game files and live logs (`error.log`, `gui.log`, `game.log`) ARE on this machine at the exact CrossOver paths listed in `STATE.md` §2. Always run commands accessing those paths with `BypassSandbox: true` and wrap the paths in double quotes (they contain spaces and parentheses). Never assume the install is missing without checking those exact paths first.

---

## 4. Standard Tooling Commands
- `npm run verify` — Mandatory 4-stage gate (`tsc --noEmit`, `check:syntax`, `check:boundaries`, `check:refs`).
- `npm run sim:balance` — Headless Monte Carlo balance simulator (`tests/artifacts/balance-sim.md`). Mandatory whenever modifying Situations, monthly pulses, actions, crisis events, balance modifiers, or `ai_will_do` weights (also update `tools/sim/` and `mod/in_game/common/tests/fo_*_tests.txt`).
- `npm run check:telemetry -- --file "<path>"` — Parse EU5 `game.log` / `debug.log` observer runs.
- `npm run check:errorlog -- --file "<path>"` — Deduplicate EU5 `error.log` into `tests/artifacts/errorlog-audit.md`.
- `npm run fetch:lore -- --title "<Page>"` — Cache Fallout Wiki text into `docs/lore/`.
- `npm run hermes:scout` / `npm run hermes:split` / `npm run hermes:critic` / `npm run generate:content` — Local Ollama pipelines.
- `npm run build:map` / `npm run map:preview` — Compile `docs/map-blueprint.json` and update `docs/map-preview.html`.
- `npm run sync:state` (or `npm run sync:state -- --write`) — Update deterministic metrics in `STATE.md`.

---

## 5. Mandatory End-of-Turn Gate
Before reporting any file-modifying task complete:
1. Run `npm run verify` and confirm **0 errors**.
2. Run `npm run sim:balance` if any balance/Situation logic changed.
3. Run `npm run sync:state` (with `--write` if phase state changed) and update `STATE.md` if prescriptions or live-test items changed.
4. Commit cleanly with a conventional commit message, push to `origin`, fast-forward merge completed feature branches into `main`, prune merged branches, and leave **zero dirty working tree** changes.