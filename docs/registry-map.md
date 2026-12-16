# registry-map.md — Canonical ID & Tag Registry

> **Anti-Duplication Rule**: Always search this file and `mod/` before creating any new tag, modifier, scripted effect/trigger, culture, religion, good, event namespace, IO, situation, movement, disaster, or localization prefix.

## 1. Country Tags (`^[A-Z]{3}$` — Compiled from `docs/map-blueprint.json`)
| Tag | Faction Name | Region / Type | Source File |
| :--- | :--- | :--- | :--- |
| `WVA` | Vault 76 | Northern Appalachia (20981–20982) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FCR` | The Crater | Northern Savage Divide (20980) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RPD` | Charleston Responders | Kanawha Valley | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FRS` | Free States | Mire & Cranberry Bog (20964, 20966, 20967) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `APC` | The Appalachian Chapter | Fort Defiance (20968) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FGR` | Garrahan Mining Company | Ash Heap SW (20973+) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RDR` | Savage Divide Raiders | Savage Divide (20971, 20975–20976+) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FND` | Foundation | Spruce Knob / Southern Appalachia | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `CPL` | Camp Liberty Communists | Skyline Valley | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `VST` | Vault 63 | Skyline Valley (1-tile) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RKA` | Rust King's Army | Burning Springs / Upper Ohio | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `HWT` | Highway Town | Burning Springs (21207, 1-tile) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FRD` | Free Radicals | Northwestern Forest Border (1-tile) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `PIT` | The Pitt | Upper Monongahela (Pittsburgh) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `ACV` | Atlantic City | Southern New Jersey Coast | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `VSY` | Vault 79 | Northern Appalachia (20965, Closed Vault) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `APP` | Appalachian Wastelanders | Ohio & Kentucky (Society of Pops) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `HRW` | Hornwright Industrial | Company (`type = building`) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RBC` | RobCo Industries | Company (`type = building`) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `VTC` | Vault-Tec Remnants | Company (`type = building`) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `BLR` | Blue Ridge Caravan Company | Company (`type = building`) | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `OMY` | Order of Mysteries | Extraterritorial Order (`type = building`) | `mod/in_game/setup/countries/fo_appalachia.txt` |

## 2. Cultures, Languages, Religions, Goods, Buildings & Diseases (`fo_*`)
- **Cultures (`fo_cultures.txt`)**: `fo_vault_dweller` (`fo_vault_group`), `fo_appalachian`, `fo_ohio_riverman`, `fo_wastelander`, `fo_ghoul`, `fo_raider` (`fo_wastelander_group`).
- **Languages & Dialects (`fo_languages_civic.txt`, `fo_languages_wasteland.txt`)**: `fo_vault_english` (`fo_vault_dialect`), `fo_appalachian_english` (`fo_appalachian_dialect`), `fo_ohio_english` (`fo_ohio_dialect`), `fo_wasteland_english` (`fo_wasteland_dialect`), `fo_ghoul_english` (`fo_ghoul_dialect`), `fo_raider_cant` (`fo_raider_dialect`) — 360 character/dynasty name keys (`fo_name_*`, `fo_dyn_*`).
- **Religions (`fo_religions.txt`)**: `fo_old_world_civic`, `fo_corporate_futurism`, `fo_codex_technocracy`, `fo_survivalist` (`fo_civic_group`); `fo_mothman_cult`, `fo_children_of_atom`, `fo_tribal_animism` (`fo_wasteland_cult_group`).
- **Goods (`fo_goods.txt`)**: `fo_salvage`, `fo_purified_water`, `fo_scrap_metal`, `fo_munitions`, `fo_stimpaks`, `fo_chems`, `fo_fusion_cores`, `fo_power_armor`.
- **Buildings (`fo_buildings.txt`)**: `fo_scavenging_station`, `fo_water_purifier`, `fo_salvage_workshop`, `fo_chem_lab`, `fo_power_armor_bay`, `fo_relay_outpost`.
- **Diseases (`fo_diseases.txt`)**: `fo_scorched_plague`, `fo_new_plague`, `fo_radiation_storm`, `fo_fev_outbreak`.

## 3. Modifiers & Scripted Effects (`fo_*`)
- `fo_boot_modifiers.txt`: `fo_reclamation_day_boot`
- `fo_vault_modifiers.txt`: `fo_vault_tech_cache`, `fo_vault_trade_accord`, `fo_vault_quarantine`, `fo_vault_94_geck_ruins` (`20969` `cumberland_mountains_7`); `fo_vault_96_modifiers.txt`: `fo_vault_96_sealed`, `fo_vault_96_gene_bank`, `fo_vault_96_genome_trade`, `fo_vault_96_purged`, `fo_vault_96_shifting_research`, `fo_vault_96_shifting_instability`, `fo_vault_96_fev_pact`, `fo_vault_96_cryo_custody`
- `fo_scorched_modifiers.txt`: `fo_inoculation_campaign`, `fo_medical_telemetry_shared`, `fo_fissure_perimeter`, `fo_modus_enclave_buff`, `fo_appalachia_inoculated`, `fo_defcon_4_alert`, `fo_defcon_3_lockdown`, `fo_defcon_2_priming`, `fo_defcon_1_clearance`, `fo_nuclear_blast_zone`, `fo_modus_silo_victor`, `fo_scorched_earth_aftermath`
- `fo_scorched_effects.txt`: `fo_apply_scorched_defcon_effects`, `fo_scorched_crisis_monthly_pulse`
- `fo_portrait_effects.txt`: `fo_assign_portrait_dna` (`fo_hair_variant`, `fo_face_variant`, `fo_accessory_variant`)
- `fo_phase5b_modifiers.txt`: `fo_ultracite_salvage_surge`, `fo_skyline_storm_grid`, `fo_rust_arena_fervor`, `fo_highway_bounty_accord`, `fo_pitt_foundry_output`, `fo_boardwalk_spectacle`

## 4. Events, Situations, IOs, Movements, Disasters & Actions
- **Events**: `fo_boot.1` (`fo_boot_events.txt`), `fo_vault.1`–`fo_vault.2` (`fo_vault_events.txt`), `fo_vault.3`–`.5` (`fo_vault_96_events.txt`; Vault 96 chain, global var `fo_vault_96_discovered`, country var `fo_v96_bay_86`), `fo_scorched.1`–`.5` (`fo_scorched_events.txt`), `fo_skyline.1`–`.3` (`fo_skyline_events.txt`), `fo_burning.1`–`.3` (`fo_burning_events.txt`), `fo_pitt.1`–`.3` (`fo_pitt_events.txt`), `fo_atlantic.1`–`.3` (`fo_atlantic_events.txt`), `fo_movement_evt.1`–`.2` (`fo_movement_events.txt`)
- **On-Actions**: `fo_vault_on_actions.txt`, `fo_regional_on_actions.txt` (`yearly_country_pulse`), `fo_portrait_dna_on_actions.txt` (`on_game_start`, `on_character_birth`, `on_character_created`)
- **IOs (`fo_ios.txt`)**: `fo_io_appalachian_coalition`, `fo_io_brotherhood_chapters`
- **Situations (`fo_situations.txt`)**: `fo_sit_scorched_crisis`, `fo_sit_enclave_awakening`, `fo_sit_regional_unification`
- **Observer Tests (`mod/in_game/common/tests/fo_scorched_tests.txt`)**: `fo_test_scorched_starts_2103`, `fo_test_scorched_no_instant_pileon`, `fo_test_scorched_resolves_by_2125`
- **Generic Actions**: `fo_action_fund_inoculation`, `fo_action_fortify_fissures`, `fo_action_share_field_data`, `fo_action_modus_telemetry_deal` (`fo_scorched_actions.txt`), `fo_action_launch_tactical_nuke` (`fo_modus_nuke_actions.txt`)
- **Movements (`fo_wasteland_movements.txt`)**: `fo_mothman_movement`, `fo_blood_eagles_movement`
- **Disasters (`fo_regional_struggles.txt`)**: `fo_pitt_struggle`, `fo_atlantic_city_struggle`

## 5. Ages, Advances, Prices, Demands & UI Assets
- **Ages (`fo_ages.txt`)**: `fo_age_1_scavengers` (`2102`), `fo_age_2_reclamation` (`2202`), `fo_age_3_reconstruction` (`2302`)
- **Advances (`fo_advances.txt`)**: `fo_adv_salvage_logistics`, `fo_adv_water_purification`, `fo_adv_prewar_schematics`, `fo_adv_regional_caravans`, `fo_adv_industrial_workshops`, `fo_adv_power_armor_maintenance`, `fo_adv_constitutional_reconstruction`, `fo_adv_geck_terraforming`, `fo_adv_fusion_grid`
- **Prices (`fo_prices.txt`) & Demands (`fo_construction_costs.txt`)**: `fo_*_price`, `fo_wasteland_construction`, `fo_workshop_construction`, `fo_high_tech_construction`
- **GUI, CoA & DDS (`mod/in_game/`, `mod/main_menu/`, `mod/loading_screen/`)**: `panels/situation/common.gui` + `fo_press_components.gui` + `fo_press_actions.gui` + `fo_press_defcon.gui` + `fo_press_tooltip.gui` (`FoPressOrderTooltip`, `FoPressSimpleTooltip`) + `fo_press_vote_compat.gui` + `fo_sit_scorched_crisis.gui` + `fo_sit_enclave_awakening.gui` + `fo_sit_regional_unification.gui` (mid-century newspaper broadsheet Situations UI, `fo_press_scorched_map.dds` crisis map hero plate, native printed Inoculation & 5-level DEFCON escalation charts, stark black-bordered `INTERCEPTED WHITESPRING DISPATCH` teletype boxes, and scoped `ORDER DIRECTIVE // TELETYPE` dark-charcoal action tooltips), `loading_screen/gui/z_fo_tooltip_base.gui` + `main_menu/gui/shared/z_fo_tooltip_chrome.gui` + `main_menu/gui/shared/z_fo_tooltip_lists.gui` (global dark charcoal teletype tooltip overrides across `ContextualTooltipType`, `ConceptTooltipType`, and `TooltipWidgetType`, using `FoTerminalFont` monospace diegetic kickers/titles/section bars and `#fo_tooltip_sans_*` `FoSlocumSansFont` body/table rows), `outliner.gui` + `outliner_entries.gui` + `fo_slocum_components.gui` + `fo_slocum_outliner_base.gui` + `fo_slocum_rows_{mil,econ,gov,fav}.gui` (92-entry Slocum's Joe Guest Check Outliner pad, `fo_slocum_ui_l_english.yml`, `replace/fo_outliner_categories_l_english.yml`, `fo_slocum_fonts.font` `FoSlocumSansFont`, `#fo_slocum_*`, `gfx/interface/fo_ui/slocum/fo_slocum_*.dds`), `z_fo_country_dossier.gui` ("Faction Information"), `eventwindow.gui` + `fo_pipboy_left_column.gui` + `fo_robco_event_body.gui` + `fo_robco_event_options.gui` + `fo_robco_character_dossier.gui` + `fo_robco_portrait_2d.gui` (`fo_robco_2d_portrait` animated Vault-Tec paper-doll pilot) + `fo_robco_quest_tooltip.gui` + `fo_event_compat_types.gui` (flush two-column Classic Pip-Boy 2000 native UI), `fo_pipboy_date.txt` (`fo_pipboy_day`, `fo_pipboy_month_short`), `fo_pipboy_ui_l_english.yml` (`fo_day_01`..`31`, `fo_month_01`..`12`, `fo_pipboy_led_*`), `fo_press_ui_l_english.yml` (`fo_press_*`, `fo_tooltip_kicker_*`), `fo_terminal_fonts.font` (`FoTerminalFont`), `fo_press_fonts.font` (`FoPressDisplayFont`, `FoPressBodyFont`), `fo_textformatting.gui` (`#fo_phosphor*`, `#fo_drum_black`, `#fo_press_*`, `#fo_slocum_*`, `#fo_tooltip_sans_*`), `fo_coat_of_arms.txt` (`RPD` custom emblem), `gfx/interface/fo_ui/*.dds`, `in_game/gfx/interface/fo_ui/press/fo_press_*.dds` (broadsheet chrome & `fo_press_scorched_map.dds`), `loading_screen/gfx/interface/fo_ui/press/fo_press_tooltip_*.dds` (`bg`, `rule`, `inset`, `hdr`, `locked`, `stripe`, `lockbar`), `gfx/interface/fo_ui/slocum/fo_slocum_*.dds` (`fo_slocum_logo.dds`, `fo_slocum_perf_rule.dds`, `fo_slocum_header_bg.dds`, `fo_slocum_pad_body.dds`, `fo_slocum_cat_btn.dds`, `fo_slocum_row_btn.dds`, `fo_slocum_btn_*.dds`, `fo_slocum_scroll_*.dds`), `gfx/interface/fo_portraits/` (`01_clothes/` `vault_suit`, `responder_coat`, `raider_spikes`, `corporate_suit`; `02_head/` `m_young`, `m_old`, `ghoul_m`; `03_blink/` `blink_human`, `blink_ghoul`; `05_hair/` `pompadour_front`, `bob_front`, `bob_back`; `06_headgear/` `ranger_hat`, `welding_goggles`), `gfx/interface/illustrations/fo_events/fo_*.dds` (6 panoramic event cards), `gfx/coat_of_arms/textured_emblems/fo_flag_rpd.dds`
- **Map, Art, Balance & UI Tools**: `docs/map-blueprint.json`, `docs/UI_THEME_CRT.md`, `docs/UI_THEME_PIPBOY.md`, `docs/DEV_NOTES.md`, `tools/sim-balance.ts`, `tools/lib/sim-engine.ts`, `tools/sim/scorched-crisis.ts`, `tools/parse-telemetry.ts`, `tools/build-map.ts`, `tools/render-region-map.ts`, `tools/lib/map-editor-html.ts`, `tools/build-ui-sprites.ts`, `tools/build-press-ui.ts`, `tools/build-slocum-ui.ts`, `tools/build-custom-art.ts`, `tools/build-robco-ui.ts`, `tools/build-pipboy-ui.ts`, `tools/build-pipboy-controls.ts`, `tools/build-portraits-2d.ts`, `tools/slice_portrait_sheet.py`, `tools/manifests/portrait_sheet_01.json`, `tools/PORTRAIT_PIPELINE.md`, `tools/lib/image-codec.ts`
