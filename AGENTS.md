# AGENTS.md: engineering rules for every agent and tool

project: Reclamation Day (EU5 Fallout) | purpose: Fallout total conversion mod for Europa Universalis V (v1.4.10) | stack: Clausewitz/Jomini mod scripts (.txt, .gui, .yml) + TypeScript/Python verification & asset tools
run: `operator-launched: Steam (EU5) via CrossOver; install at "/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game"; logs at "/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/users/crossover/Documents/Paradox Interactive/Europa Universalis V/logs/"` | fast gate: `python3 scripts/verify.py --fast` | full gate: `python3 scripts/verify.py` | gate config: `scripts/gate.json`

The gate enforces file size, import/script boundaries, BOM and `fo_` namespace rules, cross-references, doc budgets, types, and balance simulations. Those rules live in `scripts/gate.json` and `tools/check-*.ts`, not here; read failure output for the reason and fix. Use the fast tier while working; the full tier (including `npm run sim:balance`) runs at landing and before any push to main.

## 1. On-demand docs
Do not load these at session start; each costs context on every turn.

| file | holds | read when | update when |
|---|---|---|---|
| `docs/STATE.md` | current focus, open problems, awaiting operator checks, next step | resuming work, "what's next", planning | last commit before landing; overwrite, do not append (git log is the history) |
| `docs/ROADMAP.md` | ordered phases with exit criteria | choosing or scoping a phase | phase finished or operator changes priorities |
| `docs/DESIGN_INTENT.md` | locked creative and product decisions (`D1`–`D8`) | work changes anything the user sees, reads, hears, or plays | only after operator approval |
| `ARCHITECTURE.md` | boundaries, data flow, override policy, invariants, feature recipe | adding a module, crossing a boundary, adding a vanilla override | a boundary, override, invariant, or flow changes |
| `docs/registry-map.md` | canonical index of `fo_*` IDs, 3-letter tags, UI assets, and tools | before creating any tag, modifier, event, situation, or UI asset | any new `fo_*` ID, tag, or tool is added |

Task-specific UI/mod references (load only when working in that area): `docs/UI_THEME_CRT.md`, `docs/UI_THEME_PIPBOY.md`, `tools/PORTRAIT_PIPELINE.md`, `docs/DEV_NOTES.md`, `docs/map-blueprint.json`, `docs/FLAVOR_TEXT_BRIEF.md`.

If a doc and the code disagree, trust the code and fix the doc in the same commit.

## 2. Before editing
1. `git status` and `git branch --show-current`. Uncommitted changes you did not make belong to another agent: leave them and work in your own worktree (section 7).
2. Search `docs/registry-map.md` and existing files before creating a tag, modifier, scripted effect, culture, religion, good, event, IO, situation, localization key, or helper. Extend it when the meaning matches; duplicated logic drifts and the operator cannot see it.
3. For work spanning more than one module, state in at most 5 lines: modules touched, what is reused, override/saved-data impact, how it will be proven. Then proceed without waiting, unless section 6 applies.

## 3. Modularity
- One responsibility per file, one owner per piece of state. If describing a file needs "and", split it.
- Additive-first in `mod/`: prefer `fo_*.txt` and `z_fo_*.gui` over copying vanilla files; register any mandatory vanilla override or `replace_paths` entry in `ARCHITECTURE.md` and `tools/lib/override-files.ts`.
- Validate external data (blueprints, wiki lore, EU5 logs, model output) once at the edge; trust types inside.
- When the gate reports a file over its limit, extract a cohesive responsibility. Do not split by line count or compress formatting; that hides the problem.
- Change the smallest surface that solves the task. Leave unrelated cleanup as a one-line note in `docs/STATE.md`.
- Not in the codebase: speculative options, unused code, wrappers with one caller, comments restating code, stubs presented as finished, catch blocks that hide errors, silent fallbacks to fake data.
- New dependency: only if it replaces substantial code, is maintained, and its license fits. Name it in the report.

## 4. Tests
- A test proves behavior the operator would notice breaking. Check it: break the code under test and the test should fail.
- Expected values come from the spec, hand calculation, or an invariant. Values copied from current output only prove the code does what it does.
- Bug fix: reproduce with a failing test or check first, then fix.
- A red test means the code or the spec is wrong. Change an expectation only when the intended behavior changed, and say so in the commit message.
- Mock only process edges (network, clock, filesystem). Mocking the unit under test proves nothing.
- Prefer invariants and seeded Monte Carlo simulations (`npm run sim:balance`, `mod/in_game/common/tests/`) over snapshots for emergent systems.
- Tests are deterministic: fixed seeds, no sleeps, no live network.

## 5. Loop breaker
Same failure means same gate stage and same root error, even if the line moved.

| occurrence | action |
|---|---|
| 1st | read the full error and failing path, state one hypothesis, fix |
| 2nd | discard the first hypothesis, add evidence (log, minimal repro, bisect), try a different cause |
| 3rd | stop editing, revert to the last passing commit, report |

Report format: `Escalation: <problem> | tried: <1>, <2> | evidence: <what is known> | options: <A>, <B> | recommend: <one>`
Past two attempts, extra patches usually add damage. Never clear a failure by loosening the gate, skipping a test, or suppressing a type error.

## 6. Operator approval gate
Ask first, because these are taste or hard to undo:
- new or renamed characters, factions, lore, tone, art direction, government theming, map border restructures, Situation mechanics, screen layout
- anything contradicting `docs/DESIGN_INTENT.md`
- starting a new roadmap phase
- deleting user data or breaking existing saves
- publishing, deploying, spending money, contacting anyone

Ask as: 2-3 options, one line of consequence each, one recommendation. Show a mockup or sample when the choice is visual. Continue on unaffected work while waiting.
Everything else proceeds without asking.

## 7. Git and multi-agent coordination
| topic | rule |
|---|---|
| isolation | one agent per working tree; `git worktree add ../EU5-Fallout-<agent> -b <agent>/<topic>`; prefixes `claude/`, `agy/` |
| who is active | `git worktree list` and `git branch -a --no-merged main`; if another branch touches the same module, pick other work or tell the operator |
| commit | each unit that passes the fast gate; conventional message stating behavior and reason |
| push | the topic branch at end of session, so the other agent can see it |
| land | when required review passed and no approval is pending; `python3 scripts/land.py` |
| ownership | edit, revert, and delete only your own branches and uncommitted changes |

Landing: update `docs/STATE.md` (and `docs/registry-map.md` for new IDs), commit, run `python3 scripts/land.py` from the topic checkout. It merges main in, runs the full gate, advances main without rewriting history, deletes the branch, and works with or without a remote. If it stops, do what its message says and run it again; do not finish the steps by hand.
Afterwards this checkout is on main or detached at it. Start the next task with `git switch -c <agent>/<topic>`; remove a worktree only from a session running elsewhere.

## 8. Local models (optional)
- Suitable: high-volume text or fixtures with a schema validator (`.yml` flavor text, character/dynasty name lists, filler records) grounded in `docs/lore/` (`npm run fetch:lore`), using Ollama (`http://localhost:11434/v1/chat/completions`, `npm run generate:content`).
- Unsuitable: planning, code, tests, review, balance judgment, canon-sensitive writing. Small models return plausible but wrong critique that costs more to check than it saves.
- Validate every record by schema, sample 10 by reading, discard invalid ones. After one failed retry, or if Ollama is not running, write the content directly and mention it.

## 9. Done means
Fast gate passes (full gate when landing), behavior observed running rather than inferred from code, work committed, docs in section 1 current, processes you started stopped.

Since EU5 runs via CrossOver (operator-launched):
1. Prove what you can without it: gate, `npm run sim:balance`, syntax and reference checks, and `npm run check:errorlog` / `npm run check:telemetry` on logs from the last operator run.
2. Give the operator at most 5 numbered steps, each with its expected result, and the log (`error.log`, `gui.log`, `game.log`) or screenshot to send back. Batch checks from several changes into one session.
3. Record them in `docs/STATE.md` `awaiting_operator` and report "built, not yet seen running". Never describe an unobserved result as observed.
4. Continue: this does not block landing or other work, except for changes to save formats, which wait for the operator's result.

## 10. Tools other than Claude Code
Before editing a file, read any `.claude/rules/*.md` whose `paths:` matches it. For review, follow `.claude/skills/critic-loop/SKILL.md`, light mode unless the change is high-stakes, giving each critic file in `.claude/agents/` to a fresh-context agent.
