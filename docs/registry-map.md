# registry-map.md — Canonical ID & Tag Registry

> **Anti-Duplication Rule**: Always search this file and `mod/` before creating any new tag, modifier, scripted effect/trigger, good, culture, religion, event namespace, IO, situation, or localization prefix.

## 1. Country Tags (`^[A-Z]{3}$`)
| Tag | Faction Name | Region | Status | Source File |
| :--- | :--- | :--- | :--- | :--- |
| `WVA` | Vault 76 | Appalachia (Monongahela) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `RPD` | Charleston Responders | Appalachia (Kanawha Valley) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `FGR` | Garrahan Mining Syndicate | Southern Appalachia (Ash Heap) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `OHV` | Wheeling River Authority | Upper Ohio River Valley | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |
| `APP` | Appalachian Wastelanders | Appalachia & Ohio (Society of Pops) | Phase 2 Active | `mod/in_game/setup/countries/fo_appalachia.txt` |

## 2. Cultures & Species (`fo_*`)
| ID | Group | Description | Source File |
| :--- | :--- | :--- | :--- |
| *(Empty — Phase 0)* | — | — | — |

## 3. Religions / Ideologies (`fo_*`)
| ID | Group | Description | Source File |
| :--- | :--- | :--- | :--- |
| *(Empty — Phase 0)* | — | — | — |

## 4. Trade Goods (`fo_*`)
| ID | Category | Role | Source File |
| :--- | :--- | :--- | :--- |
| *(Empty — Phase 0)* | — | — | — |

## 5. Modifiers & Static Modifiers (`fo_*`)
| ID | Scope | Purpose | Source File |
| :--- | :--- | :--- | :--- |
| `fo_reclamation_day_boot` | Country / Global | Phase 1 boot verification modifier | `mod/main_menu/common/static_modifiers/fo_boot_modifiers.txt` |

## 6. Event Namespaces & Ranges (`fo_*`)
| Namespace | Domain | ID Range | Source File |
| :--- | :--- | :--- | :--- |
| `fo_boot` | Diagnostic / Boot | `fo_boot.1` | `mod/in_game/events/fo_boot_events.txt` |

## 7. International Organizations & Situations (`fo_*`)
| ID | Type (`IO` / `Situation`) | Participants / Scope | Source File |
| :--- | :--- | :--- | :--- |
| *(Empty — Phase 1)* | — | — | — |

## 8. Scripted Effects & Triggers (`fo_*`)
| ID | Type (`effect` / `trigger`) | Summary | Source File |
| :--- | :--- | :--- | :--- |
| *(Empty — Phase 1)* | — | — | — |

## 9. Reserved Age Keys (`fo_*`)
| Key | Display Name | Era | Status |
| :--- | :--- | :--- | :--- |
| `fo_age_1_scavengers` | Age of Scavengers | ~2102–2202 | Loc reserved (`fo_boot_l_english.yml`) |
| `fo_age_2_reclamation` | Age of Reclamation | ~2202–2302 | Loc reserved (`fo_boot_l_english.yml`) |
| `fo_age_3_reconstruction` | Age of Reconstruction | ~2302–2402 | Loc reserved (`fo_boot_l_english.yml`) |
