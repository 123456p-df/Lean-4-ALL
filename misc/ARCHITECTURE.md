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
- A change saves the draft synchronously, advances a ticket and invalidates all earlier derived data. `src/api.ts` waits 410 ms after typing. **Run** checks immediately. An effect cleanup aborts obsolete requests. Both the ticket and source must match to render a response. Closing the HTTP request cancels queued work. A computation already running finishes within its own deadline, and its cancelled result is discarded.
- `src/storage.ts` stores per-document drafts, preferences, the last location and earned lesson IDs under `lean-for-all.v1.` in origin-local browser storage. A separate in-memory map keeps unsaved edits during navigation when writes fail. Storage failures show a warning. Reset asks first and retains the preceding text under the corresponding `.previous` key. It does not remove prior achievements.
- Credit requires Exercise mode, the exact starter prefix and a proved document. It is a local learning record, unsuitable as an examination or identity system. The example, guided exercise and individual textbook blocks have separate keys.

## Service and proof evidence

`server/app.mjs` serves the built site and two API routes on loopback. `GET /api/health` reports the configured version. A complete readiness test submits a proof to `POST /api/check`. Successful transport returns HTTP 200 even when Lean rejects the source. The JSON contains `status`, `messages`, `proofs`, `statements`, `steps`, `terms`, `limited`, `detail`, `version` and `elapsed`. Transport failures return a non-200 response with `error`. See [development setup](../.github/CONTRIBUTING.md#development-setup).

`server/runtime.mjs` checks version pins and compiles trusted `lean/MathView.lean` to a source- and version-keyed project cache. `server/worker.mjs` starts the restricted `lean/Bridge.lean` process, validates a versioned readiness line, and exchanges one JSON line per check. It serializes work so a reply can only belong to the current request. A bad response, process exit or timeout invalidates the worker. The next request starts a new one.

The worker reuses a fixed import environment. Every request starts with a new `Lesson` module, command state, parser and options. It parses and checks each allowed command against the current scope before elaboration. `Elab.async` is off. Because Lean 4.30 resets top-level diagnostics and info trees, the bridge accumulates them across commands. It inspects expressions and tactic assignments for holes as well as declarations, syntax and Lean warnings.

| Status | Evidence, in precedence order |
| --- | --- |
| `error` | At least one Lean error or a command outside the course subset |
| `incomplete` | An admitted term, a placeholder or a declaration containing a hole |
| `proved` | The preceding checks passed and the document contains a theorem or an example whose explicit result type Lean recognized as a proposition |
| `checked` | Other valid input, including type queries and data declarations |

`server/normalize.mjs` converts UTF-8 byte boundaries into UTF-16 editor offsets. It keeps the outer original tactic span when macro expansion produced nested spans. Term proofs retain their statements without adding fictitious tactic steps. A document-wide status and a solved branch are separate observations.

## Visual evidence

**Proof tree.** For each `TacticInfo`, Lean inspects the before and after metavariable contexts separately. Each goal carries its ID, tag, target and visible locals. A parent edge requires a reference to a new goal in the old goal's instantiated assignment. `src/graph.ts` follows these IDs, carrying sibling goals forward. Ambiguous transitions, partially admitted refinements with remaining subgoals and truncated snapshots use a list of before/after states. A successful, failed or admitted step has a distinct terminal. `ReadingGuide.tsx` joins the active line and selected goal on a desktop using measured positions. Its path carries no proof semantics.

**Animation.** `src/scene.ts` dispatches from Lean syntax kinds and checks whether the available states support an effect. Constructor, intro, exact, apply, rw and simp have custom scenes. Multiple goals or unsupported behavior use the generic state view. The controller handles time, seeking, pause, replay, reduced motion and tactic navigation. For rewrites, compare the two elaborated structures, including a changed hypothesis. Detailed simp playback accepts only successful rewrite records from Lean's trace at the same source offset. Missing, ambiguous or unrecognized records suppress detail. The special surviving atom in the equality illustration requires trace evidence ending in reflexivity and zero goals. All other outcomes retain Lean's actual state.

**Translation.** `MathView.lean` traverses instantiated expressions, opens binders with local declarations and uses `unfoldDefinition?` on the actual application. Inspect current definitions and selected imported concepts, with up to four distinct unfolding levels and a structural depth budget of 18. `src/math.ts` applies precedence and mathematical notation to the tree. The sequence-limit shorthand requires the strict epsilon–N shape. Editing its relation removes the shorthand. A zero limit still shows the subtraction by zero when unfolded. Unsupported terms preserve Lean output. Per-occurrence paths distinguish repeated concepts. Folding only changes the display. KaTeX renders formulas and a narrowly scoped interaction attribute links expandable concepts.

**Explorer.** Lookups elaborate the current document with a requested name. Lean resolves aliases and opened namespaces and requires a unique declaration. It traverses the declaration telescope, distinguishes propositional premises from parameters and returns the conclusion, type, universes, available module and line, docstring and selected references. The UI shows up to twelve direct referenced theorems or definitions from an available term. A missing body or an empty filtered list cannot establish an absence of dependencies. Human-written examples, semantic neighbors and suggested next topics live in `src/course/relations.ts`. Imported module links use the pinned Lean or Mathlib tag.

## Course maintenance

The [source review](../docs/research.md) explains the fixed MIL revision. `scripts/import-mil.mjs` reads the pinned snapshot's `html` directory and matching 3.6 solutions. It extracts text, inline formulas and Lean blocks into `public/book` without inserting upstream HTML into the application. `src/course/context.ts` makes each editable excerpt self-contained using visible preambles. Its block references are specific to the snapshot. `src/course/lessons.ts` contains the independent introductory examples, guided exercises, hints and test solutions.

The committed JSON is sufficient to run and build the course. To study a revision, regenerate in a separate working copy with `node scripts/import-mil.mjs path/to/mil/html`. Review the diff, block indices, toolchain, credits and executable context together. A version change also requires testing the trace parser, syntax kinds, name resolver and expression conversions against the actual toolchain. Run the [verification suites](../.github/CONTRIBUTING.md#verification) before adopting a new snapshot.
