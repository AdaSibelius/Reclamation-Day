# UI Theme Reference: RobCo CRT Screen, Color & Font Specification

> **Scope**: Hardware-agnostic **CRT screen surface, phosphor color palette, monospace typography, text formatting rules, and reusable terminal components** for *Reclamation Day* UI panels, tooltips, dialogs, and HUD views. Pair with [UI_THEME_PIPBOY.md](file:///Users/emmett/Desktop/EU5%20Fallout/docs/UI_THEME_PIPBOY.md) when wrapping content inside a diegetic Pip-Boy 2000 casing, or use standalone inside dark RobCo monitor bezels / HUD overlays.

---

## 1. Design Philosophy: Single Continuous Phosphor Canvas
- **No Nested Sub-Boxes Inside the Monitor**: Place boot headers, titles, illustrations, portraits, body copy, and clickable options directly onto one continuous `#050C07` dark CRT surface rather than drawing separate borders around each element.
- **Hierarchy Without Boxes**: Separate sections strictly using crisp `2px` horizontal terminal rules (`fo_robco_rule.dds`), typography weight/brightness steps (`#118A38` muted → `#18FF62` primary → `#B8FFCE` mint highlight), and generous padding (`8–14px`).
- **Blend Illustrations Seamlessly**: Panoramic event cards (`#18FF62` vector line art on `#000000` / `#050C07`) and `256×300` Vault-Tec 2D paper-doll portraits sit borderless on the CRT well with matching contrast (never cover vector CRT art with cloudy semi-opaque green wash overlays).

---

## 2. Phosphor Color Palette

| Token | Role | Hex | RGB (`0–255`) | Jomini Float (`{ R G B A }`) |
| :--- | :--- | :---: | :---: | :--- |
| Deep CRT Screen | Continuous canvas & inverted hover text | `#050C07` | `5, 12, 7` | `{ 0.020 0.047 0.027 1.0 }` |
| Quest HUD Backdrop | Translucent floating HUD cards (`92%` alpha) | `#060E09` | `6, 14, 9` | `{ 0.024 0.055 0.035 0.922 }` |
| Primary Phosphor | Titles, active options, hover fill, brackets | `#18FF62` | `24, 255, 98` | `{ 0.094 1.000 0.384 1.0 }` |
| Muted Terminal | Boot header, rules, inactive labels, historical note | `#118A38` | `17, 138, 56` | `{ 0.067 0.541 0.220 1.0 }` |
| Mint Highlight | Character names, highlighted keywords | `#B8FFCE` | `184, 255, 206` | `{ 0.722 1.000 0.808 1.0 }` |
| Dark Emerald Rest | Option fill at rest (2-frame sprite strip) | `#07140B` | `7, 20, 11` | `alpha = 220` (`fo_robco_option_btn.dds`) |

---

## 3. Typography & `textformatting` Contract

### Font Definition (`mod/loading_screen/fonts/fo_terminal_fonts.font`)
- **Rule**: Keep `.font` files **UTF-8 without BOM** (EU5 font loader rejects leading BOM).
- Registers **`FoTerminalFont`** backed by `NotoSansMono_SemiCondensed-SemiBold.ttf` (`regular`, `semibold`) and `NotoSansMono_SemiCondensed-Bold.ttf` (`bold`), plus matching SC/JP/KR CJK weights.

### Defined Formats (`mod/loading_screen/gui/fo_textformatting.gui`)
| Format Tag | Font / Weight | Color Purpose | Primary Use |
| :--- | :--- | :--- | :--- |
| `#fo_phosphor` | `FoTerminalFont`, bold | `{ 0.094, 1.0, 0.384 }` (`#18FF62`) | Standard labels, tooltips, telemetry values |
| `#fo_phosphor_header` | `FoTerminalFont`, bold | `#18FF62` + subtle phosphor glow (`0.28` alpha) | Window/event/tooltip titles (`> [EventWindow.GetTitle]`) |
| `#fo_phosphor_muted` | `FoTerminalFont`, bold | `{ 0.067, 0.541, 0.220 }` (`#118A38`) | RobCo boot header, historical text, locked options |
| `#fo_phosphor_body_tinted` | `FoTerminalFont`, bold | `{ 0.171, 1.0, 0.384 }` (calibrated for `fonttintcolor`) | Event body prose with inline clickable concepts |
| `#fo_phosphor_role_base` | `FoTerminalFont`, bold | `{ 0.10, 0.85, 0.54 }` (calibrated for concept tinting) | Dossier role prefixes (`Our Ruler`, `Our Courtier`) |
| `#fo_phosphor_mint` | `FoTerminalFont`, bold | `{ 0.722, 1.0, 0.808 }` (`#B8FFCE`) | Mint highlights & accents |
| `#fo_phosphor_white` | `FoTerminalFont`, bold | `{ 1.0, 1.0, 1.0 }` (pure white multiplier target) | Exact runtime `fonttintcolor` styling on raw `textbox` |
| `#fo_phosphor_inverted` | `FoTerminalFont`, bold | `{ 0.020, 0.047, 0.027 }` (`#050C07`) | Hover/selected state option text over `#18FF62` bar |
| `#fo_drum_black` | `FoTerminalFont`, bold | `{ 0.067, 0.075, 0.067 }` (`#111311`) | Matte black ink on ivory analog odometer drums |

### EU5 Concept-Link Tinting & Jomini Text Gotchas
1. **Recoloring `#Y` / `[concept|e]` Links Without Editing Core `textformatting.gui`**:
   - EU5 resolves `[ruler|e]` via `color_concept` (`{ 0.49, 0.78, 0.89 }`) and `#L` character links in `StandardGameFont`.
   - **Body Copy**: Set `default_format = "#fo_phosphor_body_tinted"` paired with `fonttintcolor = { 0.55 1.0 1.0 1.0 }` so body prose holds `#18FF62` while yellow/blue concept links shift into bright mint-green.
   - **Role / Title Prefix (`EVENT_CHARACTER_OURS`)**: Set `default_format = "#fo_phosphor_role_base"` paired with `fonttintcolor = { 0.92 1.0 0.62 1.0 }` to strip blue bleed (`B=0.89 -> 0.55`, `R/G` boosted) and tint concepts cleanly green.
2. **Bypassing `text_single` Serif/`#high` Inheritance on Character Names**:
   - `text_single` inherits `using = text_single_template` → `Font_Type_Standard` and `default_format = "#high"`.
   - For unstyled dynamic strings like `[Character.GetNameWithNoTooltip]`, use a raw **`textbox`** with `font = FoTerminalFont`, `default_format = "#fo_phosphor_white"`, `raw_text = "#fo_phosphor_white [Character.GetNameWithNoTooltip]#!"`, `fonttintcolor = { 0.722 1.0 0.808 1.0 }` (`#B8FFCE`), `elide = right`, and `autoresize = yes`.
3. **Parser Pitfalls (Enforced by `gui.log`)**:
   - Never put literal `[WORD]` inside `raw_text = "..."` (EU5 treats `[...]` as localization/data expressions and logs `Failed parsing localized text`)—use `(LOCKED)` or parentheses.
   - Never use `raw_text = "CLOSE"` or bare English UI words as literal loc IDs; always namespace UI keys (`fo_pipboy_led_close`).

---

## 4. Reusable CRT Components & Asset Inventory

Generated deterministically via [build-robco-ui.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-robco-ui.ts) into `mod/in_game/gfx/interface/fo_ui/`:
- **RobCo Header & Rules**: Standard two-line muted boot header (`ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM` / `COPYRIGHT 2075-2077 ROBCO INDUSTRIES`) separated by `fo_robco_rule.dds` (`560×2`, `#118A38` with `#18FF62` fading end-caps).
- **Terminal Option Bars ([fo_robco_event_options.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_event_options.gui))**: `fo_robco_option_btn.dds` (`512×32`, 2-frame sprite `framesize = { 256 32 }`); rest state shows `#18FF62` `> Option` text, hover fades in an inverted `#18FF62` bar with `#050C07` text and trailing `█` cursor.
- **Custom Scrollbar & Pips**: `fo_robco_scrollbar_vertical` (`fo_robco_scroll_track.dds` `8×32`, `fo_robco_scroll_thumb.dds` `16×24` 2-frame), plus `fo_robco_history_pip.dds` (`20×20` hollow `#18FF62` diamond).
- **Quest Update HUD Tooltip ([fo_robco_quest_tooltip.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_quest_tooltip.gui))**: `FoQuestOptionTooltip` and `FoQuestSimpleTooltip` using `fo_quest_hud_bg.dds` (`320×200`, `18px` `#18FF62` L-corner brackets on `rgba(6, 14, 9, 235)`), `QUEST UPDATE` header, `fo_mouse_left_click.dds` (`22×26`), and `TooltipScrolledBlockList` `field_text_format` override in `#fo_phosphor` `FoTerminalFont`.
- **Personnel Dossier & 2D Portrait ([fo_robco_character_dossier.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_character_dossier.gui), [fo_robco_portrait_2d.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_2d.gui))**: `fo_robco_portrait_frame.dds` (`104×120`), `fo_robco_nameplate.dds` (`180×36`), and `fo_robco_2d_portrait` (`92×108` inset `scissor = yes` animated Vault-Tec bust — see [PORTRAIT_PIPELINE.md](file:///Users/emmett/Desktop/EU5%20Fallout/tools/PORTRAIT_PIPELINE.md)).

---

## 5. Authoring Checklist for New CRT Views
1. Save every `.gui` file under `mod/in_game/gui/` with **exactly one** leading UTF-8 BOM (`0xEF 0xBB 0xBF`), balanced braces `{}`, and `<= 250` lines.
2. Reference `FoTerminalFont` and `#fo_phosphor*` formats rather than duplicating inline colors.
3. Run `npm run verify` (`0` errors, `0` warnings) and test against CrossOver `gui.log` / `error.log`.
