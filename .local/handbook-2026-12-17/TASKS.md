# Delivery slices

## 2026-12-17 · Feedback on proof explanations

[Acceptance and slices](FEEDBACK.md) · Seven core items and no non-core items. The nine supplied images show the Explorer, rewriting, polynomial normalization, inequality transitivity, assumptions, quantified goals and the symbol ⊥ for False. The final screenshot is the source of truth for that symbol. Check 3.2 as well as the longer goal in 3.6. Verify the rule and the new assumption in both the tree and animation.

| Core item | Evidence in this copy |
| --- | --- |
| 1 · 已验证 | Search by Lean name or lesson. Check the type flow and descriptions for `id`, `List.map`, `Nat` and `le_trans`. |
| 2 · 已验证 | Play the typed `rw [add_zero]` and observe the later match. Verify local, reverse, `at h`, specialized, consecutive and multi-goal rewrites. |
| 3 · 已验证 | Play the `ring` explosion, compare left and right forms in order and check the reported outcome for a polynomial, a sequence entry and an unsupported absolute value. |
| 4 · 已验证 | Read the theorem on the tree and in Animation. Check both missing and supplied left premises, an unresolved middle value, a compound argument and a local implication. |
| 5 · 已验证 | Observe `hp : P` and the open goal `Q` on the tree and in Animation. Check changed names, quantified variables and sibling goals. |
| 6 · 已验证 | Read the complete existential in 3.2, the long goal in 3.6 and the long witness instance on desktop and at 360 px. Check glyphs against their containers. |
| 7 · 已验证 | Read the explanation of ⊥ in 3.3 in the tree, Animation, InfoView and Translation. The ninth image resolves the early ambiguity about vertical notation. |

[Targeted browser checks](tests/feedback.mjs) cover both motion preferences. See [the verification record](PROGRESS.md#2026-12-17--proof-explanations-and-notation) for the course run, scope and limitations.

## 2026-12-15 · Individual proofs within 77 levels

[Acceptance and checks](SPEC.md#2026-12-15--individual-proofs-within-77-levels) · M, L and S are core. No non-core items.

1. 已验证 · Verify the baseline. Run the browser test for the radial theme change, fallback and motion preference.
2. 已验证 · Split the checked reader exercises by target declaration. Compare each starter and answer with Lean and the original reader. Keep 77 scored levels and verify the 114 practice targets, preserving proofs that contain multiple holes.
3. 已验证 · Connect the outline, reader and level index to single-proof drafts within each level. Verify one award per fully completed level and a shared clock across its proofs. Verify opening adjacent proofs, navigation and persistence in a browser.
4. 已验证 · Inventory syntax in reference proof bodies and check isolated examples with Lean. Exercise preview animation, explanation, skipping, replay, personal history, and score timing.
5. 已验证 · Run production verification, desktop and touch checks. Review the local copy, launch it on loopback and record the handoff.

Within slice 5, reproduce and recheck two L scenarios from the review. First use a 360 px touch viewport to jump between proofs in 2.5 and check the visible statement below the sticky header. Then deliver two real successful responses in reverse order and compare the award with the time of the final required submission. Finish with a continuous browser run across the course, the existing regression suites and the two local launch addresses. These are checks of the existing navigation and scoring requirements.

**已验证（非核心未验证 0 项）** · M, L and S passed. See [Practice verification and handoff](docs/practice.md).

## Earlier delivery slices

1. 已验证 · Establish the working tree, source review, pinned versions and acceptance criteria.
2. 已验证 · Real Lean and browser feasibility probes. Preserve evidence for goal assignments, traces, definitions and types.
3. 已验证 · Editor, course, persistence, InfoView and navigation. Browser and study suites ran A, B and F.
4. 已验证 · All six teaching animations, generic transitions and playback ran with Lean states.
5. 已验证 · Nested definition controls and theorem links ran in the browser. Engine tests checked aliases and dependencies.
6. 已验证 · G and local Ops runtime checks, the book, fresh screenshots and the performance run. See [delivery evidence](docs/delivery.md) for report and review scope.

## Delivery continuation

The eight requirements in [SPEC.md](SPEC.md) remain core. A learner can start in 3.4, follow the active step and goals, attempt the exercise and return to the same draft after reload. The checks below run the production browser bundle with the real HTTP handler and Lean worker.

| Slice | Core coverage | Check |
| --- | --- | --- |
| Proof workflow | A, B and C | Probe and interactive browser suite. Verify correct, incorrect and admitted proofs, branch controls and six animations. |
| Mathematics tools | D and E | Interactive browser suite. Unfold the current definition and inspect `le_trans` and its linked information. |
| Course and recovery | F and G | Book, browser and study suites. Check all lessons, earn and restore credit, and exercise offline, timeout and stale-response recovery. |
| Local operation | Ops | Production startup, live proof, transport bounds and worker policy tests. Document platform and provisioning limits. |

The optional screenshot set is a non-core review artifact. Running the site with the layout and controls covered by F remains core.

## Teaching and exercise update

All five items below are core. A learner opens 3.6, reads what convergence asks of them, steps through `have`, increases the editor area, and finishes an exercise with the help of a verified answer.

| Slice | Acceptance and running check |
| --- | --- |
| 1. Read the mathematics | In 3.6, Translation shows the exact Lean expression and mathematical notation alongside a plain-language explanation and a tolerance-band visual. Check the complete condition, the goal after introducing epsilon, and an edited inequality. Ambiguous shapes retain their formal display. |
| 2. Follow one step at a time | Use Previous and Next in the proof tree, tactic animation and detailed rewrites. Progress controls have no continuous timeline. A supported `have` shows a wand, the auxiliary fact and actual proof obligation, and then the added hypothesis when Lean confirms it. Check a proved and an unfinished or failing example. |
| 3. Make room to write | Physically drag the editor-height divider. On a wide viewport drag the column divider as well. Verify keyboard resizing, bounds, persistence and mobile height resizing without losing source or obscuring InfoView. |
| 4. Walk the whole course | Browse all 13 sections in syllabus order from C01 S01 to C03 S06. Open the textbook exercise blocks as individual levels with their own drafts, checked completion, and previous/next navigation. Check coverage against the pinned reader manifest. |
| 5. Reveal a checked answer | Each guided and textbook level has a Hint control that reveals a full Lean answer when pressed. The answer is prewritten, requires no AI, does not change the draft or give credit merely by opening, and succeeds against the same Lean worker. |

An extra screenshot review is non-core. It records visual evidence and does not change the behavior checks above.

**已验证（非核心未验证 0 项）** · All five slices and the screenshot review passed. See [verification evidence](docs/teaching-update.md).
## Animated proof and course score

1. 已验证 · Build each tree frame from the proof prefix and add visible branch drawing. Chrome and real Lean checked 3.4, node counts, connector progress and rewind. The old production bundle failed the initial node assertion.
2. 已验证 · Interpolate the Animation panel on manual and automatic advances. Chrome checked motion and pausing during substitution. Real Lean confirmed the three witness cases.
3. 已验证 · Explain known diagnostic classes and preserve source jumps and raw Lean output. Chrome checked the suggested matching hypothesis, witness mistakes and the fallback for unfamiliar errors.
4. 已验证 · Award points once per level and retain the record across reload. Chrome checked two levels, ineligible proofs, prior credit, switching tabs and concurrent completions.
5. 已验证 · Run production and course regressions, inspect mobile and reduced motion, and check the local preview. Verified the actual HTTP response, then recorded both interactions in Chrome.

**已验证（非核心未验证 0 项）** · [Replay and score evidence](docs/replay-update.md).

## 2026-12-17 · Practice launcher

**已验证（非核心未验证 0 项）** · The three core checks were defined in the root cleaning log. The launcher selects the December 17 copy, rejects conflicting content, opens the course from Finder and reuses the running service. See [the launch record](PROGRESS.md#2026-12-17--practice-launcher).

## 2026-12-17 · Handbook and first proofs

Use the H1–H8 core checks in SPEC.md. Work in this Practice copy, one slice at a time. All are initially 未验证. No non-core items.

1. H1. Map syntax-only practice, tie suggestions, guidance and credit to the same restriction. Run the policy tests, all Lean answers and browser credit paths.
2. H2. Inspect the worker output for empty and failed attempts. Exercise the tree with and without a first step.
3. H3. Build and verify the per-target theorem material and parameter examples. Check the resizable handbook, Explorer and previews in the browser.
4. H4. Connect completions and square brackets to CodeMirror. Exercise typing in both settings states.
5. H5. Run the standalone calc tutorial, then return to the original exercise. Verify all entry points and score separation.
6. H6. Play a single continuous quick effect and verify it with and without motion, retaining detailed evidence.
7. H7. Label each concrete definition and its origin, and verify unfolding in the running browser.
8. H8. Run the full regression, independent review and launch handover. Verify the launcher twice and compare served assets. Record the handoff.

- H1 已验证 · Lean recognized the original keywords inside compound tactics, excluded comments and checked all 114 solutions under the exercise rules. Chrome tested immediate navigation, a nested shortcut, manual success and preserved credit. The old ring example is retained as a separate regression.

- H2 已验证 · Chrome with Lean reproduced the empty by block, displayed the product and real variables, kept initial assumptions during navigation, showed a term hole and switched correctly between problems. The check rewinds to the initial frame before replaying both steps.

- H3 已验证 · 127 checked course documents, 387 references, 137 reusable declarations plus scoped helpers, all worked examples, actual parameter order, left-panel navigation and resizing, free name queries and all 50 syntax previews. Browser checks include 320 px, dark mode and reloading the saved width. A direct visit to the health route caused an automatic favicon request in the test. The test now opens the actual course directly and still rejects all console and HTTP errors.

- H4 已验证 · Chrome typed and accepted completions by Tab, Enter and click, completed local hypotheses with Lean, and checked wrapping, overtyping, undo, redo, Unicode shortcuts, restricted tactics, Escape, settings persistence and 360 px. The test had supplied two spaces after Enter, which CodeMirror already indented. It now asserts the real Enter indentation, exact completed code and the successful Lean result.

- H5 已验证 · `node tests/calc-tutorial.mjs` exercised the ten matching targets, syntax preview, Handbook and Quick guide. Checked `sorry`, unsolved goals, wrong reasons, bypass, a checked chain, replay, separate drafts and paused timing. On 320 px the dialog now scrolls vertically instead of squeezing the editing area to one line.

- H6 已验证 · The first one-click check stopped at 0.52 on the old quick animation. `node tests/quick-animation.mjs` and `node tests/feedback.mjs` now check one continuous advance, replay, left and right polynomial forms in flight, six optional trace records, states without a trace, reduced motion and both syntax illustrations. Unsupported expressions still use the checked state view.

- H7 已验证 · `node tests/definition-uses.mjs` checked Lean-printed applications, origins, duplicate grouping, the two negations of a conjunction, monotonicity with multiple arguments, a nested absolute value, and editing the definition of convergence. Regenerating the 50 syntax illustrations added exactly ten `application` labels. The prior snapshots compare identically without that field. The fresh comparison with Lean passed.

- H8 已验证 · Full verification exited 0. All 114 targets ran in Chrome and 77 distinct awards survived a refresh. Independent review rechecked the root layout, printed types, multiple declarations and calc links. The authorized launcher selected this release, rejected two different asset mismatches, started from macOS and reused the same listener twice. Live checks and a previous-client upgrade preserved earlier credit, a partial level and its draft.

**已验证（非核心未验证 0 项）** · [Handbook acceptance evidence](docs/handbook.md). No open H1–H8 items.

## 2026-12-17 · Proof help in Practice (standard)

Core acceptance and slices in order. No non-core items. Stay within the existing Practice UI, no changes to course answers, scoring, saved data, checker, other editions or launcher.

1. A · Open Handbook and search rcases. See both two and three names, what each binds, and how the input determines the pattern. Show the syntax of other common tactics and the ordered explicit input form for functions and theorems, distinguishing inferred arguments. Check examples with Lean and inspect searches, course and live lookups in Chrome.
2. B · Read a long Hint, including level 74. Explain the reasoning in stages with Lean line comments. Verify long course answers with Lean, compare original lines, keep short answers intact and check that closing the hint leaves the draft and award unchanged.
3. C · While writing a long proof, the next likely #check names move into view without scrolling. Check typing, changing the proof step and moving back, horizontal overflow, lookup, narrow screens, stable fallback, and retention of the full list. Keep editor completions and Handbook search independent.
4. D · Retire the redundant Review syntax cards in Practice and use Handbook for reference. Check new and returning visits, Handbook, calc, timing and navigation. Keep unrelated interactions intact. Run the production build, regression and local launch checks.

D clarification before implementation · The user explicitly chose to remove manual review only. Preserve the automatic first encounter, skipping, timer pause, animations, calc entry and existing history.

A 已验证 · The old UI failed the new three-name check. Built and ran tests/proof-help.mjs, tests/handbook-content.mjs and tests/handbook-browser.mjs. Chrome at 1440 and 320, local and live declarations, Lean 4.30.0 and 16 complete worked examples. Three hypotheses need a pattern per input in the outer tuple.
B 已验证 · tests/hint-notes.mjs first caught the missing notes, then verified all 68 annotated answers with Lean and exact restoration of source lines. Short answers (46) stayed identical. Chrome opened level 74 without changing the draft or score. tests/teaching.mjs exercised the last four-hole proof, mobile Hint, persisted credit and invalid statement handling.
C 已验证 · The original list started with ConvergesTo. The new checks cover 114 document sets, comments, changes of plan, prefixes, goal shape and multiple holes. Chrome confirmed div_pos → abs_mul → mul_div_cancel₀, a rollback to div_pos, the current declaration after a click, focus preservation, manual scroll recovery, three widths and movement between 3.6/27 holes.
D 已验证 · The manual button assertion failed before removal and passed after it. All 50 first-time examples ran at 320 × 640. The old automatic classical example overshot by 5 px. Measuring the original build confirmed the vertical spacing in the four-line animation. The compact variant now has 5 px to spare. The calc tutorial, reduced motion, normal animation, timer and skipped-topic behavior ran successfully. Production regression and local delivery follow.

- A follow-up 已验证 · tests/handbook-forms.mjs verified all 55 example forms in 29 entries in context and all 177 explicit argument lists in Lean order. The initial fixture for congr split a nested sum beyond one layer. The revised one distinguishes congr from congr 1. In both convert examples the equality in the first fixture closed the goal automatically, so the fixture now supplies the reverse equality and proves its symmetry.
- C follow-up 已验证 · With the outline dismissed, Chrome checked long names in the first visible item on 320 and 360 px screens. All declarations remain available. A complete row retains the original order.
- Regression · The first full run observed a proof before its asynchronous award. The screenshot showed 1/77 and 150 points. tests/study.mjs now waits for View score before the same exact count assertion. No timing or scoring code changed. The separate recheck solved and restored all 13 guided exercises.

**已验证（非核心未验证 0 项）** · A–D and local delivery. The second full npm run verify exited 0. The 4191 service matched the tested files. The same-origin upgrade and the earlier feedback client both retained their records in isolated profiles. See PROGRESS.md for evidence. User acceptance remains separate.

## 2026-12-17 · Chapter 0 (full)

1. N1 · Trace sources, implement the first section in the existing workflow, run build and the first-exercise browser regression.
2. N2 · Complete the remaining worlds in dependency order. Validate each batch with the isolated Lean checker. Compare all targets with imported modules. Resolve the special treatment of Power 10 without granting invalid credit.
3. N3 · Fill in the section reader and contextual references. Generate checked syntax illustrations and handbook declarations. Run tests for scoring boundaries, navigation, examples and mobile reading.
4. N4 · Walk the entire course in a fresh profile and compare an old profile at the same origin. Run the full production regression, including every earlier MIL assertion adapted to its course scope.
5. N5 · Independently review the release diff and evidence, document assumptions and limitations, refresh the backed-up active Practice copy, check the real local site and record the handoff.

N1 已验证 · The browser regression first opened 3.4 on the previous build. It then caught a different key for a first exercise reached through the example or through Previous. Using its stable proof key for both routes restored the draft. Lean showed a remaining sum on each of the two trailing-zero exercises. One rewrite per sum now closes both. The rebuilt application passed tests/nng-start.mjs, the eight starter / answer / reference probes and the pinned-source comparison. The final Power exercise will apply an explicit hypothesis with the original conclusion retained, in line with the instruction to continue.

N2 已验证 · scripts/nng-source.mjs reproduced 79 mathematical targets at the pinned revision. The nine units in dependency order have 8, 5, 11, 9, 6, 11, 9, 10 and 10 levels. Batch checks with the isolated worker covered each worked example, starter, answer, practice eligibility and suggested reference. Lean's feedback corrected the base case of commutativity and a nonexistent zero-versus-successor alias. At 0.9/10, flt is an explicit input to a conditional theorem with exactly the original shifted conclusion. No proof bypass is used.

N3 已验证 · Lean checked all 79 answer proofs, nine worked examples and 54 syntax illustrations. The 21 proofs using induction or cases show real branches. Chrome checked section, NNG-number and full-ID search, separate drafts for repeated statements, Hint, Handbook, credit rules, touch and reduced motion, and the handoff to MIL 1.1.

N4 已验证 · The final `npm run verify` exited 0. It ran the build, 35 Node tests, isolation checks, the MIL reader and proof suites, the NNG suites, the same-origin upgrade, the live 4191 check and the existing browser and teaching regressions. A fresh-profile traversal checked all 156 levels and 193 proof targets, then restored all 156 awards after reload with no browser or network errors. The isolated previous-client upgrade recovered 16 saved items.

N5 已验证 · Independent review findings on exact search and the screenshot entry assumption were corrected and rechecked. The desktop and 320–360 px visual suite produced 34 screenshots and five contact sheets with no browser errors. The 4191 release served the tested build and returned a real Lean result. The source, license and limits are documented in [Chapter 0 source and verification](docs/nng.md).

The first full regression stopped at a legacy assertion that required the word `tactic` in the search help. The current help correctly names NNG exercise IDs and Lean declarations. The regression now checks those displayed examples. The focused feedback suite and the final full suite both passed.

**已验证（非核心未验证 0 项）** · N1–N5. Linux operation, fresh dependency provisioning, and learner feedback remain unverified. Local release only. User acceptance remains separate.

## 2026-12-18 · Course map and NNG (full)

- M1 已验证 · `npm run test:map` checked all four chapters and 156 level routes, selected and partial progress, keyboard controls, desktop, narrow screens and dark mode.
- M2a 已验证 · `npm run test:nng` checked the pinned nine worlds, 79 targets, 55 named results, nine examples, rewrites, cancellation, logic and admission safeguards with Lean 4.30.0.
- M2b 已验证 · Chrome checked NNG lookup, Handbook entries, editor completion, real Lean results and the no-credit behavior for `tauto` and `simp_add`. The syntax suite checked all 56 examples. Fifty-four answer-linked examples appear in first-encounter previews.
- M3 已验证 · The NNG browser suite checked the explicit Fermat skip, saved draft, no-credit behavior, reload, ordinary completion and the MIL 1.1 handoff.
- M4 已验证 · The 156-level browser run restored 156 awards for 193 proofs. The same-origin upgrade restored 16 prior items. All browser, Handbook, scoring and feedback suites passed. The release backup matched the former active copy before synchronization. After the course-map copy was installed under the launcher's existing target, PID 17830 served 4191 on loopback. The passing live regression compared the served HTML, JavaScript and CSS byte for byte, checked Lean 4.30.0, proved fully qualified NNG rewrites, `simp_add` and `tauto` through the actual API, searched for NNG 79 in isolated Chromium, and reported no browser or network errors. The root launcher and personal browser data were left untouched.

**已验证（非核心未验证 0 项）** · M1–M4. All four outcomes are core and SPEC has no non-core items. Linux and fresh dependency provisioning remain outside this local acceptance run. User acceptance remains separate.

## 2026-12-19 · Learning to rewrite and prove by induction (full)

- Baseline · compare working copy with Practice. Run build, probe, phase0 and capture the seven reported symptoms before implementation.
- R1 · teach rewrite direction and matching in the exercise. Check the real early hints and preview history.
- R2 · fix the numeral rule mismatch, intermediate feedback and goal order. Run the screenshot proofs and check rendered goals.
- R3 · retain trustworthy branch evidence in the tree and animation. Check zero and successor paths and their individual tactics, partial work, playback, failure and small screens.
- R4 · scope Chapter 0 teaching aids to real progress. Test available resources, restrictions, persistence and the MIL handoff.
- R5 · regress the full course, review independently, document evidence and check the backed-up local release.

All five user outcomes under SPEC are core. No non-core items.

The learner confirmed R1–R5 and chose the dedicated Handbook with unchanged hand-written grading. Baseline build, probe and phase0 ran in the isolated copy. The first worker launch was denied nested sandboxing. With outer approval the same isolated Lean worker and headless Chrome ran. The original application reproduced all eleven observations in .local/diagnosis/browser-kZXLll/results.json. The raw grouped trace contains the zero and successor tactics that the previous normalizer hid. Exact reverse rewriting failed against a different head symbol. Exporting the actual Nat.succ constructor gave matching Lean results in both directions. The course content test for the old prompt failed before the change. The first browser check also exposed missing first-time instruction when navigating with Enter.

- R1 已验证 · Lean checked the first eight answers. A fresh browser entering NNG 2 from Search saw the `rw` preview before dismissing it. The exercise explains the rewrite after dismissal. NNG 4 uses the reverse arrow directly.
- R2 已验证 · Lean checked the screenshot statements in both directions. The extra line produced a real no-goal error. Chrome showed the matching pattern, starting target and closed state above the diagnostics at 1250 and 320 px.
- R3 已验证 · Lean and Chrome checked grouped `with`, named `case`, bullet and consecutive branch tactics. Independent review reproduced a defect in the last two forms. The repair follows Lean goal IDs and was retested for real rewrites, failure, an admission, several subgoals in one branch and an extra tactic after both cases close. A simultaneous tactic falls back to its ordinary transition. Replay, pause, stepping, reversed cases, reduced motion and 320 px controls passed.
- R4 已验证 · The canonical NNG catalogue covered all 79 exercises and nine examples. Browser checks covered unearned names, manual credit, immediate unlock in the current editor, reload, the complete MIL Handbook, and returning to an earlier NNG level. The 320 px drawer fits. Scope follows earned results and the current section. It does not alter the checker or score.

- R5 已验证 · The complete isolated regression checked the build, worker isolation, all 193 proof submissions and all 156 awards after reload. Independent review found an open-branch defect in bullet proofs and consecutive tactics. The goal-ID repair passed the expanded Lean and browser regressions. Before synchronization, all 263 files in the previous release matched the retained backup. Practice restarted under the original launcher target on 127.0.0.1:4191 as PID 32167. The live suite checked the three served assets against the tested build and confirmed Lean 4.30.0, rewrites, branch playback, Handbook scope and both old clients. The same live origin restored 16 MIL and 11 NNG records across the two isolated upgrade scenarios.

**已验证（非核心未验证 0 项）** · R1–R5. All five outcomes are core. Linux and fresh dependencies are outside local acceptance. User acceptance remains separate. The detailed handoff is in PROGRESS.md and cleaning-log.md.

## 2026-12-20 · NNG teaching iteration, full

- Baseline 已验证 · The launcher targets .local/handbook-2026-12-17 in the root project. The working copy and its .local/release-backup match the release. Build, probe, phase0 and the NNG baseline ran. Port 4191 was not listening. Earlier browser fixtures are available in .local/before/dist and .local/prior-nng-dist. Use the latter for the pre-Handbook upgrade test.
- Slice 1 · T1 and initial T4. Start a tutorial, identify the goal, try an incorrect answer and an actual Lean proof, then open a scored problem. Verify with the browser and the isolated worker.
- Slice 2 · T2. Teach rewrites and induction in small steps, then implication. Compare the early choice of vocabulary with the levels that introduce it. Check the code, feedback, scope, preview and handoff with Lean and Chrome.
- Slice 3 · T3. Connect all nine worlds to the tutorial index, check each new form and give help before the complete solution. Exercise the teaching catalogue, examples and answers in order.
- Slice 4 · T4. Verify interruption, edits, re-entry, profile upgrades, zero score side effects and responsive keyboard/touch use across the course.
- Slice 5 · T5. Run the complete isolated checks, obtain independent review of the scoped changes and retest findings. Only then sync the verified changes to the backed-up Practice copy and check 4191. Update evidence and handoff.

The public checks use the learner-facing Chrome UI and saved progress (navigation, feedback and isolation), the course catalogue (prerequisite order and coverage) and the existing isolated Lean checker (validity and real steps). The browser does not establish learning outcomes with humans. The worker alone does not establish that an explanation is findable or clear. All five outcomes are core and were recorded in SPEC before implementation.

- Slice 1 已验证 · The new browser test first failed on the example-only build (.local/tutorial-start-npBo6U). After implementation, the isolated Chrome run (.local/tutorial-start-6w8PZT) showed prediction feedback, rejected sorry, exact 3 and a mathematically valid simp with a commented rfl, accepted a genuine rfl and passed control to the original NNG 1. The independent submission earned one award. No console, page or network errors.

- Slice 2 已验证 · The first three sections now have 24 distinct tutorials and 28 real proof drills. The initial ordering test exposed eight previews that used later syntax. The replacement illustrations were checked against the Lean 4.30.0 output for all 56 cards. Four lesson-order tests, the isolated starter and method checks, first visit and early browser paths (.local/tutorial-start-dyIwSU and .local/tutorial-early-UVm3YL) and the 54-card preview regression at 320 px ran. The browser tests used actual typing, a forward and reverse rewrite, argument order, the two induction branches and a changed hypothesis. No points were awarded for these drills.

- Slice 3 已验证 · The original Hint immediately exposed the solution (.local/tutorial-path-wIK1Yj). The new Hint now offers the teaching point, links to any missing earlier exercises and a closed answer disclosure. The isolated browser followed a return trip from NNG 11 to NNG 9 with a preserved draft and returned to NNG 29 from a reused tutorial (.local/tutorial-path-nkrNcy). All nine sections have 62 distinct teaching goals and 72 drills. The Lean check caught and fixed two recognition errors involving Nat.le.intro and a proof term inside a witness. A browser pass exposed the obstructive completion popup after “intro e” (.local/tutorial-course-4ggvw8 and .local/tutorial-early-U2Hwhe). On-demand completion within tutorials resolved it (.local/tutorial-early-WMgzij). The subsequent browser pass checked all 69 distractors and their feedback, all 72 accepted drills and all 79 links back into practice (.local/tutorial-course-dqSswN). The regular editor input suite also ran.

- Slice 4 已验证 · Chrome checked resumed tutorial and exercise drafts, independent reset, replay and its five-second exercise-clock pause, delayed Lean replies after edits and dismissal, keyboard focus and selected gaps, dark and reduced-motion themes, and the 320 × 568 touch flow. The full course run visited 62 tutorials, accepted 72 drills and 58 valid method variants, checked 70 wrong choices and their feedback, and followed all 79 exercise links. Each tutorial remained separate from practice credit and the exercise draft.
- Slice 5 已验证 · The full `npm run verify:isolated` exited 0 after the narrow `alternatives` preview correction and the Handbook reload test was changed to wait for DOM readiness before checking the rendered course row. The run covered 48 Node checks, worker isolation, all 193 course proofs, 156 awards after reload and all 54 first-encounter cards at 320 px. The targeted independent review corrected 13 of 22 method-variant false rejections. The live 4191 suite then passed against byte-matched HTML, JavaScript and CSS, real Lean responses, all 62 tutorials and 79 NNG links, plus all three isolated client-upgrade scenarios.

**已验证（非核心未验证 0 项）** · T1–T5. All five outcomes in SPEC are core. Linux, clean dependency provisioning and outcomes with human learners remain outside this local verification. User acceptance remains separate.

## 2026-12-21 · Reset progress button
Standard. All three items are core. No optional items. Keep the existing four-chapter restart scope. Do not reset the learner's actual browser while delivering the button.
1. In Settings, a learner can choose Reset progress and see the scope before committing. Cancel and Escape keep progress and drafts. Exercise these actions in Chrome.
2. Confirming restarts the course at 0.1 with 0/156 levels, zero points and time, fresh drafts, proof parts, tutorials and previews after reload. Preserve preferences, prior archives and unrelated keys. Retain the previous work locally and fail safely if storage is unavailable. Exercise seeded records, a second tab, repeat use and write failure in isolated profiles.
3. Verify the control on a narrow touch screen and the existing local Practice entry point. Check a real Lean response, saving after restart and browser errors.
Slices in order: run a failing baseline and verify storage protection, build and exercise the Settings workflow, then review and verify the backed-up Practice copy on 4191.

- Slice 1 已验证 · The old Settings page failed the browser assertion for the missing button. The build, Lean probe, phase0, two new storage tests and type check ran. The storage tests cover verified backups, stale requests, unrelated keys and failures at three stages.
- Slice 2 已验证 · Chrome exercised Cancel, Escape, a refused archive, repeated resets, real proof credit after restart, two tabs, a stale timer callback, 320 px touch and reload. Independent review reproduced the late timer and near-quota rollback cases. Reverse-order restoration and ignoring stale automatic writes passed the three storage tests and the browser scenario.
- Slice 3 已验证 · The final build, 51 Node tests, 4191 asset comparison and learner workflow ran. See PROGRESS.md for evidence.

**已验证（非核心未验证 0 项）** · Items 1, 2 and 3. Awaiting learner acceptance.
