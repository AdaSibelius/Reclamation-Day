---
paths:
  - "mod/**"
---
# EU5 Mod Scripts, GUI & Localization
- Search `docs/registry-map.md` and `mod/` before creating any tag, modifier, culture, religion, good, event, IO, situation, or localization key; register new IDs in `docs/registry-map.md`.
- Prefix all custom IDs and loc keys with `fo_` (or registered 3-letter uppercase country tags); `check:boundaries` enforces this.
- Additive-first: prefer `fo_*.txt` / `z_fo_*.gui` over copying vanilla files. Register every vanilla override or `replace_paths` entry in `ARCHITECTURE.md` and `tools/lib/override-files.ts`.
- Never author or override EU5's vanilla heightmap.
- Dual-parser UTF-8 BOM contract: `mod/main_menu/setup/<bookmark>/*.txt` and `*.font` MUST have NO BOM; all other `mod/**/*.txt`, `*.gui`, and `*.yml` MUST have a single UTF-8 BOM (`check:boundaries` enforces this).
- Map changes (territory, tag colors, pops, buildings, tile names) MUST flow through `docs/map-blueprint.json` -> `npm run build:map` -> `npm run map:preview`. Every occupied `own_control_core` tile must have a Fallout localization name in `mod/main_menu/localization/english/replace/`.
- When modifying Situations, monthly pulses, actions, crisis events, balance modifiers, or `ai_will_do` weights, run `npm run sim:balance` and update `tools/sim/` + `mod/in_game/common/tests/fo_*_tests.txt`.
- For GUI edits, follow `.agents/skills/eu5-gui-modding/SKILL.md` and the UI theme docs (`docs/UI_THEME_CRT.md`, `docs/UI_THEME_PIPBOY.md`, `tools/PORTRAIT_PIPELINE.md`, `docs/DEV_NOTES.md`).
