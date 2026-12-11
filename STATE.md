# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 3 / Phase 5b — Playable Regional Vertical Slice (Narrative Events, Flavor, Name Pools & Custom Art)
- **Current Phase**: Phase 5b — Flavor Integration, 19 Events, Culture Name Pools & Custom Art (`npm run hermes:critic` pending retry)
- **Phase Status**: Integrated user's flavor localization (`815` keys, `0` duplicates), wired 6 Fallout language/dialect character & dynasty name pools (`360` names), scripted & hooked all **19 narrative events** (`fo_scorched.1–5`, `fo_skyline.1–3`, `fo_burning.1–3`, `fo_pitt.1–3`, `fo_atlantic.1–3`, `fo_movement_evt.1–2`), and converted Pip-Boy Scorched event art + `RPD` Responders flag `.dds` sprites; `npm run hermes:critic` (`lfm2.5:24b`) timed out at 60s and awaits local Ollama readiness
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America (`4,160` tiles in `docs/map-preview.html`) reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Flavor Text Handoff**: [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md) documents every required MODUS quote, faction dossier, regional event chain, and culture name list.
- **Pending Phase 5b Verification & Tier 3 Gate**:
  1. Re-run `npm run hermes:critic` (`BypassSandbox: true`, `lfm2.5:24b`) once local Ollama is running/warmed up (previous invocation timed out at 60s).
  2. Live-test Phase 5b in CrossOver EU5 `1.4.10`: Responders (`RPD`) custom flag, `event fo_scorched.1` Pip-Boy illustration & `.2`–`.5` chain, MODUS CRT quotes, 22 faction dossiers, Skyline/Burning Springs/Pitt/Atlantic City/Movement events, and Fallout character/dynasty names.
  3. Obtain explicit **Tier 3 Approval** before promoting Tier 4.
- **Verified Environment Paths**:
  - **EU5 Install (CrossOver)**: `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game`
  - **EU5 User / Logs / Mods**: `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/`
  - **GitHub Remote (`origin`)**: `https://github.com/AdaSibelius/Reclamation-Day`

## 3. Active Engineering Prescriptions
- **Vanilla Heightmap Invariant**: NEVER author or override a custom heightmap; reuse EU5's vanilla heightmap.
- **Tripartite EU5 Layout**: Place mod assets strictly under `mod/.metadata/`, `mod/loading_screen/`, `mod/main_menu/`, and `mod/in_game/`.
- **Strict Namespacing**: All custom IDs, modifiers, events, and loc keys MUST use `fo_` (or 3-letter uppercase country tags), excluding Paradox define blocks (`N*` under `*/common/defines/`).
- **Dual-Parser UTF-8 BOM Contract**: `mod/main_menu/setup/<bookmark>/*.txt` MUST have **NO** UTF-8 BOM (`pdx_persistent_reader`); all other `mod/**/*.txt` and `*.yml` files MUST have UTF-8 BOM (`lexer`).
- **Line Limit Enforcement**: Keep all `.ts` and `.txt` files `<= 250` lines (hard failure at `300` lines).
- **Anti-Rescue & Lore Grounding**: Cache `fallout.wiki` extracts via `npm run fetch:lore` into `docs/lore/` before generating bulk prose via local Ollama; never fall back to cloud tokens for bulk `.yml`/`.txt` content.

## 4. Deterministic Workspace Snapshot
<!-- SYNC_SNAPSHOT_START -->
- **Last Sync**: 2026-12-11T21:57:49.888Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 66
- **Localization Files (`.yml`)**: 12
- **Cached Lore Entries (`docs/lore/*.md`)**: 15
- **Tooling Scripts (`.ts`)**: 17
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
