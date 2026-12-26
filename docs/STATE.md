# STATE
Snapshot, not a log. Overwrite fields; history is in git.

focus: Poseidon Energy flat paper world-map V1.1 live-verified & merged; ready for remaining Phase 5c checks and Tier 3 approval gate
phase: Tier 3 / Phase 5c — Playable Regional Vertical Slice (Diegetic UI Overhaul Waves 0–4 + Poseidon Flatmap V1.1 merged on main)
next_step: Run operator CrossOver live-test batch below and confirm Tier 3 approval before promoting Tier 4
awaiting_operator:
  1. Events (`event dynastic.17`, `event dynastic.5`): verify grounded 2D Vault-Tec portraits, 0.5px torso breath, `#B8FFCE` names, clean `gui.log`
  2. Situations (`fo_sit_scorched_crisis`, `fo_sit_enclave_awakening`): verify broadsheet legibility, DEFCON chart, teletype boxes, clean `gui.log`
  3. Outliner (Slocum's Joe Guest Check): verify `WARS (N)` header, zero portraits/flags/icons, unclipped 102px values, clean `gui.log`
  4. Vault 96 (`event fo_vault.3` -> `.4` -> `.5`): verify Bay 86 path and `fo_event_location` telemetry display
  5. Confirm Tier 3 approval to promote Tier 4 (North America Societies of Pops expansion, Enclave/Master Situations)

## Open problems
| problem | impact | evidence |
|---|---|---|
| Vault 96 placeholder trigger tile (`weotowe`) and placeholder loc text | Vault 96 chain uses temporary trigger location and stub prose | `mod/in_game/common/on_action/fo_vault_on_actions.txt` |

## Deferred
| item | reason |
|---|---|
| Wire standalone hero portraits in `character_lateralview.gui` and `foreign_country_lateralview.gui` header via sibling-overlay | Stage 2 portraits already live-verified on HUD/lists/tooltips; follow-up polish |
| Bulk Tier 3 Ollama flavor prose (`docs/FLAVOR_TEXT_BRIEF.md`) | Awaiting Tier 3 live-test sign-off |

## Environment
- EU5 Install (CrossOver): `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game`
- EU5 User / Logs: `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/`
- Remote (`origin`): `https://github.com/AdaSibelius/Reclamation-Day`
