# ROADMAP.md — EU5 Fallout Total Conversion Roadmap

Development is organized into **Tiers**. At the completion of every Phase, update `STATE.md` and run `npm run verify`. At the completion of every **Tier**, pause for explicit user approval before advancing.

---

## Tier 0: Foundation & Governance
### Phase 0 — Governance, Architecture & Automated Verification Pipeline *(Current)*
- **Deliverables**: `GEMINI.md`, `AGENTS.md`, `ARCHITECTURE.md`, `docs/DESIGN_INTENT.md`, `docs/registry-map.md`, `ROADMAP.md`, `STATE.md`, strict TS verification tools (`check:syntax`, `check:boundaries`, `check:refs`, `check:errorlog`), and Ollama tool stubs (`hermes-scout.ts`, `generate-content.ts`, `sync-state.ts`).
- **Exit Criteria**: `npm run verify` passes with 0 errors; clean Git commit on `main`; Start Date & Map Scope confirmed by user.

---

## Tier 1: Bootable Engine Shell & Map Foundation
### Phase 1 — Minimal Bootable Mod Skeleton
- **Deliverables**: EU5 `.mod` descriptor (`descriptor.mod` / metadata), minimal `replace_path` isolation documented in `ARCHITECTURE.md`, engine date/epoch verification (`2281` vs. offset), 1–2 smoke-test locations/tags, and baseline `error.log` capture via `npm run check:errorlog`.
- **Exit Criteria**: EU5 launches cleanly to main menu & loads test setup without crash; `npm run verify` passes with 0 errors.

### Phase 2 — World, Map & Location Topology
- **Deliverables**: Total-conversion map projection, heightmap/terrain/rivers/coastlines matching confirmed Map Scope, location & province definitions, wasteland/irradiated impassable zones, and caravan/highway adjacency setup.
- **Exit Criteria**: Map renders cleanly in-game with navigable locations; `npm run verify` and `error.log` audit clean.

> **Tier 1 Approval Gate**: Pause for user review of playable map topology and `error.log` health before Tier 2.

---

## Tier 2: Core Simulation & Faction Systems
### Phase 3 — Pops, Cultures, Ideologies & Wasteland Economy
- **Deliverables**: Fallout species/cultures (`fo_*`), ideologies/religions (`fo_*`), estates, wasteland trade goods (Caps, Purified Water, Pre-War Salvage, Power Armor, Fusion Cores, Chems, Stimpaks), initial market centers, and starting pop distributions.
- **Exit Criteria**: Economic ticks and pop demographics simulate cleanly over multi-year observer runs; `npm run verify` passes with 0 errors.

### Phase 4 — Factions, International Organizations & Situations
- **Deliverables**: Major & regional Fallout tags, starting borders/diplomacy, Brotherhood of Steel & Enclave/NCR IOs, Hoover Dam / Water / Mutant Situations, and core `fo_*` scripted triggers/effects.
- **Exit Criteria**: Diplomatic IOs and Situations trigger and resolve cleanly in observer soak tests; `npm run verify` passes with 0 errors.

> **Tier 2 Approval Gate**: Pause for user review of economy balance, IO mechanics, and faction setup before Tier 3.

---

## Tier 3: Playable Vertical Slice
### Phase 5 — First Playable Regional Vertical Slice
- **Deliverables**: Bulk localization, faction flavor, character/dynasty name lists, and event prose generated via Tier 3 local Ollama (`npm run generate:content`); balance & lore critique via Tier 1 (`npm run hermes:critic`); multi-decade observer soak test + full `error.log` audit.
- **Exit Criteria**: Playable regional start with full `fo_*` localization, 0 verification errors, clean `errorlog-audit.md`, and complete `STATE.md` sign-off.
