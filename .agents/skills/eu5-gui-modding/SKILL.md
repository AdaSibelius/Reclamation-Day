---
name: eu5-gui-modding
description: >-
  Runbook and engine guardrails for Europa Universalis V (1.4.10) Jomini .gui
  modding, 2D layered Vault-Tec portraits, CrossOver live log/crash forensics,
  and --guivalidation hang triage. Use when authoring or editing mod/**/*.gui
  files, adding portrait overlays/skins, or diagnosing EU5 startup hangs,
  crashes, or gui.log warnings.
---

# EU5 1.4.10 GUI Modding & Portrait Runbook

Follow these field-proven rules whenever modifying `mod/**/*.gui` or debugging EU5 `1.4.10` UI issues in *Reclamation Day*.

## 1. Non-Negotiable Engine Guardrails

1. **Never Override `shared/portraits.gui` or Mutate `portraitbuttongfx` Globally**:
   - Replacing `shared/portraits.gui` without `portrait_texture` hangs EU5 at **94%**.
   - Injecting nested custom wrapper types into `portrait_*_button` hangs `--guivalidation` (`pdx_gui_validation.cpp`) at **96–98%**.
   - Stacking multiple `.dds` `icon`s directly inside `portraitbuttongfx` passes validation but triggers a native `C0000005` (`EXCEPTION_ACCESS_VIOLATION`) in `FrontendInterfaceIdler` at **99%**.
   - **Correct Pattern (Sibling Overlay)**: Leave vanilla `shared/portraits.gui` 100% untouched. Layer an `alwaystransparent = yes` visual `widget` (opaque `#050C07` `fo_robco_crt_aperture_bg.dds` + 2D layers) as a **sibling** on top of the untouched vanilla `portrait_*_button` inside the enclosing frame or view (see [z_fo_character_frames.gui](../../../mod/in_game/gui/z_fo_character_frames.gui)). Mouse clicks, right-clicks, hover highlights, tooltips, and context menus pass straight through natively.
2. **Never Embed `CharacterContextMenu` or `Character_tooltip` Inside Shared Portrait Rigs**:
   - `CharacterContextMenu` renders `character_frame_small`, so embedding an interactive `button` with `contextmenu_widget = { CharacterContextMenu = {} }` inside a shared portrait widget creates an **infinite widget expansion cycle** (even if `visible = no`).
   - Keep `fo_robco_2d_portrait_ani` (animated hero slots) and `fo_robco_2d_portrait_static` (list/small/cached slots) **pure visual** (`alwaystransparent = yes`, zero internal `button`s). Reserve `fo_robco_2d_portrait` (with its internal button) strictly for standalone Event dossiers (`fo_robco_character_dossier.gui`).
3. **Static vs. Animated Portrait Split**:
   - Use `fo_robco_2d_portrait_ani` (subtle torso breathing + irregular eye blink) only on hero/HUD/event/ruler frames (`character_frame_big`, `character_frame_medium`, event dossiers).
   - Use `fo_robco_2d_portrait_static` (full clothes/hair/head/headgear layers + deceased `alpha = 0.72`, **zero** `state` loops) on `character_frame_small` and any scrollable list/cached/tooltip/context-menu slot.
4. **Single UTF-8 BOM on Every `.gui` File**:
   - File-creation tools (`write_file`) may omit the leading BOM on new `.gui` files. Always verify a single `0xEF 0xBB 0xBF` (`efbbbf`, never `efbbbfefbbbf`) before `npm run verify`:
     ```bash
     node -e 'const fs=require("fs"),p="mod/in_game/gui/<file>.gui"; let b=fs.readFileSync(p); if(!(b[0]===0xef&&b[1]===0xbb&&b[2]===0xbf)){b=Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),b]); fs.writeFileSync(p,b);} console.log(b.subarray(0,6).toString("hex"));'
     ```
5. **Additive `z_fo_*.gui` Overrides & Registration**:
   - Prefer minimal `z_fo_*.gui` files overriding only targeted types/templates rather than copying large vanilla `.gui` files (e.g., never copy all of `shared/cards.gui`).
   - Register every new override in `tools/check-boundaries.ts` (`DOCUMENTED_OVERRIDE_FILES`), `ARCHITECTURE.md` §2, and `docs/registry-map.md` §5.
   - Keep every `.gui` file `<= 250` lines (hard fail at `300`) and avoid `[WORD]` in `raw_text` or `.yml` values.

## 2. Live Hang & Crash Forensics (CrossOver EU5 `1.4.10`)

Logs live under:
`/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/`

Always inspect logs directly for the user (`BypassSandbox: true` for shell reads on CrossOver paths):

1. **Detecting a `--guivalidation` Hang (94–98% Stuck Load)**:
   - Check `logs/gui.log`: if it truncates mid-line right after `overrides previous definition` (~12 KB) and never logs `[pdx_gui_validation.cpp:40]`, while `logs/error.log` stops at `Key: ranching`, the `--guivalidation` background thread is deadlocked.
   - Check `logs/error.log` for `fo_robco|fo_2d|fo_paper|fo_ink|character_frame|Select_float|MakeScope`.
2. **Detecting a Native Crash (99% / Runtime CTD)**:
   - Check the newest folder in `crashes/` -> read `exception.txt` (exception code & faulting address) and `meta.yml` (`Idler_1`, `LaunchArguments`, memory stats).
   - Compare `exception.txt` address against older crash folders to separate a new GUI-induced crash from a pre-existing CrossOver/DX12 crash.
3. **Binary Bisect Discipline**:
   - Isolate unverified fixes on a dedicated `agy/<topic>` branch; never merge to `main` until live EU5 confirms clean boot and rendering.
   - Split the suspect delta in half per launch (e.g., shell vs. child widget, static vs. animated, direct icons vs. wrappers) rather than guessing single properties.

## 3. Verification Checklist

1. Confirm single UTF-8 BOM (`efbbbf`) and line count `<= 250` on every touched `.gui` file.
2. Run `npm run verify` and confirm **0 errors, 0 warnings** across `typecheck`, `check:syntax`, `check:boundaries`, and `check:refs`.
3. After live CrossOver EU5 confirmation, check `logs/gui.log` and `logs/error.log` for zero mod UI regressions, run `npm run sync:state -- --write`, update `STATE.md` / `ARCHITECTURE.md` / `docs/registry-map.md`, merge fast-forward into `main`, push, and prune the branch.
