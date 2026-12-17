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

## Part B — EU5 `1.4.10` Non-Event Portrait Architecture (Stage 2 Live-Verified)

> Audited and live-verified against CrossOver EU5 `1.4.10` (`game/in_game/gui/`).

### 1. Verified Sibling-Overlay Architecture (Do NOT Override `shared/portraits.gui`)
- **Critical Engine Rule**: **Never** override `in_game/gui/shared/portraits.gui` or inject custom children into `portrait_*_button` (`gfxtype = portraitbuttongfx`):
  - Replacing `shared/portraits.gui` without `portrait_texture` hangs New Game at **94%**.
  - Calling nested wrapper types (`fo_robco_portrait_wrappers.gui`) from `z_fo_portraits.gui` hangs `--guivalidation` (`pdx_gui_validation.cpp`) at **96–98%**.
  - Even stacking 4 plain `.dds` `icon`s directly inside `portraitbuttongfx` passes `--guivalidation` but triggers a native `C0000005` (`EXCEPTION_ACCESS_VIOLATION`) in `FrontendInterfaceIdler` at **99%**.
- **Proven Pattern (Live-Verified)**: Leave vanilla `shared/portraits.gui` **100% untouched**, and layer our pure visual `alwaystransparent = yes` 2D Vault-Tec portrait (opaque `#050C07` `fo_robco_crt_aperture_bg.dds` well + stacked clothes/hair/head/headgear `.dds` layers) as a **sibling `widget`** right above the untouched vanilla `portrait_*_button` inside the enclosing frame or view:
  - Mouse clicks, right-clicks, hover highlights, tooltips, and context menus pass straight through `alwaystransparent = yes` to the untouched vanilla button underneath.
  - **Recursion Guard**: Never embed an internal `button` with `CharacterContextMenu` or `Character_tooltip` inside shared portrait rigs (because `CharacterContextMenu` renders `character_frame_small`, causing infinite expansion even when `visible = no`). Use pure visual `fo_robco_2d_portrait_ani` (hero/HUD slots) and `fo_robco_2d_portrait_static` (list/small/cached slots) from [fo_robco_portrait_2d.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_2d.gui); reserve `fo_robco_2d_portrait` (with its internal button) strictly for standalone Stage 1 Event dossiers ([fo_robco_character_dossier.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_character_dossier.gui)).

### 2. Active Stage 2 Coverage & Remaining Standalone Slots
- **Covered Automatically via [z_fo_character_frames.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/z_fo_character_frames.gui)** (overrides only `character_frame_{big,medium,small}` without copying `shared/cards.gui`):
  - `character_frame_big` (`216×256`, `0.84:1`) & `character_frame_medium` (`108×128`, `0.84:1`, incl. `left_panel.gui` top-left HUD ruler): animated `fo_robco_2d_portrait_ani` (subtle torso breath + irregular blink + full layers).
  - `character_frame_small` (`64×76`, `0.84:1`, incl. Cabinet lists, Dynasty/Character lists, Consort/Character tooltips, event feed notifications, Context menus): static `fo_robco_2d_portrait_static` (full 12-layer variety + deceased `alpha = 0.72`, **zero** animation loops).
  - `allow_outside = yes` is preserved on all three frames so `character_ribbon_1..3`, estate/religious badges, and `left_panel.gui` regency overlays render unclipped.
- **Remaining Standalone Full-Body Hero Slots (Not Inside `character_frame_*`)**:
  - `character_lateralview.gui:1487` (`portrait_standard_full_body_center_button`, overridden to `250×220` = `1.14:1`) and the Country/Foreign Ruler overview header (`foreign_country_lateralview.gui`) instantiate `portrait_standard_full_body_center_button` directly rather than via `character_frame_*`. Wire these in follow-up view skins using the exact same sibling-overlay pattern (reusing `fo_robco_portrait_wide_ani` from [fo_robco_portrait_wrappers.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_robco_portrait_wrappers.gui) as a sibling `widget`, never inside `portraitbuttongfx`).

### 3. Direct Bypasses, Engine Quirks & Edge Cases
- **Files Bypassing `character_frame_*` (`portrait_texture =` Hardcoded)**:
  1. `messages.gui:2064` (`[Character.GetAnimatedPortrait('full_torso', 'camera_torso_right', ...)]`)
  2. `end_game_view.gui:1034` (`[Character.GetAnimatedPortrait('full_torso', 'camera_torso_right', ...)]`)
  3. `multiplayer_lobby.gui:1327, 1354` — uses **`PortraitAssetItem.GetPreviewPortrait(...)`** (no `Character` datacontext! Do NOT assume `[Character.Self]` exists if touching MP lobby character preview!).
- **State & Visual Quirks**:
  - **Deceased (`Not(Character.IsAlive)`)**: `z_fo_character_frames.gui` darkens the CRT bezel (`color_black_texture`, `alpha = 0.35`); `fo_robco_2d_portrait_ani` switches to a stationary `alpha = 0.72` branch, and `fo_robco_2d_portrait_static` uses `Select_float(Or(Not(Character.IsValid), Character.IsAlive), '(float)1.0', '(float)0.72')`.
  - **Regency Overlay & Role Ribbons**: `left_panel.gui:815` overlays a regent badge and `cards.gui:876–915` draws `character_ribbon_1..3` (ruler/regent/cabinet/army/navy/rebel). Keep `allow_outside = yes` on frames wrapping 2D portraits so badges aren't clipped by portrait `scissor = yes`.
  - **Mid-Campaign / Temporary Scope Safety**: Always pair `Character.MakeScope.GetVariable('fo_*').IsSet` with `.GetValue` comparisons, and provide deterministic non-variable fallbacks (`Character.HasArmy`, `Character.IsFemale`, `Character.GetAge`, culture/tag) so characters spawned before `on_game_start` render cleanly with zero `error.log` warnings.
