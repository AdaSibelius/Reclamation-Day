# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 3 / Phase 5c — Playable Regional Vertical Slice (6 Custom Event Illustrations, RobCo Terminal Event UI & Critic Audit)
- **Current Phase**: Phase 5c — RobCo Terminal Event UI Theme & Widescreen Artwork Integration Complete
- **Phase Status**: Wave 0 **Shared Warm-Paper Component Library** ([ui-draw.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/lib/ui-draw.ts), [build-paper-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-paper-ui.ts), [fo_textformatting_themes.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/loading_screen/gui/fo_textformatting_themes.gui), [fo_paper_shell.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_paper_shell.gui), [fo_paper_controls.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_paper_controls.gui), [fo_paper_tables.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_paper_tables.gui), 24 `fo_paper_*.dds` assets) + **Stage 2 Global 2D Vault-Tec Portrait System** ([fo_robco_portrait_wrappers.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_wrappers.gui), [portraits.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/shared/portraits.gui), [z_fo_character_frames.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/z_fo_character_frames.gui), `fo_robco_crt_aperture_*.dds`) complete alongside Stage 1 Broadsheet Situations + **Slocum's Joe Guest Check Outliner** ([build-press-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-press-ui.ts), [build-slocum-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-slocum-ui.ts), [fo_slocum_fonts.font](file:///Users/emmett/Desktop/EU5%20Fallout/mod/loading_screen/fonts/fo_slocum_fonts.font), [fo_slocum_components.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_components.gui), [fo_slocum_outliner_base.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_outliner_base.gui), [fo_slocum_rows_mil.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_rows_mil.gui), [fo_slocum_rows_econ.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_rows_econ.gui), [fo_slocum_rows_gov.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_rows_gov.gui), [fo_slocum_rows_fav.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_slocum_rows_fav.gui), [outliner.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/outliner.gui), [outliner_entries.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/outliner_entries.gui), [fo_press_components.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_press_components.gui), [common.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/panels/situation/common.gui)): awaiting live EU5 `1.4.10` verification alongside Stage 1 2D portrait and Broadsheet Situations checks before **Tier 3 Approval** / Tier 4 promotion
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America (`4,160` tiles in `docs/map-preview.html`) reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Flavor Text Handoff**: [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md) documents every required MODUS quote, faction dossier, regional event chain, and culture name list.
- **Pending Phase 5c Live Verification & Tier 3 Gate**:
  1. Re-test `event dynastic.17` (1 portrait) and `event dynastic.5` (2 portraits) in CrossOver EU5 `1.4.10`: confirm grounded stationary head + `0.5px` torso breath, `92×108` inset clearing the bottom border, flush-bottom jacket sleeves with zero floating gap, `#B8FFCE` `FoTerminalFont` character names, and clean `gui.log`.
  2. Test Situations UI (`fo_sit_scorched_crisis` + `fo_sit_enclave_awakening`) in CrossOver EU5 `1.4.10`: confirm `#D6D0C2`/`#DCD6C8` newsprint + `#1C1B19` dark-ink legibility across masthead, Outcomes (`TooltipRequirementsList`), Inoculation bar, tear-out action buttons (rest/hover-invert/disabled), native 5-level DEFCON chart, `INTERCEPTED WHITESPRING DISPATCH` teletype boxes, zero dark-UI leakage on Diplomacy/Government/Disasters, and clean `gui.log`.
  3. Re-test Slocum's Joe Guest Check Outliner 92-entry overhaul (`outliner.gui` + `outliner_entries.gui` + `fo_slocum_*.gui`) in CrossOver EU5 `1.4.10`: confirm `WARS (N)` / `WAR (N)` header above war rows, zero portraits/flags/icons across Markets (`Charleston (1st)`), Cabinet (`Empty Cabinet Slot`), Wars, Armies, Constructions, Sieges, and Pinned items, uniform regular `13px` `#1C1B19` sans-serif typography, widened `102px` value column (`-107.92 + 1.00` unclipped), flat charcoal/red progress bars, and clean `gui.log`.
  4. Vault 96 chain live-test PARTIAL (2026-12-13): `event fo_vault.3` fires and `.4` gene-bank desc renders; no `error.log` hits for `fo_event_location`/`has_variable`/`remove_variable`. Still untested: Bay 86 path (`.4` → `.5`), `fo_event_location` telemetry display, and the `weotowe` placeholder trigger tile (see `fo_vault_on_actions.txt`); placeholder loc text pending Tier 3 prose.
  5. Test Stage 2 Global 2D Vault-Tec Portraits in CrossOver EU5 `1.4.10`: inspect `left_panel` HUD ruler (`65×98` + regency overlay), Cabinet cards, `character_lateralview` (`250×220` main + `39×46` parents/spouses), `foreign_country_lateralview`, deceased characters (`alpha = 0.72`), and role ribbons; confirm zero `gui.log` / `error.log` hits.
  6. Confirm **Tier 3 Approval** before promoting Tier 4 (Continental North America Societies of Pops expansion, Enclave/Master Situations, or broader RobCo UI skinning).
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
- **Last Sync**: 2026-12-17T04:08:28.023Z (branch: `agy/fix-portrait-perf`)
- **Mod Script Files (`.txt`)**: 72
- **Localization Files (`.yml`)**: 17
- **Cached Lore Entries (`docs/lore/*.md`)**: 16
- **Tooling Scripts (`.ts`)**: 28
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
