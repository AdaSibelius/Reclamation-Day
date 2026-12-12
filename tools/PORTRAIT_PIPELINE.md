# Reclamation Day — 2D Vault-Tec Portrait Pipeline & Stage 2 Rollout Spec

## Part A — Sprite Sheet Slicing & Registration Workflow

### 1. Master Canvas & Anchor Specification
All modular paper-doll portrait assets live under `mod/in_game/gfx/interface/fo_portraits/` as uncompressed **32-bit BGRA `.dds`** (`256×300` px, `307,328` bytes):

- **Safe Animation Margins**: `8px` left/right (`x ∈ [8..247]`) and `12px` top/bottom (`y ∈ [12..287]`) on `head`, `hair`, `headgear`, `facial`, and `blink` layers so subtle sway never clips at viewport borders. `01_clothes/` torsos terminate cleanly in a flat horizontal base extending flush to `y = 300` so vertical breathing (`0.5px`) never opens a bottom gap.
- **Locked Alignment Anchors**:
  - **Horizontal Center**: `x = 128`
  - **Crown / Hat Brim Line**: `y = 64` (top hair/hat placed from `y = 48` / `y = 22`)
  - **Eye Center Line**: `y = 128` (eyes at `x = 105.7` and `x = 150.3`; closes cleanly with `blink_human.dds` / `blink_ghoul.dds`)
  - **Neck / Collar Seam**: `y = 194` (effective bust band `y = 194..300`; upper neck column tucked `~12px` behind the trimmed jawline on `02_head/` so zero double-neck or chin gap appears)
- **Color Keying & Layer Occlusion Rules**:
  - Input `3×3` square sheets use `#18FF62` phosphor green fills/linework on `#000000` background.
  - **Exterior 4-neighbor BFS flood-fill** from cell borders keys exterior `#000000` (`r,g,b < 42`) to transparent alpha (`0`), with `1px` anti-aliased edge smoothing on exterior fringes.
  - **Interior black linework & dark fills** stay **opaque black (`#000000`, `alpha = 255`)** so collars, hair, hats, and goggle lenses cleanly occlude layers beneath them (`center_seam` sealing prevents open zippers/belts from leaking transparency on flat-cropped torsos).
  - **Blinks (`03_blink/`)**: Painted with cheek-matched `#18FF62` fill (`alpha = 255`) covering eye ovals + opaque `#000000` curved closed-eyelid lash arcs. Suppress `fo_2d_blink_layers` whenever opaque headgear covers the eyes (`fo_accessory_variant == 2` for `welding_goggles.dds`).

### 2. JSON Manifest & CLI Usage (`tools/slice_portrait_sheet.py`)
See [portrait_sheet_01.json](file:///Users/emmett/Desktop/EU5%20Fallout/tools/manifests/portrait_sheet_01.json) for a full 9-cell manifest mapping `01_clothes`, `02_head`, `05_hair` (`split_hair: true`), and `06_headgear` (`clip_band` + `blackout_lenses: true`).

Minimal manifest example for a new batch (`tools/manifests/portrait_sheet_02.json`):
```json
{
  "cells": {
    "1": { "category": "02_head", "filename": "f_young", "anchor": "head", "trim_neck": true },
    "2": { "category": "01_clothes", "filename": "enclave_uniform", "anchor": "clothes", "flush_bottom": true },
    "3": { "category": "05_hair", "filename": "wavy_long", "anchor": "hair", "split_hair": true },
    "4": { "category": "04_facial", "filename": "mustache_handlebar", "anchor": "facial" },
    "5": { "category": "06_headgear", "filename": "combat_helmet", "anchor": "headgear" }
  }
}
```
CLI command (uses Pillow if installed, or pure-Python PNG/`sips` fallback):
```bash
python3 tools/slice_portrait_sheet.py \
  --sheet path/to/new_sheet_3x3.png \
  --manifest tools/manifests/portrait_sheet_02.json
```
Useful per-cell flags: `split_hair` (emits `<name>_front.dds` + `<name>_back.dds`), `trim_neck` (default `true` on `head`), `flush_bottom` (default `true` on `clothes`), `eye_centered`, `blackout_lenses`, `sub_crop: [rx0, ry0, rx1, ry1]`, `clip_band`, `scale`, and `y_offset`.

### 3. 3-Step New Asset Registration Checklist
1. **Slice Assets**: Run `tools/slice_portrait_sheet.py` targeting `mod/in_game/gfx/interface/fo_portraits/<category>/` (`01_clothes`, `02_head`, `03_blink`, `04_facial`, `05_hair`, `06_headgear`). Confirm output size is `307,328` bytes (`256×300`).
2. **Wire Persistent DNA (`fo_portrait_effects.txt`)**: Add the new variant ID/weight to `fo_hair_variant`, `fo_face_variant`, `fo_facial_variant`, or `fo_accessory_variant` inside [fo_portrait_effects.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/scripted_effects/fo_portrait_effects.txt) (hooked automatically via [fo_portrait_dna_on_actions.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/on_action/fo_portrait_dna_on_actions.txt) on `on_game_start`, `on_character_birth`, and `on_character_created`).
3. **Add Layer & Run Verify (`fo_robco_portrait_2d.gui`)**: Insert the `icon` layer inside the appropriate Z-ordered `template` in [fo_robco_portrait_2d.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_2d.gui) with `.IsSet` + `EqualTo_CFixedPoint` (or culture/tag/age/sex) `visible` guards, ensure single UTF-8 BOM + balanced braces (`<= 250` lines), and run `npm run verify`.

---

## Part B — EU5 `1.4.10` Non-Event Portrait Audit Notes (Stage 2 Global Rollout)

> Audited directly against vanilla EU5 `1.4.10` (`game/in_game/gui/`). **Do not** override these templates globally until Stage 2 UI skinning begins.

### 1. Shared Portrait Types to Override (`game/in_game/gui/shared/portraits.gui`)
Vanilla `portraits.gui` funnels almost all in-game character rendering (outside event windows) through **10 `button` types** built on `portrait_torso_button_template` / `portrait_corner_button_template`:

| Type in `portraits.gui` | Call Sites | Vanilla Size | Aspect | Notes for `256×300` (`0.853:1`) 2D Replacement |
| :--- | :---: | :---: | :---: | :--- |
| `portrait_standard_head_button` | 29 | `50×95` | `0.53` | Tall crop (`portrait_mask.dds`); wrap `fo_robco_2d_portrait` centered with `scissor = yes` or match card width `80×95`. |
| `portrait_standard_head_cached_button` | 13 | `50×95` | `0.53` | Scrollable lists / outliner; must drop 3D cache assumption (`gfxtype = portraitbuttongfx` invalid for 2D `widget`). |
| `portrait_standard_head_framed_button` | 10 | `60×65` | `0.92` | Used inside `character_frame_medium`/`big`/`small` + vanilla `eventwindow.gui`; nearly `1:1`—fit `height` & center `fo_robco_2d_portrait` or `size = { 100% 100% }` with `scissor = yes`. |
| `portrait_standard_head_framed_cached_button` | — | `60×65` | `0.92` | Same layout as `_framed_button`; list-cached variant. |
| `portrait_standard_head_ani_button` | 8 | `50×95` | `0.53` | Animated 3D camera (`left_panel.gui` top-left ruler uses `blockoverride "character_portrait_ani_size" { size = { 65 98 } }`). |
| `portrait_control_group_button` | — | `50×90` | `0.56` | Uses `portrait_corner_button_template` with `mirror = horizontal` and circular `circle_mask.dds`. |
| `portrait_standard_full_body_center_button` | 13 | `276×418` | `0.66` | Character sheet (`character_lateralview.gui:1491` overrides to `250×220` = `1.14:1` wide!), council/court headers. Needs bust-scaled centering or taller full-body sprite set later. |
| `portrait_standard_full_body_center_hre_button` | 4 | `276×418` | `0.66` | HRE / IO leader dialogs (unused in Fallout IOs unless mapped). |
| `portrait_standard_full_body_left_button` | 4 | `276×418` | `0.66` | Dual-character panels; check `mirror`/facing if reused. |
| `portrait_standard_full_body_right_button` | 3 | `276×418` | `0.66` | Dual-character panels (`camera_torso_right`). |

### 2. Primary Wrapper Cards & HUD Containers
- **`game/in_game/gui/shared/cards.gui`**:
  - `character_frame_big` (`216×256`, `0.84:1` — nearly exact match for `256×300`!)
  - `character_frame_medium` (`108×128`, `0.84:1` — wraps `portrait_standard_head_framed_button` at `85%×85%` (`~92×109`) + optional `portrait_standard_head_ani_button` inside a `scissor = yes` slot; `left_panel.gui:763` overrides to `80×98` and toggles `character_portrait_visible = no` / `character_portrait_ani_visible = yes`).
  - `character_frame_small` (`64×76`, `0.84:1`; `character_lateralview.gui:617, 683, 912, 1034` overrides to `39×46` inside `{ 44 55 }` for spouses/children/parents).
  - `character_frame_medium_with_labels`, `character_frame_medium_with_labels_and_abilities`, `character_context_card`: wrap `character_frame_medium` with role ribbons (`character_ribbon_1..3`), age/name, and cabinet/commander badges.
- **Aspect & `scissor` Strategy**: Because our `256×300` bust (`0.853:1`) aligns almost identically (`0.84:1`) with `character_frame_big` / `medium` / `small`, keep `scissor = yes` on every wrapper viewport and constrain wide `250×220` (`character_lateralview.gui`) or very narrow `50×95` slots so heads (`y = 64..195`) stay centered rather than stretching pixel coordinates.

### 3. Mandatory Invisible Button Shell Contract
Notice vanilla `portraits.gui` defines `type portrait_*_button = button { using = ... }`. If Stage 2 overrides these types globally, replace `gfxtype = portraitbuttongfx` + `shaderfile = "gfx/FX/jomini/gui_portrait.shader"` with our layered 2D `widget` inside a `button` (or `widget` overlaid by an invisible `button`) **preserving every block & action**:
- `block "character_tooltip"` -> `tooltip_enabled = "[Character.IsValid]"`, `tooltipwidget = { using = Character_tooltip }`
- `block "character_contextmenu"` -> `contextmenu_enabled = "[And(Character.IsValid, And(Not(IsLobbyOpen), IsPlayerValid))]"`, `contextmenu_widget = { CharacterContextMenu = {} }`
- `block "portrait_click"` + `block "click_action"` -> left single-click `on_action = "[ShowCharacter(Character.Self)]"` (`visible = "[And(Not(IsLobbyOpen), IsPlayerValid)]"`), `ondoubleclick = "[PanToCharacter(Character.Self)]"`
- `block "rightclick"` + `block "rightclick_action"` -> right single-click `cursor = "character_menu"`, `on_action = "[PdxGuiWidget.ToggleContextMenu]"`
- `block "hover"` -> `onmousehierarchyenter = "[PdxGuiWidget.SetHighlightCharacter(Character.Self)]"`
- Supporting vanilla `block "character_portrait_visible"` / `block "character_portrait_ani_visible"` / `block "portrait_size"` overrides lets `left_panel.gui` and `cards.gui` toggle without script errors!

### 4. Direct Bypasses, Engine Quirks & Edge Cases
- **Files Bypassing `portraits.gui` (`portrait_texture =` Hardcoded)**:
  1. `messages.gui:2064` (`[Character.GetAnimatedPortrait('full_torso', 'camera_torso_right', ...)]`)
  2. `end_game_view.gui:1034` (`[Character.GetAnimatedPortrait('full_torso', 'camera_torso_right', ...)]`)
  3. `multiplayer_lobby.gui:1327, 1354` — uses **`PortraitAssetItem.GetPreviewPortrait(...)`** (no `Character` datacontext! Do NOT assume `[Character.Self]` exists if touching MP lobby character preview!).
- **State & Visual Quirks to Handle**:
  - **Deceased (`Not(Character.IsAlive)`)**: `portraits.gui:65, 136` applies `grayscale`; `cards.gui` also multiplies `character_frame_*` border by `color_black_texture` at `alpha = 0.3` and sets `enabled = "[Character.IsAlive]"`. In 2D, use `visible = "[Character.IsAlive]"` for breathing/blinking and `visible = "[Not(Character.IsAlive)]"` (`alpha = 0.72`) static rig.
  - **Regency Overlay**: `left_panel.gui:815` renders a separate regent icon/frame (`[GetPlayer.GetGovernment.HasActiveRegent]`) at `parentanchor = bottom|left` overlapping the ruler frame (`allow_outside = yes` on `character_frame_medium`).
  - **Role Ribbons (`cards.gui:876–915`)**: `character_ribbon_1..3` draws colored bottom/corner ribbons for `Character.IsRuler`, `Character.IsRegent`, `Character.IsHeadOfCabinet`, `Character.HasNavy`, `Character.HasArmy`, `Character.HoldsCabinetPosition`, `Character.HasRebel`, and `Character.IsCivilWarRuler`. Keep `allow_outside = yes` on frames wrapping 2D portraits so ribbons and estate badges aren't clipped by portrait `scissor = yes`.
  - **Mid-Campaign / Temporary Scope Safety**: Always pair `Character.MakeScope.GetVariable('fo_*').IsSet` with `.GetValue` comparisons, and provide deterministic non-variable fallbacks (`Character.HasArmy`, `Character.IsFemale`, `Character.GetAge`, culture/tag) so characters spawned before `on_game_start` (or created outside `create_character`) render cleanly with zero `error.log` warnings.
