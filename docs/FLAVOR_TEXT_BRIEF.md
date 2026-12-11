# FLAVOR_TEXT_BRIEF.md — *Reclamation Day* Flavor Text & Narrative Handoff

> **Target Game**: Europa Universalis V (`1.4.10` Rio Salado) Total Conversion Mod — ***Reclamation Day*** (`2102.10.23` start date)  
> **Primary Lore Canon**: *Fallout 76* (including *Wastelanders*, *Steel Dawn/Reign*, *Expeditions: The Pitt*, *Atlantic City*, *Skyline Valley*, *Burning Springs*, & *World Pets*) via `https://fallout.fandom.com`

---

## 1. Technical Formatting Contract (Strict EU5 Requirements)
Every localization `.yml` block you deliver MUST obey these rules so `npm run verify` passes with **0 errors**:
1. **Encoding & Header**: UTF-8 **with BOM** (`0xEF 0xBB 0xBF`), starting with `l_english:` on line 1, with 1 leading space per entry (` fo_key: "Text"`). No `:0` version numbers needed, escape internal double quotes (`\"`).
2. **Naming Rules**: Every custom key MUST start with `fo_`, `<TAG>_desc`, `<TAG>_scenario_desc`, or `STATIC_MODIFIER_(NAME|DESC)_fo_`.
3. **Inline Highlighting**: Use EU5 color tags sparingly (`#yellow_titles ...#!` or `#R ...#!` / `#G ...#!`), never raw HTML or Markdown inside `.yml` strings.
4. **Length Budgets (Critical for GUI Fit)**:
   - **UI Titles / Labels / Event Options**: `2–6` words.
   - **Faction Dossiers (`<TAG>_desc`)**: `2–3` punchy sentences (`<= 280` chars) — displayed in the Diplomacy **Faction Information** box.
   - **MODUS Quotes & Terminal Text**: `2–3` sentences (`<= 260` chars) — displayed beside his portrait inside the `220px` CRT monitor header.
   - **Event Descriptions**: `3–5` sentences (`<= 450` chars).

---

## 2. Tone & MODUS Voice Style Guide
- **Overall Mod Tone**: Grounded post-apocalyptic statecraft & retro-futurist Americana—bureaucratic, bleak, practical, darkly ironic, never meme-parody or fourth-wall breaking.
- **MODUS Voice Sheet** *(Whitespring Bunker AI)*:
  - Upper-class mid-Atlantic broadcast concierge: unnervingly polite, hyper-articulate, clinical.
  - Treats human survival, wars, and mass casualties as *"data points"*, *"inefficient preferences"*, or *"most useful chaos"*.
  - Uses signature ellipses (`...`) for sinister pauses and addresses leaders as *"seeker"*, *"member"*, or *"our little enclave"*.
  - *Example baseline*: `"Greetings, seeker. I am MODUS... designated caretaker of this facility. Pray continue your little squabbles; we shall be watching with warm, clinical interest."`

---

## 3. Complete Flavor Text Inventory

### A. MODUS & *The Scorched Crisis* Situation
*(Target files: `mod/main_menu/localization/english/fo_phase4b_l_english.yml`, `fo_phase5_lore_l_english.yml`, plus new `fo_phase5b_events_l_english.yml`)*

1. **MODUS Monitor Quotes (4 DEFCON Tiers + Expanded DEFCON 5)**:
   - `fo_modus_quote_defcon_low` (DEFCON 5–4: calm polite smile — welcoming Appalachian states into observation)
   - `fo_modus_quote_defcon_mid` (DEFCON 3: analytical — noting border wars and fissure breaches feeding telemetry)
   - `fo_modus_quote_defcon_high` (DEFCON 2: ominous — missile silos priming beneath the resort)
   - `fo_modus_quote_defcon_max` (DEFCON 1: Crimson Skull — congratulating collaborators on full nuclear launch clearance)
   - `fo_modus_terminal_briefing` (MODUS tab readout summarizing Enclave automated silo doctrine & regional chaos bonuses)
2. **Situation Framing & Outcomes**:
   - `fo_sit_scorched_crisis` / `fo_sit_scorched_crisis_desc`
   - `fo_scorched_status_briefing` (Responder emergency bulletin inside the Breakdown card)
   - `fo_scorched_outcome_age_tt` / `fo_scorched_outcome_inoculation_tt` / `fo_sit_scorched_crisis_end`
3. **5 Situation Actions (Title, Tooltip Desc & Confirmation Pop-Up Flavor)**:
   - `fo_action_fund_inoculation` (+ `_desc`) — Distributing Dr. Claire Hudson's Nuka-Cola Scorched vaccine.
   - `fo_action_fortify_fissures` (+ `_desc`) — Erecting sonic/automated defenses around Cranberry Bog fissures.
   - `fo_action_share_field_data` (+ `_desc`) — Peacetime scientific pooling across surviving labs.
   - `fo_action_modus_telemetry_deal` (+ `_desc`) — Trading stability/secrecy to MODUS for military schematics.
   - `fo_action_launch_tactical_nuke` (+ `_desc`) — Detonating an automated Whitespring ICBM on a rival settlement.
4. **5 Proposed Scorched Crisis Narrative Events (`fo_scorched.1`–`.5` — `.title`, `.desc`, `.a`/`.b`/`.c`)**:
   - `fo_scorched.1`: *Scorched Earth* (Initial Cranberry Bog / Welch outbreak sighting)
   - `fo_scorched.2`: *Dr. Hudson's Vaccine* (Breakthrough at AVR Medical Center — branding/distribution debate)
   - `fo_scorched.3`: *The Enclave Calling* (MODUS whispers through Whitespring terminals offering forbidden tech)
   - `fo_scorched.4`: *Scorched Plague Broken* (Appalachia achieves herd inoculation — celebratory epilogue)
   - `fo_scorched.5`: *Automated Mushroom Cloud* (Reaction across Appalachia when any faction fires a DEFCON 1 warhead)

### B. Faction Information Dossiers (`<TAG>_desc`) & Showcase Scenarios (`<TAG>_scenario_desc`)
Polish and deepen `<TAG>_desc` for all **22 active tags** + `*_scenario_desc` for the 4 featured New Game starts (`WVA`, `RPD`, `FGR`, `RKA`):
- **Settled Polities**: `WVA` (Vault 76), `FCR` (The Crater), `RPD` (Charleston Responders), `FRS` (Free States), `APC` (The Appalachian Chapter — Paladin Taggerdy/Rahmani BoS), `FGR` (Garrahan Mining Company), `RDR` (Savage Divide Raiders), `FND` (Foundation), `CPL` (Camp Liberty Communists — Operation Sleeping Giant remnants), `VST` (Vault 63 — Hugo Stolz's ghoulified storm-vault), `RKA` (Rust King's Army — Super Mutant arena warlord in Burning Springs), `HWT` (Highway Town — elevated-freeway trading hub), `FRD` (Free Radicals — Roper's WV Lumber Co. gang), `PIT` (The Pitt — Fanatics vs. Union foundries), `ACV` (Atlantic City — Municipal/Family/Showmen compact), `VSY` (Vault 79 — Secret Service gold reserve), `APP` (Appalachian Wastelanders SoP).
- **Extraterritorial Companies / Orders**: `HRW` (Hornwright Industrial), `RBC` (RobCo Industries), `VTC` (Vault-Tec Remnants), `BLR` (Blue Ridge Caravan Company), `OMY` (Order of Mysteries).

### C. Regional Flavor Events, Incidents & Struggles (`fo_events_phase5_l_english.yml`)
Author `.title`, `.desc`, and `2–3` choice options (`.a`, `.b`, `.c`) per event:
1. **Skyline Valley (`CPL` & `VST`) — 3 Events**: *Operation Sleeping Giant Awakes* (`fo_skyline.1`), *The Storm Above Dark Hollow* (`fo_skyline.2`), *Lost & Ghoulified* (`fo_skyline.3`).
2. **Burning Springs (`RKA` & `HWT`) — 3 Events**: *Trials of the Rust Kingdom* (`fo_burning.1`), *Bounty Board at Highway Town* (`fo_burning.2`), *Bridge Across the Ohio* (`fo_burning.3`).
3. **The Pitt Struggle (`fo_pitt_struggle`) — 3 Events**: *Trogs in the Steelyard* (`fo_pitt.1`), *Union Sabotage in the Trench* (`fo_pitt.2`), *Steel Barons vs. Liberators* (`fo_pitt.3`).
4. **Atlantic City Struggle (`fo_atlantic_city_struggle`) — 3 Events**: *Boardwalk Books Don't Balance* (`fo_atlantic.1`), *Showmen Spectacle* (`fo_atlantic.2`), *Overgrown Creep* (`fo_atlantic.3`).
5. **Wasteland Movements (`fo_mothman_movement` & `fo_blood_eagles_movement`) — 2 Events + Descriptions**: *Night of the Crimson Eyes at Point Pleasant* (`fo_movement_evt.1`), *Blood Eagles Ambush on Route 65* (`fo_movement_evt.2`).

### D. Character & Dynasty Name Lists (6 Cultures)
Supply ~20 male given names, ~20 female given names, and ~20 surnames/dynasty epithets per culture (`fo_vault_dweller`, `fo_appalachian`, `fo_ohio_riverman`, `fo_wastelander`, `fo_ghoul`, `fo_raider`) grounded in rural West Virginia/Ohio Americana, pre-war Vault rosters, and wasteland callsigns.

---

## 4. Copy-Paste Ready Prompt for Your Flavor-Writing Agent

```text
You are the Lead Narrative & Localization Writer for "Reclamation Day", a Europa Universalis V total conversion mod set in Fallout 76 (starting October 23, 2102).

Read `docs/FLAVOR_TEXT_BRIEF.md` and `docs/lore/*.md` first, and verify any recent Fallout 76 lore (Skyline Valley, Vault 63, Camp Liberty, Burning Springs, Rust King, Highway Town) using https://fallout.fandom.com if needed.

Your objective is to produce rich, lore-accurate EU5 localization prose and culture name pools covering ALL items in Section 3 of `docs/FLAVOR_TEXT_BRIEF.md`:
1. MODUS CRT transmissions (`fo_modus_quote_defcon_low/mid/high/max`, `fo_modus_terminal_briefing`) written strictly in MODUS's canonical polite-yet-sinister Whitespring Bunker AI voice (mid-Atlantic concierge elegance, clinical detachment, `...` pauses).
2. Upgraded `Faction Information` dossiers (`<TAG>_desc`) for all 22 Fallout 76 factions + 4 showcase scenario blurbs (`WVA/RPD/FGR/RKA_scenario_desc`).
3. Event prose (`title`, `desc`, and 2–3 `option` texts) for the 5 Scorched Crisis events (`fo_scorched.1-.5`), 3 Skyline Valley events (`fo_skyline.1-.3`), 3 Burning Springs events (`fo_burning.1-.3`), 3 Pitt Struggle events (`fo_pitt.1-.3`), 3 Atlantic City Struggle events (`fo_atlantic.1-.3`), and 2 Movement events (`fo_movement_evt.1-.2`).
4. Male, female, and surname/epithet lists for our 6 wasteland cultures (`fo_vault_dweller`, `fo_appalachian`, `fo_ohio_riverman`, `fo_wastelander`, `fo_ghoul`, `fo_raider`).

Strict Output Rules:
- Keep UI blurbs concise and strictly within the Section 1 length budgets so nothing overflows EU5's CRT panels.
- Escape internal quotes (`\"`) and format all localization keys as valid Paradox `l_english:` UTF-8 BOM entries (` fo_key: "Text"`).
- Do NOT write gameplay mechanic scripts—focus 100% on unforgettable Fallout 2102 prose, voice, and flavor!
```
