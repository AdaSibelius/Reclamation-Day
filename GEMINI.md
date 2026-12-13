# GEMINI.md — Session Bootstrap & Mandatory Gate

> **Workspace**: EU5 Fallout Total Conversion Mod (100% AI-coded & AI-maintained)
> **Engine**: Europa Universalis V (Paradox Jomini / Clausewitz)

## 1. Mandatory Session Startup
Before planning, editing, or generating any file in this repository, read:
1. [`AGENTS.md`](./AGENTS.md) — Non-negotiable engineering rulebook, namespacing, anti-duplication, and local LLM routing.
2. [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Directory layout, `replace_path`/override registry, and Fallout-to-EU5 system mappings.
3. [`STATE.md`](./STATE.md) — Current phase, verification gate status, open decisions, and active prescriptions.
4. [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md) — Creative pillars, locked start date, map scope, and tone rules.
5. [`docs/registry-map.md`](./docs/registry-map.md) — Canonical anti-duplication index of all `fo_*` IDs, tags, UI assets, and tools.

> **Co-Agent Note**: This repository is also worked on by Claude Code (`CLAUDE.md`). Follow `AGENTS.md` §14 (own `agy/<topic>` branch/worktree, update `STATE.md` and the registry at the end of every unit of work, never touch uncommitted changes you did not make).

## 2. Task-Specific AI References (Load When Relevant)
- **CRT Screen, Palette & Typography**: [`docs/UI_THEME_CRT.md`](./docs/UI_THEME_CRT.md) — `#050C07`/`#18FF62`/`#B8FFCE` tokens, `FoTerminalFont` (`no BOM`), `fonttintcolor` concept rules, and reusable CRT widgets.
- **Diegetic Pip-Boy 2000 Chassis**: [`docs/UI_THEME_PIPBOY.md`](./docs/UI_THEME_PIPBOY.md) — Flat olive-slate 9-slice framing, 3-drum ivory date counter, telemetry well, and LED mode controls.
- **2D Animated Portrait System**: [`tools/PORTRAIT_PIPELINE.md`](./tools/PORTRAIT_PIPELINE.md) — `256×300` BGRA `.dds` anchors, `3×3` sprite slicing checklist ([`portrait_sheet_01.json`](./tools/manifests/portrait_sheet_01.json)), and EU5 `1.4.10` Stage 2 non-event portrait rollout audit.
- **Engine Quirks, Art Recipes & Test IDs**: [`docs/DEV_NOTES.md`](./docs/DEV_NOTES.md) — Non-recursive `events` overrides, no-rotation rule, `fo_event_location` telemetry, custom flag/CoA recipe, console test events (`dynastic.17`, `dynastic.5`), and binary `.dds` Git push flags.
- **Map & Flavor Handoffs**: [`docs/map-blueprint.json`](./docs/map-blueprint.json) & [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md).

## 3. Mandatory End-of-Turn Gate
Every turn that modifies files MUST pass these checks before reporting completion:
1. Run `npm run verify` and confirm **0 errors** across all 4 checks (`typecheck`, `check:syntax`, `check:boundaries`, `check:refs`).
2. Run `npm run sync:state` (with `--write` when phase state changes) to keep `STATE.md` synchronized.
3. Commit and push to Git (`BypassSandbox: true` when network/credential access is needed), fast-forward merge completed feature branches into `main`, and prune merged branches locally and remotely. Leave **zero dirty working tree** changes.

## 4. Standard Tooling Commands
- `npm run verify` — Full deterministic 4-stage verification gate (`tsc`, syntax, boundaries/BOM/namespaces, cross-references).
- `npm run sim:balance` — Headless Monte Carlo balance simulator (`tools/sim-balance.ts` -> `tests/artifacts/balance-sim.md`); run and update `tools/sim/` + `mod/in_game/common/tests/` whenever modifying Situations, drift math, actions, modifiers, or `ai_will_do` weights.
- `npm run check:telemetry -- --file <path>` — Streaming parser for EU5 `game.log` / `debug.log` (`[TEST_NAME]` observer results + `[FO_TELEMETRY]` series -> `tests/artifacts/telemetry-audit.md`).
- `npm run check:errorlog -- --file <path>` — Deduplicate and summarize EU5 `error.log` into `tests/artifacts/errorlog-audit.md`.
- `npm run fetch:lore -- --title "<Page>"` — Fetch clean Fallout Wiki text into `docs/lore/` from `https://fallout.wiki/api.php`.
- `npm run hermes:scout` / `npm run hermes:split` — Tier 2 local Ollama (`gemma4:12b-extended`) AST/script scouting and file splitting (`BypassSandbox: true`).
- `npm run hermes:critic` — Tier 1 local Ollama (`lfm2.5:24b`) lore, balance, and post-phase audit (`BypassSandbox: true`).
- `npm run generate:content` — Tier 3 local Ollama (`hermes3:8b`) bulk declarative `.yml` / name-list / flavor text generator (`BypassSandbox: true`).
- `npm run sync:state` — Deterministic workspace metrics snapshot for `STATE.md`.
- **UI, Portrait & Map Asset Generators**:
  - `python3 tools/slice_portrait_sheet.py --sheet <img.png|jpg> --manifest <manifest.json>` — Slice `3×3` portrait sheets into `256×300` BGRA `.dds` layers (`--dry-run` supported).
  - `node tools/build-robco-ui.ts` / `node tools/build-pipboy-ui.ts` / `node tools/build-pipboy-controls.ts` / `node tools/build-custom-art.ts` — Regenerate modular RobCo CRT, Pip-Boy 2000 chassis, panoramic card, and flag `.dds` sprites.
  - `npm run build:map` / `npm run map:preview` (`BypassSandbox: true`) — Compile `docs/map-blueprint.json` to `setup/2102/` and `docs/map-preview.html`.
