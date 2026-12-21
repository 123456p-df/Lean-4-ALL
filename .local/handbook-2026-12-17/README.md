# Lean for All · Practice

Begin with a natural-number proof primer, then study the first three chapters of [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/) in one English browser workspace. Read a section, change the proof and follow its goals, definitions and theorem references. Lean 4 checks each edit on the local service. The browser needs no Lean installation, editor extension, API key or account.

## Open the course

On the prepared Mac, double-click **Start Lean for All - Practice.command** in the main project folder. It opens the current Practice edition on [Practice 4191](http://127.0.0.1:4191/). A matching service continues running after the launch terminal closes. Reopening the launcher reuses that service. Refresh an older tab to load the new editor.

For a foreground session, run this command from this directory with port 4191 free.

```sh
PORT=4191 npm start
```

The service warms up Lean in the background. A new browser profile starts at **0.1 First proofs**. Existing saved locations load from this same address and preserve earlier MIL drafts, settings and awards. Each port has its own drafts, scores, settings and history. Earlier Practice work belongs to port 4188. **Start Lean for All.command** opens the earlier teaching edition on port 4187. Press Ctrl+C in the server terminal to stop a foreground session.

### Reset course progress

Refresh any tabs opened before this update. Open **Settings** in the top right, choose **Reset progress** and review the confirmation. **Cancel** or Escape keeps your work. **Reset all progress** restarts all four chapters at **0.1 First proofs** with fresh drafts, tutorials, syntax previews, scores and timers. Appearance and editor preferences stay in place. Use **Reset code** in the editor to restart only the current proof.

The course saves a backup in this browser before resetting. Backups use site storage and have no restore button. If storage is full, copy any unsaved edits before leaving the page. Clearing site data also removes the backups.

### Start with natural numbers

Open **0.1 First proofs** and choose **Start tutorial** in the card above the example. Read what the statement says, predict the next move, then type a proof in the separate Lean editor. Tutorials can be paused and resumed, carry no points, and leave exercise drafts and timers alone. **All tutorials** opens the full chapter list. When you reach a scored exercise, replace `sorry` and use **Run** to ask Lean to check your own proof. **Hint** starts with a clue and links back to any earlier tutorial you have not completed. The full answer stays collapsed until you ask for it. Search accepts a section such as 0.4, a level such as NNG 12, or an ID such as 0.4/3. Repeated statements still have independent drafts and awards.

Chapter 0 follows the nine active worlds of Natural Number Game 4 in prerequisite order. The course uses Lean’s standard natural numbers, so each proof carries directly into Mathematics in Lean. Use **Course map** to browse all four chapters and see level progress. At the end of 0.9 Powers, **Skip to MIL 1.1** keeps your Fermat exercise draft and gives no proof credit. Completing the proof also makes **Next level** enter **1.1 Getting Started**. You can open any MIL chapter from the outline or chapter picker at any time. See [Chapter 0 source and verification notes](docs/nng.md).

The first NNG tutorials teach you to read the target, replace `sorry`, write and run `rfl`, use a named fact, and enter a rewrite before NNG 2 asks you to do it alone. NNG 3 practices two rewrites in one list. NNG 4 teaches the reverse arrow `←`. In 0.2 Addition, the tutorial has you prove the zero and successor branches in separate steps before the scored exercise. **Animation** then lets you replay Lean's actual induction states. If a check fails, **InfoView** shows the last available goal above the diagnostics.

The **NNG Handbook** offers rules supplied by the current section and named results from finished exercises. **#check**, **Search**, **Explorer** and editor completion use that scope. You keep your earned results when revisiting an earlier section. In chapters 1 to 3, **Handbook** offers the full catalogue and live Lean lookup. Hand-written proofs follow the same grading throughout.

### Try two proofs in one level

1. Click the moon in the header. The new theme spreads from the button. Click the sun to switch back. The system or course **Reduce motion** setting changes the palette immediately.
2. Expand **2. Basics**, then use the arrow beside **2.1 Calculating**. Open **04 Reorder products**. On a phone, open the course outline with the top-left button first.
3. With a fresh record you will see `by` and `rw`. Follow the animation, read the explanation and choose **Next** or **Start practice**. **Skip preview** or Escape dismisses all remaining cards for this proof. Look up a topic later in **Handbook**. The illustrations use separate Lean examples.
4. Replace the placeholder and select **Run**. One check mark and **1 of 2 complete** mean your first proof is saved. The course count has not changed yet. Choose **Continue proof 2** or a numbered button. The second proof introduces `←` if you have not encountered it yet.
5. Finish both original statements to earn one level. **Score** shows the result. Reopen the level or refresh to revisit your work.

The course has **156 scored levels**. Chapter 0 adds 79 levels across nine sections. The existing MIL chapters keep their 77 levels across 13 sections and 114 individual proofs. Each target has its own draft and Hint. The MIL levels with several proofs use the numbered buttons. Several holes in one proof stay together. **Read section → Open as level** takes you into practice, while **Open in editor** keeps the full book excerpt available separately.

New syntax follows your history on this device, including visits out of order. Seen or skipped topics do not prompt again automatically. Left and right arrows navigate the preview. **Show explanation** jumps to the result. With reduced motion, **Show before** and **Show after** compare the two states.

### Find a theorem and write a proof

1. In **2.3**, select `le_trans` in the **#check** row above the editor. **Handbook** opens on the left. Read the two inputs in order. Given `hab : a ≤ b`, the command `apply le_trans hab` leaves `b ≤ c` to prove. If you also have `hbc : b ≤ c`, write `exact le_trans hab hbc`.
2. Search **Handbook** by name, part of a formula or a tactic. Try `#check sq_nonneg` to see why `(x - 1)` counts as one argument. Compare `linarith`, `nlinarith` and `norm_num`, or look up `rintro` to compare three inputs with one pattern. Press Enter on a full name outside the list to ask Lean about the current document. **Open in Explorer** shows the declaration in context.
3. Drag the handbook’s right edge or focus the divider and use the arrow keys. The width is saved. On narrow screens close the drawer to return to your proof.
4. Type a prefix or press Ctrl+Space in the editor. Use ↑ / ↓ to select a name. Tab, Enter or a click inserts it. Escape dismisses the list. **Settings → Code completion** turns suggestions on or off. Typing `[` inserts `[]` with the caret inside, even with completion off. Select text to wrap it. Typing `]` skips the closing bracket.
5. In **Proof tree**, read **Initial context** and the starting goal before writing the first tactic. Collapse the context for more space. In **Translation**, select an application to see the definition, its arguments, where it occurs and the result of unfolding it.

The 52 exercises in chapters 1 and 2 ask you to show your steps. The banner names any automatic tactic being taught on that proof. Other listed shortcuts, including `simp`, cannot earn credit there. A proof may be valid Lean and still need a different method for practice. Examples and chapter 3 remain available for unrestricted practice within the course.

In Chapter 0, `tauto` and `simp_add` run in Lean and appear in syntax search, Handbook and editor suggestions. They remain outside the exercise credit rules, so the interface reports Lean’s result and asks for a credit eligible proof.

Search for `rcases` to compare a pair, a triple, two witnesses with evidence, and alternatives. For `h : A ∧ B ∧ C`, `rcases h with ⟨ha, hb, hc⟩` gives you a proof of each part. Look up `mul_assoc` to see the full call `mul_assoc a b c`. The numbered list explains each explicit input. Open **Inferred by Lean** for the hidden inputs.

In level 74 the first hole follows a proof that `|c|` is positive. Look for `div_pos` near the front of **#check**. As you fill in that bound, the row brings `abs_mul` forward. Type a name prefix to prioritize a different rule. Select any name to see its type and arguments. The order is a suggestion and may differ from your solution. In a long **Hint**, read the green Lean comments for the purpose of each stage. The comments can stay in the proof when you run it.

### Practice calc

Choose **Learn calc** in **Quick guide**, the `calc` handbook entry, its syntax preview or the reference row of a proof that teaches it. Follow the worked example, align the lines under `calc`, put the reason after `:=` and start the next line with `_` to reuse the previous right side. **Check calculation** sends the tutorial proof to Lean. **Return to lesson** restores your place. This separate exercise saves its own draft, pauses the level timer and earns no points.

### Watch a proof grow

- In **3.4 → Proof tree**, start at `P ∧ Q`. Click **Next** to draw the two branches. Two more clicks close `P` and then `Q`. **Previous** steps back and **Replay** starts from the root. Clicking a tactic in the editor jumps to that point in the proof.
- In **3.2 → Example → Animation**, click **Next** four times. First pick `3`, then watch it move into the place of `n`. The quantifier disappears and Lean confirms `3 + 1 = 4`. Play and pause at any point in the motion. With **Reduce motion** on, each click reveals the corresponding stage immediately.
- Try `use 2` in this example. InfoView shows the remaining condition. At the last line of **3.4**, change `exact hq` to `exact hp`. Compare the supplied type with the target and follow the suggested correction. Select the line number to return to the source. **Lean message** contains the original diagnostic.

### Score

Open **Score** in the header for total points, completed levels and recorded time. Select a completed level to revisit it. Each level earns 100 points and up to 50 bonus points once all its proofs are complete. One timer spans those proofs. Every six full seconds of visible practice time costs one bonus point. The base stays at 100 even after five minutes. Reading and thinking count. Leaving the exercise or opening a first-time syntax preview pauses the timer. The last required submission sets the time for the award, even if Lean replies in a different order. Examples, partial levels, altered statements, hints alone and repeat submissions add no points. Older completed levels without time data get the base points only.

### A five-minute tour

1. In **3.4**, click `constructor` and choose **After** in InfoView. Click the branch for `Q`. The editor selects `exact hq`. Use **Previous** and **Next** to move through the proof. Drag the handle under the editor to change its height. A second handle adjusts the columns on desktop.
2. Open **2.1 Calculating → Animation**. Press **Next** once in the quick `simp` illustration. The expression reduces to `x` and Lean closes the equality. The quick `ring` illustration also plays through in one advance. Select **Detailed** on a traced `simp` to visit actual rewrites one at a time. Click a rule to explore it.
3. In **3.6 Sequences and Convergence**, click `ConvergesTo` in a hypothesis. Read the three conditions and inspect the tolerance band alongside Lean and mathematical notation. Use **Unfold ConvergesTo** for the quantified formula. In the proof tree, go to `have ha` and click the wand. Step from the main goal to the auxiliary goal and then to Lean’s result.
4. In **2.3**, click `le_trans`. Compare its premises and conclusion. Follow a related statement or click a premise for the mathematics. Use **Read section** to open the source textbook and **Open in editor** to check a passage.
5. Open **Levels** to browse 13 guided exercises and 64 textbook levels through **C03 S06**. Keep the starting statements and replace each `sorry` with a proof. **Hint** reveals a complete prewritten answer checked by Lean. Closing it returns to the unchanged draft. Only submitting a valid proof earns credit.

**Shortcuts** · Ctrl/⌘+Enter runs immediately. Edits also run automatically after a short pause. Ctrl/⌘+K searches lessons and Lean names. Type `\and`, `\forall`, `\R`, `\to` or `\.` followed by Space or Tab for symbols. Escape followed by Tab moves focus out of the editor. Settings include editor size, dark mode and reduced motion.

## Prepare a different machine

The verified host is Apple silicon macOS with Node.js 26.7.0, npm, Git, Lean 4.30.0, precompiled Mathlib and Google Chrome. Use Node.js 22.18 or later for the TypeScript test imports, with a current browser. The server operator needs a matching Lean installation and compiled Mathlib dependencies. The package lock and Lake manifest are tracked.

1. In a fresh checkout with the matching toolchain available, run `lean --version` and confirm **4.30.0**. Install the project packages with `npm install --ignore-scripts`.
2. Supply the directory **containing** `mathlib` and its sibling Lake packages. An existing compiled tree can be used read-only via `export LFA_PACKAGES="/absolute/path/to/.lake/packages"`. A local path stored in `.local/packages` takes second priority. Otherwise the service reads `.lake/packages` in this checkout. For a fresh installation with network access, `lake exe cache get` is the normal provisioning path from the pinned manifest. Fresh provisioning has not been independently tested here.
3. Run the following from the project root.

```sh
npm run build
npm run probe
npm start
```

The host checks the Lean version, Mathlib toolchain and Mathlib Git revision at startup. Keep the package Git metadata. A missing or mismatched installation must be corrected on the service host. Read [deployment and isolation](docs/deployment.md) before changing environments. Serve locally only. A static file host cannot run Lean.

## Develop and verify

`npm run dev` starts the service and watches the browser bundle. Refresh the page after a change. Restart for service or Lean changes. Rebuild to recopy the reader content, HTML and license notices. `PORT=4174 npm start` selects a different loopback port.

Run `npm run verify:isolated` for the production build and isolated course regressions. With the checked build running on Practice 4191, `npm run test:nng-learning-live` runs the live checks. `npm run verify` runs both in that order. Playwright uses the standard macOS Chrome installation, a browser given by `CHROME_PATH` or an available Playwright Chromium. Browser tests use new profiles, ephemeral loopback ports and project-local test output.

| Command | What it checks |
| --- | --- |
| `npm run probe` | Real proof states, trace, definition instantiation and declaration inspection |
| `npm run test:phase0` | Browser to HTTP to Lean for correct, erroneous and admitted terms |
| `npm test` | All guided lessons, engine regression cases, transport and worker behavior |
| `npm run test:isolation` | Controlled file, child process and loopback checks outside and inside the worker policy |
| `npm run test:book` | Every book block, its status and inline formula rendering |
| `npm run test:levels` | All 77 grouped starters and solutions, pinned reader coverage, convergence structure and helper-goal states |
| `npm run test:practice` | Each of the 114 starters and solutions against the reader and Lean, including dependent proofs and multiple holes |
| `npm run test:nng` | Pinned NNG4 targets, all 79 starters and answers, lesson examples, search, drafts, score, and the Chapter 0 to MIL handoff |
| `npm run test:map` | All four chapter routes, 156 level dots, selected and partial progress, keyboard navigation and narrow screens |
| `npm run test:nng-learning` | Rewrite and induction regressions, all 62 NNG tutorials, 72 Lean-checked drills, 79 practice links, saved-state isolation and the 320 px touch path |
| `npm run test:nng-upgrade` | Two same-origin upgrades covering the older MIL client and the previous NNG client. Check solved proofs, awards, drafts, settings, partial progress and earned NNG results |
| `npm run test:nng-learning-live` | Compare actual 4191 assets and Lean version, then run the rewrite, induction, Handbook and both previous-client upgrade scenarios at that address |
| `npm run test:course` | Fresh learner traverses all 156 levels, checks all 193 proof targets, and restores awards after reload |
| `npm run test:syntax` | All 56 illustrations and their saved Lean states. After intentionally changing an example, review the changes from `npm run syntax:generate` |
| `npm run test:theme` | Button origin, radius, intermediate pixels, rapid presses, fallback, reload and reduced motion |
| `npm run test:within-level` | Sidebar, proof controls, Hint, independent drafts, shared scoring, reversed replies, narrow editor widths and mobile navigation |
| `npm run test:proof-help` | Argument forms, Lean-checked annotated answers, complete reference sets, cursor movement and recommendations |
| `npm run test:preview` | Personal history, timing, Handbook lookup, keyboard, touch, reduced motion and all 54 answer-linked first-encounter cards at 320 px. `tauto` and `simp_add` use their separate NNG reference and credit checks |
| `npm run test:course` | A fresh profile visits all 156 levels, checks 193 proof targets, reads all 54 answer-linked first-encounter cards, submits every answer and restores 156 awards after reload |
| `npm run test:handbook` | Recheck the course index, types and examples with Lean. Exercise early practice, initial goals, handbook, editing, calc, quick animations and definition applications in Chrome |
| `npm run test:feedback` | Recheck the earlier teaching examples and visual explanations with real Lean data |
| `npm run test:browser` | Playwright interactions, discrete navigation and playback, diagnostics, recovery and stale responses |
| `npm run test:study` | Complete all 13 guided exercises through the editor and verify persistence |
| `npm run test:teaching` | Translation, `have`, desktop and touch resizing, final-level Hint, completion and reload |
| `npm run test:replay` | Progressive tree drawing, manual and automatic animation, witness substitution, diagnostics, time-based credit, tab handoff and mobile reduced motion |
| `npm run benchmark` | Separate cold request and 39 warm HTTP checks, with local timing records |
| `node tests/live.mjs` | Separate check of the 4191 release, including served files, Lean responses, initial context, handbook queries, early rules and one restored award for two proofs |
| `node tests/practice-upgrade.mjs` | Separate 4191 compatibility check. A fresh profile uses the retained feedback client, reloads the current client and continues a partially completed level with its draft, settings and old award intact |
| `node tests/launcher-conflict.mjs` | Separate launcher check with port 4191 free. Test a JavaScript mismatch and a CSS mismatch independently. Each listener keeps its port without opening a browser |
| `node scripts/check-worker-lifetime.mjs` | Optional real-clock worker recycling check. Pass `count`, `idle` or `age` to run an individual case. The full check takes about 15 minutes. |
| `SHOT_SET=review-01 npm run test:screens` | Optional desktop and mobile captures. Use a new set name per run |

## Scope and sources

The service preloads a course-specific selection from Mathlib. It accepts examples, theorems, definitions, variables, namespaces, sections, open declarations, universes and `#check` within a restricted command subset. It cannot evaluate arbitrary commands or import projects. Expressions and complex tactics that cannot be visualized retain Lean text or a transition view. Course suggestions are authored. No automatic proof completion or exhaustive premise search is included.

**Course material** · Chapter 0 adapts mathematical statements from [NNG4 at its pinned revision](https://github.com/leanprover-community/NNG4/tree/e64e9a071b654e1c1b71d72f2f8b43cfee92e414), under Apache 2.0. Its reading, prompts, examples and solutions are written for this course. The MIL chapters use [the pinned Mathematics in Lean revision](https://github.com/leanprover-community/mathematics_in_lean/tree/dd6d752fedb14082f557913c2dccb2d4851e5173), with [CC BY 4.0 text](https://creativecommons.org/licenses/by/4.0/) and [Apache 2.0 code](public/licenses/MIL-Apache-2.0.txt). [Credits and adaptations](public/licenses/NOTICE.txt) and the bundled license files cover both sources. The build emits software and font notices in `dist/licenses/third-party.txt`. The course, scripts, fonts and math rendering work from the local service without a CDN.

[Rewrite, induction and NNG Handbook](docs/nng-learning.md) · [Chapter 0 source and verification](docs/nng.md) · [Handbook verification](docs/handbook.md) · [Practice checks and examples](docs/practice.md) · [Scope](SPEC.md) · [Architecture](ARCHITECTURE.md) · [Decisions](DECISIONS.md) · [Replay and score evidence](docs/replay-update.md) · [Teaching update evidence](docs/teaching-update.md) · [Prior delivery evidence](docs/delivery.md) · [Progress](PROGRESS.md)
