# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 1 — Bootable Engine Shell & Map Foundation
- **Current Phase**: Phase 1 — Minimal Bootable Mod Skeleton
- **Phase Status**: Phase 1 skeleton scaffolded; awaiting live EU5 `2102.10.23` boot & `error.log` capture
- **Verification Gate (`npm run verify`)**: PASS (0 errors)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America reusing EU5's **vanilla heightmap**; Phase 1–5 vertical slice focused on **Appalachia & the Ohio River Valley**.
- **Pending Live Boot Verification**:
  1. Launch EU5 with `mod/` linked/copied and `-debug_mode` to verify `NGame.START_DATE = "2102.10.23"` calendar behavior and `event fo_boot.1`.
  2. Capture baseline `error.log` via `npm run check:errorlog -- --file <path>` into `tests/artifacts/errorlog-audit.md`.
  3. Optional launcher icon: add `mod/.metadata/thumbnail.png` (512x512, <1MB) if desired before Workshop/launcher packaging.
  4. Attach a Git `origin` remote when ready to push.

## 3. Active Engineering Prescriptions
- **Vanilla Heightmap Invariant**: NEVER author or override a custom heightmap; reuse EU5's vanilla heightmap.
- **Tripartite EU5 Layout**: Place mod assets strictly under `mod/.metadata/`, `mod/loading_screen/`, `mod/main_menu/`, and `mod/in_game/`.
- **Strict Namespacing**: All custom IDs, modifiers, events, and loc keys MUST use `fo_` (or 3-letter uppercase country tags), excluding Paradox define blocks (`N*` under `*/common/defines/`).
- **Line Limit Enforcement**: Keep all `.ts` and `.txt` files `<= 250` lines (hard failure at `300` lines).
- **Anti-Rescue & Lore Grounding**: Cache `fallout.wiki` extracts via `npm run fetch:lore` into `docs/lore/` before generating bulk prose via local Ollama; never fall back to cloud tokens for bulk `.yml`/`.txt` content.

## 4. Deterministic Workspace Snapshot
<!-- SYNC_SNAPSHOT_START -->
- **Last Sync**: 2026-12-10T00:26:59.688Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 3
- **Localization Files (`.yml`)**: 2
- **Cached Lore Entries (`docs/lore/*.md`)**: 0
- **Tooling Scripts (`.ts`)**: 10
- **Error Log Audit**: Not yet generated (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
