# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 3 / Phase 5c — Playable Regional Vertical Slice (6 Custom Event Illustrations, RobCo Terminal Event UI & Critic Audit)
- **Current Phase**: Phase 5c — RobCo Terminal Event UI Theme & Widescreen Artwork Integration Complete
- **Phase Status**: Upgraded Classic Pip-Boy 2000 event window & Quest Update tooltip ([fo_pipboy_left_column.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_pipboy_left_column.gui), [fo_robco_quest_tooltip.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_quest_tooltip.gui), [fo_textformatting.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/loading_screen/gui/fo_textformatting.gui)): cylindrical analog mechanical date drum (`#fo_drum_cream`), `4:3` `PIP-BOY 2000` badge (`180x135`), dynamic `LOC:` / `CTRL:` / `PROX:` / `UNREST:` / `SAT:` / `ANTAG:` / `TECH:` telemetry well with `CORRUPTED` fallbacks, uniform `#18FF62` tooltip body tinting, and left-aligned `STATUS`/`MAPS`/`DATA`/`ARCHIVES`/`CLOSE` LEDs; pausing for **Tier 3 Approval** before Tier 4 promotion
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America (`4,160` tiles in `docs/map-preview.html`) reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Flavor Text Handoff**: [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md) documents every required MODUS quote, faction dossier, regional event chain, and culture name list.
- **Pending Phase 5c Live Verification & Tier 3 Gate**:
  1. Live-test the upgraded Pip-Boy 2000 event window in CrossOver EU5 `1.4.10` (`event fo_scorched.1`–`.5`, `event fo_skyline.1`): confirm analog date drum (`#EAE6DF`), `4:3` Pip-Boy 2000 badge, `DISPATCH // ACTIVE` telemetry (`LOC:` / `CORRUPTED`, `CTRL`/`PROX`, `UNREST`/`SAT`, `ANTAG`/`TECH`), uniform `#18FF62` tooltip lines, and left-aligned LED stack.
  2. Confirm **Tier 3 Approval** before promoting Tier 4 (Continental North America Societies of Pops expansion, Enclave/Master Situations, or broader RobCo UI skinning).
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
- **Last Sync**: 2026-12-12T02:14:33.736Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 66
- **Localization Files (`.yml`)**: 12
- **Cached Lore Entries (`docs/lore/*.md`)**: 15
- **Tooling Scripts (`.ts`)**: 20
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
