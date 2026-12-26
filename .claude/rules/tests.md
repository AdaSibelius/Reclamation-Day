---
paths:
  - "tests/**"
  - "tools/sim/**"
  - "tools/lib/sim-engine.ts"
  - "mod/in_game/common/tests/**"
---
# Balance Simulations & Observer Tests
- Name each test or invariant as the behavior it protects (e.g., `fo_test_scorched_no_instant_pileon`, `fo_test_scorched_resolves_by_2125`).
- State where a non-obvious balance threshold or expected range comes from in a short comment.
- One seed is an anecdote: assert balance invariants across Monte Carlo fixed-seed runs (`peaceful`, `baseline`, `chaotic`) and fail on instant pile-ons (`< 12` months), deadlocks (`> 25%` timeout), or unreachable endings.
- Keep `tools/sim/**` and `tools/lib/sim-engine.ts` pure (no `Math.random()` or `Date.now()`); `sim-is-pure` in `scripts/gate.json` enforces this.
- When reviewing live EU5 observe runs, parse `game.log`/`debug.log` with `npm run check:telemetry -- --file "<path>"` and `error.log` with `npm run check:errorlog -- --file "<path>"`.
