# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 1 — Bootable Engine Shell & Map Foundation
- **Current Phase**: Phase 2 — North America Scope & Appalachia Location Setup
- **Phase Status**: Phase 1 verified clean (`2102.10.23` + `event fo_boot.1` passed, 0 mod errors in `errorlog-audit.md`); Phase 2 `setup/2102` Appalachia & Ohio River Valley slice scaffolded for live map verification
- **Verification Gate (`npm run verify`)**: PASS (0 errors)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America reusing EU5's **vanilla heightmap**; Phase 1–5 vertical slice focused on **Appalachia & the Ohio River Valley** (`west_virginia_area`, `ohio_area`, `kentucky_area`).
- **Phase 1 Live-Boot Verified**:
  - No playset version mismatch on EU5 `1.4.10 (Rio Salado)`.
  - Campaign start date displays **23 October 2102** and `event fo_boot.1` passes.
  - All 5 Phase 1 mod warnings cleared from `tests/artifacts/errorlog-audit.md`.
- **Pending Phase 2 Live Boot Verification**:
  1. Launch EU5 via CrossOver, select **Reclamation Day** (`fo_bookmark_2102`), verify the 4 showcase tags (`WVA` Vault 76, `RPD` Charleston Responders, `FGR` Garrahan Mining Syndicate, `OHV` Wheeling River Authority) + `APP` Society of Pops load cleanly on vanilla `locations.png`/heightmap with 56 populated locations and 4 markets.
  2. Re-run `npm run check:errorlog` to capture the clean `setup/2102` baseline.
  3. Optional launcher icon: add `mod/.metadata/thumbnail.png` (512x512, <1MB) if desired before Workshop/launcher packaging.
- **Verified Environment Paths**:
  - **EU5 Install (CrossOver)**: `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game`
  - **EU5 User / Logs / Mods**: `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/`
  - **GitHub Remote (`origin`)**: `https://github.com/AdaSibelius/Reclamation-Day`

## 3. Active Engineering Prescriptions
- **Vanilla Heightmap Invariant**: NEVER author or override a custom heightmap; reuse EU5's vanilla heightmap.
- **Tripartite EU5 Layout**: Place mod assets strictly under `mod/.metadata/`, `mod/loading_screen/`, `mod/main_menu/`, and `mod/in_game/`.
- **Strict Namespacing**: All custom IDs, modifiers, events, and loc keys MUST use `fo_` (or 3-letter uppercase country tags), excluding Paradox define blocks (`N*` under `*/common/defines/`).
- **Line Limit Enforcement**: Keep all `.ts` and `.txt` files `<= 250` lines (hard failure at `300` lines).
- **Anti-Rescue & Lore Grounding**: Cache `fallout.wiki` extracts via `npm run fetch:lore` into `docs/lore/` before generating bulk prose via local Ollama; never fall back to cloud tokens for bulk `.yml`/`.txt` content.

## 4. Deterministic Workspace Snapshot
<!-- SYNC_SNAPSHOT_START -->
- **Last Sync**: 2026-12-10T00:53:56.567Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 32
- **Localization Files (`.yml`)**: 4
- **Cached Lore Entries (`docs/lore/*.md`)**: 0
- **Tooling Scripts (`.ts`)**: 10
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
