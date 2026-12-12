# EU5 Fallout — Balance Simulation Report

- **Runs per Regime**: 300
- **Base Seed**: 2103

## The Scorched Crisis (`fo_sit_scorched_crisis`)

### Live Parsed Mod Parameters
- Events (8 WV tags): `fo_scorched.1` (+1 inoc / -1..+2 defcon), `.2` (+3 inoc max), `.3` (+3 defcon max)
- Actions (12 regional tags, 5y cd): `fund_inoculation` (+3 inoc, freq=24m), `fortify_fissures` (+3 inoc / -12 defcon, freq=24m), `share_field_data` (+2 inoc, freq=36m), `modus_deal` (+9 defcon / -1 inoc, freq=36m)
- Monthly pulse: war>=2 (-0/+1), war>=6 (-0/+1), plague (-1/+1 if inoc<80), campaign (+1 inoc), peaceful shared (+1 inoc), peace (-1 defcon)

### Monte Carlo Summary
| Regime | Runs | Median Mo | P90 Mo | <12mo % | DEFCON 1 % | Outcomes | Avg Actions / Campaign |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- |
| peaceful | 300 | 48 | 70 | 0.0% | 17.7% | fo_sit_scorched_crisis_end: 84.7%, fo_sit_scorched_crisis_nuke: 15.3% | fund=9, fortify=5.96, share=6.98, modus=9.44, nuke=0.15 |
| baseline | 300 | 67 | 80 | 0.0% | 51.3% | fo_sit_scorched_crisis_end: 53.7%, fo_sit_scorched_crisis_nuke: 46.3% | fund=10.46, fortify=7.51, share=6.13, modus=9.78, nuke=0.46 |
| chaotic | 300 | 51 | 76 | 0.0% | 85.3% | fo_sit_scorched_crisis_nuke: 82.0%, fo_sit_scorched_crisis_end: 18.0% | fund=8.67, fortify=7.07, share=4.12, modus=7.48, nuke=0.82 |

### Health Checks
- PASS: No instant pile-ons, baseline deadlocks, or runaway peaceful DEFCON spikes detected.
