# GEMINI.md: Antigravity-specific notes

`AGENTS.md` is loaded automatically alongside this file and holds all shared engineering, git, gate, and approval rules. Do not duplicate them here.

## Antigravity Execution Notes
- **Scoped rules & critics**: Antigravity does not auto-load `.claude/rules/*.md` on edit. Before editing files under `mod/`, `tools/`, or `tests/`, read the matching `.claude/rules/*.md` file (per `AGENTS.md` section 10). For reviews, follow `.claude/skills/critic-loop/SKILL.md` using fresh-context subagents.
- **Sandbox bypass (`BypassSandbox: true`)**: Required for accessing CrossOver EU5 install/log paths (wrap paths with spaces/parentheses in double quotes), local Ollama (`http://localhost:11434`), `npm run map:preview`, and `git push` / `python3 scripts/land.py` when network or `.git` ref writes require it.
- **EU5 GUI skill**: When editing `mod/**/*.gui` or diagnosing EU5 startup/UI issues, load `.agents/skills/eu5-gui-modding/SKILL.md`.
