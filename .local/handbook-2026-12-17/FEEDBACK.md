# User feedback update · 2026-12-17

This work is limited to the specific interface feedback in the user's screenshots. It is developed in a new copy of the Practice edition.

## Acceptance criteria

All items are core. The learner can:

1. **Understand Explorer entries.** Inspect a declaration such as `id` and see whether it is a function, theorem, definition or another Lean declaration, a plain explanation of its type, and an explicit prompt for which Lean name to search. Verify with the live Explorer and Lean lookup.
2. **Follow rewriting.** Watch `rw [add_zero]` reveal the named rule before matching it to the goal, and watch `rw [h]` show the local equality above the expression being changed. Each displayed before/after formula must come from Lean's reported state. Verify both a closed equality and a changed inequality goal.
3. **Follow `ring`.** See the bomb cue, then the left and right polynomial normal forms, and finally the result Lean reported. Only show computed normal forms for supported polynomial syntax. Verify `(a + b)^2 = a^2 + 2*a*b + b^2` and an unsupported expression's truthful fallback.
4. **Understand theorem application.** For `apply le_trans hab`, inspect the declaration resolved from the current Lean environment, see the supplied premise and understand that the remaining goal must be proved. Verify the generated premise against Lean's goal state.
5. **Understand `intro`.** For `P → Q`, see `intro hp` add `hp : P` to the local context and leave `Q` as the goal. Keep the explanation accurate when `intro` introduces a quantified variable instead.
6. **Read long propositions.** Long existential and quantified formulas wrap into readable logical lines across formula views without omitting any binders or conditions. Verify the convergence-bound proposition in the proof tree and Translation view at desktop and narrow widths.
7. **Read vertical notation.** Whenever a displayed formula contains absolute value bars or divisibility notation, provide a nearby plain-language explanation of its mathematical meaning.

## Slices

1. Make Explorer descriptions and its search purpose explicit.
2. Add multi-stage, Lean-grounded `rw`, `apply` and `intro` animations, plus a supported polynomial normal-form animation for `ring`.
3. Wrap long quantified formulas and explain absolute-value and divisibility notation wherever those formulas are displayed.
4. Build the copy and open the named examples in the browser at desktop and narrow widths.

## Screenshot clarification and verification

The original planning note for item 7 and slice 3 was written before access to the attachments. The ninth screenshot shows ⊥ as the goal after `intro h` on ¬¬P. The user limited changes to the pictured issues. The applicable check is that the learner sees “⊥ means False, a contradiction.” alongside that notation. The unrelated absolute value and divisibility notation is unchanged. The table in [TASKS.md](TASKS.md) records the checks for all seven items.

The [course check](tests/feedback-course.mjs) replays the 13 section examples and 114 proof answers with Lean. The [browser check](tests/feedback.mjs) exercises both motion preferences, actual intermediate frames, the rule and goal diagrams, branches and narrow layouts. For a local review, open the copy on port 4191. Use Explorer in 1.1, Animation in 1.2 and 2.2–2.4, and Proof tree in 3.1–3.3 and 3.6.
