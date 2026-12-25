# Lean for All · MVP acceptance

The user confirmed the original brief on 2026-12-14 and selected English. All rows below are core. Verify using the running app, its real API and repeatable integration tests. Keep examples separate from editable exercises.

| Test | Core behavior and verification |
| --- | --- |
| A | Submit a correct proof, an invalid edit and an unfinished proof. Lean supplies diagnostics. A placeholder including sorry must never earn completion. |
| B | Prove P ∧ Q from hp and hq with constructor and two exact steps. Inspect before and after goals, local hypotheses, focus and solved branches. Select code ↔ node, edit and rebuild. Test stepping, replay, pan, zoom and collapse. Use a transition view where lineage is ambiguous. |
| C | Play the verified simp bomb for 0 + (x * 1) + (0 * y) + 0 = x. Show solved if Lean closes a goal. Only display actual rewrites in detailed mode. Also animate rw, constructor, exact, intro and apply. Provide generic state changes elsewhere. Test pause, replay and reduced motion. |
| D | Select ConvergesTo s a, t 0 and the pointwise product, inspect traditional notation, actual quantified definition and Lean source. Edit the definition and check the change. Test nested local and collective expansion and folding on theorem, hypothesis and target without editing the source. Distinguish simplification. |
| E | Inspect le_trans in the current environment. Verify signature, meaning, hypotheses, conclusion, usage, available source and linked theorems. Distinguish implication, definition or proof dependencies, semantic neighbors and teaching suggestions. |
| F | Read, edit, check, navigate tree and animation, translate, explore and solve within one English website. Verify all 13 sections in MIL chapters 1–3, code and progress after reload, course credit, syntax highlighting, math layout, light/dark and desktop interaction. |
| G | Exercise invalid syntax, unfinished and failed tactics, offline service, timeout, unsupported expression/tactic, missing trace and rapid successive edits. Keep drafts, explain failures and ignore stale results. |
| Ops | Verify local launch, fixed versions, bounded worker lifetime and resources, restricted process, network and file access. Deliver source, launch, tests, deployment guidance, decisions and known limits. No public code runner without dedicated isolation. |

## Scope

No browser or VS Code extension, automatic proof generation, paid AI dependency, general IDE or full Mathlib curriculum. No claim of full search by context or exhaustive graph. Extra tactic metaphors beyond the six, automated explanations and intelligent recommendations are future work. No invented data. Author-provided examples must be distinguishable from user execution.
