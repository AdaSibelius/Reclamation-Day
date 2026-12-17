# Developer & Engine Notes — EU5 `1.4.10` (*Reclamation Day*)

> **Purpose**: Concise AI/developer field notes capturing non-obvious Paradox Jomini / EU5 `1.4.10` engine behaviors, non-portrait art/flag recipes, smoke-test console IDs, and Git binary-push flags discovered during Tier 1–3 development.

---

## 1. EU5 `1.4.10` Engine, GUI & Script Quirks
1. **Non-Recursive `replace_paths` on `events`**:
   - Adding `"events"` under `game_custom_data.replace_paths` in [metadata.json](file:///Users/emmett/Desktop/EU5%20Fallout/mod/.metadata/metadata.json) clears **only** top-level `events/*.txt`. Vanilla subfolders (`events/expeditions/`, `events/character/`, `events/government/`, etc.) remain active until explicitly listed for Tier 4 cleanup.
2. **No GUI `rotation` or `pivot` Animation**:
   - Jomini `state = { ... }` animations in `.gui` only animate `position`, `size`, `alpha`, `scale`, `frame`, and `color`. Do **not** attempt rotated heads, needles, or tilted overlays in `.gui`.
3. **Event `Location` Telemetry Resolution**:
   - `EventWindow` does not expose a universal `EventWindow.GetLocation`. In [fo_pipboy_left_column.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/fo_pipboy_left_column.gui), telemetry resolves in priority order:
     1. `Player.MakeScope.GetVariable('fo_event_location').GetLocation`
     2. `Player.MakeScope.GetVariable('target_location').GetLocation`
     3. `EventWindow.GetHolySite.GetLocation`
     4. `EventWindow.GetWorkOfArt.GetLocation`
     5. `EventWindow.GetFirstCharacter.GetLocation`
     6. Fallback string `LOC: CORRUPTED` / `CTRL: CORRUPTED` / `PROX: CORRUPTED` / `UNREST: CORRUPTED`
   - Any new Fallout event expecting guaranteed regional telemetry should set `fo_event_location` on the country scope in `immediate = { ... }`.
4. **Additive `on_action` Merging**:
   - Never register a duplicate top-level `effect = { ... }` on shared vanilla pulses (`on_game_start`, `on_character_birth`, `on_character_created`, `yearly_country_pulse`). Always append a child `on_actions = { fo_... }` hook (pattern in [fo_portrait_dna_on_actions.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/common/on_action/fo_portrait_dna_on_actions.txt)).
   - **Square brackets in loc text**: `[...]` in any `.yml` value is parsed as a data-system call (e.g. `[PLACEHOLDER]` logs `Could not find data system function` + `Data error in loc string`). Use `(...)` for literal marker text.
5. **Dual-Parser UTF-8 BOM Rules**:
   - **Single leading BOM (`0xEF 0xBB 0xBF`) REQUIRED**: `mod/**/*.gui`, `mod/in_game/**/*.txt`, `mod/main_menu/common/**/*.txt`, and all `*.yml`. (A duplicate BOM `efbbbfefbbbf` breaks GUI parsing and fails `npm run check:boundaries`; note that `write_file` does not reliably prepend a BOM on newly created `.gui` files—verify `efbbbf` before `npm run verify`.)
   - **NO BOM ALLOWED**: `mod/main_menu/setup/2102/*.txt` (`pdx_persistent_reader`) and `mod/loading_screen/fonts/*.font`.
6. **Never Mutate `portraitbuttongfx` (`shared/portraits.gui`) Globally**:
   - Replacing `shared/portraits.gui` without `portrait_texture` hangs EU5 at 94%, invoking nested wrapper types from `portrait_*_button` hangs `--guivalidation` at 96–98%, and stacking multiple `.dds` `icon`s directly inside `portraitbuttongfx` triggers a `C0000005` crash in `FrontendInterfaceIdler` at 99%.
   - Always leave vanilla `shared/portraits.gui` untouched and render 2D layered portraits as an `alwaystransparent = yes` **sibling `widget`** above the vanilla portrait button inside the enclosing frame/view (see [z_fo_character_frames.gui](file:///Users/emmett/Desktop/EU5%20Fallout/mod/in_game/gui/z_fo_character_frames.gui) and [PORTRAIT_PIPELINE.md](file:///Users/emmett/Desktop/EU5%20Fallout/tools/PORTRAIT_PIPELINE.md)).
7. **Context-Menu Widget Recursion & Static/Animated Split**:
   - `CharacterContextMenu` renders `character_frame_small`. Never embed an internal `button` with `contextmenu_widget = { CharacterContextMenu = {} }` inside any shared portrait widget (even with `visible = no`, Jomini still expands it). Use pure visual `fo_robco_2d_portrait_ani` (hero/HUD) and `fo_robco_2d_portrait_static` (lists/small frames, zero animation loops), keeping `fo_robco_2d_portrait` strictly for standalone Event dossiers.

---

## 2. Non-Portrait Art & Custom Flag Recipes
Generated deterministically via [build-custom-art.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/build-custom-art.ts) and [image-codec.ts](file:///Users/emmett/Desktop/EU5%20Fallout/tools/lib/image-codec.ts) (`32-bit` uncompressed BGRA `.dds`):

- **Panoramic Event Cards (`~2.45:1` / `560×228` in-UI)**:
  - Authored as monochrome `#18FF62` vector linework on `#000000` so artwork blends seamlessly into the borderless `#050C07` CRT screen ([UI_THEME_CRT.md](file:///Users/emmett/Desktop/EU5%20Fallout/docs/UI_THEME_CRT.md)).
  - Output path: `mod/main_menu/gfx/interface/illustrations/fo_events/fo_<name>.dds`.
- **Custom Faction Flags (Coat of Arms Pilot)**:
  - Texture output: `mod/main_menu/gfx/coat_of_arms/textured_emblems/fo_flag_<tag>.dds`.
  - Register in [fo_coat_of_arms.txt](file:///Users/emmett/Desktop/EU5%20Fallout/mod/main_menu/common/coat_of_arms/coat_of_arms/fo_coat_of_arms.txt):
    ```paradox
    RPD = {
    	pattern = "pattern_solid.dds"
    	color1 = rgb { 24 42 86 }
    	color2 = "white"
    	textured_emblem = {
    		texture = "fo_flag_rpd.dds"
    		instance = { position = { 0.5 0.5 } scale = { 1.0 1.0 } }
    	}
    }
    ```

---

## 3. Live Smoke Testing, Log Paths & Git Binary Pushes
- **Console Smoke-Test Event IDs**:
  - `event fo_scorched.1`–`.5` — Fallout event framing, custom panoramic art, `#B8FFCE` concept tints, and `QUEST UPDATE` tooltips.
  - `event fo_vault.3` — Vault 96 chain entry (no `trigger` block, console-safe); `.3`b sets `fo_v96_bay_86` and leads to `.4` → `.5`. Fired directly, `.4` falls back to the gene-bank branch.
  - `event dynastic.17` — Single ruler dossier portrait + `#fo_phosphor_white` / `#fo_phosphor_role_base` nameplate check.
  - `event dynastic.5` — Dual portrait framing (`ruler` + spawned female `young_female`), exercising `on_character_created` portrait DNA + female `bob` layering.
- **CrossOver EU5 `1.4.10` Log & Crash Forensics**:
  - `error.log`: `/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/logs/error.log`
  - `gui.log`: same folder (`gui.log`) — check for `Missing file`, `Failed parsing localized text`, `not a valid widget`, and `[pdx_gui_validation.cpp:40]`. If `gui.log` truncates mid-line (~12 KB) after `overrides previous definition` and `error.log` stalls at `Key: ranching`, EU5's `--guivalidation` thread is deadlocked.
  - `crashes/`: same parent folder (`crashes/<latest>/exception.txt` + `meta.yml`) — reveals exact `Idler_1`, launch arguments, and faulting address to separate GUI-induced CTDs from unrelated CrossOver/DX12 crashes.
  - CLI summarizer (`BypassSandbox: true`):
    `npm run check:errorlog -- --file "/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/logs/error.log"`
- **Observer Mode & Balance Telemetry**:
  - `mod/in_game/common/tests/fo_scorched_tests.txt` runs automatically in `-debug_mode` observer sessions (`observe`), emitting `[TEST_NAME]` pass/fail assertions without touching Situation pulse effects.
  - Parse `game.log` or `debug.log` after an `observe` run (`BypassSandbox: true`):
    `npm run check:telemetry -- --file "/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/logs/game.log"`
  - Before adding any `[FO_TELEMETRY]` lines to `on_monthly` / `on_yearly` effects, test EU5 `1.4.10`'s live log effect via console (`effect debug_log = "[FO_TELEMETRY] ping"`) and confirm zero `error.log` errors and where it lands (`debug.log` vs `game.log`).
- **Large Binary `.dds` Git Pushes (`BypassSandbox: true`)**:
  ```bash
  git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push origin main
  ```
