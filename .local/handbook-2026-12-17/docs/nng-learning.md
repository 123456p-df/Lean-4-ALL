# NNG tutorials, rewriting, induction and the Handbook

This update keeps the 79 Natural Number Game levels, the 77 Mathematics in Lean levels and all existing Practice storage keys. Open the same `http://127.0.0.1:4191/` address in your usual profile to continue. The server and Lean worker run on this computer.

| Core check | Learner path | What to look for |
| --- | --- | --- |
| R1 | Search `NNG 2`, open the exercise and dismiss the preview. Continue to `NNG 3` and `NNG 4`. | The prompt explains `rw [h]`, matching direction and the reverse arrow before Hint. |
| R2 | In NNG 3 or 4 run `rw [← NNG.one_eq_succ_zero]`. On the same goal try `rw [NNG.two_eq_succ_one]` followed by another `rw` line. | The first proof matches and succeeds. In the second, the first tactic closes the goal. InfoView shows the closed state above the diagnostic for the redundant line. |
| R3 | Open 0.2 Addition. Select **Animation** while an induction tactic is active. Step forward or press Play. | The zero case, successor case and smaller hypothesis come from Lean. A rewrite that uses `ih` shows both recorded formulas. An unfinished or failed case remains visible. |
| R4 | In a fresh NNG profile look for `Nat.zero_add` before completing **Zero on the left**. Prove the exercise, reload and return to an earlier chapter section. Then open MIL 1.1. | The NNG result becomes available when earned and stays available after reload and backward navigation. MIL restores the full Handbook. |
| R5 | Refresh the original Practice address from an upgraded profile. | Existing drafts, awards, settings and lesson location remain available. |

Run `npm run verify:isolated` in the working copy. Then use `npm run test:nng-learning-live` against the installed local release. Dedicated fixtures exercise grouped and separate `case` proofs, reversed case order, partial and failed proofs, pause, stepping, keyboard entry and reduced motion. The 320 px scenarios check feedback order, replay controls and the Handbook drawer. The release upgrade checks load two historical clients at 4191, one from before NNG and one from before this Handbook change. Each resumes on the same address using its own isolated test profile.

The support catalogue is an aid to study. Lean still checks declarations students type themselves, and the existing four Chapter 0 automation exceptions still govern practice credit. Section rules follow the course sequence. A learner who jumps ahead can consult the written Hint and keep working. The detailed branch view follows the goals Lean links to zero and successor, including named cases, bullets and consecutive tactics. Tactics that work on both cases at once and other induction shapes use the ordinary before and after display when their effects cannot be attributed to one branch.

Linux and a fresh dependency installation are outside this local verification. Existing course dependencies are unchanged.

## Tutorials before practice

The previous course introduced several proof moves in a worked example before the exercise asked learners to use them. It had no standalone NNG tutorial levels. That made the first exercise an avoidable jump from watching a proof to writing one.

The new **Start tutorial** card appears before the example in NNG practice. It begins with a prediction and gives a reason for each answer. A correct prediction opens a separate, editable Lean proof. The learner can try, run and revise a proof, request a clue, and reveal the worked tutorial proof only by asking for it. The proof must keep its original proposition, pass Lean, and use the move named by the lesson before that lesson is marked complete.

There are 62 tutorial lessons and 72 short proof drills across the nine NNG sections. Every one of the 79 exercises points to a relevant tutorial, with later exercises allowed to revisit an earlier move. The catalogue checks that each named result is in the lesson or was established earlier. Each lesson has a distinct starter and completed proof checked by Lean 4.30.0. The learner can start, resume or repeat any lesson from the exercise card or **All tutorials**.

Tutorial progress has its own saved keys. Leaving or refreshing resumes the tutorial and preserves the exercise draft. Completing tutorial work does not award exercise points, consume the exercise timer, or mark the exercise complete. On a scored exercise, **Hint** gives an initial clue and links to any missing earlier lessons. The complete exercise answer remains behind its own disclosure.

The first 24 lessons cover the tools learners meet in the opening three sections. The first eight have dedicated practice for reading the target, replacing `sorry`, `rfl`, a named rewrite, chained and reversed rules, choosing the matching argument and using the successor rule. Addition separates the zero case, successor case and use of the induction hypothesis. Implication then introduces `exact`, rewriting a hypothesis, `apply`, `intro`, and case analysis in sequence. The remaining lessons introduce a move before the exercise that first needs it or attach a later exercise to a specific earlier lesson.

`npm run test:nng-learning` checks the lesson order and map, all 72 Lean starters and completions, changed-statement and shortcut rejection, prediction feedback, every lesson in Chrome, each of the 79 links back to practice, interruption and resume, and the zero-credit boundary. It also checks the 320 px touch flow, including an incorrect prediction, real Lean errors, reload, resumed editing, completion and return to the unchanged exercise draft. The local mobile screenshots and run result are kept under `.local/tutorial-mobile-*/`.

This verifies the authored sequence, interface behavior and Lean proofs. It does not measure learning outcomes with human learners. User acceptance remains separate. Linux and fresh dependency installation remain outside this local run.

## Final verification

The full isolated regression passed after a mobile layout check caught and fixed the `alternatives` explanation extending 7 px below a 320 × 640 viewport. The same run covered Lean 4.30.0, worker isolation, 48 Node checks, all 193 MIL and NNG course proofs, 156 exercise awards after reload and all 54 first-encounter cards. The Handbook browser test now waits for DOM readiness and then for the rendered course row after reload, avoiding a load-event timeout while preserving its proof and layout assertions.

The updated files were synchronized to the existing Practice copy. The live `npm run test:nng-learning-live` run passed at `127.0.0.1:4191`. Served HTML, JavaScript and CSS matched the tested build. Real Lean requests passed, Chrome walked all 62 tutorials and their 72 drills, checked 70 incorrect choices and feedback, and returned through all 79 NNG links. Three prior client builds were exercised in isolated profiles. Their drafts, settings and awards were preserved.

During one Handbook path, a rapid edit canceled the obsolete Lean request before submitting the current proof. The test now treats only `net::ERR_ABORTED` from `/api/check` as expected supersession. It still requires the active proof response, and the repeated full live run completed without other browser or network errors.
