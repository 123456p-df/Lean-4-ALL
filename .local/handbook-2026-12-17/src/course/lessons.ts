// Textbook structure and adapted examples from MIL, see public/licenses/NOTICE.txt.
import {nngLessons} from './nng.ts'
export const chapters = ['Natural Number Game', 'Introduction', 'Basics', 'Logic']
export const definition = `def ConvergesTo (s : ℕ → ℝ) (a : ℝ) :=
  ∀ ε > 0, ∃ N, ∀ n ≥ N, |s n - a| < ε`

export interface Lesson {
  id: string
  title: string
  short: string
  summary: string
  example: string
  symbol: string
  task: string
  starter: string
  hint: string
  solution: string
}

export const milLessons: Lesson[] = [
  {
    id: '1.1', title: 'Getting Started', short: 'Getting Started',
    summary: 'Read the last part of the first line as your goal. The hypothesis ~hp~ already proves $P$. Use ~exact~ to give Lean that proof.',
    example: `example (P : Prop) (hp : P) : P := by
  exact hp`,
    symbol: 'id',
    task: 'Use the hypothesis named ~h~ to prove $Q$. Replace ~sorry~ with a single tactic.',
    starter: 'example (Q : Prop) (h : Q) : Q := by',
    hint: 'Read the type after the colon in ~h : Q~. It matches the goal.',
    solution: 'exact h',
  },
  {
    id: '1.2', title: 'Overview', short: 'Overview',
    summary: 'An equality can change the shape of a goal. The rule ~add_zero~ states that $x + 0 = x$. Watch ~rw~ rewrite the left side and close the equality.',
    example: `example (x : ℕ) : x + 0 = x := by
  rw [add_zero]`,
    symbol: 'add_zero',
    task: 'Prove the matching identity with zero on the left.',
    starter: 'example (x : ℕ) : 0 + x = x := by',
    hint: 'The name ~zero_add~ records the order of the terms.',
    solution: 'rw [zero_add]',
  },
  {
    id: '2.1', title: 'Calculating', short: 'Calculating',
    summary: 'Watch ~simp~ apply rewrite rules automatically. In the exercise, you will choose the rules yourself with ~rw~.',
    example: `example (x y : ℝ) :
    0 + (x * 1) + (0 * y) + 0 = x := by
  simp`,
    symbol: 'zero_add',
    task: 'Use ~rw~ to simplify one product at a time. Which rule removes the final zero?',
    starter: 'example (x y : ℝ) : 1 * x + y * 0 = x := by',
    hint: 'Rewrite ~1 * x~ using ~one_mul~, then ~y * 0~ using ~mul_zero~. The left side is now ~x + 0~.',
    solution: 'rw [one_mul]\n  rw [mul_zero]\n  rw [add_zero]',
  },
  {
    id: '2.2', title: 'Proving Identities in Algebraic Structures', short: 'Algebraic Identities',
    summary: 'In a commutative ring, ~ring~ compares polynomial normal forms. Switch the order of the terms and see whether the identity still holds.',
    example: `example {R : Type*} [CommRing R] (a b : R) :
    (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by
  ring`,
    symbol: 'add_mul',
    task: 'Factor the difference of two squares over the reals.',
    starter: 'example (x y : ℝ) : x ^ 2 - y ^ 2 = (x + y) * (x - y) := by',
    hint: 'A polynomial identity can be checked with ~ring~.',
    solution: 'ring',
  },
  {
    id: '2.3', title: 'Using Theorems and Lemmas', short: 'Theorems and Lemmas',
    summary: '~le_trans~ takes two proofs. ~apply le_trans hab~ supplies $a ≤ b$ and leaves $b ≤ c$. With both proofs, use ~exact le_trans hab hbc~.',
    example: `example (a b c : ℝ) (hab : a ≤ b)
    (hbc : b ≤ c) : a ≤ c := by
  apply le_trans hab
  exact hbc`,
    symbol: 'le_trans',
    task: 'Join two strict inequalities using the strict version of transitivity.',
    starter: `example (x y z : ℝ) (h : x < y)
    (k : y < z) : x < z := by`,
    hint: 'Apply ~lt_trans h~ and look for the remaining hypothesis.',
    solution: 'apply lt_trans h\n  exact k',
  },
  {
    id: '2.4', title: 'More examples using apply and rw', short: 'Using apply and rw',
    summary: 'A known equality can put the goal into a more useful form. Rewrite $a$ as $b$, then use ~le_trans~ to connect the two inequalities.',
    example: `example (a b c d : ℕ) (h : a = b)
    (p : b ≤ c) (q : c ≤ d) : a ≤ d := by
  rw [h]
  apply le_trans p
  exact q`,
    symbol: 'le_trans',
    task: 'Rewrite the right side of the goal to match ~h~.',
    starter: `example (a b c : ℕ) (h : a ≤ b)
    (e : b = c) : a ≤ c := by`,
    hint: 'Use ~rw [← e]~ to substitute from right to left.',
    solution: 'rw [← e]\n  exact h',
  },
  {
    id: '2.5', title: 'Proving Facts about Algebraic Structures', short: 'Algebraic Structures',
    summary: 'In a group, multiplication is associative. Change the grouping with ~mul_assoc~ so an element sits next to its inverse.',
    example: `example {G : Type*} [Group G] (a b : G) :
    a * b⁻¹ * b = a := by
  rw [mul_assoc]
  rw [inv_mul_cancel]
  rw [mul_one]`,
    symbol: 'mul_assoc',
    task: 'Cancel an element with its inverse on the other side.',
    starter: `example {G : Type*} [Group G] (a b : G) :
    a * b * b⁻¹ = a := by`,
    hint: 'Group the last two terms first. Then use ~mul_inv_cancel~.',
    solution: 'rw [mul_assoc, mul_inv_cancel, mul_one]',
  },
  {
    id: '3.1', title: 'Implication and the Universal Quantifier', short: 'Implication and Forall',
    summary: 'To prove an implication, assume its premise. The tactic ~intro~ names that assumption in the local context, leaving the conclusion as the new goal.',
    example: `example (P Q : Prop) (f : P → Q) : P → Q := by
  intro hp
  exact f hp`,
    symbol: 'le_refl',
    task: 'Prove that every natural number is at most itself.',
    starter: 'example : ∀ n : ℕ, n ≤ n := by',
    hint: 'Introduce an arbitrary ~n~. The theorem ~le_refl n~ gives precisely the required inequality.',
    solution: 'intro n\n  exact le_refl n',
  },
  {
    id: '3.2', title: 'The Existential Quantifier', short: 'The Existential Quantifier',
    summary: 'An existence proof needs a witness. Choose a value with ~use~, then verify the condition that remains.',
    example: `example : ∃ n : ℕ, n + 1 = 4 := by
  use 3`,
    symbol: 'Exists.intro',
    task: 'Find a natural number whose square is 25.',
    starter: 'example : ∃ n : ℕ, n ^ 2 = 25 := by',
    hint: 'Supply the witness with ~use~, then evaluate the power with ~norm_num~.',
    solution: 'use 5\n  norm_num',
  },
  {
    id: '3.3', title: 'Negation', short: 'Negation',
    summary: 'Lean reads $¬ P$ as $P → False$. For double negation, assume that $P$ is false and apply that assumption to a proof of $P$.',
    example: `example (P : Prop) (hp : P) : ¬ ¬ P := by
  intro h
  exact h hp`,
    symbol: 'Not',
    task: 'Derive a contradiction from a proposition and its negation.',
    starter: 'example (P : Prop) (p : P) (n : ¬ P) : False := by',
    hint: 'Here ~n~ acts as a function with input ~p~.',
    solution: 'exact n p',
  },
  {
    id: '3.4', title: 'Conjunction and Iff', short: 'Conjunction and Iff',
    summary: 'To prove $P ∧ Q$, you need a proof of both $P$ and $Q$. Use ~constructor~ to split the goal into two parts, then solve each one with ~exact~.',
    example: `example (P Q : Prop)
    (hp : P) (hq : Q) : P ∧ Q := by
  constructor
  · exact hp
  · exact hq`,
    symbol: 'And.intro',
    task: 'Prove both directions of $P ∧ Q ↔ Q ∧ P$. The fields ~.1~ and ~.2~ select the two parts of a conjunction.',
    starter: 'example (P Q : Prop) : P ∧ Q ↔ Q ∧ P := by',
    hint: 'Split the equivalence with ~constructor~. Introduce ~h~ on each side, then pair the two projections in reverse order.',
    solution: 'constructor\n  · intro h\n    exact ⟨h.2, h.1⟩\n  · intro h\n    exact ⟨h.2, h.1⟩',
  },
  {
    id: '3.5', title: 'Disjunction', short: 'Disjunction',
    summary: 'A proof of $P ∨ Q$ supplies one of two alternatives. Use ~rcases~ to consider both possibilities and rebuild the disjunction in reverse order.',
    example: `example (P Q : Prop) (h : P ∨ Q) : Q ∨ P := by
  rcases h with hp | hq
  · exact Or.inr hp
  · exact Or.inl hq`,
    symbol: 'Or.inl',
    task: 'Build a disjunction from a proof of the right-hand proposition.',
    starter: 'example (P Q : Prop) (hq : Q) : P ∨ Q := by',
    hint: 'Apply the right introduction rule ~Or.inr~.',
    solution: 'exact Or.inr hq',
  },
  {
    id: '3.6', title: 'Sequences and Convergence', short: 'Sequences and Convergence',
    summary: 'If $s$ converges and $t$ tends to zero, their product tends to zero. Select any use of ~ConvergesTo~ to unfold its definition with the actual sequence and limit.',
    example: `${definition}

example {s t : ℕ → ℝ} {a : ℝ}
    (cs : ConvergesTo s a)
    (ct : ConvergesTo t 0) :
    ConvergesTo (fun n ↦ s n * t n) 0 := by
  intro ε hε
  have ha : 0 < |a| + 1 := by
    have := abs_nonneg a
    linarith
  obtain ⟨N, hs⟩ := cs 1 zero_lt_one
  obtain ⟨M, ht⟩ := ct (ε / (|a| + 1)) (div_pos hε ha)
  use max N M
  intro n hn
  have h₁ := hs n (le_trans (le_max_left _ _) hn)
  have h₂ := ht n (le_trans (le_max_right _ _) hn)
  rw [sub_zero] at h₂
  change |s n * t n - 0| < ε
  rw [sub_zero, abs_mul]
  have hb : |s n| ≤ |a| + 1 := by
    have h := abs_add_le (s n - a) a
    rw [sub_add_cancel] at h
    linarith
  apply lt_of_le_of_lt (mul_le_mul_of_nonneg_right hb (abs_nonneg _))
  rw [mul_comm]
  exact (lt_div_iff₀ ha).mp h₂`,
    symbol: 'ConvergesTo',
    task: 'Prove that a constant sequence converges to its constant value. Any threshold works.',
    starter: `${definition}

example (a : ℝ) : ConvergesTo (fun _ => a) a := by`,
    hint: 'Introduce ~ε~ and its positivity proof, choose 0 as the threshold, then simplify the difference.',
    solution: 'intro ε hε\n  use 0\n  intro n hn\n  simpa using hε',
  },
]
export const lessons=[...nngLessons,...milLessons]
export const byId = (id: string) => lessons.find(l => l.id === id) ?? lessons[0]
export const exercise = (lesson: Lesson) => lesson.starter + '\n  sorry'
