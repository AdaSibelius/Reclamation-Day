# registry-map.md — Canonical ID & Tag Registry

> **Anti-Duplication Rule**: Always search this file and `mod/` before creating any new tag, modifier, scripted effect/trigger, good, culture, religion, event namespace, IO, situation, or localization prefix.

## 1. Country Tags (`^[A-Z]{3}$`)
| Tag | Faction Name | Region | Status | Source File |
| :--- | :--- | :--- | :--- | :--- |
| `WVA` | Vault 76 | Appalachia (Monongahela) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RPD` | Charleston Responders | Appalachia (Kanawha Valley) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FGR` | Garrahan Mining Company | Southern Appalachia (Ash Heap) | Phase 2–4 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `OHV` | Wheeling River Authority | Upper Ohio River Valley | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `APP` | Appalachian Wastelanders | Appalachia & Ohio (Society of Pops) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `HRW` | Hornwright Industrial | Charleston / Beckley (Company) | Phase 3b Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RBC` | RobCo Industries | Wheeling / Charleston (Company) | Phase 3b Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `VTC` | Vault-Tec Remnants | Vault 76 / Charleston (Company) | Phase 3b Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FRS` | Free States | Harpers Ferry / Watoga (Mire & Bog) | Phase 4 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RDR` | Savage Divide Raiders | Timberline (Savage Divide) | Phase 4 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FCR` | The Crater | Northern Savage Divide (The Crater) | Phase 4 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `PIT` | The Pitt | Upper Monongahela (Pittsburgh) | Phase 4 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `VSY` | Vault 79 | Northern Appalachia (Closed Vault) | Phase 4 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |

## 2. Cultures & Species (`fo_*`)
| ID | Group | Description | Source File |
| :--- | :--- | :--- | :--- |
| `fo_vault_dweller` | `fo_vault_group` | Subterranean Vault-Tec survivors | `mod/in_game/common/cultures/fo_cultures.txt` |
| `fo_appalachian` | `fo_wastelander_group` | West Virginia mountain towns & valleys | `mod/in_game/common/cultures/fo_cultures.txt` |
| `fo_ohio_riverman` | `fo_wastelander_group` | Ohio River traders & settlements | `mod/in_game/common/cultures/fo_cultures.txt` |
| `fo_wastelander` | `fo_wastelander_group` | Scattered post-war surface survivors | `mod/in_game/common/cultures/fo_cultures.txt` |
| `fo_ghoul` | `fo_wastelander_group` | Radiation-scarred survivors | `mod/in_game/common/cultures/fo_cultures.txt` |
| `fo_raider` | `fo_wastelander_group` | Predatory wasteland warbands | `mod/in_game/common/cultures/fo_cultures.txt` |

## 3. Religions / Ideologies (`fo_*`)
| ID | Group | Description | Source File |
| :--- | :--- | :--- | :--- |
| `fo_old_world_civic` | `fo_civic_group` | Pre-war constitutional & municipal order | `mod/in_game/common/religions/fo_religions.txt` |
| `fo_corporate_futurism` | `fo_civic_group` | Industrial syndicate rule (Garrahan/Hornwright) | `mod/in_game/common/religions/fo_religions.txt` |
| `fo_codex_technocracy` | `fo_civic_group` | Pre-war technology preservation | `mod/in_game/common/religions/fo_religions.txt` |
| `fo_survivalist` | `fo_civic_group` | Pragmatic self-reliance & frontier defense | `mod/in_game/common/religions/fo_religions.txt` |
| `fo_mothman_cult` | `fo_wasteland_cult_group` | Appalachian cryptid devotion | `mod/in_game/common/religions/fo_religions.txt` |
| `fo_children_of_atom` | `fo_wasteland_cult_group` | Nuclear radiation reverence | `mod/in_game/common/religions/fo_religions.txt` |
| `fo_tribal_animism` | `fo_wasteland_cult_group` | Syncretic post-war tribal traditions | `mod/in_game/common/religions/fo_religions.txt` |

## 4. Trade Goods (`fo_*`)
| ID | Category | Role | Source File |
| :--- | :--- | :--- | :--- |
| `fo_salvage` | `raw_material` | Permanent pre-war salvage staple | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_purified_water` | `produced` | Potable water & food supply | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_scrap_metal` | `produced` | Reclaimed structural metal | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_munitions` | `produced` | Reloaded ammunition & explosives | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_stimpaks` | `produced` | Medical auto-injectors | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_chems` | `produced` | Wasteland pharmaceuticals | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_fusion_cores` | `produced` | High-density energy cells | `mod/in_game/common/goods/fo_goods.txt` |
| `fo_power_armor` | `produced` | Mechanized combat armor | `mod/in_game/common/goods/fo_goods.txt` |

## 5. Modifiers & Static Modifiers (`fo_*`)
| ID | Scope | Purpose | Source File |
| :--- | :--- | :--- | :--- |
| `fo_reclamation_day_boot` | Country / Global | Phase 1 boot verification modifier | `mod/main_menu/common/static_modifiers/fo_boot_modifiers.txt` |
| `fo_vault_tech_cache` | Country | Vault discovery tech/building reward | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_vault_trade_accord` | Country | Vault diplomatic integration reward | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_vault_quarantine` | Country | Vault containment literacy reward | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_vault_94_geck_ruins` | Location | Vault 94 uninhabited G.E.C.K. blight (`wappacoma`) | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_inoculation_campaign` | Country | Scorched Plague vaccine disease resistance | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_fissure_perimeter` | Country | Fissure containment manpower & stability | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_modus_enclave_buff` | Country | MODUS telemetry discipline & research buff | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |
| `fo_appalachia_inoculated` | Country | Post-Crisis Appalachian recovery bonus | `mod/main_menu/common/static_modifiers/fo_vault_modifiers.txt` |

## 6. Event Namespaces & Ranges (`fo_*`)
| Namespace | Domain | ID Range | Source File |
| :--- | :--- | :--- | :--- |
| `fo_boot` | Diagnostic / Boot | `fo_boot.1` | `mod/in_game/events/fo_boot_events.txt` |
| `fo_vault` | Closed Vault Discovery | `fo_vault.1`–`fo_vault.2` | `mod/in_game/events/fo_vault_events.txt` |

## 7. International Organizations & Situations (`fo_*`)
| ID | Type (`IO` / `Situation`) | Participants / Scope | Source File |
| :--- | :--- | :--- | :--- |
| `fo_io_appalachian_coalition` | `IO` | Frontier defensive/trade league | `mod/in_game/common/international_organizations/fo_ios.txt` |
| `fo_io_brotherhood_chapters` | `IO` | Codex technology federation | `mod/in_game/common/international_organizations/fo_ios.txt` |
| `fo_sit_scorched_crisis` | `Situation` | Appalachia/East Coast (2103+) | `mod/in_game/common/situations/fo_situations.txt` |
| `fo_sit_enclave_awakening` | `Situation` | East Coast pre-war threat (2125+) | `mod/in_game/common/situations/fo_situations.txt` |
| `fo_sit_regional_unification` | `Situation` | Dynamic sandbox unification (Age 2+) | `mod/in_game/common/situations/fo_situations.txt` |

## 8. Scripted Effects & Triggers (`fo_*`)
| ID | Type (`effect` / `trigger`) | Summary | Source File |
| :--- | :--- | :--- | :--- |
| *(Empty — Phase 1)* | — | — | — |

## 9. Ages & Advances (`fo_*`)
| Key | Display Name | Era / Age | Source File |
| :--- | :--- | :--- | :--- |
| `fo_age_1_scavengers` | Age of Scavengers | 2102–2202 | `mod/in_game/common/age/fo_ages.txt` |
| `fo_age_2_reclamation` | Age of Reclamation | 2202–2302 | `mod/in_game/common/age/fo_ages.txt` |
| `fo_age_3_reconstruction` | Age of Reconstruction | 2302–2402 | `mod/in_game/common/age/fo_ages.txt` |
| `fo_adv_salvage_logistics` | Salvage Logistics | `fo_age_1_scavengers` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_water_purification` | Water Purification | `fo_age_1_scavengers` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_prewar_schematics` | Pre-War Schematics | `fo_age_1_scavengers` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_regional_caravans` | Regional Caravans | `fo_age_2_reclamation` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_industrial_workshops` | Industrial Workshops | `fo_age_2_reclamation` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_power_armor_maintenance` | Power Armor Maintenance | `fo_age_2_reclamation` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_constitutional_reconstruction` | Constitutional Reconstruction | `fo_age_3_reconstruction` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_geck_terraforming` | G.E.C.K. Terraforming | `fo_age_3_reconstruction` | `mod/in_game/common/advances/fo_advances.txt` |
| `fo_adv_fusion_grid` | Fusion Grid | `fo_age_3_reconstruction` | `mod/in_game/common/advances/fo_advances.txt` |

## 10. Buildings & Diseases (`fo_*`)
| ID | Type (`Building` / `Disease`) | Output / Role | Source File |
| :--- | :--- | :--- | :--- |
| `fo_scavenging_station` | `Building` | Produces `fo_salvage` | `mod/in_game/common/building_types/fo_buildings.txt` |
| `fo_water_purifier` | `Building` | Converts `fo_salvage` -> `fo_purified_water` | `mod/in_game/common/building_types/fo_buildings.txt` |
| `fo_salvage_workshop` | `Building` | Converts `fo_salvage` -> `fo_scrap_metal` / `fo_munitions` | `mod/in_game/common/building_types/fo_buildings.txt` |
| `fo_chem_lab` | `Building` | Converts `fo_salvage` -> `fo_stimpaks` | `mod/in_game/common/building_types/fo_buildings.txt` |
| `fo_power_armor_bay` | `Building` | Converts `fo_scrap_metal` + `fo_fusion_cores` -> `fo_power_armor` | `mod/in_game/common/building_types/fo_buildings.txt` |
| `fo_relay_outpost` | `Building` | Exclave control hub (`local_proximity_source`, `local_max_control`) | `mod/in_game/common/building_types/fo_buildings.txt` |
| `fo_scorched_plague` | `Disease` | Appalachian fungal contagion | `mod/in_game/common/diseases/fo_diseases.txt` |
| `fo_new_plague` | `Disease` | Pre-war hemorrhagic contagion | `mod/in_game/common/diseases/fo_diseases.txt` |
| `fo_radiation_storm` | `Disease` | Ionized fallout squall (Ghouls immune) | `mod/in_game/common/diseases/fo_diseases.txt` |
| `fo_fev_outbreak` | `Disease` | Rare localized FEV contamination | `mod/in_game/common/diseases/fo_diseases.txt` |

## 11. Prices, Construction Demands, Generic Actions & Situation GUIs (`fo_*`)
| ID / File | Type | Purpose | Source File |
| :--- | :--- | :--- | :--- |
| `fo_scavenge_building_price` .. `fo_modus_deal_price` | `Price` | Building gold costs & Scorched Crisis action costs | `mod/in_game/common/prices/fo_prices.txt` |
| `fo_wasteland_construction` .. `fo_high_tech_construction` | `Goods Demand` | Wasteland building construction inputs (`fo_salvage`, `lumber`, `coal`) | `mod/in_game/common/goods_demand/fo_construction_costs.txt` |
| `fo_action_fund_inoculation` .. `fo_action_modus_telemetry_deal` | `Generic Action` | 4 Scorched Crisis actions (Inoculation, Fissures, Data, MODUS deal) | `mod/in_game/common/generic_actions/fo_scorched_actions.txt` |
| `fo_sit_scorched_crisis.gui` (+ stubs) | `Situation GUI` | 2-tab Scorched Crisis + MODUS DEFCON panel | `mod/in_game/gui/panels/situation/` |
