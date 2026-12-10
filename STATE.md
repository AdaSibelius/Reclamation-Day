# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 2.5 / Phase 5a — Wired Map Workflow, Full FO76 Blueprint & MODUS CRT UI
- **Current Phase**: Phase 5a — Appalachia Expansion, MODUS CRT Monitor & Diplomacy Lore Dossier
- **Phase Status**: Wired deterministic map pipeline (`map:preview` + `docs/map-blueprint.json` + `build:map`) compiling 22 Fallout 76 tags (including `APC`, `RKA`, `HWT`, `FCR`, `CPL`, `VST`, `FND`, `FRD`, `PIT`, `ACV`, `BLR`, `OMY`, impassable `20969` Vault 94, 2-tile Vault 76), reactive 4-face MODUS CRT Monitor + DEFCON 5→1 escalating penalties + DEFCON 1 Nuke action, Option 2 Diplomacy Faction Dossier, and starter Movements/Disasters; awaiting CrossOver playtest
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Primary Lore Reference**: `fallout.fandom.com` primary with `fallout.wiki` fallback (`tools/fetch-lore.ts`).
- **Pending Phase 5a Live Verification**:
  1. Launch EU5 via CrossOver and verify: Diplomacy panel **Wasteland Faction Dossier** (`<TAG>_desc` under culture/religion), 2-tile Vault 76 (`20981–20982`), The Crater (`20980`), Rust King's Army (`RKA`), Highway Town (`21207`), Appalachian Chapter (`20968`), Camp Liberty Communists + Vault 63, Foundation, Free Radicals, Atlantic City (`ACV`), impassable Vault 94 (`20969`), and 4-face reactive MODUS CRT Monitor + DEFCON 5→1 modifiers + DEFCON 1 Nuke action.
  2. Re-run `npm run check:errorlog` and confirm clean log health before finishing Phase 5b (flavor events, name lists, Tier 1 `hermes:critic` audit).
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
- **Last Sync**: 2026-12-10T16:14:30.915Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 55
- **Localization Files (`.yml`)**: 10
- **Cached Lore Entries (`docs/lore/*.md`)**: 15
- **Tooling Scripts (`.ts`)**: 14
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
