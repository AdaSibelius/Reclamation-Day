# ARCHITECTURE.md — EU5 Fallout Mod Architecture (*Reclamation Day*)

## 1. Repository Layout (EU5 Tripartite Structure)

```text
EU5 Fallout/
├── GEMINI.md                   # Session bootstrap & mandatory verification/git gate
├── AGENTS.md                   # AI engineering rules, namespacing & local LLM routing
├── ARCHITECTURE.md             # Directory structure, overrides & Fallout-to-EU5 mapping
├── ROADMAP.md                  # Tiered development roadmap (Phase 0 → Phase 5)
├── STATE.md                    # Live phase state, prescriptions & deterministic metrics
├── package.json                # Node/TypeScript tooling scripts & verify gate
├── tsconfig.json               # Strict TypeScript config (ES2023 / NodeNext)
├── docs/
│   ├── DESIGN_INTENT.md        # Locked creative pillars, 2102 start date & map scope
│   ├── DEV_NOTES.md            # EU5 1.4.10 quirks, art/flag recipes & smoke-test IDs
│   ├── UI_THEME_CRT.md         # Hardware-agnostic CRT screen, phosphor palette & font spec
│   ├── UI_THEME_PIPBOY.md      # Diegetic Classic Pip-Boy 2000 hardware framing & LEDs spec
│   ├── registry-map.md         # Canonical index of all fo_* IDs & 3-letter tags
│   └── lore/                   # Local cached Fallout Wiki extracts (fetch-lore.ts)
├── mod/                        # Europa Universalis V mod root ("Reclamation Day")
│   ├── .metadata/
│   │   └── metadata.json       # Launcher metadata & game_custom_data.replace_paths
│   ├── loading_screen/
│   │   └── common/defines/     # Early-boot defines (fo_defines.txt: 2102.10.23)
│   ├── main_menu/
│   │   ├── common/
│   │   │   ├── bookmarks/      # 00_bookmarks.txt (fo_bookmark_2102 -> setup/2102)
│   │   │   ├── scenarios/      # 00_scenarios.txt (WVA, RPD, FGR, OHV)
│   │   │   └── static_modifiers/
│   │   ├── localization/english/ # UTF-8 BOM *_l_english.yml (+ replace/ overrides)
│   │   └── setup/2102/         # Isolated 2102 campaign setup (Appalachia + Ohio)
│   └── in_game/
│       ├── common/             # Additive fo_*.txt definitions (tags, goods, pops, etc.)
│       ├── events/             # Namespaced fo_* narrative & dynamic events
│       ├── map_data/           # Location/topology overlays (reuses vanilla heightmap)
│       └── setup/countries/    # Country tag definitions (fo_appalachia.txt)
├── tools/                      # Deterministic TS verification, lore & Ollama tooling
│   ├── lib/                    # Shared filesystem & Ollama HTTP client helpers
│   ├── check-syntax.ts         # Stage 2: Clausewitz brace/quote/encoding scanner
│   ├── check-boundaries.ts     # Stage 3: <=300 lines, metadata, fo_ prefix & BOM checks
│   ├── check-refs.ts           # Stage 4: Cross-reference & localization key integrity
│   ├── check-errorlog.ts       # EU5 error.log deduplicator -> tests/artifacts/
│   ├── fetch-lore.ts           # MediaWiki API fetcher -> docs/lore/ local cache
│   ├── hermes-scout.ts         # Tier 1/2 Ollama AST scouting, splitting & critique
│   ├── generate-content.ts     # Tier 3 Ollama bulk loc/prose/name generator
│   └── sync-state.ts           # Deterministic STATE.md metrics & snapshot updater
└── tests/
    └── artifacts/              # Verification outputs & errorlog-audit.md
```

---

## 2. Vanilla Overrides & `replace_paths` Registry
EU5 configures directory-level vanilla clearing via `mod/.metadata/metadata.json` under `game_custom_data.replace_paths` (targeting paths relative to `in_game/`). **CRITICAL**: Never override or replace EU5's vanilla heightmap. Every `replace_paths` entry or vanilla override MUST be registered here before creation.

| Target Path / Directive | Mode | Justification | Phase |
| :--- | :--- | :--- | :--- |
| `mod/.metadata/metadata.json` (`replace_paths: ["common/age", "common/situations", "common/advances", "common/diseases", "common/institution", "events"]`) | Tier 2 `replace_paths` | Clears vanilla Ages (`age_2_renaissance`), Situations (`little_ice_age`), Advances, Diseases (`bubonic_plague`/`influenza`), Institutions (replaced by `fo_institutions.txt` so no vanilla institution holds a dangling pointer to a deleted age), and Eurasian events while preserving vanilla heightmap, `locations.png`, and `location_templates.txt`. | Phase 3 / Wave 1 |
| `loading_screen/common/defines/fo_defines.txt` | Additive Override | Overrides `NGame.START_DATE` (`2102.10.23`) and `NGame.END_DATE` (`2402.10.23`) without copying vanilla `00_defines.txt`. | Phase 1 |
| `main_menu/common/bookmarks/00_bookmarks.txt` | Explicit Override | Replaces `bookmark_1337` with `fo_bookmark_2102` (`2102.10.23`, `setup_folder = "setup/2102"`). | Phases 1–2 |
| `main_menu/common/scenarios/00_scenarios.txt` | Explicit Override | Replaces 1337 European scenarios with Phase 2 Appalachia showcase tags (`WVA`, `RPD`, `FGR`, `OHV`). | Phase 2 |
| `main_menu/localization/english/replace/fo_appalachia_locations_l_english.yml` | Localization Override | Renames Appalachia, Upper Ohio, and Pittsburgh (`allegheny` -> The Pitt) locations while keeping vanilla `locations.png`/heightmap untouched. | Phases 2–4 |
| `main_menu/localization/english/replace/fo_estates_l_english.yml` | Localization Override | Re-skins default EU5 estates, pop types, and bank ranks (*Board*, *Corporation*, *Director*, *CEO*) to Fallout roles. | Phase 3–4 |
| `in_game/common/customizable_localization/country_name_construction.txt` | Explicit Override | Drops `"Republic of "` for settled Fallout tags (`country_name_construction_name`) while keeping `"Board of "` for `country_type = building` Companies. | Phase 4 |
| `in_game/gui/z_fo_country_dossier.gui` | GUI Template Override | Extends `subheader_culture_religion` in Foreign Country Diplomacy view with an in-game Wasteland Faction Dossier reading `<TAG>_desc`. | Phase 5a |
| `in_game/gui/z_fo_character_frames.gui` | GUI Template Override | Stage 2 global 2D Vault-Tec portrait rollout: overrides only `character_frame_{big,medium,small}` (without copying `shared/cards.gui` and leaving vanilla `shared/portraits.gui` / `portraitbuttongfx` 100% untouched) with `#050C07`/`#141814`/`#118A38` CRT inset bezels, `allow_outside = yes` for ribbons/regencies, and an `alwaystransparent = yes` sibling overlay (`fo_robco_2d_portrait_ani` on `big`/`medium` hero frames, `fo_robco_2d_portrait_static` with zero animation loops on `small`/list frames) so native clicks, tooltips, and context menus pass straight through to the untouched vanilla portrait buttons. | Wave 0 / Stage 2 |
| `in_game/gui/economy_lateralview.gui` + `in_game/gui/credit.gui` | Explicit Override | Wave 1 Warm-Paper Proving Ground (**Vault-Tec Overseer Accounting Ledger**): thin `fo_paper_lateralview` shells replacing vanilla `economy_lateralview.gui` (`3,339L`) and `credit.gui` (`1,658L`) via modular companions (`fo_ledger_compat.gui`, `fo_ledger_header.gui`, `fo_ledger_balance.gui`, `fo_ledger_expenses.gui`, `fo_ledger_credit.gui`). Isolates external vanilla types/templates (`budget_card`, `adjustable_budget_card`, `economy_slider`, `economy_main_tabs`, `EstateIncomeBreakdownTooltip`) and hidden `taxing_setup` / `AutomatedSection` state machines in `fo_ledger_compat.gui` so unskinned vanilla views (`members.gui`, `trade_overview.gui`, `trade_policies_lateralview.gui`, `automation_lateralview.gui`, etc.) remain unaffected; preserves shared credit `*_action_provider` templates in `credit.gui`. | Wave 1 (`#6`) |
| `in_game/gui/z_fo_hud_{topbar,left,right,bot}.gui` | GUI Template Override | Wave 1 Persistent HUD (**General Atomics Console**): targeted additive overrides of `topbar`, `left_panel`, `right_panel`, and bottom mapmode deck types/templates (`bg_mapmode_menu`, `bg_mapmode_category`, `button_mapmode`, `mapmode_category_button`, `button_mapmode_category`, `mapmode_current_button`, `mapmodes_collapsed_window`) delegating to modular `fo_hud_{topbar_resources,topbar_stats,speed_clock,left_nav,right_tools,mapmodes}.gui` (`<= 250L` each). Avoids replacing the 4 full vanilla HUD files so externally referenced vanilla definitions (`speed_bar`, `right_panel_bar`, `mapmodes_window`, `mapmode_tooltip_button`, `button_icon_map_square`, `mapmode_slot_tooltip`, `left_decoration_icon`, `right_decoration_icon`, `bg_mapmenu_tab`, `mapmode_slot_pick_menu`, `mapmode_slot_edit_menu`, `mapmarkers_settings_window`, `mapmodes_color_ledger`) remain 100% untouched for `timeline.gui`, `end_game_view.gui`, `organization/common.gui`, `context_menu_types.gui`, and 19 tooltip files. Preserves `ingame_topbar.gui` / `outliner.gui` dimensions and `z_fo_character_frames.gui` CRT ruler portrait untouched; wires Advances left-click to `advances` research queue and right-click to `ToggleLateralGroup('technology_group')` fullscreen tree. | Wave 1 (`#3`) |
| `in_game/gui/location_window.gui` + `in_game/gui/location_production_lateralview.gui` + `in_game/gui/z_fo_survey_types.gui` | Explicit + Template Override | Wave 2 Location & Province View (**USGS / C.A.M.P. Topographical Survey Card**): thin `fo_paper_lateralview` shells (`#DBD5C4`/`#D0C9B6`/`#3B5947`) via modular `fo_survey_{compat,popups,cards,header,tab_infrastructure,tab_goods,tab_military,tab_demography}.gui` + shared `fo_paper_search.gui`, pinning Control %, Proximity %, Unrest, and Food Balance above the 4 tabs (`infrastructure`, `goods`, `military`, `demography`) and preserving external types/popups (`icon_gold_texture_alt`, `location_card`, `location_building_levels_piechart`, `garrison_sortie_button`, `siege_fall_chance_info`, `location_view_select_province`, `location_view_building_queue`). | Wave 2 (`#4`) |
| `in_game/gui/government_lateralview.gui` + `laws_lateralview.gui` + `societal_values_lateralview.gui` + `character_lateralview.gui` + `select_interaction_target.gui` + `z_fo_medtek_{cabinet_cards,select_character}.gui` + `z_fo_gov_types.gui` | Explicit + Template Override | Wave 2 Governance, Cabinet & Personnel (**Poseidon Energy + Med-Tek Warm-Paper Split**, reserving RobCo CRT strictly for Events): **Poseidon Energy** (*Executive Board Charter & Policy Register* — `#E2DDD0` cream bond, `#24384D` slate-navy, `#9E7D34` brass) covers `government_lateralview.gui` (Ruler, Estates, Parliament), `laws_lateralview.gui`, and `societal_values_lateralview.gui` via `fo_gov_{shared,compat,estates,parliament,laws,values,values_compat}.gui` + `fo_paper_search.gui`; **Med-Tek** (*Clinical / Biometric Personnel Intake Form* — `#E7E4D9` ivory chart, `#284B55` slate-teal, `#8C2626` form stamps) covers `character_lateralview.gui`, Cabinet (`fo_medtek_cabinet.gui`, `z_fo_medtek_cabinet_cards.gui`), `select_interaction_target.gui` (`fo_gov_select_compat.gui`, `z_fo_medtek_select_character.gui`), and `fo_gov_court_rows.gui`, framing Stage 2 `#050C07` green CRT portraits cleanly as recessed biometric monitor apertures while leaving `shared/cabinet_cards.gui`, `attribute_columns/character.gui`, and `character_header.gui` untouched. | Wave 2 (`#5`) |
| `in_game/gui/trade_overview.gui` + `selected_market_view.gui` + `trade_order_lateral_view.gui` + `trade_policies_lateralview.gui` | Explicit Override | Wave 2 Markets & Trade (**Blue Ridge Caravan Co. Freight Waybill** — `#D9D1BE` Kraft buff, `#CEC5B0` cargo box, `#9C4A27` freight rust): thin `fo_paper_lateralview` shells via `fo_waybill_{compat,compat_cards,popups,popups_goods,overview,overview_trades,market_header,market_goods,market_subtabs,orders,orders_markets,policies}.gui` + `fo_paper_search.gui` plugging directly into `#6` Economy's 5-tab bar while leaving all 5 `panels/market/*.gui` & `panels/trade/*.gui` files untouched. | Wave 2 (`#7`) |
| `in_game/gui/production_lateralview.gui` + `building_view.gui` + `build_location_lateralview.gui` + `expand_raw_goods_lateralview.gui` + `road_builder_lateralview.gui` + `z_fo_blueline_{types,market_card}.gui` | Explicit + Template Override | Wave 3 Production, Buildings, RGO Expansion & Roads (**Hornwright / Garrahan Diazo Blueline** — `#DDD8CB` vellum, `#D2CDC0` inset, `#23415C` Prussian-blue): thin `fo_paper_lateralview` shells via `fo_blueline_{compat,prod_tabs,building_rows,pm_switcher,build_loc,rgo_roads}.gui`, preserving all externally referenced templates (`production_main_tabs`, `estates_filter_button_pin_overlay`, `*_needs_button_action`, `trade_capacity_button_*`, `bg_{input,output}_good`, `road_destination_entry_tooltip`) and types (`location_filtered_header_*`, `estates_filter_button`, `flag_estate_building_card`, `market_card*`, `production_method_good_frame`). | Wave 3 (`#8`) |
| `in_game/gui/advances_lateralview.gui` + `technology_lateralview.gui` + `country_advances_lateralview.gui` | Explicit Override | Wave 3 Technology & Advances (**West Tek R&D Lab Notebook & Drafting Mat** — `#DFDACB` quad-rule sidebar paper, `#C8C2B2` low-glare fullscreen drafting mat, `#2A5C55` lab teal): thin `fo_paper_lateralview` / `fo_paper_lateralview_full` shells via `fo_westtek_{compat,queue,ages,tree_nodes,tree_controls}.gui`, preserving `background_advance` and all `advances_tree_item` C++ graph hooks (`TechTreeItem.SetupDataContexts`, `margin_top_left`, `margin_bottom_right`, `line_offset`, `line_area`, `node_area`, `widgetid = "[AdvanceNode.GetKey]"`, `position = "[AdvanceNode.GetPosition]"`). | Wave 3 (`#9`) |
| `in_game/gui/unit_overview.gui` + `single_unit_window.gui` + `army_builder.gui` + `recruit_location_lateralview.gui` + `unit_template_lateralview.gui` + `war_lateralview.gui` + `z_fo_army_{unit,overview}_types.gui` | Explicit + Template Override | Wave 3 Military, Levies, Army Builder & Wars (**U.S. Army / Fort Defiance Field Clipboard** — `#D8D4C2` manila, `#CCC8B4` inset, `#4A543E` olive-drab, `#8C2626` crimson): thin `fo_paper_lateralview` / `fo_paper_lateralview_full` shells via `fo_army_{compat,header,regiments,unit_card,builder_rows,war_ledger}.gui`, keeping Stage 2 CRT Commander portraits (`character_frame_{medium,small}`) and preserving all externally referenced templates (`unit_formation_texture`, `{army,navy}_strength_texture`, `reinforcement_rate_tootlip`, `subunit_illustration`) and types (`UnitFlankInfo`, `CombatProgress`, `occupation_block`, `siege_block`, `unit_category_secondary_icon`, `unit_card*`, `unit_action_item`, `UnitTemplateCard`, `war_participant_item`). | Wave 3 (`#10`) |
| `in_game/gui/eventwindow.gui` | Explicit Override | Replaces vanilla `eventwindow.gui` via modular companions (`fo_pipboy_left_column.gui`, `fo_robco_event_body.gui`, `fo_robco_event_options.gui`, `fo_robco_character_dossier.gui`, `fo_robco_portrait_2d.gui`, `fo_robco_quest_tooltip.gui`, `fo_event_compat_types.gui`), constructing a flush two-column geometric **Classic Pip-Boy 2000** native UI window: unified full-height left hardware column (dead-centered three-drum ivory `[Player.Custom('fo_pipboy_day')]` / `[Player.Custom('fo_pipboy_month_short')]` / `[GetCurrentYear]` analog date counter in `#fo_drum_black`, attached `4:3` `PIP-BOY 2000` badge [`360x270` -> `180x135`], padded `DISPATCH // ACTIVE` `[Player.*]`/`[Location.*]` telemetry well with `CORRUPTED` fallbacks + `WAR EXH`/`INFL`/`TECH`, hazard strip + left-aligned `STATUS`/`MAPS`/`DATA`[green]/`ARCHIVES`/`CLOSE` LEDs) seated flush against the flat-beveled olive-slate CRT screen panel (`fo_pipboy_crt_frame.dds`), Stage 1 animated 2D Vault-Tec paper-doll dossier portraits (`fo_robco_2d_portrait` inset `92×108` inside `104×120` frame with `0.5px` torso breath, stationary head rig since Jomini lacks GUI rotation, irregular blinking, opaque-black goggles, flush-bottom torsos, female bob default, deceased freeze, and raw `textbox` `#fo_phosphor_white` `#B8FFCE` nameplates), mint concept highlighting, custom `fo_robco_scrollbar_vertical` / `fo_robco_history_pip.dds` / locked option styling, and uniform `#18FF62` `QUEST UPDATE` HUD tooltip. | Phase 5c |
| `loading_screen/fonts/fo_terminal_fonts.font` | Additive Font | Registers `FoTerminalFont` (`NotoSansMono_SemiCondensed-SemiBold/Bold.ttf`, UTF-8 without BOM). | Phase 5c |
| `loading_screen/fonts/fo_press_fonts.font` | Additive Font | Registers `FoPressDisplayFont` (`NotoSerifDisplay_Condensed`) & `FoPressBodyFont` (`NotoSerif_SemiCondensed`), UTF-8 without BOM. | Phase 5c |
| `loading_screen/fonts/fo_slocum_fonts.font` | Additive Font | Registers `FoSlocumSansFont` (`NotoSans-Regular`, `NotoSansGame-SemiBold`/`Bold`, `NotoSans-Italic`), UTF-8 without BOM. | Phase 5c |
| `loading_screen/gui/fo_textformatting.gui` | Additive Text Formatting | Defines bold `#fo_phosphor*`, `#fo_phosphor_mint`, `#fo_phosphor_body_tinted`, `#fo_phosphor_role_base`, `#fo_phosphor_white`, `#fo_phosphor_inverted`, pitch-black analog drum `#fo_drum_black`, flat-print broadsheet `#fo_press_*` dark-ink formats (`#1C1B19`, `#4A463E`, `#8C2626`, `#DCD6C8`), Slocum's Joe Guest Check `#fo_slocum_*` sans/mono dark-ink formats, and crisp sans-serif tooltip body formats (`#fo_tooltip_sans_body`, `#fo_tooltip_sans_muted`, `#fo_tooltip_sans_bold`). | Phase 5c |
| `loading_screen/gui/z_fo_tooltip_base.gui` + `main_menu/gui/shared/z_fo_tooltip_chrome.gui` + `main_menu/gui/shared/z_fo_tooltip_lists.gui` | Global Tooltip Overrides | Restyles `ContextualTooltipType`, `ConceptTooltipType`, and `TooltipWidgetType` (`MapTooltipWidget`, `DefaultTooltipWidget`) globally in the dark charcoal teletype theme (`fo_press_tooltip_*.dds` in `loading_screen/gfx/interface/fo_ui/press/`) with full `FoTerminalFont` monospace diegetic headers/section bars and crisp `FoSlocumSansFont` body/table rows, without touching shared `bg_listbase_template` non-tooltip panels. | Phase 5c |
| `in_game/gui/panels/situation/common.gui` | Explicit Override | Replaces vanilla `situation_panel` / `lateralview` chrome with a flat mid-century newspaper broadsheet (`#D6D0C2` / `#DCD6C8` newsprint, `#1C1B19` charcoal ink, `#8C2626` crimson crisis ink) via modular `fo_press_components.gui`, `fo_press_actions.gui`, `fo_press_defcon.gui`, and `fo_press_vote_compat.gui` without altering global dark-UI lateral views or floating tooltips. | Phase 5c |
| `in_game/gui/outliner.gui` + `in_game/gui/outliner_entries.gui` | Explicit Override | Reskins the right-side Outliner as a flat 1950s **Slocum's Joe Guest Check** diner order pad via modular `fo_slocum_*.gui` companions (`fo_slocum_components.gui`, `fo_slocum_outliner_base.gui`, `fo_slocum_rows_mil.gui`, `fo_slocum_rows_econ.gui`, `fo_slocum_rows_gov.gui`, `fo_slocum_rows_fav.gui`), declaring all 92 C++-expected entry widgets (`#E2DEC9` warm-cream header, `#E0E7DD` mint ledger paper, `#BCC7B8` horizontal rules, `#B2C0AE` right `102px` value column rule, `#1C1B19` `FoSlocumSansFont` typography, uppercase category headers + `WARS (N)` band, complete 3-letter compact shorthand, flat charcoal/red progress bars, stripped portraits/flags/icons, and Diplomacy target country text) while preserving shared `outliner_*_animation_template`s for `message_log.gui` and leaving `outliner_settings.gui` / `#outliner_top` untouched. | Phase 5c |
| `main_menu/localization/english/replace/fo_government_and_reclamation_l_english.yml` | Localization Override | Re-skins EU5 government types (*Provisional Government*, *Raider Gang*, *Autocracy*, *Wasteland Cult*, *Nomad Warband*) and colonization terminology (*Reclamation* / *Reclamation Charter*). | Phase 4 |
| *(Planned: `common/cultures`, `common/religions`, `common/goods`, `common/building_types`)* | Planned Phase 4 `replace_paths` / Overrides | Evaluated once outer North America Societies of Pops and custom Fallout institutions/situations replace remaining vanilla placeholders. | Phase 4 |

### Verified Vanilla EU5 Schema Notes (EU5 1.4.10 Rio Salado, CrossOver Install)
- **Dual-Parser UTF-8 BOM Contract**: `lexer.cpp:513` (`common/`, `events/`, `in_game/setup/countries/`, `localization/*.yml`) **REQUIRES** UTF-8 BOM (`0xEF 0xBB 0xBF`), whereas `pdx_persistent_reader.cpp` (`main_menu/setup/<bookmark>/*.txt`) **REJECTS** UTF-8 BOM (`Unexpected token: \uFEFF...`). Enforced automatically by `check:boundaries`.
- **English Localization**: Vanilla English `.yml` files live under `main_menu/localization/english/` using UTF-8 with BOM and `key: "text"` format (`in_game/localization/` only holds `jomini/`).
- **Bookmarks & Setup Location**: Campaign start dates are driven by `main_menu/common/bookmarks/00_bookmarks.txt` (`bookmark_1337`) and `00_scenarios.txt`, pointing to `main_menu/setup/<folder>/` (not `in_game/setup/start/`).
- **Defines**: `loading_screen/common/defines/00_defines.txt` declares `NGame = { START_DATE = "1337.4.1" END_DATE = "1836.12.31" ... }`.
- **Static Modifiers & Loc**: `main_menu/common/static_modifiers/country.txt` requires `game_data = { category = country }`; `localization_util.cpp` looks up `STATIC_MODIFIER_NAME_<id>` and `STATIC_MODIFIER_DESC_<id>`.
- **Ages & Events**: `in_game/common/age/` uses `year = <n>` progression blocks; `in_game/events/` uses `add_country_modifier = { modifier = <id> years = <n> mode = add_and_extend }`, `outcome = neutral`, and `orphan = yes` for console/debug events.
- **Phase 2 Map Architecture (`in_game/map_data/`)**: `definitions.txt` already contains `america > north_america` with `west_virginia_area` (`wappacoma_province`, `kanawha_province`, `monongahela_province` — 19 locations), `ohio_area` (21 locations), and `kentucky_area` (17 locations); `location_templates.txt` controls per-location topography, vegetation, climate, culture, religion, and `raw_material` while reusing vanilla heightmap and `locations.png` untouched.

---

## 3. Fallout Lore → EU5 Core Systems Mapping

### A. Locations & Map (`mod/in_game/map_data/`, `mod/main_menu/setup/2102/`)
- **Vanilla Heightmap Reuse**: Full Continental North America (eventual global scope) reuses EU5's vanilla heightmap directly—zero custom heightmap authoring.
- **Vertical Slice (Phases 1–5)**: Appalachia & the Ohio River Valley receive bespoke settlement locations, bunkers, Vaults, and river corridors; the rest of North America starts as generic Societies of Pops and uncolonized wasteland.
- **Closed & Open Vaults**: Closed Vaults exist as hidden 1-location micro-states triggering branching discovery events on colonization/entry; Open Vaults (e.g., Vault 76) play as standard 1-location nations.

### B. Pops, Estates, Ages & Ideologies (`mod/in_game/common/`)
- **2102 Polities**: Surviving pre-war city/county/state remnants, corporate fiefdoms, Open/Closed Vaults, and **Societies of Pops** (generic raiders, tribals, scattered survivors).
- **Default Estates**: *Old Worlders*, *Caravan Barons*, *Militia*, and *Wastelanders* (with tag-specific flavor names layered later).
- **Religions / Ideologies (`fo_*`)**: *Old World Civic*, *Corporate Futurism*, *Codex/Technocracy*, *Survivalist*, *Mothman Cult*, *Children of Atom*, *Tribal Animism*.
- **3 Ages (`2102–2402`, vanilla intervals)**: `fo_age_1_scavengers` (*Age of Scavengers*), `fo_age_2_reclamation` (*Age of Reclamation*), `fo_age_3_reconstruction` (*Age of Reconstruction*).

### C. Goods, Companies & Hazards (`mod/in_game/common/`)
- **Economic Arc**: Pre-war **Salvage** remains permanently available as a staple resource while nations progress from primitive scavenging to workshops and post-war manufacturing industries alongside *Purified Water*, *Bottle Caps*, *Scrap Metal*, *Fusion Cores*, *Power Armor*, *Chems*, and *Stimpaks*.
- **Companies (Replacing Banks)**: EU5 banking/extraterritorial entity mechanics adapted for surviving pre-war corporations (Garrahan Mining, Hornwright Industrial, RobCo, Vault-Tec remnants).
- **Diseases & Hazards**: EU5's dynamic disease engine drives the **Scorched Plague**, **New Plague**, radiation storms, and FEV outbreaks.

### D. International Organizations & Hybrid Situations
- **Canonical Triggers/Situations**: Singular/pre-war canon threats (**The Enclave**, **The Master's Army**).
- **Dynamic Sandbox Situations**: Post-war polities (**NCR**) and regional leagues (**Brotherhood Chapters**, **Responders/Appalachian Coalitions**) emerge dynamically for any qualifying tag.

---

## 4. Verification, Lore Cache & Local LLM Architecture
1. **Deterministic 4-Stage Gate (`npm run verify`)**: TypeScript `tsc --noEmit`, Clausewitz syntax (`check-syntax.ts`), boundary/metadata/BOM checks (`check-boundaries.ts`), and cross-reference integrity (`check-refs.ts`).
2. **Local Wiki Lore Cache (`npm run fetch:lore`)**: Pulls clean plain-text extracts from `https://fallout.wiki/api.php` into `docs/lore/` for verified local context.
3. **Tiered Local Ollama Pipeline**: `http://localhost:11434/v1/chat/completions` (`BypassSandbox: true`) powers `hermes:critic` (Tier 1), `hermes:scout`/`hermes:split` (Tier 2), and `generate:content` (Tier 3).
