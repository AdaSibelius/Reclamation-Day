# ROADMAP.md — *Reclamation Day* Development Roadmap

Development is organized into **Tiers**. At the completion of every Phase, update `STATE.md` and run `npm run verify`. At the completion of every **Tier**, pause for explicit user approval before advancing.

---

## Tier 0: Foundation & Governance
### Phase 0 — Governance, Architecture & Automated Verification Pipeline *(Complete)*
- **Deliverables**: `GEMINI.md`, `AGENTS.md`, `ARCHITECTURE.md`, `docs/DESIGN_INTENT.md`, `docs/registry-map.md`, `ROADMAP.md`, `STATE.md`, strict TS verification tools (`check:syntax`, `check:boundaries`, `check:refs`, `check:errorlog`), and Ollama tool stubs (`hermes-scout.ts`, `generate-content.ts`, `sync-state.ts`).
- **Exit Criteria**: `npm run verify` passes with 0 errors; clean Git commit on `main`; Design Intent locked.

---

## Tier 1: Bootable Engine Shell & Map Foundation
### Phase 1 — Minimal Bootable Mod Skeleton *(Complete)*
- **Deliverables**: `docs/DESIGN_INTENT.md` locked (*Reclamation Day*, `2102.10.23`, vanilla heightmap, Appalachia & Ohio River Valley vertical slice), `tools/fetch-lore.ts` (`docs/lore/` cache), EU5 tripartite mod skeleton (`mod/.metadata/metadata.json`, `loading_screen/common/defines/fo_defines.txt`, `main_menu/` & `in_game/` boot smoke test), and baseline `error.log` capture via `npm run check:errorlog`.
- **Exit Criteria**: EU5 launches cleanly to main menu, tests `2102.10.23` calendar behavior without crash, and `npm run verify` passes with 0 errors.

### Phase 2 — North America Scope & Appalachia Location Setup *(Current)*
- **Deliverables**: Reuse EU5's **vanilla heightmap** and `locations.png` (no custom heightmap); switch `00_bookmarks.txt` to `setup_folder = "setup/2102"` under `mod/main_menu/setup/2102/` and update `00_scenarios.txt`; isolate Continental North America scope; customize **Appalachia & the Ohio River Valley** (`west_virginia_area`, `ohio_area`, `kentucky_area` in `location_templates.txt`), Vault tiles, and wasteland terrain/habitability while leaving outer North America as uncolonized wasteland and generic Societies of Pops.
- **Exit Criteria**: North America & Appalachia render cleanly on vanilla heightmap; `npm run verify` and `error.log` audit clean.

> **Tier 1 Approval Gate**: Pause for user review of North America scoping, Appalachia location density, and `error.log` health before Tier 2.

---

## Tier 2: Core Simulation & Faction Systems
### Phase 3 — Ages, Estates, Economy, Companies & Hazards
- **Deliverables**: 3 Ages (`fo_age_1_scavengers`, `fo_age_2_reclamation`, `fo_age_3_reconstruction`), 4 default Estates (*Old Worlders*, *Caravan Barons*, *Militia*, *Wastelanders*), civic/cult Ideologies, permanent **Salvage** + scavenging-to-manufacturing goods chain, **Companies** (Garrahan, Hornwright, RobCo, Vault-Tec) adapting banking mechanics, and **Diseases & Hazards** (**Scorched Plague**, **New Plague**, radiation storms, FEV).
- **Exit Criteria**: Economic ticks, diseases, and Company mechanics simulate cleanly over multi-year observer runs; `npm run verify` passes with 0 errors.

### Phase 4 — Appalachia Factions, Vaults & Hybrid Situations
- **Deliverables**: Pre-war remnants, corporate fiefdoms, Open Vaults (Vault 76), hidden 1-location Closed Vaults with discovery events, generic Societies of Pops, and hybrid Canon (**Enclave**, **Master's Army**) + Sandbox (**NCR** emergence) Situations.
- **Exit Criteria**: Discovery events, IOs, and Situations trigger and resolve cleanly in observer soak tests; `npm run verify` passes with 0 errors.

> **Tier 2 Approval Gate**: Pause for user review of economy balance, Company/Vault mechanics, and Situations before Tier 3.

---

## Tier 3: Playable Vertical Slice
### Phase 5 — Appalachia & Ohio River Valley Playable Vertical Slice
- **Deliverables**: Wiki-grounded bulk localization, faction flavor, name lists, and event prose via `fetch:lore` + Tier 3 Ollama (`npm run generate:content`); lore & balance critique via Tier 1 (`npm run hermes:critic`); multi-decade observer soak test + full `error.log` audit.
- **Exit Criteria**: Playable 2102 Appalachia start with full `fo_*` localization, 0 verification errors, clean `errorlog-audit.md`, and complete `STATE.md` sign-off.
