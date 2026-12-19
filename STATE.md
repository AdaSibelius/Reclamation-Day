# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 3 / Phase 5c — Playable Regional Vertical Slice (6 Custom Event Illustrations, RobCo Terminal Event UI & Critic Audit)
- **Current Phase**: Phase 5c — RobCo Terminal Event UI Theme & Widescreen Artwork Integration Complete
- **Phase Status**: Wave 1 **COMPLETE** — **Persistent HUD (`#3`)** & **Economy Ledger (`#6`)** merged on `main`. **Wave 2 (`#4`, `#5`, `#7`) — COMPLETE — LIVE-VERIFIED & MERGED** on `main`. **Wave 3 (`#8`, `#9`, `#10`) — COMPLETE — LIVE-VERIFIED & MERGED** on `main`. **Wave 4 (`#11`, `#12`) — BUILT ON `agy/wave-4-ui` (PENDING LIVE EU5 `1.4.10` CHECK)**: **#11 The Whitespring Congressional Diplomatic Pouch** (`diplomacy_lateralview.gui`, `diplomacy_macrobuilder_lateralview.gui`, `foreign_country_lateralview.gui`, `international_organizations_view.gui`, `panels/organization/common.gui`, `z_fo_country_dossier.gui`, `z_fo_whitespring_{types,macro_types,io_types}.gui`, `fo_whitespring_{compat,header,relations,foreign,foreign_rel,io_shell}.gui`, `build-whitespring-ui.ts`, `fo_whitespring_ui_l_english.yml`) and **#12 Vault-Tec Demographic Bureau Census Punch Card** (`society_lateral_view.gui`, `people_lateral_view.gui`, `culture_lateral_view.gui`, `religion_lateral_view.gui`, `turmoils_lateral_view.gui`, `diseases_lateralview.gui`, `fo_census_{header,compat,pops,culture,ideology,hazards,diseases}.gui`, `build-census-ui.ts`, `fo_census_ui_l_english.yml`). Wave 0 **Shared Warm-Paper Component Library** ([ui-draw.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/lib/ui-draw.ts), [build-paper-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-paper-ui.ts), [fo_textformatting_themes.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/loading_screen/gui/fo_textformatting_themes.gui), [fo_paper_shell.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_paper_shell.gui), [fo_paper_controls.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_paper_controls.gui), [fo_paper_tables.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_paper_tables.gui), 24 `fo_paper_*.dds` assets) + **Stage 2 Global 2D Vault-Tec Portrait System — LIVE-VERIFIED** ([z_fo_character_frames.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/z_fo_character_frames.gui), [fo_robco_portrait_2d.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_2d.gui), [fo_robco_portrait_wrappers.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_wrappers.gui), `fo_robco_crt_aperture_*.dds` — sibling-overlay architecture leaving vanilla `shared/portraits.gui` untouched) complete alongside Stage 1 Broadsheet Situations + **Slocum's Joe Guest Check Outliner**.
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
  5. Stage 2 Global 2D Vault-Tec Portraits **LIVE-VERIFIED** (2026-12-16, EU5 `1.4.10`): sibling-overlay architecture in `z_fo_character_frames.gui` boots cleanly with zero `gui.log`/`error.log` errors and renders animated 2D portraits on the HUD ruler + static layered portraits across Cabinet lists, Consort/Character tooltips, and event feed notifications. Follow-ups when skinning lateral views: wire the standalone full-body hero portrait in `character_lateralview.gui:1487` and `foreign_country_lateralview.gui` header via the same sibling-overlay pattern, and optionally restyle/hide vanilla `character_ribbon_1..3`.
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
- **Last Sync**: 2026-12-19T22:53:13.414Z (branch: `agy/wave-4-ui`)
- **Mod Script Files (`.txt`)**: 73
- **Localization Files (`.yml`)**: 27
- **Cached Lore Entries (`docs/lore/*.md`)**: 16
- **Tooling Scripts (`.ts`)**: 40
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
