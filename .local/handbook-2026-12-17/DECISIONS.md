# Decisions

## D-001 · 2026-12-14 · Continue with a narrow, real course

Beginning Lean users have to reconcile symbolic definitions, proof states and English prose. The user describes losing the structure of goals and the meaning of a sequence limit while doing exercises. Reading [MIL](https://leanprover-community.github.io/mathematics_in_lean/) beside [Lean4Web](https://github.com/leanprover-community/lean4web) is the inexpensive alternative. It leaves learners to connect the history of each goal to an instantiated definition themselves. [Lean4Game](https://github.com/leanprover-community/lean4game) offers guided levels. This project tests the value of linking the three representations in one editable MIL lesson. Learning benefit remains a hypothesis pending learner feedback.

Two main risks are losing branch identity in composite tactics and misrepresenting elaborated expressions as textbook notation. Proceed with a verified slice, require explicit fallbacks for both, and revisit if Lean cannot supply the needed evidence. No paid services or public execution. See [research](docs/research.md).

## D-002 · 2026-12-14 · English and aligned dependencies

The user selected English throughout the product. Pin Lean and Mathlib v4.30.0 and match the official MIL snapshot for that version. The newer book uses a different Mathlib layout. Recheck all exercises and traces before upgrading. Existing precompiled dependencies may be reused read-only.

## D-003 · 2026-12-14 · Lean frontend and browser controls

Read the [Lean4Web editor boundary](https://github.com/hhu-adam/lean4monaco). A long-running LSP editor would still need a custom RPC for accurate assignment and definition evidence. Choose React and [CodeMirror 6](https://codemirror.net/docs/ref/) with a local, isolated, serialized Lean frontend. A request returns one consistent set of diagnostics and expression data. A new request reuses imports but no prior declarations. Reconsider LSP if project-scale editing becomes a requirement. The v4.30 MessageLog and InfoTree must be accumulated per command.

## D-004 · 2026-12-14 · Default lesson

The user selected 3.4 Conjunction and Iff as the first screen, code and proof tree side by side. Restore the last visited lesson thereafter.

## D-005 · 2026-12-14 · Textbook context

Retain the source paragraph and code as printed. Insert editable preambles only in the editor. Use proofs from the matching solutions file when a later example relies on earlier exercises. Never fill the selected exercise's holes. 1.1 is a type query in the editor. 2.1 has one proof transcript. Additional imports for exp, log, primality and tactics were necessary to run the book. The Lean memory option is now 6144 MiB. A check has 10 seconds after warm-up, with one worker recycled at 256 requests, after three idle minutes or after 15 minutes at the next request boundary.

## D-006 · 2026-12-14 · Evidence rules

A completed proposition requires an error-free document, no admitted terms, and either a theorem or a proposition-valued explicit example type. Data terms can be checked. Use Lean's resolver for exported names and opened namespaces. Preserve both names. Uncertain or incomplete branch assignments use the before/after view. The first 16 goals and the actual counts are reported. Unknown operator arities keep Lean text. Membership.mem reverses its two explicit arguments in traditional notation.

## D-007 · 2026-12-14 · Read the current goal one step at a time

Convergence explanations recognize the quantifier order, positive tolerance, starting index and distance bound in the elaborated expression. The tolerance band is schematic. Strict and inclusive bounds have different edge treatments. Formal Lean and notation remain available alongside the explanation.

The proof tree and animation start with manual Previous and Next controls. Optional playback visits the same discrete states. A supported `have` illustrates an auxiliary goal using Lean's nested observations and context changes. For a supplied proof term it describes the checked fact. Failed, admitted and open goals each have a separate result.

## D-008 · 2026-12-14 · Textbook levels and answers

Build a stable catalogue from section IDs and pinned reader block indices. Keep the independently written guided exercises and all runnable textbook exercise blocks, including blocks with multiple holes. Introductory placeholders in 1.2 and 3.1 teach syntax and have no separate exercise credit. Use the matching upstream solutions where possible and validate adaptations in the local worker. Hint shows the checked answer without modifying drafts. AI is deferred.

## D-009 · 2026-12-14 · Show the effect of each step

The learner asked for enough time to follow each change. Start at the original goal and draw only the steps the learner has reached. Preserve explicit Previous and Next navigation while interpolating the mathematics between stops. The `use 3` example uses `∃ n : ℕ, n + 1 = 4`. The visible substitution is a teaching sequence inside one Lean tactic. Lean identifies the bound occurrences, which protects other variables with the same spelling. The final result depends on the actual open goals.

## D-010 · 2026-12-14 · Explain local evidence and reward first completion

Use short English explanations for common diagnostics, including the types or expressions Lean reported and a next action. Keep the original message and line jump. Use the existing local course completion rules for Score. The initial scoring choice is 100 base points plus a bonus that starts at 50 and falls by one every six seconds of visible level time. This gives full base credit even for careful, lengthy work. Only the first successful submission counts. Time for prior completions is unknown, so those earn base credit. The score is a personal record in one browser origin.

## D-011 · 2026-12-15 · Keep 77 levels and practice one proof at a time

The learner explicitly chose to keep the 77 scored levels. Each target declaration has a separate draft, answer, and completion flag. Multiple holes in one declaration stay together. The level clock accumulates across its proofs and only the final required completion earns points. Keep the accepted edition on port 4187. Test the new copy on 4188, with its own browser storage.

## D-012 · 2026-12-15 · Introduce syntax in the order the learner meets it

The learner chose actual learning history. Derive the preview from the selected proof's checked solution, even when the learner jumps ahead. Keep explanations available for review and exclude preview time from the score.

## D-013 · 2026-12-15 · Keep submission time independent of reply order

A delayed reply for the first proof could award a level with only 12 ms recorded after more than six seconds of practice. Save each proof's first verified submission time on the shared clock. Award the maximum of those times once every target has passed. This preserves the level IDs, the existing completion flags and the bonus formula. The time spent waiting after the final required submission does not change the award.

## D-014 · 2026-12-15 · Keep the statement visible when switching proofs

Asking CodeMirror to align the excerpt with the viewport also scrolled the outer document. On a 360 px phone this placed the statement under the header. Measure the excerpt in CodeMirror and position its own scroller. On entry to a different proof, show the level controls at the top of the page. In-document line jumps still use the editor's normal selection handling.

## D-015 · 2026-12-17 · Explain the Lean step the learner actually entered

The screenshot feedback applies to each relevant view of the Practice copy. Use the existing term ranges, goals and local context to put a rule above its match and to distinguish a supplied premise from one still to prove. A bare `apply le_trans` can leave a metavariable for the middle value. Identify it by its matching goal tag. With a supplied left premise, highlight the open right premise.

Only illustrate a closed rewrite when applying the reported rule produces matching sides. For multiple rules, show the combined change when supported. Present polynomial forms only for a successfully closed goal and a matching pair of bounded polynomial expansions. Keep Lean's original state available for unsupported expressions or ambiguous branches. Reuse this behavior in syntax previews. Bind wrapping to the displayed formula, preserve definition and witness positions and explain ⊥ at the point of use. No changes to the check protocol, the course or awards.

## D-016 · 2026-12-17 · Early proof practice and the handbook

The learner confirmed H1–H8 before implementation. Apply chapter 1–2 practice restrictions per proof, with exceptions for tactics a task explicitly teaches. Maintain the original 77 scored levels. Put calc practice in a separate tutorial that can be opened again. Keep the quick simp and ring transition continuous and observe its visual evidence during motion. Use the existing Practice launcher and port after checking the old service. Do not alter the old edition.

Use the bundled Lean and CodeMirror mechanisms. Local Lean can provide proof context and declaration types. A checked course index can expose likely names while a learner is still typing, without serializing one worker query per keystroke. Full declaration checks use the existing local lookup. A new language server or a network search provider would add provisioning and isolation costs beyond this course.

## D-017 · 2026-12-17 · Keep the learner’s evidence tied to Lean

Let Lean print both the full declaration and its compact form. Rebuilding a signature from proof premises alone lost value arguments such as the number in `sq_nonneg` and grouping around equivalences. Preserve binder order for mixed arguments. Resolve course-local helpers per proof. Use the checked input expression alongside each unfolding and merge only matching expansions.

Use the actual unfinished declaration for the initial goal, even after another declaration has already been proved. An empty proof has no synthetic successful step. For the tutorial, require the linked step in Lean's parsed calculation so an unrelated underscore cannot satisfy the exercise. Keep admission checks, syntax restrictions and tutorial pedagogy separate from the mathematical validity Lean reports.

## D-018 · 2026-12-17 · Keep first introductions and put later help in Handbook

The learner explicitly chose to keep the automatic first encounter and retire manual Review syntax. Preserve existing seen and skipped records. The Handbook pairs named arguments with the printed Lean binder order, and lists tactic forms separately. Three slots in one pattern can represent three facts, or two witnesses and a proof. Destructuring three inputs uses a pattern per input.

Use the current cursor or first remaining hole, checked reference sequence and Lean goal to reorder an overflowing #check row locally. Keep every declaration and prioritize a typed prefix even on a different route. Avoid moving the list when it already fits. Never modify the learner's draft or request a new check for ranking. For an answer with at least 10 lines, 7 reference-body lines or 350 characters, add hand-written comments at selected proof lines after the required context. Keep the canonical answer and its grading criteria unchanged.

## D-019 · 2026-12-18 · Put a standard-natural-number primer before MIL

Integrate the nine enabled NNG4 worlds as Chapter 0, ordered by their prerequisites, before the existing three MIL chapters. Keep all 77 MIL levels, 114 individual proofs and their IDs. Convert the pinned NNG4 statements from its custom `MyNat` setup to the project's standard `ℕ` and `Nat.succ`, so learners can carry proofs into MIL. Import statements only. Write the reading, examples, prompts, hints and solutions for this course and check them with the pinned Lean worker. Give each of the 79 Chapter 0 levels its own draft, Hint, completion and score behavior. At the final Power exercise, use the original shifted conclusion as an application of an explicit `flt` assumption. Do not present the exercise as a proof of Fermat's Last Theorem. Keep the NNG4 Apache 2.0 license and source credit with the local course. See [Chapter 0 source and verification](docs/nng.md).

## D-020 · 2026-12-18 · Separate language support from credit

The user confirmed M1–M4 and chose to retain the current automation credit restrictions. A tactic can have a real example, an editor suggestion and a Lean result while remaining ineligible for points. Retain the four existing NNG exceptions for simp and decide. The Fermat exit moves to 1.1 without awarding a proof. There is no new progress category. Keep the existing expandable outline and offer a larger map alongside it for non-linear navigation.

## D-021 · 2026-12-19 · Use an NNG Handbook without changing proof grading

The learner confirmed the five core outcomes in SPEC. In Chapter 0 show supplied rules and named results the learner has already proved. Apply the same policy to recommendations and completion. Keep hand-written proofs and the existing automation credit rules unchanged. Restore the full Handbook on entering Mathematics in Lean. The scope is learning assistance. The course does not attempt to change Lean’s mathematical environment or enforce a new proof restriction.

Give structural rules with their teaching sections and recognize completed NNG results across the whole chapter. Keep compatible Lean spellings available when they resolve to the same checked declaration. For the nonzero product rule, unlock `NNG.mul_ne_zero` and `Nat.mul_ne_zero` together while preserving their different argument lists. Use prior exercises in later hints so learners following the outline already have the rules they need. Direct jumps keep the same unlock rules and still allow the learner to request the written Hint.

## D-022 · 2026-12-19 · Draw the proof branch that Lean checked

Export the standard `Nat.succ` constructor under the game spellings so the numeral rules and imported exercise targets use the same head. Preserve the normalized starting and ending goals even when a redundant later tactic fails. Keep the two natural-number induction cases only when Lean provides the split and matching branch evidence. Detailed animation uses recorded `rw` states and shows a branch result separately from the file result. Unsupported induction shapes keep the existing tactic transition.

## D-023 · 2026-12-20 · Teach each NNG move before scored practice

Add a separate, repeatable tutorial for each first-use move across Chapter 0 and link every NNG exercise to a relevant lesson. Each tutorial starts with a short explanation and prediction, then asks the learner to edit a small proposition in Lean. Lean remains the mathematical authority, while a lesson-specific check confirms the intended technique was practiced. Keep tutorial drafts and progress separate from scored exercise storage. Tutorial work pauses the exercise clock and cannot award exercise points. A hint gives a clue and identifies missing earlier lessons before offering the complete worked answer behind a separate disclosure. The course can still be entered from a later exercise, with earlier lessons available to revisit.
