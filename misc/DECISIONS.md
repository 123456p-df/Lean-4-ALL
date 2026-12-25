# Decisions

## D-001 · 2026-12-14 · Continue with a narrow, real course

Beginning Lean users have to reconcile symbolic definitions, proof states and English prose. The user describes losing the structure of goals and the meaning of a sequence limit while doing exercises. Reading [MIL](https://leanprover-community.github.io/mathematics_in_lean/) beside [Lean4Web](https://github.com/leanprover-community/lean4web) is the inexpensive alternative. It leaves learners to connect the history of each goal to an instantiated definition themselves. [Lean4Game](https://github.com/leanprover-community/lean4game) offers guided levels. This project tests the value of linking the three representations in one editable MIL lesson. Learning benefit remains a hypothesis pending learner feedback.

Two main risks are losing branch identity in composite tactics and misrepresenting elaborated expressions as textbook notation. Proceed with a verified slice, require explicit fallbacks for both, and revisit if Lean cannot supply the needed evidence. No paid services or public execution. See [research](../docs/research.md).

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
