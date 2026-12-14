# Progress

L2 · A new educational application with maintained course content and runtime dependencies.

## 2026-12-14 · Baseline

Empty directory, no prior repository or handoff. Initialized local Git. Memorix bound after initialization. Confirmed read-only preinstalled Lean and Mathlib v4.30.0. User selected English. No app behavior verified at baseline.

## 2026-12-14 · Phase 0

已验证 · `npm run probe` ran on Lean 4.30.0 in the macOS worker. Two assignment links led to P and Q, each closed independently. The equality example emitted six successful trace entries through eq_self. With tracing disabled the list was empty. Three convergence applications unfolded with actual arguments and switched from < to ≤ after editing the definition. le_trans returned two premises, one conclusion and a universe-polymorphic signature. The successful probe observed a 2906 ms cold request and 5–75 ms subsequent requests.

已验证 · `node tests/phase0.mjs` ran in headless Chrome over loopback. Verified a correct proof, wrong numeral and sorry, including tactic offsets after an astral character. 3012 ms cold, 3 ms for each edit in this run. No visible learning interface yet.

The initial manual frontend lost per-command messages. Lean resets them at top level, so the bridge now accumulates them explicitly. Removing the large logarithm module avoided a cold-start memory limit during this probe. No Linux execution yet.
