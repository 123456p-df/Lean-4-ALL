# Animated proof and course score

[Open the local course](http://127.0.0.1:4187/) · [Acceptance](../SPEC.md#animated-proof-and-course-score-acceptance) · [Run locally](../README.md)

**已验证（非核心未验证 0 项）** · The final `npm run verify` exited 0. It ran the TypeScript and production build, real Lean probe and browser smoke test, 31 Node tests, macOS worker isolation comparison, 182 reader blocks, all 77 starters and solutions, and the four interactive browser suites. All 13 guided completions were restored. A separate HTTP check returned `proved` with the actual witness and its bound occurrence on port 4187.

### Recorded in the local preview

- [Witness substitution · 9.2 seconds](replay/use-3.mp4) and [progressive proof tree · 7.3 seconds](replay/proof-tree.mp4). Both recordings show real Next clicks in Chrome on port 4187. The recording check confirmed the initial node, both final branches, the numeral landing in the formula and the successful outcome.
- [Witness in motion](replay/substitution.png) · [Closed branch and remaining sibling](replay/branch.png) · [Error explanation](replay/feedback.png) · [Score after two levels](replay/score.png) · [Mobile view](replay/mobile.png)

## Hands-on checks

| Core item | What to try | What the tests check |
| --- | --- | --- |
| Proof tree | Open the example in 3.4 and click Next three times. | Only the initial goal is present at the start. The first action draws two edges. The next two actions close P and Q in order. Previous and Replay restore earlier states. |
| Tactic motion | Open 3.2 → Example → Animation. Step through `use 3`, pause during substitution and continue. | The numeral moves from the witness chip to the measured position of the bound variable. The binder disappears on its own step. The result distinguishes a closed goal, an open condition and a closed goal with an open sibling. The witness and condition come from Lean. A shadowing variable stays untouched. |
| Error explanations | In 3.4 replace the final `exact hq` with `exact hp`. Select the line number and expand Lean message. | The explanation compares P with Q and identifies `hq`. The editor focuses the offending line. Further checks cover wrong witness types and values, unknown names, syntax, failed rewrites, equality, introduction, assumptions, constructors, simplification, numerals, unsolved goals and placeholders. Unknown errors show the original text. |
| Score | Solve two original exercises and view Score. Rerun the first one and reload. | The sum is based on each first verified solution. Examples, altered statements and placeholders give no credit. Tests cover the six-second threshold, the five-minute floor, saved completion without a timer, tab handoff and overlapping submissions in different tabs. |

## Evidence and limits

The production browser test uses real HTTP responses from an isolated Lean 4.30.0 worker. The cross-tab case drives visibility events explicitly because headless Chrome can keep two tabs visible together. It uses shared browser storage and real checks. At 390 × 844 the reduced-motion case steps through all five witness states, preserves the tree controls and fits the score panel in the viewport.

The independent source review identified an incorrect message for a solved branch with open siblings, competing writes to the completion ledger, and stale time after returning to a tab. The fixes use the focused goal's assignment links, a separate score record per level and the latest elapsed time when resuming. The browser suite reproduces these cases.

The course runs locally. Course data is stored per browser profile and origin. Drafts and completion on 4186 stay available there. Clock readings include time spent thinking while an exercise is visible. Detailed explanations cover recognized Lean messages. Unsupported tactics and uncertain assignment data retain the actual proof states. The score is a personal progress record, with no external leaderboard. Memorix was unavailable during this update.
