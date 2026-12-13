# AGENTS.md — AI Engineering Rulebook

This repository is 100% AI-coded and AI-maintained. Every agent operating in this workspace MUST follow these rules strictly.

---

## 1. Anti-Duplication Search Rule
Before creating ANY country tag, modifier, scripted effect/trigger, culture, religion/ideology, good, event, IO, situation, or localization key:
1. Search [`docs/registry-map.md`](./docs/registry-map.md).
2. Search existing files under `mod/common/`, `mod/events/`, and `mod/localization/`.
3. Reuse existing definitions or extend cleanly rather than duplicating identifiers or mechanics.

---

## 2. Pre-Flight Impact Analysis Checklist
Before making edits in any turn that touches `mod/` or `tools/`, output a concise Pre-Flight checklist covering:
1. **Mod Domains Impacted**: Which directories (`common/`, `events/`, `map_data/`, `localization/`, `tools/`) will be modified.
2. **Vanilla Overrides vs. Additive Files**: Confirm whether files are additive (`fo_*`) or require an explicit vanilla override / `replace_path` entry in [`ARCHITECTURE.md`](./ARCHITECTURE.md).
3. **Cross-Reference Dependencies**: Tags, cultures, religions/ideologies, goods, events, and localization keys touched or newly required.
4. **File Size Check**: Check `wc -l` on target files (target **<= 250 lines**, hard fail at **300 lines**). Split proactively before crossing 250 lines.
5. **`STATE.md` Prescription Reconciliation**: Verify alignment with active prescriptions and open decisions in [`STATE.md`](./STATE.md).

---

## 3. Strict Namespacing & Additive-First Rule
- **Prefixing**: All custom IDs, modifiers, scripted effects, scripted triggers, events, goods, cultures, religions/ideologies, IOs, situations, and localization keys MUST start with `fo_` (e.g., `fo_ncr_ranger_corps`, `fo_vault_events.1`).
- **Country Tags**: Explicit 3-letter uppercase Fallout tags (`^[A-Z]{3}$`, e.g., `NCR`, `BOS`, `LEG`, `ENC`, `VLT`), registered in [`docs/registry-map.md`](./docs/registry-map.md).
- **Additive-First**: NEVER copy-paste an entire vanilla EU5 file just to alter a few lines. Use additive `fo_*.txt` files wherever Jomini supports modular loading. Any mandatory vanilla replacement or `replace_path` directive MUST be documented in [`ARCHITECTURE.md`](./ARCHITECTURE.md) with justification.

---

## 4. Zero Paid Token Content Rule & Tiered Local Model Routing (Ollama)
Do NOT spend cloud/frontier tokens hand-writing bulk declarative Fallout content. Route bulk generation, scouting, and audits through the local Ollama endpoint:
- **Endpoint**: `http://localhost:11434/v1/chat/completions`
- **Execution Requirement**: Local network requests to `localhost:11434` MUST run with `BypassSandbox: true`.

| Tier | Model | Script | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Tier 1** | `lfm2.5:24b` | `npm run hermes:critic` | Deep reasoning, Fallout lore/balance audits, post-phase critique |
| **Tier 2** | `gemma4:12b-extended` | `npm run hermes:scout`, `npm run hermes:split` | Script/AST scouting, splitting oversized files, validation rule drafting |
| **Tier 3** | `hermes3:8b` | `npm run generate:content` | Bulk declarative content: `.yml` localization flavor text, character/dynasty name lists, province/location descriptions, event prose |

---

## 5. Deterministic-First & Anti-Rescue Invariant
1. **Deterministic-First**: Always prefer deterministic scripts, schema checks, and structural validation (`npm run verify`, `sync-state.ts`, `check-errorlog.ts`) before invoking any LLM.
2. **Anti-Rescue Invariant**: If any local script (`npm run hermes:*` or `npm run generate:content`) fails, crashes, or times out, **HALT immediately** and report the exact terminal error. NEVER burn cloud tokens hand-writing bulk `.yml` or `.txt` content as a fallback rescue.

---

## 6. Flash-to-Reasoning Escalation Trigger
If `npm run verify` fails on the **same issue twice consecutively**, halt immediately and output:
`[ESCALATION REQUIRED]: Agent looping on <issue>.`
Do not attempt a third blind workaround.

---

## 7. Output Economy
For any file longer than **50 lines**, output only diffs/changed blocks and concise file links in agent responses rather than dumping entire files into chat.

---

## 8. Mandatory Git Sync & Branch Pruning
After `npm run verify` passes with **0 errors**:
1. Commit changes cleanly with a descriptive conventional commit message.
2. Push to remote (`BypassSandbox: true` when network/auth requires it) once a remote is configured.
3. Fast-forward merge completed feature branches into `main`, then prune completed branches both locally and remotely.
4. Never leave a dirty working tree at the end of a turn.

---

## 9. Post-Phase Critique & Prompt Handoff
At the end of every roadmap phase:
1. Run `npm run sync:state -- --write` (and `npm run hermes:critic` when local Ollama is active).
2. Update [`STATE.md`](./STATE.md) with verified status, test evidence, and any new prescriptions.
3. Output a `### Next Prompt (Copy-Paste Ready)` block tailored to the next phase or step.
4. At the end of a **Roadmap Tier**, pause for explicit user approval before promoting or starting the next tier.

---

## 10. Mandatory Occupied-Tile Lore Naming
Every location listed inside `own_control_core` (or settled/reclaimed starting territory) across `mod/main_menu/setup/` MUST have a canonical Fallout localization entry in `mod/main_menu/localization/english/replace/`. This invariant is enforced deterministically by `npm run check:refs`.

---

## 11. Creative Direction Approval Gate
Before implementing new faction concepts, lore renames, government type theming, map border restructures, or custom Situation mechanics into `mod/`, always present concise proposals to the user and wait for approval.

---

## 12. Mandatory Map Blueprint Workflow
All faction territory, tag color, pop, building, and tile-name changes MUST flow through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview` (`BypassSandbox: true`), verifying pixel contiguity via `tests/artifacts/region-adjacencies.json` and previewing borders in `docs/map-preview.html` rather than hand-editing `setup/2102/` files separately.

---

## 13. Balance Verification & Simulation Gate
1. **Available Balance Tools**:
   - **Headless Multi-Tag Simulator**: `npm run sim:balance` (implemented in [`tools/sim-balance.ts`](./tools/sim-balance.ts), [`tools/lib/sim-engine.ts`](./tools/lib/sim-engine.ts), and scenario modules under `tools/sim/`, outputting [`tests/artifacts/balance-sim.md`](./tests/artifacts/balance-sim.md)). Parses live mod scripts and runs Monte Carlo campaigns across `peaceful`, `baseline`, and `chaotic` war regimes to catch instant multi-tag pile-ons (`< 12` months), deadlocks (`> 25%` timeout), or unreachable endings before launching EU5.
   - **Observer & Telemetry Parser**: `npm run check:telemetry -- --file "<path-to-log>"` (implemented in [`tools/parse-telemetry.ts`](./tools/parse-telemetry.ts), outputting [`tests/artifacts/telemetry-audit.md`](./tests/artifacts/telemetry-audit.md)), paired with EU5-native observer assertions in `mod/in_game/common/tests/fo_*_tests.txt`. Streams multi-hundred-MB `game.log` / `debug.log` files for native `[TEST_NAME]` results and optional `[FO_TELEMETRY]` series.
2. **Mandatory Agent Trigger**: Whenever adding, removing, or modifying Situations, monthly pulses, Situation/generic actions, crisis events, balance modifiers, or `ai_will_do` weights, agents MUST:
   - Run `npm run sim:balance` and inspect [`tests/artifacts/balance-sim.md`](./tests/artifacts/balance-sim.md) for health warnings.
   - Update the matching scenario module under `tools/sim/` (or register a new `BalanceScenario` + `mod/in_game/common/tests/fo_*_tests.txt` suite when introducing a new active Situation).
   - Run `npm run check:telemetry -- --file "<log>"` alongside `npm run check:errorlog` whenever reviewing a live EU5 `observe` run.

---

## 14. Multi-Agent Coordination (Antigravity + Claude Code)
This repo is worked on by more than one AI agent. These rules apply equally to all of them:
1. **Isolation**: When another agent may be active, work on your own branch (`agy/<topic>` for Antigravity, `claude/<topic>` for Claude Code), preferably in a dedicated `git worktree` (e.g. `git worktree add ../EU5-Fallout-claude -b claude/<topic>`). Never edit the same working tree concurrently. Merge into `main` fast-forward only, then prune (see §8).
2. **Shared Log**: At the end of every unit of work, update [`STATE.md`](./STATE.md) (and [`docs/registry-map.md`](./docs/registry-map.md) for any new `fo_*` ID or tag) so the other agent sees what changed.
3. **Agent-Specific Wording**: `BypassSandbox: true` is an Antigravity flag. Agents without a sandbox flag (Claude Code) simply run those commands directly. All other rules, including the §6 escalation message and the §3 end-of-turn gate, bind every agent identically.
4. **Pre-Flight Collision Check**: Before editing, run `git status` and `git branch --show-current`. If there are uncommitted changes you did not make, stop and ask the user rather than committing or discarding them.
5. **No History Rewrites**: Force-pushes and `git reset --hard` are reserved for the user (Claude Code denies them in `.claude/settings.json`).
