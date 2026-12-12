# STATE.md — Live Project State & Prescriptions

## 1. Current Status
- **Active Tier**: Tier 3 / Phase 5c — Playable Regional Vertical Slice (6 Custom Event Illustrations, RobCo Terminal Event UI & Critic Audit)
- **Current Phase**: Phase 5c — RobCo Terminal Event UI Theme & Widescreen Artwork Integration Complete
- **Phase Status**: Stage 1 animated 2D Vault-Tec / Pip-Boy paper-doll portrait pilot complete ([fo_robco_portrait_2d.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_2d.gui), [fo_robco_character_dossier.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_character_dossier.gui), [fo_portrait_dna_on_actions.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/on_action/fo_portrait_dna_on_actions.txt), [fo_portrait_effects.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/scripted_effects/fo_portrait_effects.txt), [build-portraits-2d.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-portraits-2d.ts)): sliced & normalized 15 modular `256×300`/`256×48` `.dds` layers with trimmed jawlines, `#18FF62`+black closed-eyelid blinks, opaque black welding goggles, phase-offset torso/head sway, irregular blinking, and deceased freeze wired into event dossier portraits; pausing for **Tier 3 Approval** before Tier 4 promotion
- **Verification Gate (`npm run verify`)**: PASS (0 errors, 0 warnings)

## 2. Locked Decisions & Open Live-Test Items
- **Mod Name / Start Date**: *Reclamation Day* / `2102.10.23` (locked in [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md)).
- **Map Scope / Heightmap**: Full Continental North America (`4,160` tiles in `docs/map-preview.html`) reusing EU5's **vanilla heightmap**; all map edits flow deterministically through [`docs/map-blueprint.json`](./docs/map-blueprint.json) -> `npm run build:map` -> `npm run map:preview`.
- **Flavor Text Handoff**: [`docs/FLAVOR_TEXT_BRIEF.md`](./docs/FLAVOR_TEXT_BRIEF.md) documents every required MODUS quote, faction dossier, regional event chain, and culture name list.
- **Pending Phase 5c Live Verification & Tier 3 Gate**:
  1. Live-test the Stage 1 animated 2D Vault-Tec portrait pilot in CrossOver EU5 `1.4.10` on a character portrait event (e.g., ruler/expedition/explorer event) and confirm clean neck/jawline alignment, `3.6s` torso/`0.35s`-offset head sway, irregular blink (suppressed under opaque black goggles), CRT scan-bar sweep, clickable tooltip/context menu, and zero `error.log`/`gui.log` warnings.
  2. Confirm **Tier 3 Approval** before promoting Tier 4 (Continental North America Societies of Pops expansion, Enclave/Master Situations, or broader RobCo UI skinning).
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
- **Last Sync**: 2026-12-12T03:49:40.029Z (branch: `main`)
- **Mod Script Files (`.txt`)**: 69
- **Localization Files (`.yml`)**: 13
- **Cached Lore Entries (`docs/lore/*.md`)**: 15
- **Tooling Scripts (`.ts`)**: 21
- **Error Log Audit**: Present (`tests/artifacts/errorlog-audit.md`)
<!-- SYNC_SNAPSHOT_END -->
