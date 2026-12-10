# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 2 — Core Simulation & Faction Systems
- **Current Phase**: Phase 3 — Ages, Estates, Economy, Companies & Hazards
- **Phase Status**: Phase 3a implemented (Tier 2 `replace_paths`, 3 Fallout Ages, 9 Advances, 4 Default Estates, Cultures, Ideologies, Wasteland Goods, Ollama loc, and owned Appalachia markets); ready for live EU5 test before Phase 3b (Workshops, Companies & Diseases)
- **Verification Gate (`npm run verify`)**: PASS (0 errors)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America reusing EU5's **vanilla heightmap**; Phase 1–5 vertical slice focused on **Appalachia & the Ohio River Valley** (`west_virginia_area`, `ohio_area`, `kentucky_area`).
- **Tier 1 Verified**: `setup/2102` markets and pops loaded cleanly in EU5 `1.4.10`; Tier 1 approved by user.
- **Pending Phase 3 Live Boot Verification**:
  1. Launch EU5 via CrossOver and verify **Age of Scavengers** (no `Age of Renaissance` or `Little Ice Age`), **Old Worlders / Caravan Barons / Militia / Wastelanders** estate names, Fallout cultures/ideologies, and 3 owned Appalachia markets (`Charleston`, `Vault 76`, `Wheeling`).
  2. Re-run `npm run check:errorlog` to inspect any vanilla `institution`/`building_types`/`unit_types` cross-references against the new `common/age` `replace_paths` before adding Phase 3b Workshops, Companies (Banks), and Diseases.
  3. Optional launcher icon: add `mod/.metadata/thumbnail.png` (512x512, <1MB) if desired before Workshop/launcher packaging.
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
- **Last Sync**: 2026-12-10T01:24:02.159Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 39
- **Localization Files (`.yml`)**: 6
- **Cached Lore Entries (`docs/lore/*.md`)**: 3
- **Tooling Scripts (`.ts`)**: 10
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
