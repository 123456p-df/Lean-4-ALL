# Lean for All · MVP acceptance

## 2026-12-15 · Individual proofs within 77 levels

The English course keeps its checked examples and authored material distinct. The following requirements are all core. There are no non-core items in this change.

| ID | What the learner does | Verification |
| --- | --- | --- |
| M | Click the moon in the header. Dark mode spreads out from its center and reaches every corner. The reverse switch works, the saved theme survives a reload, and reduced motion switches immediately. | In a running browser, check the origin, intermediate pixels, final theme, repeated clicks, fallback and reduced motion. |
| L | Expand a section of the left course outline to find the Mathematics in Lean proofs. Open one proof at a time, with visible completion, counts and selection. Guided practice is labeled separately. | Verify the 13 guided exercises and every target in the 64 textbook blocks against Lean and the pinned reader. A multi-step proof stays together. Check desktop and mobile keyboard or touch navigation, previous and next, reader links, Hint, draft isolation, saved progress and credit. |
| S | On entering a level that uses unfamiliar proof syntax, see each new form in a short animation followed by a plain-English explanation. Skip immediately, or replay the lesson. Familiarity follows this learner across levels, visits and jumps in this browser profile. | Check the syntax inventory against all reference proof bodies. Verify the demonstrations with Lean. Exercise a fresh profile, out-of-order visits, skip, replay, reload, keyboard navigation, reduced motion and a repeated form. Check that previews neither expose the current solution nor earn points or cost time. |

The learner confirmed 77 scored levels. The 13 guided proofs and 101 textbook proofs give 114 individual practice targets. Keep the 77 level IDs, one clock per level and one award only when every proof in the level is complete. Verify no credit for partial completion, changing the problem, a hint, or a repeated completion. Check cross-tab completion and restoration of partial progress. Keep the original grouped materials available for regression checks. The original working tree and 4187 preview stay untouched. The new preview uses a separate local origin and does not transfer browser data.

The user confirmed the original brief on 2026-12-14 and selected English. All rows below are core. Verify using the running app, its real API and repeatable integration tests. Keep examples separate from editable exercises.

| Test | Core behavior and verification |
| --- | --- |
| A | Submit a correct proof, an invalid edit and an unfinished proof. Lean supplies diagnostics. A placeholder including sorry must never earn completion. |
| B | Prove P ∧ Q from hp and hq with constructor and two exact steps. Inspect before and after goals, local hypotheses, focus and solved branches. Select code ↔ node, edit and rebuild. Test Previous and Next, replay, pan, zoom and collapse. Use a transition view where lineage is ambiguous. |
| C | Step through the verified simp illustration for 0 + (x * 1) + (0 * y) + 0 = x. Show solved if Lean closes a goal. Only display actual rewrites in detailed mode. Also animate rw, constructor, exact, intro, apply and supported have. Provide generic state changes elsewhere. Verify navigation without sliders, optional step playback, pause, replay and reduced motion. |
| D | Select ConvergesTo s a, t 0 and the pointwise product, inspect traditional notation, actual quantified definition and Lean source. Edit the definition and check the change. Test nested local and collective expansion and folding on theorem, hypothesis and target without editing the source. Distinguish simplification. |
| E | Inspect le_trans in the current environment. Verify signature, meaning, hypotheses, conclusion, usage, available source and linked theorems. Distinguish implication, definition or proof dependencies, semantic neighbors and teaching suggestions. |
| F | Read, edit, check, navigate tree and animation, translate, explore and solve within one English website. Verify all 13 sections in MIL chapters 1–3, code and progress after reload, course credit, syntax highlighting, math layout, light/dark and desktop interaction. |
| G | Exercise invalid syntax, unfinished and failed tactics, offline service, timeout, unsupported expression/tactic, missing trace and rapid successive edits. Keep drafts, explain failures and ignore stale results. |
| Ops | Verify local launch, fixed versions, bounded worker lifetime and resources, restricted process, network and file access. Deliver source, launch, tests, deployment guidance, decisions and known limits. No public code runner without dedicated isolation. |

## Animated proof and course score acceptance

This update continues the English teaching preview. Each row is core.

| Slice | Learner action and expected result | Verification |
| --- | --- | --- |
| 1 · Proof tree | Open the 3.4 example. At the start only `P ∧ Q` appears. Next draws the `constructor` branches. The next two actions close `P` and then `Q`. Previous and Replay return to earlier states. | Real Lean and browser test, including connector progress, node presence and order. |
| 2 · Tactic animation | Click Next in Animation and see a gradual transformation. In 3.2, follow `use 3` from choosing the witness to replacing `n`, removing `∃` and seeing Lean's outcome. Pausing freezes motion. Reduced motion still shows all stages. | Time- and frame-based browser checks, plus a real Lean open witness case and a rejected witness case. |
| 3 · Plain-English feedback | Submit a wrong `exact` proof, invalid syntax or unfinished proof. Read a plain-English action, jump to the source, and expand the original Lean message. Unknown messages retain Lean's details. | Real Lean and browser checks with actual invalid input. |
| 4 · Score | Complete two valid levels and see a cumulative score with time and per-level points. Refresh and rerun a level without awarding it twice. An example, admitted proof or edited problem statement awards nothing. | Real Lean and browser checks for time, linked outcomes, refresh, duplicate prevention and zero-credit paths. |

Scoring stays in this browser and the local server keeps its existing isolation. The existing lesson statements, level count and checker remain authoritative. No new external dependencies or public leaderboard.

## Scope

No browser or VS Code extension, automatic proof generation, paid AI dependency, general IDE or full Mathlib curriculum. No claim of full search by context or exhaustive graph. Hints use prewritten checked solutions. Author-provided material remains distinguishable from user execution.

The [Teaching and exercise update](TASKS.md#teaching-and-exercise-update) adds explicit acceptance for the convergence explanation, helper goals, editor resizing, the textbook level list and Hint.

## 2026-12-17 · Handbook and first proofs

Continue the local English Practice edition. A learner should be able to discover a theorem, understand its arguments, type a proof and see the initial state even when their first tactic is missing. All items below are core. There are zero non-core items.

| ID | Core learner outcome | Evidence required |
| --- | --- | --- |
| H1 | On early syntax exercises, practice explicitly. A shortcut such as simp cannot earn credit. The hint, syntax cards and editor suggestions follow the same policy. Later exercises teaching automation and free examples remain usable. | Test representative accepted and rejected proofs, nested use, comments, switching away before a reply, and every supplied answer. Preserve existing scores. |
| H2 | Open a proof with an empty by block, sorry or a failed first attempt. See the real starting variables, assumptions and target inside Proof tree. Keep them available as the tree grows. | Check the pictured 2.1 product, named assumptions, errors, navigation, a changed statement and multiple proofs with Lean and Chrome. Do not create a solved step for missing input. |
| H3 | Use each proof's nearby list of useful theorems, their Lean types and a searchable, resizable left handbook. Inspect arguments in order, omitted inputs, examples and conclusions. Recognize partial application of le_trans, substitution into sq_nonneg, rintro patterns and the roles of linarith, nlinarith, norm_num and other automation. | Check per-proof coverage and example types against the pinned Lean environment. Use the panel, a name outside its suggestions, first-use help and Explorer in Chrome. Test drag, keyboard resizing, reload and narrow layouts. |
| H4 | Type a prefix and accept or dismiss a VS Code-style suggestion. Switch suggestions off in Settings and keep the choice after reload. Type [ for a pair with the caret inside, or type ] to advance over its mate. | Exercise typing, local names, theorem and tactic completion, keyboard, editing and undo, symbol shortcuts and both settings states in Chrome. |
| H5 | Enter a dedicated calc tutorial before or during the relevant exercises, write the chain using indentation, := and _, see Lean check the work and return to the untouched exercise. | Verify wrong, missing and correct reasons, a proof that bypasses calc, replay, entry from all calc exercises and preserved drafts, time and score. Keep 77 scored levels and 114 targets. |
| H6 | Advance a quick simp or ring explosion once. It plays through to Lean’s outcome without a stop at an intermediate image. Keep detailed rewrites on request and support reduced motion. | Check continuous playback, final states, replay and reduced motion in the browser, including syntax previews. Retain tests of the facts displayed during the effect. |
| H7 | See which definition expands, on what expression and from which context. Avoid repeated indistinguishable entries. Inspect the actual unfolded result. | Exercise negation and Monotone, repeated and different arguments, and edited definitions in Translation. |
| H8 | Double-click the existing Practice launcher to use this edition. Preserve the other entry point and existing browser progress. | Back up the launcher, verify the build and service identity on loopback, test launch and reuse, real Lean outcomes, course-wide regression and browser errors. |

Only these changes are in scope. No external service, change to the textbook reader, new scoring system, migration or general-purpose IDE. The new quick animation replaces the previous manual intermediate stops. Tests of those stops must observe the same content during continuous motion. Only the authorized launcher and append-only project log may change in the project root.

## 2026-12-17 · Natural numbers before Mathematics in Lean

The user requested the NNG levels as a preliminary chapter with the current Practice format and requirements. The following items are core. There are no non-core items.

| ID | Learner outcome | Verification |
| --- | --- | --- |
| N1 | Start at 0.1 with no saved location. From the existing Practice outline, open the first exercise, check a proof, inspect a hint and receive one normal award. | Build and use an isolated Chrome profile against the real Lean service. Verify a correct, incomplete, incorrect and changed exercise, reload and check draft and score. |
| N2 | Study the mathematics of all nine published NNG4 worlds in prerequisite order before MIL. Every active level has a stable source reference. Preserve repeated statements as separate tasks with different teaching goals. | Trace the entry module and imports to the 79 statements at the pinned revision, compare with local targets and verify examples, starters, hints and completed proofs using Lean 4.30. The last Power statement uses an admission upstream. Show the actual statement, make its status explicit and never award a proof of Fermat’s Last Theorem for a placeholder. |
| N3 | Read the English section, switch between example and exercise, find levels by search, use the handbook, syntax previews, initial goals, step tools and annotated hints. Apply existing explicit-practice and automation exceptions where taught. | Inspect real Lean references, syntax examples and proof outcomes. Use Chrome on desktop and phone widths, with dark mode, reduced motion and the usual editor actions. Check timing, no credit for restricted automation, placeholders or changed statements, and exercise isolation. |
| N4 | Continue into MIL 1.1 in one step. Reopen an existing address and recover MIL positions, drafts, scores, partial proofs and settings. Keep direct access to MIL. | Run the full prior regression, traverse all scored levels in a fresh profile, compare a previous build with this build at one test origin, and verify the user’s Practice endpoint assets, status and interactions in isolated profiles. |
| N5 | Keep the existing local launcher, current verification policy and offline course operation. Attribute the source and document how to rerun the checks. | Check the executable and served files, license and revision, run worker isolation, inspect console and network results, review the diff, and record evidence in the copy. |

The extra chapter extends the scope of the original 77 MIL levels. Preserve the 13 MIL sections, 114 MIL proof targets, textbook content, IDs, storage format and award rules. No game server, new runtime dependency, public listener, account, or personal browser data access. Adapt the mathematics to the installed natural number type. The existing handbook release is a working copy. Preserve it in the new copy before updating only the reviewed release files. Keep the root source and launcher unchanged.

## 2026-12-18 · Course map, NNG vocabulary and the Fermat exit

This is an extension of Practice. All four outcomes are core. There are no non-core items.

| ID | Core learner outcome | Observable checks |
| --- | --- | --- |
| M1 | From Course outline, switch between the existing expandable chapter / section / level tree and a visual map. Follow connected sections, see current and completed work, choose an individual NNG or MIL level and resume multi-proof progress. | Navigate all four chapters in Chrome. Check all 156 level IDs, the nine NNG worlds, branching and section links, direct selection, keyboard operation, dark and narrow layouts and the existing list. No artificial locks. |
| M2 | Look up, complete and run the vocabulary of all nine active NNG4 worlds even when MIL never mentions it. Include one_eq_succ_zero, the other number rules, successor, arithmetic, order and logic, and the tactics tauto and simp_add. Use real Lean proofs on ℕ. | Audit the pinned source for every introduced theorem, named exercise, definition and taught tactic. Verify types and examples with the isolated worker. Use Handbook, editing, Run, proof states and eligibility checks on representative levels, including genuine rewrites with the short names. Keep MIL working, maintain explicit-practice rules outside intended NNG exceptions and reject admissions. |
| M3 | On NNG 79, use a distinct Skip level action to continue to MIL 1.1 without claiming a proof, losing a draft or earning points. Return to finish the original flt application normally. | Check the action is specific to the last NNG exercise. Check a saved draft, score, progress and destination after skip and reload in Chrome. Submit the unchanged exercise for credit once and verify the old Next level behavior. |
| M4 | Open the existing Practice address with an older save and continue safely. | Preserve the original files and launcher. Keep a backup of the active release copy. Check the full regression and upgrades in isolated browser profiles, verify the actual 4191 assets and Lean, and check console and network failures. No public listener. |

Scope is the active NNG4 mathematics and the local Lean environment. No substitute axiom for a proof, unlocked arbitrary imports, copied game assets, browser-data migration or change to the scoring formula. The map is an original view of this course's levels.

Confirmed by the user before implementation on 2026-12-18. All four items are core. Preserve the current automation credit restrictions exactly. In particular, a valid tauto proof can be checked and studied without receiving restricted practice credit. Keep the four existing Chapter 0 simp / decide allowances exactly as before. Do not use the newly supported simp_add spelling to bypass them.

## 2026-12-19 · Learning to rewrite and prove by induction

All five outcomes are core. No non-core items. The task builds on the December 18 Practice copy, retaining the mathematical statements, progression IDs, browser storage, score formula, access to lessons and restricted Lean runtime. There is no new game, dependency, network service or learner data migration.

| ID | Core learner outcome | Observable verification |
| --- | --- | --- |
| R1 | Enter NNG 2 with a fresh or returning profile. Learn how to write rw, which side matches and how h changes this goal before requesting the answer. Learn the reverse arrow in NNG 4. The early answers do not require an unexplained change. | Exercise instructions and Hint in Chrome, including dismissed previews. Run the displayed answers through Lean and check both directions on the original statement. |
| R2 | In NNG 3 and 4 the reversed numeral rule matches Nat.succ 0. Understand why one rewrite may close this goal, how two rules can run together and why another line can then fail. See readable Nat.succ formulas, and the current Goal or the actual closed state above diagnostics. | Reproduce the exact forward, reverse and extra tactic cases using the restricted worker. Check Before, After, proof tree, error line, raw diagnostic and reruns in a browser. |
| R3 | Play an induction in either the separate case or the grouped with syntax. See the zero and successor goals, the smaller hypothesis and how each branch proceeds, including a rewrite. Pause or step through the animation and inspect a failed or unfinished branch. | Compare the two 0.2 examples, including the edited proof in the screenshots, with Lean snapshots, rendered motion and still frames. Exercise playback, reduced motion, small screens and regression cases for existing tactics. |
| R4 | While in Chapter 0, use a dedicated NNG Handbook with rules supplied for learning and results earned from completed proofs. Do not reveal unearned results via suggestions, arbitrary handbook search or completion. Returning to an earlier level keeps earnings. MIL immediately offers the full handbook. | Check an empty profile, a direct jump, a successful proof, reload, a rejected attempt, aliases, the return from MIL, and reference coverage across the course. Preserve prior Lean and automation grading unless the learner asks for a stricter rule. |
| R5 | Use the same local Practice entry and preserve existing work. | Run the build, real Lean / browser tests, older client upgrade, all course answers, and check the served assets and reported version on loopback with an isolated profile. Preserve originals and back up any updated release copy. |

## 2026-12-20 · Teaching before practice in NNG

The learner requested an autonomous teaching iteration, especially playable tutorials and an explanation before a first use in early NNG. These checks cover that request within the existing course. All are core. There are no non-core items. The learner still decides final acceptance.

| ID | Core learner outcome | Check in this iteration |
| --- | --- | --- |
| T1 | A beginner starting at 0.1 sees where to begin before the worked example and can open a real tutorial. Read what the statement means, predict something about it, get a specific explanation for a wrong choice, then type a proof in Lean. | In a fresh Chrome profile follow the visible start action, try both choices, check a blank or wrong attempt and a valid proof, then move into NNG 1 and finish it independently. Check the distinction between a tutorial completion and exercise credit. |
| T2 | Learn the early steps before needing them. Cover the statement, indentation, sorry and Run, rfl, named facts and rules, lists, direction and keyboard entry, repeated matches, arguments, successor addition, both induction branches and ih, and the first moves in implication proofs. | Audit the first three sections in order, including preview dependencies. Run distinct tutorial problems through the real Lean worker. In Chrome enter from a first visit and a direct jump, make a rewrite mistake, recover, practice induction and use a hypothesis. Check access after skipping a preview. |
| T3 | Continue across Chapter 0. Each of the 79 exercises points to a relevant, repeatable tutorial. When a new form is first required by the course answer, its use is taught by that point. The learner can request a clue before seeing the complete answer. | Check the ordered map against the nine worlds, course forms, references and every tutorial solution. Open tutorials in each section, check directions, context and feedback, verify the answer is initially concealed, then reveal the original complete answer. Preserve open navigation and earned-rule scope. |
| T4 | Get credit for the intended tutorial work only. A changed statement, placeholder, error or unrelated shortcut cannot complete the lesson. A learner can leave, reload, resume or repeat without losing exercise work or changing score, clock, access to results or syntax history in the background. | Exercise genuine Lean results, delayed replies, corrections, restored drafts and timed interactions. Check scores, drafts and awards before and after a tutorial, repeated completion, old-client upgrades and a normal scored submission. Check keyboard, dark/reduced motion and 320 px layout in Chrome. |
| T5 | Use the existing Practice launcher and loopback origin. Existing NNG and MIL practice and proof tools continue to work. | Compare the backed-up copy, build and run the isolated regression, including 193 proofs and 156 awards. Check the served assets and Lean results in a fresh browser at 127.0.0.1:4191. Inspect console and network failures. |

No course renumbering, gating, grading change, dependency update, external publishing, personal-profile inspection, root source edit or data migration. The release target is the already established Practice copy. Keep the originals, the previous build and the backing files. Stop before any irreversible operation.
