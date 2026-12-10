# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 2 — Core Simulation & Faction Systems
- **Current Phase**: Phase 4 — Appalachia Factions, Vaults & Hybrid Situations
- **Phase Status**: Tier 2 polish pass complete (Parliament fix, Fallout `prices/` & `goods_demand/`, `fo_relay_outpost` exclave control, bare country names + `Board of` companies, government & Reclamation theming, `FCR` The Crater, Vault 94 uninhabited G.E.C.K. ruins, tuned diseases, 4 Scorched Crisis actions, and 2-tab Scorched Crisis + MODUS DEFCON GUI); awaiting CrossOver playtest & **Tier 2 Approval Gate** before Phase 5
- **Verification Gate (`npm run verify`)**: PASS (0 errors)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America reusing EU5's **vanilla heightmap**; Phase 1–5 vertical slice focused on **Appalachia & the Ohio River Valley** (`west_virginia_area`, `ohio_area`, `kentucky_area`, plus Upper Monongahela `PIT`).
- **Tier 1 & Phase 3 Verified**: `setup/2102` markets, pops, Age banner, religion adjectives, and pop-type labels verified live in EU5 `1.4.10`.
- **Pending Tier 2 Polish Live Verification & Tier 2 Approval Gate**:
  1. Launch EU5 via CrossOver and verify: no `"Parliament abolished"` notification, building gold costs (`40–160`) + un-stalled construction, `Board of ...` Companies, bare faction names (`Charleston Responders`, `Garrahan Mining Company`), government types & *Reclamation* charters, `The Crater` (`FCR`), uninhabited Vault 94 G.E.C.K. ruins, all 8 renamed locations, disease outbreak impact, and the 2-tab *The Scorched Crisis* + `MODUS // WHITESPRING` Situation panel & actions.
  2. Re-run `npm run check:errorlog` and confirm clean log health.
  3. Approve country lore UX & Scorched Crisis stretch UI options before advancing to Tier 3 / Phase 5 (Playable Regional Vertical Slice).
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
- **Last Sync**: 2026-12-10T03:34:26.385Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 50
- **Localization Files (`.yml`)**: 9
- **Cached Lore Entries (`docs/lore/*.md`)**: 10
- **Tooling Scripts (`.ts`)**: 10
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
