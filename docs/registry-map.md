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

## 2. Cultures, Religions, Goods, Buildings & Diseases (`fo_*`)
- **Cultures (`fo_cultures.txt`)**: `fo_vault_dweller` (`fo_vault_group`), `fo_appalachian`, `fo_ohio_riverman`, `fo_wastelander`, `fo_ghoul`, `fo_raider` (`fo_wastelander_group`).
- **Religions (`fo_religions.txt`)**: `fo_old_world_civic`, `fo_corporate_futurism`, `fo_codex_technocracy`, `fo_survivalist` (`fo_civic_group`); `fo_mothman_cult`, `fo_children_of_atom`, `fo_tribal_animism` (`fo_wasteland_cult_group`).
- **Goods (`fo_goods.txt`)**: `fo_salvage`, `fo_purified_water`, `fo_scrap_metal`, `fo_munitions`, `fo_stimpaks`, `fo_chems`, `fo_fusion_cores`, `fo_power_armor`.
- **Buildings (`fo_buildings.txt`)**: `fo_scavenging_station`, `fo_water_purifier`, `fo_salvage_workshop`, `fo_chem_lab`, `fo_power_armor_bay`, `fo_relay_outpost`.
- **Diseases (`fo_diseases.txt`)**: `fo_scorched_plague`, `fo_new_plague`, `fo_radiation_storm`, `fo_fev_outbreak`.

## 3. Modifiers & Scripted Effects (`fo_*`)
- `fo_boot_modifiers.txt`: `fo_reclamation_day_boot`
- `fo_vault_modifiers.txt`: `fo_vault_tech_cache`, `fo_vault_trade_accord`, `fo_vault_quarantine`, `fo_vault_94_geck_ruins` (`20969` `cumberland_mountains_7`)
- `fo_scorched_modifiers.txt`: `fo_inoculation_campaign`, `fo_fissure_perimeter`, `fo_modus_enclave_buff`, `fo_appalachia_inoculated`, `fo_defcon_4_alert`, `fo_defcon_3_lockdown`, `fo_defcon_2_priming`, `fo_defcon_1_clearance`, `fo_nuclear_blast_zone`
- `fo_scorched_effects.txt`: `fo_apply_scorched_defcon_effects`

## 4. Events, Situations, IOs, Movements, Disasters & Actions
- **Events**: `fo_boot.1` (`fo_boot_events.txt`), `fo_vault.1`–`fo_vault.2` (`fo_vault_events.txt`)
- **IOs (`fo_ios.txt`)**: `fo_io_appalachian_coalition`, `fo_io_brotherhood_chapters`
- **Situations (`fo_situations.txt`)**: `fo_sit_scorched_crisis`, `fo_sit_enclave_awakening`, `fo_sit_regional_unification`
- **Generic Actions**: `fo_action_fund_inoculation`, `fo_action_fortify_fissures`, `fo_action_share_field_data`, `fo_action_modus_telemetry_deal` (`fo_scorched_actions.txt`), `fo_action_launch_tactical_nuke` (`fo_modus_nuke_actions.txt`)
- **Movements (`fo_wasteland_movements.txt`)**: `fo_mothman_movement`, `fo_blood_eagles_movement`
- **Disasters (`fo_regional_struggles.txt`)**: `fo_pitt_struggle`, `fo_atlantic_city_struggle`

## 5. Ages, Advances, Prices, Demands & UI Assets
- **Ages (`fo_ages.txt`)**: `fo_age_1_scavengers` (`2102`), `fo_age_2_reclamation` (`2202`), `fo_age_3_reconstruction` (`2302`)
- **Advances (`fo_advances.txt`)**: `fo_adv_salvage_logistics`, `fo_adv_water_purification`, `fo_adv_prewar_schematics`, `fo_adv_regional_caravans`, `fo_adv_industrial_workshops`, `fo_adv_power_armor_maintenance`, `fo_adv_constitutional_reconstruction`, `fo_adv_geck_terraforming`, `fo_adv_fusion_grid`
- **Prices (`fo_prices.txt`) & Demands (`fo_construction_costs.txt`)**: `fo_*_price`, `fo_wasteland_construction`, `fo_workshop_construction`, `fo_high_tech_construction`
- **GUI & DDS (`mod/in_game/`)**: `fo_sit_scorched_crisis.gui` (4-face MODUS CRT + top Inoculation bar + 5-state F76 DEFCON wall sign), `z_fo_country_dossier.gui` ("Faction Information"), disaster/situation panels, `gfx/interface/fo_ui/fo_modus_face_*.dds`, `fo_defcon_board_1..5.dds` & `fo_crt_*.dds`
- **Map Workflow Tools**: `docs/map-blueprint.json`, `tools/build-map.ts`, `tools/render-region-map.ts`, `tools/lib/map-editor-html.ts`, `tools/build-ui-sprites.ts`, `tools/build-defcon-sprites.ts`, `tools/lib/image-codec.ts`
