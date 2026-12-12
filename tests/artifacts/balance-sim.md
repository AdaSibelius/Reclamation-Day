# EU5 Fallout — Balance Simulation Report

- **Runs per Regime**: 300
- **Base Seed**: 2103

## The Scorched Crisis (`fo_sit_scorched_crisis`)

### Live Parsed Mod Parameters
- Events (8 WV tags): `fo_scorched.1` (+1 inoc / -1..+2 defcon), `.2` (+3 inoc max), `.3` (+3 defcon max)
- Actions (12 regional tags, 5y cd): `fund_inoculation` (+3 inoc, freq=24m), `fortify_fissures` (+1 inoc / -4 defcon, freq=24m), `share_field_data` (+2 inoc, freq=36m), `modus_deal` (+4 defcon / -1 inoc, freq=36m)
- Monthly pulse: war1 (-2/+3), war2+ (-2/+3), plague (-1/+1), campaign (+1 inoc), peaceful shared (+1 inoc), peaceful plague-free (-1 defcon)

### Monte Carlo Summary
| Regime | Runs | Median Mo | P90 Mo | <12mo % | DEFCON 1 % | Outcomes | Avg Actions / Campaign |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- |
| peaceful | 300 | 49 | 69 | 0.0% | 60.3% | fo_sit_scorched_crisis_nuke: 60.3%, fo_sit_scorched_crisis_end: 39.7% | fund=8.22, fortify=8.34, share=6.9, modus=0.62, nuke=0.6 |
| baseline | 300 | 27 | 42 | 0.0% | 100.0% | fo_sit_scorched_crisis_nuke: 100.0% | fund=3.34, fortify=5.52, share=3.01, modus=1.15, nuke=1 |
| chaotic | 300 | 16 | 23 | 4.0% | 100.0% | fo_sit_scorched_crisis_nuke: 100.0% | fund=0.51, fortify=2.71, share=0.83, modus=1.06, nuke=1 |

### Health Checks
- WARN: [peaceful] 60.3% campaigns hit DEFCON 1 (>50% runaway escalation threshold).
