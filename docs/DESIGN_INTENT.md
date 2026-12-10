# DESIGN_INTENT.md — Creative Pillars & Locked Scope (*Reclamation Day*)

## 1. Creative Pillars
1. **Post-Apocalyptic Statecraft Over Meme Parody**: Treat Fallout polities as living political economies—supply lines, water logistics, currency backing, corporate monopolies, and institutional decay matter as much as iconic faction flavor.
2. **Asymmetric Survival & Tech Scarcity**: Pre-War technology (Fusion Cores, Power Armor, Vertibirds, G.E.C.K.s) is finite and strategically decisive, contrasting with high-manpower agrarian, tribal, and Society of Pops polities.
3. **Emergent Regional Flashpoints**: Use EU5 Situations, Companies, Diseases, and International Organizations so iconic post-war developments play out dynamically across Ages rather than on brittle rails.
4. **Authentic Tone**: Grounded retro-futurist Americana—bleak, bureaucratic, darkly ironic in flavor prose, never anachronistic or fourth-wall breaking.

---

## 2. Locked Architectural Decisions

> [!NOTE]
> Core scope and start-date decisions below are **LOCKED** as of Phase 1.

| Decision | Status | Locked Choice | Design Rationale |
| :--- | :--- | :--- | :--- |
| **Mod Name** | `LOCKED` | **Reclamation Day** | Anchored to Vault 76's emergence and early post-war reconstruction. |
| **Start Date** | `LOCKED` | **`2102.10.23`** (*Fallout 76* / Reclamation Day) | Clean slate 25 years after the Great War for early statecraft and original factions; iconic later-game lore emerges across Ages. |
| **Map Scope** | `LOCKED` | **Full Continental North America** *(eventual global expansion)* | **CRITICAL**: Reuses EU5's **vanilla heightmap**—never build a custom heightmap. |
| **Vertical Slice (Phases 1–5)** | `LOCKED` | **Appalachia & the Ohio River Valley** | Bespoke remnant governments, corporate states, Vaults, and flavor here first; rest of North America starts as generic **Societies of Pops** and uncolonized wasteland until later tiers. |

### Engine Calendar Verification (Phase 1)
EU5's default campaign runs `1337.4.1–1837.1.1`. Phase 1 tests direct `START_DATE = "2102.10.23"` and `END_DATE = "2402.10.23"` in `loading_screen/common/defines/fo_defines.txt` and captures `error.log` baseline behavior before deciding whether any UI epoch offset is required.

---

## 3. Core EU5 System Mappings
- **2102 Political Landscape**: Hybrid of surviving pre-war city/county/state remnant governments, corporate fiefdoms, and **Societies of Pops** (generic raiders, tribals, and scattered survivors).
- **Vaults & Companies**:
  - **Closed Vaults**: Hidden 1-location micro-states; colonizing or entering their tile triggers a branching discovery event.
  - **Open Vaults**: Standard 1-location nations.
  - **Companies (Replacing Banks)**: Adapt EU5 banking/extraterritorial entity mechanics into surviving pre-war corporations (e.g., Garrahan Mining, Hornwright Industrial, RobCo, Vault-Tec remnants).
- **Ages (3 Ages, ~100-year intervals, `2102–2402`)**:
  1. *Age of Scavengers* (`fo_age_1_scavengers`)
  2. *Age of Reclamation* (`fo_age_2_reclamation`)
  3. *Age of Reconstruction* (`fo_age_3_reconstruction`)
- **Estates & Economic Arc**:
  - **Default Estates**: *Old Worlders*, *Caravan Barons*, *Militia*, and *Wastelanders* (with tag-specific flavor names added later, matching vanilla EU5).
  - **Economic Arc**: Pre-war **Salvage** remains permanently available as a staple resource, while nations evolve from primitive scavenging toward workshops and post-war manufacturing industries.
- **Religion / Ideology Slot**: Grounded civic ideologies and wasteland cults (*Old World Civic*, *Corporate Futurism*, *Codex/Technocracy*, *Survivalist*, *Mothman Cult*, *Children of Atom*, *Tribal Animism*).
- **Diseases & Hazards**: EU5's dynamic disease system serves as a core pillar for the **Scorched Plague**, **New Plague**, radiation storms, and FEV outbreaks.
- **Canon vs. Sandbox Emergence**: Hybrid approach—singular/pre-war canon threats (**The Enclave**, **The Master's Army**) use historical triggers/Situations, while post-war polities (**NCR**) emerge via dynamic sandbox Situations open to any sufficiently developed regional tag.

---

## 4. Canon Policy & Primary Lore Source
- **Primary Lore Reference**: `https://fallout.wiki` (Independent Fallout Wiki). Use `npm run fetch:lore -- --title "<Page>"` to cache clean extracts into `docs/lore/` so local Ollama workers (`hermes3:8b`, `gemma4:12b-extended`) read verified local lore.
- **Core Canon**: Mainline Fallout games (*Fallout 1–4*, *Fallout: New Vegas*, *Fallout 76*) and the *Fallout* TV series.
- **Open Creative Space**: Pre-2161 lore outside Appalachia and Lost Hills is intentionally open for original remnant governments, corporate fiefdoms, and emergent Societies of Pops.

---

## 5. Tone & Localization Guidelines
- **Prefix Discipline**: Every localization key uses `fo_` (or `<TAG>` / `<TAG>_ADJ` / `<TAG>_desc` / `<TAG>_NAME`).
- **Encoding**: Strictly UTF-8 **with BOM** (`0xEF 0xBB 0xBF`) and `l_english:` header.
- **Voice**: Crisp retro-futurist Americana or military-bureaucratic phrasing; bulk prose generated via Tier 3 local Ollama (`npm run generate:content`) grounded in `docs/lore/`, audited by Tier 1 (`npm run hermes:critic`).
