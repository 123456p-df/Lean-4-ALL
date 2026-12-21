import {type Tutorial,yes,no,drill,uses,appliesWith,usesHelper} from './drill.ts'

export const products:Tutorial[]=[
  {
    before:'0.8/1',title:'Scale a gap',
    tip:'If ~p + d = q~, multiplying both sides by ~t~ scales the gap from ~d~ to ~d * t~.',
    idea:'Picture a distance of 3 on a number line. Double both endpoints and the distance becomes 6. To prove the new inequality, give Lean the scaled distance and check the resulting sum.',
    sample:'p + d = q\nGoal   p * t ≤ q * t',
    question:'Which distance belongs in Nat.le.intro?',
    choices:[
      no('d','The original gap still measures the distance between ~p~ and ~q~. The new endpoints have both been scaled.'),
      yes('d * t','The new equation is ~p * t + d * t = q * t~. Factor the left side to expose ~p + d~.')
    ],
    drills:[drill('(p d q : ℕ) (e : p + d = q)\n    (dist : (p + d) * 2 = p * 2 + d * 2) : p * 2 ≤ q * 2',
      'Give ~Nat.le.intro~ the doubled gap. Then use the supplied rule ~dist~ to factor the sum, and finish with ~e~.',
      'apply Nat.le.intro (k := d * 2)\nrw [← dist, e]',
      'Pass ~k := d * 2~ in parentheses. Read ~dist~ backwards so the next rewrite can see ~p + d~.',
      'The gap doubled with the endpoints. If you start with an inequality, first unpack its gap with ~Nat.le.dest~.',
      'sorry',data=>appliesWith('k')(data)&&uses('Nat.le.intro')(data))]
  },
  {
    before:'0.8/2',title:'Prove a factor is nonzero',
    tip:'To prove ~q ≠ 0~, assume ~q = 0~. Look for a fact that would then be impossible.',
    idea:'Read ~q ≠ 0~ as a rule taking ~q = 0~ to ~False~. A nonzero product gives another such rule. Once you have assumed the factor is zero, try using the product rule backwards.',
    sample:'h : 7 * q ≠ 0\ne : q = 0\nGoal   False',
    question:'What does apply h leave?',
    choices:[
      yes('7 * q = 0','The only missing input of ~h~ is precisely the equality that ~h~ rules out.'),
      no('q ≠ 0','That was the initial goal. The input of ~h~ mentions the whole product.')
    ],
    drills:[drill('(t : ℕ) (live : 3 * t ≠ 0) : t ≠ 0',
      'Use ~intro~ to name a supposed equality. Apply ~live~, substitute the equality and use the rule for multiplication by zero.',
      'intro e\napply live\nrw [e, Nat.mul_zero]',
      'After ~intro e~ the goal is ~False~. After ~apply live~ you can rewrite the product with ~e~ and ~Nat.mul_zero~.',
      'A zero factor would force a zero product, contradicting the given fact.',
      'sorry',uses('Nat.mul_zero'))]
  },
  {
    before:'0.8/3',title:'Give a witness',
    tip:'Prove ~∃ n, …~ by giving a value and a proof. Write both in ~exact ⟨value, proof⟩~.',
    idea:'The symbol ~∃~ asks for at least one value that works. That value is a witness. In ~⟨k, rfl⟩~, Lean substitutes ~k~ for the unknown and checks ~rfl~ against the resulting equality.',
    sample:'Goal   ∃ n, Nat.succ 4 = Nat.succ n',
    question:'Which pair supplies the witness and the proof in order?',
    choices:[
      no('⟨rfl, 4⟩','The first slot needs a number. The second slot needs evidence about the number you chose.'),
      yes('⟨4, rfl⟩','Setting ~n~ to 4 leaves two identical expressions. The second slot now needs only ~rfl~.')
    ],
    drills:[drill('(t : ℕ) : ∃ n, t + 1 = Nat.succ n',
      'Give a witness using ~exact~ and a pair. Type ~\\<>~ followed by Tab for the brackets. Lean computes ~t + 1~ as ~Nat.succ t~.',
      'exact ⟨t, rfl⟩','The number that comes just before ~t + 1~ is ~t~. Put this first and the equality proof second.',
      'You built a proof of existence. In a successor branch you already have a name for the predecessor.')]
  },
  {
    before:'0.8/4',title:'Lift an inequality',
    tip:'~Nat.succ_le_succ~ adds one to both sides of a known inequality.',
    idea:'A proof of a smaller comparison can be the input to a larger one. The rule ~Nat.succ_le_succ~ takes evidence for ~u ≤ v~ and gives evidence for ~Nat.succ u ≤ Nat.succ v~.',
    sample:'h : 0 ≤ k\nMove   exact Nat.succ_le_succ h',
    question:'What lower bound do you get for Nat.succ k?',
    choices:[
      yes('1','The lower endpoint also advances by one. Lean computes ~Nat.succ 0~ as 1.'),
      no('0','That bound is true, but applying the successor rule also advances the first endpoint.')
    ],
    drills:[drill('(v : ℕ) (start : 1 ≤ v) : 2 ≤ Nat.succ v',
      'Use ~exact~ with the successor rule. Pass it the proof of the comparison one step below your goal.',
      'exact Nat.succ_le_succ start','The input is the proof named ~start~. Lean can infer the two endpoints.',
      'The proof of ~1 ≤ v~ produced the next comparison. Look for a bound starting at zero in the exercise.',
      'sorry',uses('Nat.succ_le_succ'))]
  },
  {
    before:'0.8/5',title:'Pass a proof into a rule',
    tip:'Use parentheses to pass the result of one rule as the final input of another.',
    idea:'Read a nested application from the inside out. First ask what the inner expression proves. Then check that the outer rule needs exactly that fact. A temporary ~have~ can make each type visible.',
    sample:'seed : 0 ≤ k\nlift : ∀ a b : ℕ, a ≤ b → a * 3 ≤ b * 3\nlift 1 (Nat.succ k) (Nat.succ_le_succ seed)',
    question:'Which part proves 1 ≤ Nat.succ k?',
    choices:[
      no('lift 1','The outer rule still needs a second endpoint and a comparison between the two.'),
      yes('Nat.succ_le_succ seed','The inner rule supplies the comparison required by ~lift~. Its result fills the final slot.')
    ],
    drills:[drill('(k : ℕ) (seed : 0 ≤ k)\n    (scale : ∀ a b : ℕ, a ≤ b → a * 2 ≤ b * 2) : 1 * 2 ≤ Nat.succ k * 2',
      'Name the scaled bound with ~have bound := …~. Supply both inputs of ~scale~ and the proof obtained by lifting ~seed~. Finish with ~exact bound~.',
      'have bound := scale 1 (Nat.succ k) (Nat.succ_le_succ seed)\nexact bound',
      'Give ~scale~ the inputs ~1~ and ~(Nat.succ k)~. The final argument goes in its own parentheses.',
      'The temporary fact has the type of the goal. If the products are in the wrong order, rewrite at the temporary fact.',
      'sorry',uses('Nat.succ_le_succ'))]
  },
  {
    before:'0.8/7',title:'Rule out a zero sum',
    tip:'A sum of natural numbers can equal zero only when both terms do. Use the term whose nonzero proof you have.',
    idea:'Suppose that ~s + x = 0~. A rule that extracts ~x = 0~ takes the two addends and the equality. Feeding its result into ~x ≠ 0~ gives ~False~.',
    sample:'h : 5 + x = 0\nhx : x ≠ 0\nlastZero : ∀ u v : ℕ, u + v = 0 → v = 0',
    question:'What does lastZero 5 x h prove?',
    choices:[
      yes('x = 0','The conclusion names the second input. You can now use the result as an argument to ~hx~.'),
      no('5 = 0','The rule concludes that its second input is zero. Here 5 is the first input.')
    ],
    drills:[drill('(s t : ℕ) (ht : t ≠ 0) (e : s + t = 0)\n    (lastZero : ∀ u v : ℕ, u + v = 0 → v = 0) : False',
      'Use ~exact~ to give ~ht~ the contradiction extracted by ~lastZero~.',
      'exact ht (lastZero s t e)','Supply both addends and ~e~ to ~lastZero~. Wrap that whole expression in parentheses.',
      'In the exercise a product with a successor becomes a sum. Find the nonzero term at the end.')]
  },
  {
    before:'0.8/8',title:'Split on a claim',
    tip:'~by_cases h : P~ makes two goals. You get ~h : P~ in the first and ~h : ¬ P~ in the second.',
    idea:'Here ~¬ P~ means that ~P~ leads to ~False~. You can split on a statement even if you have no proof of it yet. Use a bullet for each branch. In a branch you can also use ~by_contra~ to assume the opposite of the goal and aim for ~False~.',
    sample:'Goal   a = 0 ∨ b = 0\nMove   by_cases ha : a = 0',
    question:'What can you use in the second branch?',
    choices:[
      no('ha : b = 0','Splitting on ~a~ gives no information about ~b~ on its own. The original goal remains.'),
      yes('ha : a ≠ 0','The second branch assumes the negation. You still need to prove one side of the original choice.')
    ],
    drills:[
      drill('(u : ℕ) : u = 0 ∨ u ≠ 0',
        'Split on ~u = 0~ and call the fact ~h~. In each branch choose the matching side and use ~exact h~. Type ~\\.~ followed by Space for a bullet.',
        'by_cases h : u = 0\n· left\n  exact h\n· right\n  exact h',
        'After ~by_cases h : u = 0~, put ~· left~ on a new line and indent ~exact h~ underneath. Start the other branch with ~· right~.',
        'The two facts have the same name but different types. Each exists only inside its own branch.'),
      drill('(u v : ℕ) (h : u ≠ 0 → v ≠ 0 → False) (hu : u ≠ 0) : v = 0',
        'Try contradiction. Start with ~by_contra hv~ to assume ~v ≠ 0~. Use ~h~ with both nonzero proofs to obtain ~False~.',
        'by_contra hv\nexact h hu hv',
        'Supply ~hu~ first. The new assumption ~hv~ belongs in the second position.',
        'You showed that the opposite of the goal is impossible. This is useful inside the second branch of a split.'),
      drill('(u v : ℕ) (h : u ≠ 0 → v ≠ 0 → False) : u = 0 ∨ v = 0',
        'Combine the steps. Split on ~u = 0~. Choose the left side when it holds. Otherwise choose the right and use contradiction.',
        'by_cases hu : u = 0\n· left\n  exact hu\n· right\n  by_contra hv\n  exact h hu hv',
        'Once ~right~ changes the goal to ~v = 0~, the proof from the previous step fits. Keep both lines inside that branch.',
        'The two nonzero assumptions would violate ~h~. For products, look for a rule that produces exactly this conflict.')
    ]
  },
  {
    before:'0.8/9',title:'Write a reusable local rule',
    tip:'A ~have~ with inputs creates a small local theorem. You can use it again with different values.',
    idea:'Put the parameters after the new name, and write the conclusion after the colon. Prove this helper inside an indented block. Return to the previous indentation to use it. The helper can see the facts in the surrounding proof.',
    sample:'have flip (x y : ℕ) (e : x = y) : y = x := by\n  exact e.symm',
    question:'Given h : p = q, what does flip p q h prove?',
    choices:[
      yes('q = p','The arguments set ~x~ to ~p~ and ~y~ to ~q~. The conclusion reverses them.'),
      no('p = q','That is the input fact. Read the conclusion after the last parenthesis.')
    ],
    drills:[drill('(u v : ℕ) (h : u = v) : Nat.succ v = Nat.succ u',
      'Define ~flip~ as above. Then pass ~flip u v h~ to ~congrArg Nat.succ~ to put a successor on both sides.',
      'have flip (x y : ℕ) (e : x = y) : y = x := by\n  exact e.symm\nexact congrArg Nat.succ (flip u v h)',
      'Write the proof of ~flip~ two spaces deeper. The final line starts level with ~have~. Use parentheses around ~flip u v h~.',
      'The helper has its own inputs. In the exercise a helper for ordered factors can also handle the opposite order by swapping its inputs.',
      'sorry',data=>uses('congrArg')(data)&&usesHelper(data,(h,s)=>s.have?.kind==='inline'&&h.type.tree.kind==='forall'))]
  }
]
