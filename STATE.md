# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 3 / Phase 5c — Playable Regional Vertical Slice (6 Custom Event Illustrations, RobCo Terminal Event UI & Critic Audit)
- **Current Phase**: Phase 5c — RobCo Terminal Event UI Theme & Widescreen Artwork Integration Complete
- **Phase Status**: Stage 1 mid-century newspaper broadsheet Situations UI pilot + **Slocum's Joe Guest Check Outliner** reskin complete ([build-press-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-press-ui.ts), [build-slocum-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-slocum-ui.ts), [fo_slocum_components.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_components.gui), [outliner.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/outliner.gui), [z_fo_outliner_entries.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/z_fo_outliner_entries.gui), [fo_press_components.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_press_components.gui), [common.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/panels/situation/common.gui)): awaiting live EU5 `1.4.10` verification alongside Stage 1 2D portrait and Broadsheet Situations checks before **Tier 3 Approval** / Tier 4 promotion
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America (`4,160` tiles in `docs/map-preview.html`) reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Flavor Text Handoff**: [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md) documents every required MODUS quote, faction dossier, regional event chain, and culture name list.
- **Pending Phase 5c Live Verification & Tier 3 Gate**:
  1. Re-test `event dynastic.17` (1 portrait) and `event dynastic.5` (2 portraits) in CrossOver EU5 `1.4.10`: confirm grounded stationary head + `0.5px` torso breath, `92×108` inset clearing the bottom border, flush-bottom jacket sleeves with zero floating gap, `#B8FFCE` `FoTerminalFont` character names, and clean `gui.log`.
  2. Test Situations UI (`fo_sit_scorched_crisis` + `fo_sit_enclave_awakening`) in CrossOver EU5 `1.4.10`: confirm `#D6D0C2`/`#DCD6C8` newsprint + `#1C1B19` dark-ink legibility across masthead, Outcomes (`TooltipRequirementsList`), Inoculation bar, tear-out action buttons (rest/hover-invert/disabled), native 5-level DEFCON chart, `INTERCEPTED WHITESPRING DISPATCH` teletype boxes, zero dark-UI leakage on Diplomacy/Government/Disasters, and clean `gui.log`.
  3. Test Slocum's Joe Guest Check Outliner (`outliner.gui` + `z_fo_outliner_entries.gui`) in CrossOver EU5 `1.4.10`: confirm `4:1` `fo_slocum_logo.dds` header + perforated tear-line, `#DCD8CA` paper slip wrapping in both expanded and compact modes, `#8C2626` category headers + ruled rows, dark-ink `#fo_slocum_*` / `fonttintcolor` legibility on `#L`/`#Y`/`#G`/`#R` strings, `outliner_settings` dark-UI isolation, `message_log.gui` animation integrity, and clean `gui.log`.
  4. Confirm **Tier 3 Approval** before promoting Tier 4 (Continental North America Societies of Pops expansion, Enclave/Master Situations, or broader RobCo UI skinning).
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
- **Balance Simulation Gate**: Run `npm run sim:balance` (and update `tools/sim/` + `mod/in_game/common/tests/` for new/altered Situations) whenever changing Situation drift math, actions, crisis events, modifiers, or `ai_will_do` weights; parse EU5 `observe` logs via `npm run check:telemetry`.
- **Anti-Rescue & Lore Grounding**: Cache `fallout.wiki` extracts via `npm run fetch:lore` into `docs/lore/` before generating bulk prose via local Ollama; never fall back to cloud tokens for bulk `.yml`/`.txt` content.

## 4. Deterministic Workspace Snapshot
<!-- SYNC_SNAPSHOT_START -->
- **Last Sync**: 2026-12-12T18:02:21.938Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 70
- **Localization Files (`.yml`)**: 15
- **Cached Lore Entries (`docs/lore/*.md`)**: 15
- **Tooling Scripts (`.ts`)**: 26
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
