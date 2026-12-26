# ARCHITECTURE.md: boundaries, flow, invariants

Doc contract (checked by the gate):
- Record what stays true when files are added: boundaries, flows, reasons.
- Leave out file lists, line counts, export lists, version history, and status; they go stale and `git ls-files` or search answers them live.
- Name directories and at most one entry point per boundary.
- Edit in place. Delete a row when it stops being true.

## 1. Boundaries
| boundary | directory | owns | may import | must not know about | entry point |
|---|---|---|---|---|---|
| mod-boot | `mod/loading_screen/` | early-boot defines (`2102.10.23`), fonts, text formatting, global tooltip chrome | nothing | `in_game` gameplay scripts | `mod/.metadata/metadata.json` |
| mod-menu | `mod/main_menu/` | bookmarks, scenarios, `setup/2102/` campaign state, English `.yml` localization | `mod-boot` | `tools/` | `mod/main_menu/common/bookmarks/00_bookmarks.txt` |
| mod-game | `mod/in_game/` | additive `fo_*` gameplay (`common/`, `events/`, `setup/countries/`), `map_data/`, GUI skins (`gui/`, `gfx/`), observer tests | `mod-boot`, `mod-menu` | `tools/` | `mod/in_game/common/` |
| blueprints | `docs/` | declarative map blueprint (`map-blueprint.json`), canonical ID registry (`registry-map.md`), lore cache (`lore/`), UI specs | nothing | code | `docs/map-blueprint.json` |
| tooling | `tools/` | deterministic validators (`check-*.ts`), map compiler, procedural `.dds` UI generators, log/telemetry parsers, optional Ollama helpers | `docs/`, `mod/` (read/compile) | runtime EU5 process | `scripts/verify.py` |
| sim | `tools/sim/` | headless Monte Carlo balance scenarios (`tools/lib/sim-engine.ts`) parsing live `mod/` scripts | `mod/` (read-only), `tools/lib/sim-engine.ts` | `Math.random()`, `Date.now()`, UI | `tools/sim-balance.ts` |

Enforced by `scripts/gate.json` and `tools/check-boundaries.ts`. A new boundary needs a row here and a matching rule in the same commit.

## 2. State and data flow
```text
docs/map-blueprint.json -> tools/build-map.ts -> mod/main_menu/setup/2102/ + mod/in_game/setup/countries/ + replace/ loc
tools/build-*-ui.ts + slice_portrait_sheet.py -> mod/*/gfx/interface/fo_ui/ + fo_portraits/ (.dds)
mod/ -> EU5 1.4.10 engine (CrossOver) -> logs/{error,gui,game}.log -> tools/check-errorlog.ts + parse-telemetry.ts
mod/in_game/common/ + events/ -> tools/sim-balance.ts (seeded) -> tests/artifacts/balance-sim.md
```

| question | answer |
|---|---|
| map source of truth | `docs/map-blueprint.json`; compiled deterministically via `npm run build:map` and previewed via `npm run map:preview` |
| ID source of truth | `docs/registry-map.md` (cross-checked against `mod/` by `npm run check:refs`) |
| vanilla clearing | `mod/.metadata/metadata.json` (`game_custom_data.replace_paths`: `common/age`, `common/situations`, `common/advances`, `common/diseases`, `common/institution`, `events`) |
| vanilla overrides | registered in `tools/lib/override-files.ts` (`DOCUMENTED_OVERRIDE_FILES`) and summarized in section 5 |
| randomness in sim | seeded PRNG passed into `tools/lib/sim-engine.ts`; no `Math.random()` or wall clock |

## 3. Invariants
An invariant without a reason gets broken by the next agent; one without enforcement gets broken quietly.

| id | invariant | why | enforced by |
|---|---|---|---|
| I1 | vanilla heightmap and `locations.png` are never replaced | preserves EU5 continental geography and avoids map corruption | `mod/in_game/map_data/` review + `mod/.metadata/metadata.json` |
| I2 | dual-parser UTF-8 BOM contract (`setup/<bookmark>/*.txt` and `*.font` have NO BOM; all other `mod/**/*.{txt,gui,yml}` have a single UTF-8 BOM) | `pdx_persistent_reader` rejects BOM in setup; `lexer` / `pdx_gui_factory` require single BOM elsewhere | `tools/check-boundaries.ts` |
| I3 | all custom IDs, event namespaces, and loc keys use `fo_` or registered 3-letter uppercase country tags (except `DOCUMENTED_OVERRIDE_FILES` and `N*` defines) | prevents silent collisions with vanilla EU5 definitions | `tools/check-boundaries.ts` + `tools/check-refs.ts` |
| I4 | every `own_control_core` tile has a Fallout localization name in `main_menu/localization/english/replace/` | prevents vanilla European/Indigenous names leaking onto reclaimed wasteland | `tools/check-refs.ts` |
| I5 | balance simulator is pure and deterministic from fixed seeds | lets balance changes compare cleanly across `peaceful`, `baseline`, and `chaotic` regimes | gate boundary `sim-is-pure` + `npm run sim:balance` |
| I6 | vanilla GUI replacements stay modular shells delegating to `fo_*.gui` companions and preserving externally referenced vanilla types/templates | unskinned vanilla views and tooltips crash or lose bindings if shared types vanish | `tools/check-boundaries.ts` + `eu5-gui-modding` skill |

## 4. Adding a feature
1. Check `docs/registry-map.md` and `mod/` for existing IDs, modifiers, or templates to reuse.
2. Map or faction territory change: edit `docs/map-blueprint.json`, run `npm run build:map` and `npm run map:preview`.
3. Gameplay mechanic: add additive `fo_*.txt` under `mod/in_game/common/` or `mod/in_game/events/` and `fo_*_l_english.yml` under `mod/main_menu/localization/english/`.
4. GUI skin: follow `.agents/skills/eu5-gui-modding/SKILL.md`; prefer `z_fo_*.gui` template overrides or thin `fo_paper_lateralview` shells, and register any vanilla override in `tools/lib/override-files.ts`.
5. Balance/Situation change: update `tools/sim/` and `mod/in_game/common/tests/fo_*_tests.txt`, then run `npm run sim:balance`.
6. Update `docs/registry-map.md` for new IDs, run `python3 scripts/verify.py --fast`, and prepare operator live-test steps (AGENTS.md section 9).

## 5. Decisions that look wrong but are deliberate
| decision | reason | revisit when |
|---|---|---|
| sibling-overlay 2D portraits (`z_fo_character_frames.gui`) leaving `shared/portraits.gui` untouched | replacing `portraitbuttongfx` breaks native clicks/tooltips and crashes `1.4.10` portrait widgets; an `alwaystransparent = yes` sibling overlay renders 2D Vault-Tec rigs cleanly | Paradox exposes native 2D portrait hooks |
| stationary 2D portrait heads (no GUI rotation) | Jomini GUI lacks widget rotation; vertical torso breathing + blinking + headgear layers provide life without distortion | engine adds GUI rotation |
| RobCo green CRT reserved strictly for Events and recessed portrait apertures; all other lateral views use warm-paper diegetic themes (`fo_paper_*`) | full-screen green CRT across dense strategy tables causes eye strain; mid-century paper dossiers (Ledger, Survey, Poseidon/Med-Tek, Waybill, Blueline, West Tek, Army Clipboard, Whitespring Pouch, Census Card, Slocum's Outliner, Broadsheet Situations) keep legibility high | operator changes visual direction (`D7`) |
| `replace_paths` clears `common/institution` alongside `common/age` | vanilla institutions hold pointers to deleted vanilla ages and crash on load unless replaced by `fo_institutions.txt` | never (engine requirement) |
| `events` in `replace_paths` is non-recursive | EU5 only clears top-level `events/`; subfolder vanilla events are untouched unless explicitly overridden | Paradox changes `replace_paths` recursion |
| Companies (`HRW`, `RBC`, `VTC`, `BLR`, `OMY`) use `country_type = building` | reuses EU5 extraterritorial banking mechanics for pre-war corporations while keeping `"Board of "` naming via `country_name_construction.txt` | EU5 adds dedicated corporation entity type |
| Poseidon flatmap renders contours/grid/TI analytically in `fo_poseidon_flatmap.fxh` + `terra_incognita.shader` and overrides `MapNamesFonts/` TTFs | zero extra VRAM textures vs `22–134 MB` static DDS, avoids `SampleNoTile` scrambling grid lines, removes vanilla TI galleon/sea serpent without touching `89.5 MB` `terra_incognita.dds`, and guarantees `NotoSansMono_Condensed` even when `eu5.exe` falls back to hardcoded `MapFont` (UI uses `fonts/CormorantGaramond/`, unaffected) | Paradox exposes scriptable flatmap/map-font hooks |
