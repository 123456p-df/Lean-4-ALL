// Human-authored links are never presented as proof dependencies.
export type Note = { meaning:string, use?:string, related?:string[], next?:string[] }
export const notes: Record<string,Note> = {
  le_trans: {
    meaning:'Two non-strict inequalities with a common middle term give an inequality between the endpoints.',
    use:`example (a b c : ℝ) (hab : a ≤ b)
    (hbc : b ≤ c) : a ≤ c := by
  exact le_trans hab hbc`,
    related:['lt_trans','le_antisymm','le_refl'],next:['lt_of_le_of_lt','le_of_lt']
  },
  lt_trans: {
    meaning:'Two consecutive strict inequalities imply a strict inequality between the endpoints.',
    use:`example (a b c : ℝ) (h : a < b) (k : b < c) :
    a < c := by
  exact lt_trans h k`,
    related:['le_trans','lt_of_le_of_lt'],next:['lt_irrefl']
  },
  le_antisymm: {meaning:'Two opposite non-strict inequalities force equality in a partial order.',
    use:`example (a b : ℝ) (h : a ≤ b) (k : b ≤ a) :
    a = b := by
  exact le_antisymm h k`,related:['le_refl','le_trans']},
  le_refl: {meaning:'Every element is at most itself.',use:'example (a : ℝ) : a ≤ a := by\n  exact le_refl a',related:['le_trans','le_antisymm']},
  'And.intro': {meaning:'Combine a proof of the left proposition with a proof of the right to establish their conjunction.',
    use:`example (P Q : Prop) (p : P) (q : Q) :
    P ∧ Q := by
  exact And.intro p q`,related:['And.left','And.right'],next:['Iff.intro','Or.inl']},
  'Iff.intro':{meaning:'Prove an equivalence by giving both implications.',related:['Iff.mp','Iff.mpr'],next:['And.intro']},
  'Or.inl':{meaning:'A proof of the left alternative suffices for a disjunction.',related:['Or.inr','Or.elim'],next:['And.intro']},
  'Or.inr':{meaning:'A proof of the right alternative suffices for a disjunction.',related:['Or.inl','Or.elim']},
  'Exists.intro':{meaning:'Give a witness and a proof that the predicate holds of that witness.',related:['Exists.elim'],next:['And.intro']},
  Not:{meaning:'Negating a proposition means that a proof of it leads to False.',related:['False.elim','not_not']},
  id:{meaning:'The identity function returns its argument.',use:'example (P : Prop) (p : P) : P := by\n  exact id p'},
  add_zero:{meaning:'Adding zero on the right leaves a value unchanged.',related:['zero_add','mul_one'],use:'example (x : ℝ) : x + 0 = x := by\n  rw [add_zero]'},
  zero_add:{meaning:'Adding zero on the left leaves a value unchanged.',related:['add_zero','zero_mul'],next:['mul_one'],use:'example (x : ℝ) : 0 + x = x := by\n  rw [zero_add]'},
  mul_one:{meaning:'One is a right identity for multiplication.',related:['one_mul','zero_mul'],use:'example (x : ℝ) : x * 1 = x := by\n  rw [mul_one]'},
  zero_mul:{meaning:'Zero times any element is zero in this structure.',related:['mul_zero','mul_one'],use:'example (x : ℝ) : 0 * x = 0 := by\n  rw [zero_mul]'},
  mul_assoc:{meaning:'Regroup factors without changing their order.',related:['add_assoc','mul_comm'],next:['inv_mul_cancel']},
  add_mul:{meaning:'Multiplication on the right distributes over addition.',related:['mul_add','mul_assoc']},
  abs:{meaning:'Absolute value compares a value with its negative.',related:['abs_nonneg','abs_mul','abs_add_le']},
}
