# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 1 — Bootable Engine Shell & Map Foundation
- **Current Phase**: Phase 1 — Minimal Bootable Mod Skeleton
- **Phase Status**: Phase 1 EU5 1.4.10 (Rio Salado) boot fixes applied; ready for relaunch `2102.10.23` confirmation before Phase 2
- **Verification Gate (`npm run verify`)**: PASS (0 errors)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America reusing EU5's **vanilla heightmap**; Phase 1–5 vertical slice focused on **Appalachia & the Ohio River Valley** (`west_virginia_area`, `ohio_area`, `kentucky_area`).
- **Phase 1 Live-Boot Findings Resolved**:
  - `metadata.json` updated to `1.4.*` (for EU5 `1.4.10` Rio Salado).
  - `mod/main_menu/common/bookmarks/00_bookmarks.txt` added (`bookmark_1337` stamped to `2102.10.23` / `2402.10.23`).
  - UTF-8 BOM (`0xEF 0xBB 0xBF`) applied to all `.txt` and `.yml` files in `mod/`.
  - Static modifier localization updated to `STATIC_MODIFIER_NAME_fo_reclamation_day_boot` / `STATIC_MODIFIER_DESC_fo_reclamation_day_boot`; `orphan = yes` added to `fo_boot.1`.
  - Baseline `tests/artifacts/errorlog-audit.md` captured (79 unique signatures; mod warnings resolved).
- **Pending Live Relaunch Check**:
  1. Relaunch EU5 via CrossOver (symlink `reclamation_day` already points live to `mod/`), confirm no version mismatch warning, verify main/campaign date reads **23 October 2102**, and test `event fo_boot.1`.
  2. Optional launcher icon: add `mod/.metadata/thumbnail.png` (512x512, <1MB) if desired before Workshop/launcher packaging.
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
- **Last Sync**: 2026-12-10T00:42:29.526Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 4
- **Localization Files (`.yml`)**: 2
- **Cached Lore Entries (`docs/lore/*.md`)**: 0
- **Tooling Scripts (`.ts`)**: 10
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
