# Progress

L2 · A new educational application with maintained course content and runtime dependencies.

## 2026-12-14 · Baseline

Empty directory, no prior repository or handoff. Initialized local Git. Memorix bound after initialization. Confirmed read-only preinstalled Lean and Mathlib v4.30.0. User selected English. No app behavior verified at baseline.

## 2026-12-14 · Phase 0

已验证 · `npm run probe` ran on Lean 4.30.0 in the macOS worker. Two assignment links led to P and Q, each closed independently. The equality example emitted six successful trace entries through eq_self. With tracing disabled the list was empty. Three convergence applications unfolded with actual arguments and switched from < to ≤ after editing the definition. le_trans returned two premises, one conclusion and a universe-polymorphic signature. The successful probe observed a 2906 ms cold request and 5–75 ms subsequent requests.

已验证 · `node tests/phase0.mjs` ran in headless Chrome over loopback. Verified a correct proof, wrong numeral and sorry, including tactic offsets after an astral character. 3012 ms cold, 3 ms for each edit in this run. No visible learning interface yet.

The initial manual frontend lost per-command messages. Lean resets them at top level, so the bridge now accumulates them explicitly. Removing the large logarithm module avoided a cold-start memory limit during this probe. No Linux execution yet.

## 2026-12-14 · Course and proof tools

已验证 · The browser bundle and the 13 section-specific examples, starting exercises and instructor solutions were checked against Lean. The first pass over 182 book blocks found 83 errors when snippets were run without preceding definitions. With visible context in the editor the second full run after the bridge updates reported 86 proved, 68 incomplete, 27 checked and one goal transcript. All excerpts retain their original text in the reader. The editable 1.1 example uses #check instead of unrestricted evaluation.

已验证 · The engine suite ran 11 checks through the restricted worker. It checked proposition status vs data, partial placeholders, compound terms and membership, 17-goal truncation, simplification trace integrity, edited definitions, real dependencies, lookup of exported names, cancellation boundaries and recovery from a real timeout. Three isolated protocol tests covered queue cancellation, byte-sized limits and lifetime recycling. One initial test example had invalid indentation, and name resolution initially missed the alias zero_mul. Both cases now have regressions.

部分验证 · Built the English course, source editor, InfoView, proof forest, replay and transitions, animation, definition and theorem tools. Browser screenshots cover a selection of states from 360 to 1440 px. Interactive checks, final visual review, resource evidence and launch documentation are in progress. No public deployment.

## 2026-12-14 · Local delivery

已验证 · `npm run verify` exited 0 in the delivery copy. It ran the build, real Lean probe, 29 Node tests, the macOS restriction comparison, all 182 textbook blocks and the interactive Chrome suites. All 13 exercises were solved in the editor and restored after reload.

已验证 · The production entry point served the built page and script on `127.0.0.1:4173`. An actual HTTP check returned `proved` on Lean 4.30.0. A separate benchmark measured the cold request at 4.30 s, with a 9 ms warm median and 526 ms warm p95 across 39 checks.

已验证 · Fresh screenshots covered widths from 360 to 1440 px, dark mode, reading, proof playback, expansion and a failed branch. [Delivery evidence](docs/delivery.md) lists the checks and their limits. Linux and fresh provisioning remain unverified. The service is local only.

已验证 · `node scripts/check-worker-lifetime.mjs` exited 0. Real Lean workers retired at the default request, idle and age limits. Each replacement proved the next check.

## 2026-12-14 · Teaching and exercise update

已验证 · All five [acceptance items](TASKS.md#teaching-and-exercise-update) passed in the new copy. `npm run verify` exited 0. Lean checked 77 starters and answers, strict and inclusive convergence, and four helper-fact states. Chrome exercised discrete navigation, resizing, Hint, completion and draft persistence. The refreshed screenshots and HTTP check passed. See [teaching update evidence](docs/teaching-update.md).

## 2026-12-14 · Animated proof and course score

**已验证（非核心未验证 0 项）** · All four [acceptance items](SPEC.md#animated-proof-and-course-score-acceptance) ran in the replay copy. Chrome checked actual connector and substitution movement, automatic playback, pause and rewind, a nested binder, a closed branch with an open sibling, diagnostic guidance and raw messages. Scoring checks covered time boundaries, completed levels, old credit, tab handoff and overlapping awards. The final `npm run verify` exited 0 with 31 Node tests, the Lean probe and isolation checks, all 182 reader blocks, 77 levels and all browser suites. The local service at 127.0.0.1:4187 returned a proved witness example on Lean 4.30.0. [Evidence and recordings](docs/replay-update.md) include the scope and known limits.

## 2026-12-15 · Practice and syntax previews

**已验证（非核心未验证 0 项）** · The [M, L and S acceptance checks](SPEC.md#2026-12-15--individual-proofs-within-77-levels) passed on macOS with Chrome and isolated Lean 4.30.0. The full `npm run verify` exited 0. It ran 35 Node tests, all 182 reader blocks, every one of the 114 proof targets, and all 50 syntax illustrations. One continuous browser run visited 13 sections, completed 114 proofs, and restored 77 awards after reload. The 360 px test kept the statement in view during proof and footer navigation. The reversed-reply test recorded the final required submission once.

已验证 · The existing 4188 service served the production build and checked a two-proof level in a fresh browser profile. The 4187 service still matched its own replay build and proved a smoke example. Both services and their separate browser records were left in place. This run did not repeat the Finder cold launch or the port-conflict test. Linux and fresh dependency setup remain outside this checked environment.

The final checks and [handoff](docs/practice.md) are in this project copy. An initial run stopped because the outer command sandbox prevented Lean from applying its own isolation profile. The approved rerun kept the worker isolation enabled and passed its restriction test. The Memorix interface was unavailable in this session.

## 2026-12-17 · Proof explanations and notation

**已验证（非核心未验证 0 项）** · The seven [feedback checks](TASKS.md#2026-12-17--feedback-on-proof-explanations) ran in the Practice copy at `.local/feedback-2026-12-17`. The site remains in English. Port 4191 is loopback only. The existing launchers and the earlier editions are unchanged. Reload the local preview to get the current script and styles.

- 已验证 · `node tests/feedback-course.mjs` checked all 13 lesson examples and 114 individual answers on Lean 4.30.0. The returned steps covered 87 rewrites with a match, 6 ring normalizations, 63 introductions and 10 applications of `le_trans`, including five that left a middle value to determine. Counts are for the steps the Lean bridge exposes.
- 已验证 · `FEEDBACK_SHOTS=1 node tests/feedback.mjs` checked Explorer, both searches, theorem types, supplied and open premises, proof-tree context, ⊥ in four views, and long formulas. It exercised reduced motion and sampled actual playback during typing, matching and the ring explosion. It also tested reversed rewrites, rewrites in a hypothesis, compound premises, renamed variables, an unsupported polynomial expression and focused branches.
- 已验证 · Chrome checked the live 4191 build at 320 px and 360 px. The first narrow layouts needed extra scrolling to see some conclusions. The updated layouts fit each named final animation, including the step readout. The long existential, its definition controls and its witness slots remain available on narrow and desktop views. The built HTML, JavaScript and CSS matched the served bytes. An HTTP check proved 2.3 and returned `b ≤ c` after `apply le_trans hab`.
- 已验证 · `npm run verify` exited 0. The run covered the build, the real Lean probe, 35 Node tests, worker isolation, 182 textbook blocks, 77 levels, 114 proofs, 50 syntax previews and the browser suites. One continuous course run restored 77 distinct awards after reload without browser or network errors.

See [D-015](DECISIONS.md#d-015--2026-12-17--explain-the-lean-step-the-learner-actually-entered). When a rewrite sequence changes both sides, its initial match is labeled explicitly. For ambiguous traces and unsupported expressions the interface keeps the available Lean states. Checks used local macOS Chrome and the existing Lean toolchain. Other operating systems and browsers were outside this review.

The initial build through a shared dependency link disturbed the root packages. With the user's approval the original packages and command entries were restored. The unintended pnpm artifacts were retained in the copy under `.local/pnpm-backup`. The copy now has independent dependencies. Version checks covered 32 installed packages, and the six command links agreed with the restored installation. The only directory comparison difference was the macOS .DS_Store in the root dependency directory.

The root working tree had pre-existing changes. This is a local, uncommitted copy. The review was a self-check. Memorix was unavailable, so the handoff is stored here and in the cleaning logs.

## 2026-12-17 · Practice launcher

**已验证（非核心未验证 0 项）** · At this earlier milestone the root `Start Lean for All - Practice.command` opened the feedback release on [4191](http://127.0.0.1:4191/). Earlier Practice drafts and scores belong to port 4188. The teaching launcher uses 4187. The previous Practice launcher is backed up under `.local/launcher-practice/release-2026-12-17/backup/` in the project root.

- 已验证 · The staged script rejected different JavaScript and different CSS separately. The installed launcher passed `node tests/launcher-conflict.mjs`.
- 已验证 · Finder launched the service with 4191 free and Chrome displayed section 3.4. The [live test](../feedback-2026-12-17/.local/live-PxSLTb/result.json) compared HTML, JS and CSS byte for byte. Lean 4.30.0 returned proved, error and incomplete. A separate Chrome profile completed the two proofs in level 2.1/10 and restored one award after reload.
- 已验证 · A browser observation timed out during the second Finder run. Two further invocations of the installed script with a URL recorder requested the same address, kept PID 43405 and added no server logs. The existing 4187 and 4188 processes retained their PIDs.

## 2026-12-17 · Handbook baseline

已验证 · The source copy of the Practice edition built with npm. The first sandboxed Lean invocation could not create the nested macOS sandbox. With the outer permission approved, npm run probe and npm run test:phase0 exercised the isolated Lean 4.30.0 worker and Chrome. The session confirmed the starting statement, errors and admitted proofs. The user approved H1–H8 and the Practice launcher replacement. Source changes are confined to the handbook copy.

## 2026-12-17 · Handbook and first proofs

**已验证（非核心未验证 0 项）** · The active Practice release is `.local/handbook-2026-12-17` on [4191](http://127.0.0.1:4191/). The earlier feedback and Practice copies remain available. [H1–H8 evidence and limitations](docs/handbook.md) include screenshots, the independent review and local launch results.

- 已验证 · The corrected [full run](.local/handbook-verify-02.log) exited 0 with 35 Node tests, actual Lean and macOS isolation checks, 182 book blocks, 77 levels, 114 individual proofs and 50 syntax illustrations. Chrome checked each reference row, starting tree, exercise rule and calc link, then restored every award.
- 已验证 · The course index matched all 127 document lists and 387 references. The independent review rechecked the corrected tree geometry, use of Lean’s printed short types, unfinished-declaration selection and the parsed calc link. Real browser checks also covered the 320 and 360 px layouts, editing, the timer, quick and detailed animation and unfolding.
- 已验证 · The installed Practice launcher passed the two collision checks. It opened the new 4191 service through macOS, reused it twice, and left 4187 and 4188 running. The [live check](.local/live-6M7t5P/result.json) returned three Lean outcomes and restored one level after two proofs. The [upgrade check](.local/upgrade-rEaJ2X/result.json) preserved 13 entries from an isolated previous-client session, including an earlier simp award and a partially completed level. Finishing the remaining proof earned exactly one additional award.

The project log and this copy contain the handoff because the Memorix interface was unavailable on resumption. The release is local and uncommitted. User acceptance remains separate.

## 2026-12-17 · Practice proof help

**已验证（非核心未验证 0 项）** · A–D in TASKS.md. The [Practice site](http://127.0.0.1:4191/) uses the existing handbook copy and launcher. Refresh to see the new interface. [Work and evidence](../proof-help-2026-12-17/.local/) include the earlier source, tests and assets under before/.

- 已验证 · Handbook now lists 55 forms for 29 syntax entries, including three names in a single rcases pattern and patterns for three inputs. Lean 4.30.0 checked them in context and the explicit argument order for 177 declarations was compared with Lean's data.
- 已验证 · 140 comments explain the reasoning in 68 long answers. The 46 shorter answers are unchanged. Browser tests submitted the actual displayed code and restored all 77 awards for 114 proofs. All 50 first-time illustrations still ran. Manual review is retired by user choice.
- 已验证 · An overflowing #check row follows the cursor, typed prefix and current progress. On the [live level 74 check](../proof-help-2026-12-17/.local/live-help-P0sYmv/result.json), Chrome kept 19 saved keys, restored the old draft, promoted div_pos and then abs_mul, and awarded the annotated solution once. The original examples, course statements, dependencies, restrictions, scoring, storage and checker stay unchanged. Recommendations can miss an alternate solution.
- 已验证 · [Full npm run verify](../proof-help-2026-12-17/.local/verify-02.log) exited 0, including 35 Node checks, isolation, 182 textbook blocks, desktop and narrow Chrome tests. The first run caught a test that checked the progress count before the async award appeared. See TASKS.md for the corrected wait and the compact classical card check. [Local release](../proof-help-2026-12-17/.local/live-NIe9nF/result.json) and [prior client](../proof-help-2026-12-17/.local/upgrade-JnsYuZ/result.json) checks used separate Chrome profiles without touching personal browser data.

Self-reviewed, no commit or public deployment. The Practice copies remain local and ignored by Git. Memorix observation 2852. User acceptance remains separate.

## 2026-12-18 · Chapter 0 release

**已验证（非核心未验证 0 项）** · NNG4 is integrated as the natural-number primer before MIL in the Practice edition. The [acceptance checks](TASKS.md#2026-12-17--chapter-0-full) cover all five slices. See [source, adaptation and verification](docs/nng.md).

- 已验证 · The pinned NNG4 source check matches all nine enabled worlds and 79 statements. Lean 4.30.0 checked all 79 starters and answers, nine examples and 54 syntax illustrations. The four explicitly taught automation exceptions, proof-tree branches, repeated statements and final `flt` application passed their safeguards.
- 已验证 · The final `npm run verify` exited 0. It included 35 Node tests, isolation, all 182 MIL reader blocks, 77 MIL levels, 114 MIL proof targets, the NNG browser and upgrade suites, all prior editor and teaching regressions, and a fresh-profile walk through all 156 levels. Reload restored 156 awards for 193 proved submissions. No browser or network errors were reported.
- 已验证 · The isolated upgrade test restored 16 items from the previous Practice client, including a saved partial proof, settings and prior awards. The live 4191 test matched its build, completed search and received a proved response from the real Lean service.
- 已验证 · The independent review corrections and the final screenshot suite passed. Chrome rendered 34 desktop and mobile captures plus five contact sheets. The suite covered 360 px and 320 px layouts, dark mode, reading, exercises, hints, the Handbook, proof trees, diagnostics and narrow-screen overflow.

The first complete run stopped at one stale feedback test that expected the word `tactic` in the search help. The current help advertises an NNG exercise ID and a Lean declaration. The assertion was updated to check `NNG 12` and `le_trans`. The focused suite passed, then the final full run exited 0.

The release remains local on 127.0.0.1:4191. No files were deleted. No commit, push or public deployment was made. The root source files and launcher were preserved. Linux and fresh dependency provisioning remain unverified, as does learner feedback. The prior approval review rejected the requested Memorix write outside the project, so the handoff is kept in project documentation and the cleaning log. User acceptance remains separate.

## 2026-12-18 · Course map and NNG baseline

已验证 · The working copy matches the Practice sources. npm run build, npm run probe and npm run test:phase0 exercised Lean 4.30.0 and Chrome, including good, invalid and incomplete proofs. The first sandbox rejected nesting, so the latter two commands ran with outer approval and the original inner isolation. [Original behavior](.local/diagnosis.json) records the missing number rules and simp_add, plus a successful tauto proof absent from Handbook. The 4191 service reported 4.30.0. The user confirmed M1–M4 and existing credit limits before implementation.

## 2026-12-18 · Course map and NNG continuation

**已验证（非核心未验证 0 项）** · M1–M4 已验证。All four outcomes are core. SPEC has no non-core items.

- 已验证 · `npm run build` completed. `npm run test:map` checked all four chapters, 156 routes, progress states, keyboard navigation, desktop, narrow screens and dark mode.
- 已验证 · `npm run test:nng` checked the pinned NNG4 source, 79 Lean-checked targets, 55 named results, nine examples, Handbook, editor completion, proof states, eligibility rules and the Chapter 0 to MIL handoff. The syntax suite verified all 56 illustrations. Fifty-four are linked to proof answers for automatic first-encounter previews. `tauto` and `simp_add` remain separately checked and ineligible for points.
- 已验证 · `npm run test:nng-upgrade` restored 16 old-client records in an isolated profile. Completing the remaining proof produced three awards and no browser errors. `npm run test:course` submitted all 193 proofs and restored 156 awards.
- 已验证 · Follow-up suites passed individually for browser interactions, all 13 guided lessons, teaching, replay, theme, multi-proof scoring, syntax previews, proof help, Handbook, editor, calc, definitions and proof explanations. The preview suite rendered 54 answer-linked cards at 320 px. Handbook verification checked 63 example forms and 266 argument lists. The feedback run checked 128 examples and answers.
- 已验证 · The release backup matched the former Practice copy before synchronization. The course-map files were copied into the launcher's existing `.local/handbook-2026-12-17` target, then the loopback service was restarted as PID 17830. `npm run test:nng-live` passed against 4191. It compared the served HTML, JavaScript and CSS byte for byte, checked Lean 4.30.0, proved fully qualified NNG rewrites, `simp_add` and `tauto` through the actual API, searched for NNG 79 in isolated Chromium, checked a real browser proof, and reported no console, page or network errors. The older-client upgrade restored 16 saved items.

The root launcher still targets the active copy, and the listener remains bound to 127.0.0.1. No personal browser profile was read. An earlier Chrome launch attempt ended with status 137, but the final isolated live regression completed successfully. Linux and fresh dependency provisioning remain unverified. Memorix was unavailable, so the handoff stays in project documents and cleaning logs. User acceptance remains separate.

## 2026-12-19 · Rewrite, induction and NNG Handbook

- R1–R4 已验证 · The isolated checks exercised the first `rw` preview, the reverse rewrite and redundant-line feedback, both induction spellings, case-level status, 320 px layout and NNG Handbook scope. The NNG reference audit covered all 79 exercises, nine examples and 205 available references in lesson order. Learners can still enter their own proofs and receive credit under the existing rules.
- Upgrade checks 已验证 · On isolated same-origin runs, the prior MIL client preserved 16 records including a partially completed level and settings. The prior NNG client retained 11 records and restored a draft, its previous score and a newly presented earned rule. These checks used separate profiles.
- R5 已验证 · The complete isolated regression passed, including 193 browser proof submissions and 156 score records after reload. The continuation resumed at replay after the initial test process stopped. The two log files are `.local/nng-learning-verify-05.log` and `.local/nng-learning-verify-05-resume.log`. The earlier full run exposed an unsuffixed MIL declaration missing from the catalogue. The repair restored the general and natural-number forms and was covered by the final run.
- Independent review 已验证 · The review reproduced a branch completion defect in bullet and consecutive tactic scripts. Replay now follows Lean goal IDs, including pending subgoals. Tests cover solved, open, failed and admitted branches, reversed order, rewrites using `ih` and a redundant tactic after the proof steps close both cases. Simultaneous changes that cannot be assigned to one branch use the ordinary transition.
- 4191 release 已验证 · The 263-file backup matched the previous release. PID 32167 listens only on 127.0.0.1:4191 from the original Practice target. HTTP returned the exact tested HTML, JavaScript and CSS. Lean 4.30.0 proved the actual reverse rewrite and produced both induction branches and the `ih` rewrite. The initial live smoke script timed out because it attempted to type behind the first-time NNG 79 preview. The corrected script verifies the preview, dismisses it as a learner would and checks the exact Lean response. The full run passed in `.local/nng-learning-live-02.log`.
- Live upgrade 已验证 · Separate isolated Chromium profiles loaded two historical clients at the same 4191 origin. The MIL scenario retained 16 records, including the dark theme, editor settings and a draft in the second part of a level. The NNG scenario retained 11 records, including a draft and a prior score, and showed the earned `Nat.zero_add` rule. Both scenarios continued to award new points without altering prior scores. Evidence is in `.local/nng-upgrade-9pSpI8/result.json` and `.local/nng-handbook-upgrade-1kFnH0/result.json`.
- Preservation 已验证 · The launcher, project originals outside the authorized cleaning log, the storage code, Lean and dependency pins, grading rules and previous release backup were preserved. The application still uses the original address and storage keys. No personal browser profile was inspected. No public deployment or Git commit. Memorix tools were unavailable and the CLI brief could not access its state, so the handoff is recorded in this project.

**已验证（非核心未验证 0 项）** · All local core checks passed. Linux and fresh dependency provisioning are outside this run. User acceptance remains separate.

## 2026-12-20 · NNG teaching baseline

已验证 · The Practice working copy matches the backed-up release. The existing course opens on the worked 0.1 example. Its first rw card introduces exact in the example before NNG 14 and the first induction illustration uses congrArg before NNG 18. Rule lists and explicit arguments do not trigger new syntax cards. No standalone NNG tutorials exist. Build, probe, phase0 and test:nng ran against the baseline, covering the checker and 79 NNG tasks with 205 available references. The operating-system isolation of the Lean worker needs approval outside the outer development sandbox. 4191 was not listening during baseline inspection.

## 2026-12-20 · NNG tutorials before practice

**已验证（非核心未验证 0 项）** · T1–T5. The first 24 lessons teach the opening three sections. Across all nine NNG sections, the course now has 62 separate tutorials, 72 editable Lean drills and a relevant tutorial link for each of the 79 scored exercises. Lesson clues precede worked answers. Tutorial drafts and completion remain separate from exercise drafts, time and credit. See [tutorial learning flow](docs/nng-learning.md).

- 已验证 · `npm run test:nng-learning` passed inside the complete regression. Lean checked each starter, completion, original statement and 58 alternate proof forms. Chrome checked every tutorial, 70 wrong choices, their feedback and all 79 links. It covered wrong and incomplete proofs, valid shortcuts, delay across edits and closing, timer pause and resume, saved drafts, keyboard flow, dark and reduced-motion states, and touch at 320 × 568 px.
- 已验证 · `npm run test:preview` checked all 54 first-encounter cards at 320 px. The first full run found the `alternatives` card explanation 7 px below the visible area. The compact two-branch layout recovered the space without changing the card text or lowering the layout assertion. The rerun passed.
- 已验证 · The full `npm run verify:isolated` passed after the layout fix and the Handbook browser test was made to wait for DOM readiness followed by the rendered course row. It included 48 Node tests, worker isolation, 182 reader blocks, all 193 course proofs, 156 awards after reload and the tutorial suites. A focused Handbook browser rerun and the full rerun both passed.
- 已验证 · The targeted independent review found 13 false rejections among 22 method variants on ten tutorials. The fixes preserve Lean's acceptance as the mathematical check and allow equivalent syntax, renamed hypotheses and other valid proof shapes when the required teaching step is present. The main suite now checks 58 variants.

Practice synchronization is 已验证 · The files in `.local/handbook-2026-12-17` match the work copy, excluding per-copy dependencies, `.local` learner and test data, `.lake` build data and `.git`. Existing test-only `before/dist`, `prior-nng-dist` and `release-backup/dist` fixtures were copied with `--ignore-existing` and each matches the fixture in the work copy.

Live acceptance is 已验证 · `npm run test:nng-learning-live` exited 0 at `127.0.0.1:4191`. It compared the served HTML, JavaScript and CSS byte for byte, checked Lean 4.30.0 and a real proof, exercised all NNG learning scenarios in fresh profiles, and restored old MIL and both NNG client records including partial work and awards. One aborted `/api/check` request during a rapid edit was verified as cancellation of an obsolete editor proof. The UI test now filters only that exact abort signal and still awaits the winning check. The final isolated run had no page, console or other network errors.

No files were deleted, no personal browser profile was read, and there was no Git commit or public deployment. Linux, clean dependency provisioning and outcomes with human learners remain outside this local verification. User acceptance remains separate.

## 2026-12-21 · Settings → Reset progress

**已验证（非核心未验证 0 项）** · Standard delivery. The Practice launcher still serves .local/handbook-2026-12-17. The project root contains the work copy .local/reset-button-20261221 with the previous files in its .local/before directory.

1. 已验证 · Chrome failed the original missing-button check. The new control opens confirmation from Settings. Cancel and Escape preserved seeded course records byte for byte.
2. 已验证 · The archive was read back, existing backups and settings survived, and 0.1 First proofs showed 0/156, zero points and zero recorded time after reload. Chrome re-earned credit with Lean and reset again. A second tab refreshed without writing back stale time. Simulated write failures covered archive refusal, interrupted writes, a refused marker and a full quota. Independent same-model review identified two reproducible issues. Reverse-order rollback handles short values expanding to JSON null. Ignoring stale timer and award callbacks keeps them out of the unsaved draft cache. Both regressions ran after the fixes.
3. 已验证 · The final production build and all 51 Node tests ran. The probe, phase0, nng-start, editor-input and replay ran. Chrome covered touch at 320 × 568, dark theme, two tabs and a fresh proof. The work copy's .local/reset-progress-3bHA6F and .local/reset-progress-8PIrvc contain the isolated and live results and screenshots. The 4191 run had no page, network or console errors. The nng-live test checked HTML, JS and CSS bytes, Lean 4.30.0, search and proof submission.

The new workflow keeps local archives without a restore UI. Refresh pre-update tabs before resetting. Clearing site storage loses the archives. No personal browser state was used. The entire verify pipeline and abrupt process termination during a reset were not tested. No Git commit or public release. Memorix #3262.
