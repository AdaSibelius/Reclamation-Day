# CLAUDE.md: Claude Code bootstrap
@AGENTS.md

The import above is the only one. Other docs load by the triggers in AGENTS.md section 1; adding imports here charges every turn for them.

## Routing
| situation | use |
|---|---|
| editing files covered by a scoped rule | `.claude/rules/` loads by path; edit with Edit/Write, since `sed` does not trigger it |
| broad search or "how does X work" | Explore subagent, returning conclusions only |
| more than one module, or unclear approach | plan mode first |
| seeing a change run | operator-launched via CrossOver: AGENTS.md section 9 |
| change matches a review trigger below | `critic-loop` skill |
| repeated procedure, 3rd time | propose a new `.claude/skills/<name>/SKILL.md` |
| new constraint for one area | new `.claude/rules/<area>.md` with `paths:`, not a line here |
| new mechanical constraint | new entry in `scripts/gate.json` |

## Review triggers
Reviews spend the operator's weekly quota. At most one automatic review per branch, when the work is otherwise ready to land.

| change | review |
|---|---|
| boundary, shared contract, or saved-data format | `critic-loop deep` |
| new feature, system, or screen; new batch of generated content; balance overhaul | `critic-loop` (light) |
| operator says review, polish, critique, make it good | `critic-loop` (light), or `deep` if they say deep or thorough |
| fix, refactor within a module, tweak to an existing screen, text, or number, docs, config | none; the gate covers it, and visual tweaks get a screenshot in the report |

If unsure between two rows, take the cheaper one and mention that a review is available.

## Hooks in force
| hook | effect | when it fires |
|---|---|---|
| `guard_git.py` | blocks commands that destroy uncommitted or shared work | follow the alternative in its message; do not rephrase the command to get past it |
| `stop_verify.py` | runs the fast gate when files changed; sends one failure back, then lets the turn end with a warning | fix the cause, or report under the loop breaker |

Edits to gate, hook, and critic files prompt the operator, because weakening them is invisible otherwise. Explain the reason in one plain sentence before such an edit.
