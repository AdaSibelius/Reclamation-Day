# DESIGN_INTENT.md — Creative Pillars & Scope Decisions

## 1. Creative Pillars
1. **Post-Apocalyptic Statecraft Over Meme Parody**: Treat Fallout factions as living political economies—supply lines, water logistics, currency backing (caps vs. NCR fiat vs. Legion denarii), and institutional decay matter as much as iconic faction flavor.
2. **Asymmetric Survival & Tech Scarcity**: Pre-War technology (Fusion Cores, Power Armor, Vertibirds, G.E.C.K.s) is finite and strategically decisive, contrasting with high-manpower agrarian/tribal powers.
3. **Emergent Regional Flashpoints**: Use EU5 Situations and International Organizations so iconic conflicts (e.g., Hoover Dam, Brotherhood schisms, Enclave containment) play out dynamically rather than on brittle rails.
4. **Authentic Tone**: Grounded retro-futurist Americana—bleak, bureaucratic, darkly ironic in flavor prose, never anachronistic or fourth-wall breaking.

---

## 2. Pending Architectural Decisions (Lock Before Phase 1)

> [!IMPORTANT]
> Both **Start Date** and **Map Scope** MUST be confirmed by the user before beginning Phase 1 implementation.

| Decision | Status | Options | Notes / Trade-offs |
| :--- | :--- | :--- | :--- |
| **Start Date** | `TBD — Awaiting User Confirmation` | **A. `2281` (New Vegas Era — Recommended)**<br>B. `2277` (Capital Wasteland / East-West Apex)<br>C. `2241` (Fallout 2 / Early NCR vs. Enclave)<br>D. `2161` (Fallout 1 / Early Wasteland) | `2281` maximizes faction density (NCR, Legion, House, BoS chapters, Great Khans, Boomers) for rich EU5 diplomacy and Situations immediately. |
| **Map Scope** | `TBD — Awaiting User Confirmation` | **A. West Coast & Southwest (Recommended)**<br>B. Full Continental North America<br>C. East Coast (Capital + Commonwealth) | West Coast & Southwest (California, Nevada, Arizona, Utah, Oregon/Baja frontier) allows dense, playable location granularity for our vertical slice without map-bloat stalling Phase 2. |

### Engine Calendar Note (To Verify in Phase 1)
EU5's native calendar spans the late-medieval through early-modern period (`1337–1837`). In Phase 1, we will test whether EU5's engine cleanly supports direct `2281.x.x` dates in `defines`/history files or requires a calendar display offset/epoch mapping in UI localization.

---

## 3. Tone & Localization Guidelines
- **Prefix Discipline**: Every localization key uses `fo_` (or `<TAG>_ADJ`/`<TAG>_NAME`).
- **Encoding**: Strictly UTF-8 **with BOM** (`0xEF 0xBB 0xBF`) and `l_english:` header.
- **Voice**:
  - Event titles: Crisp, evocative Americana or military-bureaucratic phrasing (e.g., *"The Reclamation of Helios One"*).
  - Flavor text: Generated via Tier 3 local Ollama (`npm run generate:content`), audited by Tier 1 (`npm run hermes:critic`).
