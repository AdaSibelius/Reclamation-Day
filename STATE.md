# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 0 — Foundation & Governance
- **Current Phase**: Phase 0 — Governance, Architecture & Automated Verification Pipeline
- **Phase Status**: Phase 0 complete (pending Start Date & Map Scope lock-in)
- **Verification Gate (`npm run verify`)**: PASS (0 errors)

## 2. Open Decisions Blocking Phase 1
1. **Start Date** in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md) — `TBD` (Recommended: `2281` New Vegas era).
2. **Map Scope** in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md) — `TBD` (Recommended: West Coast & Southwest).
3. **Git Remote** — Local `main` initialized; attach remote URL when ready to push.

## 3. Active Engineering Prescriptions
- **Strict Namespacing**: All custom IDs, modifiers, events, and loc keys MUST use `fo_` (or 3-letter uppercase country tags).
- **Line Limit Enforcement**: Keep all `.ts` and `.txt` files `<= 250` lines (hard failure at `300` lines).
- **Anti-Rescue Rule**: Never fall back to cloud tokens for bulk `.yml`/`.txt` content if local Ollama scripts fail.
- **No Gameplay Files in Phase 0**: Keep `mod/` empty (`.gitkeep` only) until Start Date and Map Scope are locked.

## 4. Deterministic Workspace Snapshot
<!-- SYNC_SNAPSHOT_START -->
- **Last Sync**: 2026-12-09T23:12:33.838Z (branch: `uninitialized`)
- **Mod Script Files (`.txt`)**: 0
- **Localization Files (`.yml`)**: 0
- **Tooling Scripts (`.ts`)**: 9
- **Error Log Audit**: Not yet generated (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
