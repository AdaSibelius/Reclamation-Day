# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 2.5 / Phase 5b Prep — Full North America Map Studio, User Blueprint & Flavor Brief
- **Current Phase**: Phase 5b Prep — Full Continental NA Map Studio, Blueprint Renames & Narrative Handoff
- **Phase Status**: Expanded `map:preview` across **4,160 North American tiles** with `"Needs Rename"` flagging, auto-capital sync, and `Focus Appalachia` / `Fit North America` presets; compiled user's updated 22-tag blueprint (`50` canonical Fallout tile names, fixed capitals, widened Scorched actions); and created `docs/FLAVOR_TEXT_BRIEF.md` for flavor-writing agent handoff
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America (`4,160` tiles in `docs/map-preview.html`) reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Flavor Text Handoff**: [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md) documents every required MODUS quote, faction dossier, regional event chain, and culture name list.
- **Pending Phase 5b Live Verification**:
  1. Inspect all `4,160` tiles & `"Needs Rename"` toggle in [docs/map-preview.html](file:///Users/emmett/Desktop/EU5%20Fallout/docs/map-preview.html), and verify updated `FND`/`CPL`/`VST`/`RKA`/`FRD`/`FCR`/`PIT`/`FGR` borders + Scorched actions across WV/Ohio/VA/Westsylvania in EU5 `1.4.10`.
  2. Integrate flavor `.yml` / event deliverables from the writing agent and wire event chains (`fo_scorched`, `fo_skyline`, `fo_burning`, `fo_pitt`, `fo_atlantic`), character/dynasty name lists, and `npm run hermes:critic` audit.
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
- **Last Sync**: 2026-12-11T21:06:48.748Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 55
- **Localization Files (`.yml`)**: 10
- **Cached Lore Entries (`docs/lore/*.md`)**: 15
- **Tooling Scripts (`.ts`)**: 16
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
