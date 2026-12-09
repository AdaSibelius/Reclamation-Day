# ARCHITECTURE.md — EU5 Fallout Mod Architecture

## 1. Repository Layout

```text
EU5 Fallout/
├── GEMINI.md               # Session bootstrap & mandatory verification/git gate
├── AGENTS.md               # AI engineering rules, namespacing & local LLM routing
├── ARCHITECTURE.md         # Directory structure, overrides & Fallout-to-EU5 mapping
├── ROADMAP.md              # Tiered development roadmap (Phase 0 → Phase 5)
├── STATE.md                # Live phase state, prescriptions & deterministic metrics
├── package.json            # Node/TypeScript tooling scripts & verify gate
├── tsconfig.json           # Strict TypeScript config (ES2023 / NodeNext)
├── docs/
│   ├── DESIGN_INTENT.md    # Creative pillars, start date & map scope decisions
│   └── registry-map.md     # Canonical index of all fo_* IDs & 3-letter tags
├── mod/                    # Europa Universalis V mod root
│   ├── common/             # Additive fo_*.txt definitions (tags, goods, pops, etc.)
│   ├── events/             # Namespaced fo_* narrative & dynamic events
│   ├── localization/
│   │   └── english/        # UTF-8 BOM *_l_english.yml localization files
│   └── map_data/           # Map topology, heightmaps, provinces/locations
├── tools/                  # Deterministic TS verification & Ollama integration
│   ├── lib/                # Shared filesystem & Ollama HTTP client helpers
│   ├── check-syntax.ts     # Stage 2: Clausewitz brace/quote/encoding scanner
│   ├── check-boundaries.ts # Stage 3: <=300 line ceiling, fo_ prefix & BOM checks
│   ├── check-refs.ts       # Stage 4: Cross-reference & localization key integrity
│   ├── check-errorlog.ts   # EU5 error.log deduplicator -> tests/artifacts/
│   ├── hermes-scout.ts     # Tier 1/2 Ollama AST scouting, splitting & critique
│   ├── generate-content.ts # Tier 3 Ollama bulk loc/prose/name generator
│   └── sync-state.ts       # Deterministic STATE.md metrics & snapshot updater
└── tests/
    └── artifacts/          # Verification outputs & errorlog-audit.md
```

---

## 2. Vanilla Overrides & `replace_path` Registry
Total conversions require careful isolation from vanilla Eurasia/early-modern history without breaking core Jomini engine shaders or UI contracts. Every `replace_path` or explicit vanilla file override MUST be registered here before creation.

| Target Path / Directive | Mode | Justification | Phase |
| :--- | :--- | :--- | :--- |
| *(None yet — Phase 0)* | — | Phase 1 will establish `.mod` descriptor and minimal `replace_path` isolation. | Phase 1 |

---

## 3. Fallout Lore → EU5 Core Systems Mapping

### A. Locations & Map (`mod/map_data/`, `mod/common/locations/`)
- **Granular Wasteland Geography**: EU5's location-level map granularity maps directly to individual Fallout settlements, Vaults, military bunkers, ruins, highway junctions, and irradiated dead zones (aggregated into Wasteland Provinces and Macro-Regions).
- **Terrain & Habitability**: Terrain types map to Mojave Desert, Glowing Sea / Irradiated Wastes, Pre-War Urban Ruins, Irrigated River Valleys (Colorado, Sacramento, Potomac), and Mountain Vault Complexes.
- **Start Date & Map Scope**: Governed by [`docs/DESIGN_INTENT.md`](./docs/DESIGN_INTENT.md) once locked by user decision.

### B. Pops & Cultures (`mod/common/cultures/`, `mod/common/religions/`, `mod/common/estates/`)
- **Species / Sub-Cultures (`fo_*`)**:
  - **Wastelanders / Settlers** (regional cultural groups: Californian, Mojave, Capital, Commonwealth, Texan, etc.)
  - **Vault Dwellers** (high literacy/tech affinity, lower wasteland attrition resistance initially)
  - **Ghouls** (radiation immunity modifiers, distinct demographic growth & tolerance dynamics)
  - **Super Mutants** (martial caste/pop modifiers, low natural growth, FEV recruitment events)
  - **Tribals & Raiders** (high levy/raiding propensity, low institutional integration)
- **Ideologies / Religions (`fo_*`)**: Mapped to EU5's religion/belief layer to model wasteland worldviews—*Old World Constitutionalism* (NCR), *Codex Preservationism* (Brotherhood), *Mars/Caesar Cult* (Legion), *Enclave Purism*, *Children of Atom*, *Follower Humanitarianism*, and *Tribal Animism*.
- **Social Estates**: Mapped to *Brahmin Barons / Merchant Guilds*, *Scribes & Technocrats*, *Vault Overseers / Bureaucrats*, *Wasteland Militia / Rangers*, and *Scavengers & Tribals*.

### C. Goods & Markets (`mod/common/goods/`, `mod/common/markets/`)
EU5's dynamic supply-demand markets and location-level goods map cleanly onto wasteland scarcity:
- **Currency & Trade Staples**: *Bottle Caps* (trade medium/liquidity modifier), *Purified Water* (pop growth & survival baseline), *Brahmin & Crops* (food supply).
- **Pre-War Scarcity & High-Tech**: *Pre-War Salvage*, *Scrap Metal*, *Fusion Cores* (energy/industrial bottleneck), *Power Armor* (elite military equipment), *Energy Weapons*, *Munitions*.
- **Medical & Contraband**: *Stimpaks* (army recovery/pop health), *Chems* (Jet/Psycho—productivity vs. unrest trade-offs).

### D. International Organizations & Situations (`mod/common/international_organizations/`, `mod/common/situations/`)
- **International Organizations (IOs)**:
  - **Brotherhood of Steel (`fo_io_brotherhood`)**: Multi-chapter federation coordinating tech recovery decrees, Codex orthodoxy, and expeditionary aid across West/Midwest/East chapters.
  - **Vault-Tec Subsurface Network / Enclave Remnants (`fo_io_enclave`)**: Secretive coordination among scattered bunkers and Vertibird outposts.
  - **New California Republic Sphere (`fo_io_ncr_sphere`)**: Hegemonic diplomatic/trade league integrating frontier towns and protectorates.
- **Situations**:
  - **Battle for Hoover Dam / Colorado Frontier (`fo_sit_hoover_dam`)**: Multi-stage escalating conflict between NCR, Caesar's Legion, and New Vegas.
  - **Water & Radiation Crises (`fo_sit_water_crisis`)**: Regional drought/contamination triggers driving caravan wars or Project Purity-style megaprojects.
  - **Super Mutant Incursions (`fo_sit_mutant_horde`)**: Periodic/triggered regional containment crisis forcing temporary wasteland coalitions.

---

## 4. Verification & Local LLM Architecture
1. **Deterministic 4-Stage Gate (`npm run verify`)**:
   - Stage 1: Strict TypeScript check (`tsc --noEmit`).
   - Stage 2: Clausewitz `.txt` syntax scanner (`check-syntax.ts` — braces, quotes, illegal characters).
   - Stage 3: Boundary & contract enforcement (`check-boundaries.ts` — <=300 lines hard limit, `fo_` prefixes, UTF-8 BOM + `l_english:` headers).
   - Stage 4: Cross-reference integrity (`check-refs.ts` — tags, modifiers, events, and loc keys).
2. **Tiered Local Ollama Pipeline**:
   - All bulk `.yml` flavor text, name lists, scouting, and post-phase audits run locally against `http://localhost:11434/v1/chat/completions` (`BypassSandbox: true`), preserving cloud reasoning tokens for architecture and debugging.
