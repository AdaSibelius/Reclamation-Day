# GEMINI.md — Session Bootstrap & Mandatory Gate

> **Workspace**: EU5 Fallout Total Conversion Mod (100% AI-coded & AI-maintained)
> **Engine**: Europa Universalis V (Paradox Jomini / Clausewitz)

## 1. Mandatory Session Startup
Before planning, editing, or generating any file in this repository, read:
1. [`AGENTS.md`](./AGENTS.md) — Non-negotiable engineering rulebook, namespacing, anti-duplication, and local LLM routing.
2. [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Directory layout, `replace_path`/override registry, and Fallout-to-EU5 system mappings.
3. [`STATE.md`](./STATE.md) — Current phase, verification gate status, open decisions, and active prescriptions.
4. [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md) — Creative pillars, locked start date, map scope, and tone rules.

## 2. Mandatory End-of-Turn Gate
Every turn that modifies files MUST pass these checks before reporting completion:
1. Run `npm run verify` and confirm **0 errors** across all 4 checks (`typecheck`, `check:syntax`, `check:boundaries`, `check:refs`).
2. Run `npm run sync:state` (with `--write` when phase state changes) to keep `STATE.md` synchronized.
3. Commit and push to Git (`BypassSandbox: true` when network/credential access is needed), fast-forward merge completed feature branches into `main`, and prune merged branches locally and remotely. Leave **zero dirty working tree** changes.

## 3. Standard Tooling Commands
- `npm run verify` — Full deterministic 4-stage verification gate (`tsc`, syntax, boundaries/BOM/namespaces, cross-references).
- `npm run check:errorlog -- --file <path>` — Deduplicate and summarize EU5 `error.log` into `tests/artifacts/errorlog-audit.md`.
- `npm run fetch:lore -- --title "<Page>"` — Fetch clean Fallout Wiki text into `docs/lore/` from `https://fallout.wiki/api.php`.
- `npm run hermes:scout` / `npm run hermes:split` — Tier 2 local Ollama (`gemma4:12b-extended`) AST/script scouting and file splitting (`BypassSandbox: true`).
- `npm run hermes:critic` — Tier 1 local Ollama (`lfm2.5:24b`) lore, balance, and post-phase audit (`BypassSandbox: true`).
- `npm run generate:content` — Tier 3 local Ollama (`hermes3:8b`) bulk declarative `.yml` / name-list / flavor text generator (`BypassSandbox: true`).
- `npm run sync:state` — Deterministic workspace metrics snapshot for `STATE.md`.
