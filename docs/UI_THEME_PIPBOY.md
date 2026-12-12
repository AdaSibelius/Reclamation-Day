# UI Theme Reference: Diegetic Pip-Boy 2000 Hardware Framing

> **Scope**: Geometric **Classic Pip-Boy 2000** outer hardware chassis, analog odometer date drums, mascot badge plate, recessed telemetry housing, and status LED control strip. Designed as a crisp, flat-beveled strategy UI shell (zero rust, grime, or painterly weathering) that frames any modular CRT screen panel defined in [UI_THEME_CRT.md](file:///Users/emmett/Desktop/EU5%20Fallout/docs/UI_THEME_CRT.md).

---

## 1. Design Philosophy: Native Strategy Chassis Over Slapped-On Art
- **Modular 9-Slice Bevels**: Every hardware surface uses crisp flat olive-slate polymer panels with `2px` dark outer/inner borders (`#141814`), `2px` directional top-left/bottom-right bevels (`#4A5448` / `#181D18`), and corner rivets so windows resize cleanly without distorting dials or hardware details.
- **No Unanchored Floating Gaps**: Join the left hardware control column (`spacing = 0` inside root `hbox`) flush against the CRT monitor bezel (`fo_pipboy_crt_frame.dds`) and stretch the left column vertically (`layoutpolicy_vertical = expanding`) so top and bottom edges align pixel-for-pixel across tall or short events/panels.

---

## 2. Hardware & Control Palette

| Material / Control | Hex | RGB (`0–255`) | Role |
| :--- | :---: | :---: | :--- |
| Olive-Slate Polymer | `#333B32` | `51, 59, 50` | Primary housing bevel face (`fo_pipboy_panel`, `fo_pipboy_crt_frame`) |
| Column Well Fill | `#242B24` | `36, 43, 36` | Interior recessed column plate (`fo_pipboy_panel.dds`) |
| Specular Bevel | `#4A5448` | `74, 84, 72` | Top & left `2px` UI highlight |
| Shadow Bevel | `#181D18` | `24, 29, 24` | Bottom & right `2px` UI shadow |
| Chassis Trim / Border | `#141814` | `20, 24, 20` | `2px` outer trim & inner screen gasket |
| Corner Rivet Cap | `#586356` | `88, 99, 86` | `7px` diameter brushed hardware rivets in CRT corners |
| Gunmetal Housing | `#141714` | `20, 23, 20` | Mechanical counter housing & divider walls |
| Analog Drum Ivory | `#EAE4D7` | `234, 228, 215` (sinusoidally shaded) | Three mechanical roller drums (`181..244` RGB cylindrical gradient) |
| Drum Painted Ink | `#111311` | `17, 19, 17` (`#fo_drum_black`) | Centered mechanical digits/month abbreviations |
| Amber Alert Bell | `#D98A2B` | `217, 138, 43` | Left alert bell glyph in date counter (`x = 4..25`) |
| Hazard Caution Stripe | `#D9A82B` / `#141814` | `217, 168, 43` / `20, 24, 20` | Diagonal safety strip (`14×136`, `7px` pitch) |
| Lit Mode LED | `#18FF62` / `#118A38` | `24, 255, 98` / `17, 138, 56` | Active panel indicator (`fo_pipboy_led_lit.dds`, `16×16`) |
| Unlit Mode LED | `#8C2626` / `#591818` | `140, 38, 38` / `89, 24, 24` | Inactive panel indicator (`fo_pipboy_led_red.dds`, `16×16`) |

---

## 3. Flush Two-Column Window Architecture (`fo_pipboy_left_column.gui`)

### Column 1 — Left Hardware Control Column (`size = { 196 -1 }`, `margin = { 8 10 }`, `spacing = 8`)
Wrapped in `fo_pipboy_panel.dds` (`196×160`, `spriteType = corneredtiled`, `spriteBorder = { 16 16 }`):

1. **Three-Drum Analog Date Counter (`180×36`, `fo_pipboy_counter.dds`)**:
   - Backing sprite carves left amber bell (`x = 4..25`), `DAY` drum (`x = 28..65`), `MONTH` drum (`x = 70..115`), and `YEAR` drum (`x = 120..175`) with cylindrical vertical roll shading.
   - **Dead-Centering Contract**: Wrap each `text_single` inside a fixed-size aperture `widget` (`{ 38 28 }` at `{ 28 4 }`, `{ 46 28 }` at `{ 70 4 }`, `{ 56 28 }` at `{ 120 4 }`) with `parentanchor = center`, `align = center|nobaseline`, `fontsize = 13`, and `default_format = "#fo_drum_black"` (`autoresize = yes` on an unwrapped `text_single` pins text top-left!).
   - Bound dynamically via [fo_pipboy_date.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/customizable_localization/fo_pipboy_date.txt) (`[Player.Custom('fo_pipboy_day')]` -> `01`–`31`, `[Player.Custom('fo_pipboy_month_short')]` -> `JAN`–`DEC`, and `[GetCurrentYear]`).
2. **Pip-Boy 2000 Badge Plate (`180×135`, `fo_pipboy_badge.dds`)**:
   - Resized cleanly to `360×270` in `tools/build-pipboy-ui.ts` to preserve exact `4:3` proportions (`width:height = 180:135`) with zero cropping or squishing.
3. **Recessed Telemetry Sub-Screen (`fo_pipboy_telemetry.dds`, `180×148`, `spriteBorder = { 6 6 }`, `margin = { 12 10 }`)**:
   - Hosts CRT telemetry lines (`DISPATCH // ACTIVE`, `TAG`, `[Player.GetNameWithNoTooltip]`, resolved `Location` `CTRL`/`PROX`/`UNREST` or `CORRUPTED` fallback, plus `WAR EXH`/`INFL`/`TECH`).
   - Vertical flexible spacer (`expand = {}`) + `fo_robco_rule.dds` (`180×2`) pushes the LED module cleanly to the bottom corner.
4. **LED Mode Selector Block (Bottom)**:
   - Left-aligned `hbox` pairing `fo_pipboy_hazard_strip.dds` (`14×136`) with 5 left-aligned `16×16` LED rows (`spacing = 11`, `margin = { 4 6 }`), bound strictly to namespaced keys (`fo_pipboy_led_status`..`_close`) in [fo_pipboy_ui_l_english.yml](file:///Users/emmett/Desktop/EU5%20Fallout/mod/main_menu/localization/english/fo_pipboy_ui_l_english.yml):
     - `STATUS` (`fo_pipboy_led_status`)
     - `MAPS` (`fo_pipboy_led_maps`)
     - `DATA` (`fo_pipboy_led_data` — **lit `#18FF62`** in Event Window)
     - `ARCHIVES` (`fo_pipboy_led_archives`)
     - `CLOSE` (`fo_pipboy_led_close`)

### Column 2 — Right CRT Monitor Frame (`fo_pipboy_crt_frame.dds`, `600×480`)
- `spriteType = corneredtiled`, `spriteBorder = { 24 24 }`, `margin = { 24 22 }` (`16px` olive-slate bevel with corner rivets + `2px` dark gasket enclosing the `#050C07` CRT interior).
- Hosts any modular CRT content template (`fo_robco_event_window_body` or future lateral views).

---

## 4. Generators, Scripts & Reusing Framing on Future Panels

| Artifact | Purpose |
| :--- | :--- |
| [build-pipboy-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-pipboy-ui.ts) | Generates `fo_pipboy_crt_frame.dds`, `fo_pipboy_panel.dds`, `fo_pipboy_counter.dds`, `fo_pipboy_telemetry.dds`, `fo_pipboy_badge.dds` |
| [build-pipboy-controls.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-pipboy-controls.ts) | Generates `fo_pipboy_hazard_strip.dds`, `fo_pipboy_led_lit.dds`, `fo_pipboy_led_red.dds` |
| [fo_pipboy_left_column.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_pipboy_left_column.gui) | Left hardware column template (`using = fo_pipboy_left_column`) |
| [fo_pipboy_date.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/customizable_localization/fo_pipboy_date.txt) | `fo_pipboy_day` (`day >= ...`) & `fo_pipboy_month_short` (`month == ...`) rules |
| [fo_pipboy_ui_l_english.yml](file:///Users/emmett/Desktop/EU5%20Fallout/mod/main_menu/localization/english/fo_pipboy_ui_l_english.yml) | Uppercase drum month/day tokens & `fo_pipboy_led_*` labels |

### Parameterizing for Future Windows (Tier 4 Skinning)
When adapting this chassis to non-event screens (`STATUS`, `MAPS`, `ARCHIVES` views):
1. Parameterize the active LED row via `block` overrides or shared template flags so **`STATUS`** lights green on Government/Country views, **`MAPS`** lights on Diplomacy/Map views, **`DATA`** lights on Events/Situations, and **`ARCHIVES`** lights on Ledger/Tech views.
2. Swap the `DISPATCH // ACTIVE` telemetry contents cleanly for view-relevant readouts (e.g., treasury/manpower/stability on `STATUS`), or use standalone CRT bezels from [UI_THEME_CRT.md](file:///Users/emmett/Desktop/EU5%20Fallout/docs/UI_THEME_CRT.md) for compact lateral panels that should not allocate `196px` for a side column.
