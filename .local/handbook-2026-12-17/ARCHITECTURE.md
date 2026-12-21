# Architecture

Lean for All runs one English study workspace in the browser and one local service. A check elaborates a complete course document. The editor, InfoView and all proof tools describe the same accepted document revision. Only Lean determines whether a proof has succeeded.

```text
Example / Exercise / Textbook
          │
CodeMirror 6 and React 19  ────────── browser storage
          │
          │  POST /api/check   { code, symbol?, trace? }
          ▼
Node HTTP service ──────────────── dist/ static assets
          │
Bounded queue → isolated Lean 4.30.0 worker → fresh command state
          │                                     │
          │               Mathlib imports, InfoTree, expressions, traces
          ◀─────────────────────────────────────┘
          │
Normalize offsets and results → one revision in the browser
          │
InfoView · Proof tree · Animation · Translation · Explorer
```

## Document lifetime

- `src/App.tsx` owns the lesson, buffer, selected step and view. The initial location is `3.4/Example`. The editor in `src/components/Editor.tsx` provides course-level lexical highlighting, history, diagnostics, symbol shortcuts and range selection.
- A change saves the draft synchronously, advances a ticket and invalidates all earlier derived data. `src/api.ts` waits 410 ms after typing. **Run** checks immediately. Edits in the same workspace cancel obsolete requests. Leaving an unfinished exercise flushes its last edit, even inside the debounce interval. A late reply may record credit only against its own unchanged draft and original statement. It cannot render into the next workspace. Closing an HTTP request cancels queued work. A computation already running finishes within its own deadline.
- `src/storage.ts` stores per-document drafts, preferences, the last location and earned lesson IDs under `lean-for-all.v1.` in origin-local browser storage. A separate in-memory map keeps unsaved edits during navigation when writes fail. Storage failures show a warning. **Reset code** asks first and retains the preceding text under the corresponding `.previous` key. It does not remove prior achievements.
- **Reset progress** in Settings asks for confirmation across all chapters. Under the same lock as level credit, `src/resetProgress.ts` reads known progress keys, writes and checks an archive of raw values under `lean-for-all.archive.<UUID>`, and marks those records as JSON null. Preferences and existing archives stay in place. Write failures trigger reverse-order rollback. After success `lean-for-all.last-reset` points to the backup. A new marker invalidates old tabs and prevents their pending timers and awards from saving. Tabs with unsaved edits keep the warning and text available.
- Credit requires a proved document. Guided exercises keep their starter prefix. Textbook proofs retain the preamble and the selected proposition checked by Lean. Examples, full reader excerpts, guided exercises and individual proofs have separate draft keys. Only failed writes stay in memory, so reopening a proof can pick up another tab's newer saved draft.
- `src/courseScore.ts` records visible level time under `level-time/<id>` and the duration credited on first success under `level-score/<id>`. Both are milliseconds. The clock uses `performance.now()`, checkpoints at five-second intervals, and saves on visibility loss, page hide and navigation. A returning tab reads the latest saved time. A submission captures its duration before waiting for Lean. The score panel derives points from the credited duration. Prior `complete` entries without a time carry only base credit. Separate storage keys preserve unrelated awards and a Web Lock serializes updates on supporting browsers.
- `src/diagnostics.ts` matches known Lean messages and uses local context from their tactic span when available. A matching hypothesis suggestion requires the displayed type and its expression tree to match the goal. InfoView keeps the raw message and the editor offset. Unrecognized warnings and errors show their original text by default.
- The editor height separator uses pointer capture and keyboard controls. A desktop column separator changes the editor share. Both settings persist independently of the draft and reserve usable space for InfoView.

## Practice on 4191

The project’s Practice launcher selects `.local/handbook-2026-12-17`. Reusing the 4191 origin and existing keys preserves the December 17 browser records. The earlier 4188 Practice edition and 4187 teaching edition have independent storage.

`src/course/practice.ts` derives 114 targets from the 77 levels in the pinned catalogue. Only the supplied declarations are split. Each declaration with holes remains a single target. A named theorem needed later travels with the dependent proof as visible checked context. The reader keeps the full block. Lean checks the complete editable document, while the selected excerpt determines the steps shown in the proof tree, InfoView and Animation. CodeMirror measures the excerpt position and scrolls its own viewport. Entering another proof returns the page to the level heading so the sticky header cannot cover the new selector.

The outline, level picker, reader and forward/back controls use the same level IDs. A multi-proof draft has the key `<level>/proof/<one-based index>`. The saved location uses the zero-based array index. Single-proof levels keep their existing draft names. The workspace remounts on a new proof. All proofs within a level use its shared active clock.

Each multi-proof success writes the elapsed time at submission under `proof-time/<proof key>` and the existing flag under `proof-complete/<proof key>`. A recheck keeps the first success. The last required submission is the maximum of the recorded cumulative times, independent of response order. A Web Lock covers the flags and level award on supporting browsers. Storage events update other tabs. Only the level award affects the score. The earlier 4187 edition remains on its own origin.

`src/course/recognize.ts` extracts forms in first-use order from the selected reference body. It targets this pinned course. It does not parse arbitrary submissions. `scripts/syntax-examples.mjs` checks each standalone example in `src/course/syntax.ts` and compares its focused Lean step with `syntax-steps.generated.ts` after normalizing goal IDs. Regenerate with `npm run syntax:generate` after a reviewed example change. Rendering a card needs no extra proof request.

The `#check` row orders the existing course declarations locally. `src/course/referenceOrder.ts` compares the proof prefix with the checked reference body. It considers the first remaining hole or current cursor, the typed name and distinctive shapes in the current Lean goal. The helper changes neither the Handbook index nor editor completions. It issues no extra requests. The order is advisory and alternative proofs can diverge from the reference.

Handbook call forms use explicit binders from Lean in their original order. Anonymous proof slots get example names. Tactic patterns are curated separately because a pattern can destructure a variable number of inputs. `hintNotes.ts` inserts line comments only in the displayed answer, after the exact context. Tests compare the underlying lines and send each annotated proof to Lean.

The preview takes a snapshot of unfamiliar forms on entry. Each `syntax/<id>` holds `seen` after an explanation or `skipped` after dismissal. The first encounter pauses the level clock. Subsequent lookups use Handbook and leave the clock running. Reduced motion shows the result immediately and allows a before/after comparison. The header uses a circular View Transition based on the clicked button's center. The farthest corner determines its radius. The theme updates immediately if reduced motion is enabled or the API is unavailable.

## Handbook, input and practice rules

`scripts/handbook.mjs` inspects referenced terms in the 114 answers and 13 section examples, adds teaching suggestions and resolves the declarations in the starter environments. `handbook.generated.ts` indexes 387 references by document. Imported declarations can be shared. An excerpt's helpers are keyed by the proof so that identically named local lemmas retain their own types. Run `node scripts/handbook.mjs` to compare the checked index. Use `--write` only when regenerating the copy after reviewing a course or toolchain change.

`MathView.lean` returns declaration binders in order, with flags for implicit arguments and proofs. Only explicit proof arguments appear as premises. Lean prints the complete signature and a separate `shortType` from the telescope after dropping leading implicit inputs. This preserves explicit value parameters, dependent binders and grouping. `ArgumentGuide.tsx` shares the order, conclusion and worked examples across Handbook and Explorer. Search uses the checked course index and syntax notes. An explicit lookup outside the index or of a scoped helper uses the current document and the existing symbol endpoint. The drawer marks a live result for refresh after edits.

`leanInput.ts` uses a CodeMirror state field, tooltip, keyboard bindings and input handler. Suggestions combine the latest available Lean locals, nearby declarations, course syntax and the shared index. They use no worker round trip per key. Square bracket pairing is independent of the saved completion setting. The existing symbol shortcuts retain their own input path.

`practiceRules.ts` limits automation on 52 chapter 1–2 proofs. Seven exceptions each permit a specific taught tactic. Before elaboration the bridge collects original keyword tokens, including nested tactics, with source ranges. The eligibility check uses the selected exercise body and preserves the Lean result separately from the learning rule. Normal checks and checks that finish after navigation use the same eligibility function. The rule does not revoke past awards. It guides this local curriculum and is not an adversarial grading system.

`CalcTutorial.tsx` stores its draft under `tutorial/calc`. Its separate check requires the supplied statement, a proved result and a linked calculation. The bridge marks a `calc` keyword as `linked` when a later calculation step starts with the placeholder. A placeholder used as a function argument does not meet that criterion. The lesson clock pauses and the tutorial has no award path.

## Service and proof evidence

`server/app.mjs` serves the built site and two API routes on loopback. `GET /api/health` reports the configured version. A complete readiness test submits a proof to `POST /api/check`. Successful transport returns HTTP 200 even when Lean rejects the source. The JSON contains `status`, `messages`, `proofs`, `statements`, `steps`, `terms`, `keywords`, `limited`, `detail`, `version` and `elapsed`. Transport failures return a non-200 response with `error`. See [operating limits](docs/deployment.md).

`server/runtime.mjs` checks version pins and compiles trusted `lean/MathView.lean` to a source- and version-keyed project cache. `server/worker.mjs` starts the restricted `lean/Bridge.lean` process, validates a versioned readiness line, and exchanges one JSON line per check. It serializes work so a reply can only belong to the current request. A bad response, process exit or timeout invalidates the worker. The next request starts a new one.

The worker reuses a fixed import environment. Every request starts with a new `Lesson` module, command state, parser and options. It parses and checks each allowed command against the current scope before elaboration. `Elab.async` is off. Because Lean 4.30 resets top-level diagnostics and info trees, the bridge accumulates them across commands. It inspects expressions and tactic assignments for holes as well as declarations, syntax and Lean warnings.

| Status | Evidence, in precedence order |
| --- | --- |
| `error` | At least one Lean error or a command outside the course subset |
| `incomplete` | An admitted term, a placeholder or a declaration containing a hole |
| `proved` | The preceding checks passed and the document contains a theorem or an example whose explicit result type Lean recognized as a proposition |
| `checked` | Other valid input, including type queries and data declarations |

`server/normalize.mjs` converts UTF-8 byte boundaries into UTF-16 editor offsets. It keeps the outer original tactic span when macro expansion produced nested spans. A supported `have` also carries its auxiliary proposition and result from nested goals, linked outstanding goals or the actual new local hypothesis. Term proofs retain their statements without adding fictitious tactic steps. A document-wide status and a solved branch are separate observations.

## Visual evidence

**Proof tree.** For each `TacticInfo`, Lean inspects the before and after metavariable contexts separately. Each goal carries its ID, tag, target and visible locals. A parent edge requires a reference to a new goal in the old goal's instantiated assignment. `src/graph.ts` follows these IDs, carrying sibling goals forward. Ambiguous transitions, partially admitted refinements with remaining subgoals and truncated snapshots use a list of before/after states. A successful, failed or admitted step has a distinct terminal. `ReadingGuide.tsx` joins the active line and selected goal on a desktop using measured positions. Its path carries no proof semantics.

`proofFrame` constructs a root at position zero and passes only the applied tactic prefix to `buildForest` at subsequent positions. The current goal can point to a future source line without displaying that line's execution result. Stable Lean goal IDs keep old nodes in place while new connectors, targets and terminal states appear. The explicit list view can still navigate the script.

`InitialGoal.tsx` uses Lean's initial proof context, the first before-state or a checked declaration with an unfinished body. When several declarations are present, the edit, error or admission position selects the relevant header. The tree can show its starting conditions without creating a tactic or terminal. While an edit is pending, the last confirmed starting context can remain only for an unchanged declaration prefix. The tree measures the space remaining below the context.

**Animation.** `src/scene.ts` dispatches from Lean syntax kinds and checks whether the available states support an effect. Constructor, intro, exact, apply, rw, simp, ring and supported have and use steps have dedicated scenes. Other behavior uses the generic state view. Quick simp and ring have two endpoints. One advance interpolates continuously for 2.1 seconds in Animation or 1.55 seconds in a syntax preview. Ordinary stages use 1.12 seconds with an 850 ms hold in autoplay. Pause freezes the current sample. Reduced motion selects each endpoint immediately. Detailed simp playback visits successful Lean rewrites at the same source offset. Missing, ambiguous or unrecognized records suppress detail. The special surviving atom in the equality illustration requires trace evidence ending in reflexivity and zero goals.

For `use`, `lean/Bridge.lean` inspects the focused goal's actual `Exists.intro` assignment. The binder, domain, value, predicate and instantiated predicate come from Lean. `MathView.lean` marks occurrences of that binder by local variable identity. The rendered scene measures visible slots and moves the witness to them. The formula transition still works if the expression has no visible slot. Unavailable evidence, an admitted proof or a failed step produces a state view. The outcome distinguishes a remaining obligation, a closed branch with other pending goals, and a goal with nothing left to prove.

**Translation.** `MathView.lean` traverses instantiated expressions, opens binders with local declarations and uses `unfoldDefinition?` on the actual application. Inspection supports four unfolding levels and a structural depth budget of 18. `src/math.ts` applies mathematical notation. Its sequence-limit shorthand requires a strict epsilon–N shape. `src/meaning.ts` reads the exact elaborated conditions, including a strict or inclusive band and the remaining condition after introducing epsilon. Formal notation and Lean text remain available. Per-occurrence paths distinguish repeated concepts. Folding changes the display alone.

The `application` field carries the original expression printed by Lean before unfolding. Translation groups uses by definition name, application and expansion, listing the goal and named hypotheses together when they agree. A nested expansion belongs to the selected occurrence. Different inputs such as `Monotone f` and `Monotone g` have separate entries.

**Explorer.** Lookups elaborate the current document with a requested name. Lean resolves aliases and opened namespaces and requires a unique declaration. It traverses the declaration telescope, distinguishes propositional premises from parameters and returns the conclusion, type, universes, available module and line, docstring and selected references. The UI shows up to twelve direct referenced theorems or definitions from an available term. A missing body or an empty filtered list cannot establish an absence of dependencies. Human-written examples, semantic neighbors and suggested next topics live in `src/course/relations.ts` and `src/course/handbook.ts`. Imported module links use the pinned Lean or Mathlib tag.

## Course maintenance

The [source review](docs/research.md) explains the fixed MIL revision. `scripts/import-mil.mjs` reads the pinned snapshot's `html` directory and matching 3.6 solutions. It extracts text, inline formulas and Lean blocks into `public/book` without inserting upstream HTML into the application. `src/course/context.ts` makes each editable excerpt self-contained using visible preambles. Its block references are specific to the snapshot. `src/course/lessons.ts` contains the independent introductory examples, guided exercises, hints and test solutions.

The checked-in reader JSON and generated level catalogue are sufficient to build the course. To study a revision, regenerate in a separate working copy with `node scripts/import-mil.mjs path/to/mil/html` followed by `node scripts/import-levels.mjs path/to/mil`. The latter matches complete answers against the selected reader statements and checks both through Lean before writing the catalogue. Review the diff, stable block indices, toolchain, credits and executable context together. A version change also requires testing the trace parser, syntax kinds, name resolver and expression conversions against the actual toolchain. Run the suites in the [README](README.md) before adopting a new snapshot.

Chapter 0's checked target catalogue is generated by `scripts/nng-source.mjs` from the nine worlds enabled in the pinned NNG4 `Game.lean`. The importer verifies the published world list, prerequisite order, level numbers, statement counts and upstream license, then maps the game's `MyNat` and successor notation to the standard `ℕ` and `Nat.succ`. It imports mathematical targets only. `src/course/nng.ts` supplies the reading, examples, proof prompts, hints and solutions, while the ordinary level, proof, search, storage and score systems handle NNG and MIL levels. See [Chapter 0 source and verification](docs/nng.md) for the pinned revision, section counts and special final exercise.

## NNG learning aids and induction traces

### Tutorial sequence

`src/course/nngTutorials.ts` maps each of the 79 Chapter 0 exercises to a tutorial that introduces or revisits a specific move. The nine tutorial modules hold 62 lessons and 72 Lean drills. `tests/nng-lesson-order.test.mjs` and `tests/nng-tutorial-map.test.mjs` check that references and first-use syntax are reachable in course order. Syntax cards link to the lesson that practices the displayed form.

`src/components/NngTutorial.tsx` presents a short explanation and prediction before an editable drill. The existing Lean worker checks each submitted document. Completion also checks that the original proposition is intact and that the parsed proof contains the lesson's intended move. Comments do not count as tactics. Equivalent spellings, renamed hypotheses, and valid alternate proof shapes are accepted where the check can identify the intended move. A mathematically valid proof that omits the move receives a teaching prompt and remains incomplete.

Tutorial progress and drafts use separate `tutorial/nng/<level>` keys. Opening, completing, or repeating a tutorial leaves scored exercise credit and its saved draft unchanged. The exercise clock is suspended while the tutorial is open. Hints present the clue and missing earlier lessons first, then reveal the complete worked answer only after a separate learner action.

The Chapter 0 workspace derives its resource list from the teaching section and the existing local score book. Lean resolves the names and argument lists during Handbook generation. The resulting canonical declaration map and the proved level IDs drive the Handbook, proof references, Search, Explorer and CodeMirror completion. The MIL workspace uses the complete catalogue. Local hypotheses still come from the current proof state. The checker and credit rules receive the same hand-written proof input they received before the Handbook split.

Lean records checkpoints for a supported natural-number induction header, each branch entry and each individual `rw` rule. The normalizer checks ranges, goal IDs and ancestry before emitting the split and branch steps. A separate `case` may rename local variables, so its entry can carry a new goal ID. Keep other open branch goals with each observed step. If the trace cannot establish a link, keep the ordinary tactic transition. The proof tree uses the checked branch events. The animation also follows linked goal IDs through bullets and consecutive tactics. It keeps every outstanding child of a case until Lean records its closure or a placeholder. A tactic whose result cannot be assigned to one case uses its ordinary transition. A completed branch can coexist with a failed or unfinished document.
