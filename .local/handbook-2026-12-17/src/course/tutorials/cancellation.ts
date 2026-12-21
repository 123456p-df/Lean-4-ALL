import {type Tutorial,yes,no,drill,uses,appliesWith} from './drill.ts'

export const cancellation:Tutorial[]=[
  {
    before:'0.5/1',title:'Keep a premise in the smaller claim',
    tip:'When a goal ends with an implication, doing ~induction~ first keeps that implication available in ~ih~.',
    idea:'Try reading the entire goal with ~k~ in place of ~n~. That is the type you want for ~ih~. If you assume the premise before the split, you may lose the chance to supply a different premise to ~ih~.',
    sample:'Goal   a + n = b + n → a = b\nMove   induction n',
    question:'Which type belongs to ih in the successor branch?',
    choices:[
      yes('a + k = b + k → a = b','The hypothesis still needs an input. Remove the common successor from the new equality before using it.'),
      no('a = b','That is the conclusion alone. Because you split first, the premise is part of the smaller claim.')
    ],
    drills:[drill('(u v t : ℕ) : u + t = v + t → v = u',
      'The two branches already introduce their own equality. In the step, apply ~ih~ to the goal. Then use ~Nat.succ.inj~ on ~h~ to supply the missing premise.',
      'apply ih\n  exact Nat.succ.inj h','Keep the new lines aligned with ~intro h~ inside the step. The smaller premise is ~u + k = v + k~.',
      'The step uses an implication as the induction hypothesis. Both branches received exactly the equality appropriate to that branch.',
      'induction t\ncase zero =>\n  intro h\n  exact h.symm\ncase succ k ih =>\n  intro h\n  sorry',uses('Nat.succ.inj'))]
  },
  {
    before:'0.5/2',title:'Match the side you can cancel',
    tip:'A rule for cancelling a common last term needs both sums to end in that term. Reorder a hypothesis first.',
    idea:'Look at the input of the rule before trying to use it. If a common term sits in front on both sides, swap the two additions inside the hypothesis. The tutorial supplies both swaps and the cancellation rule as facts.',
    sample:'given    t + u = t + v\ncancel   u + t = v + t → u = v',
    question:'Where must you move the two copies of t?',
    choices:[
      no('To the front','They are already in front. Compare the sums before the arrow in ~cancel~.'),
      yes('To the end','The rule needs the same term at the end of both sums.')
    ],
    drills:[drill('(t x y : ℕ) (e : t + x = t + y)\n    (sx : t + x = x + t) (sy : t + y = y + t)\n    (cancel : x + t = y + t → x = y) : x = y',
      'Use ~sx~ and ~sy~ to rewrite ~e~ in place. Give the new ~e~ to ~cancel~.',
      'rw [sx, sy] at e\nexact cancel e','Put both swaps inside the same bracket list, and put ~at e~ outside it.',
      'After the swaps the given equality had the form the cancellation rule requires.')]
  },
  {
    before:'0.5/3',title:'Specify a hidden argument',
    tip:'~(m := y)~ tells Lean to use ~y~ for the argument named ~m~. Look up the argument name in the rule.',
    idea:'~∀~ means “for every”. An input in braces, such as ~{m : ℕ}~, is usually inferred. If ~m~ occurs only in a premise, the conclusion may give no clue about it. Supply it by name when using ~apply~.',
    sample:'cancel : ∀ {m : ℕ}, a + m = b + m → a = b\nGoal     a = b\nMove     apply cancel (m := 3)',
    question:'Which equality will Lean ask for?',
    choices:[
      yes('a + 3 = b + 3','The specified input replaced ~m~ in both sums. The original conclusion was ~a = b~.'),
      no('3 + a = 3 + b','The name ~m~ occurs on the right of each sum, so the new term belongs on the right.')
    ],
    drills:[drill('(x y : ℕ) (e : x + 2 = y + 2)\n    (cancel : ∀ {m : ℕ}, x + m = y + m → x = y) : x = y',
      'Apply ~cancel~ with its hidden argument ~m~ set to 2. Then supply ~e~.',
      'apply cancel (m := 2)\nexact e','Use parentheses around ~m := 2~. The resulting premise matches ~e~.',
      'A named argument made the missing premise predictable. The real cancellation rule also names the shared term ~m~.',
      'sorry',appliesWith('m'))]
  },
  {
    before:'0.5/4',title:'Give a fact an explicit type',
    tip:'In ~have e : claim := h~, the part after the colon is the claim you want Lean to see.',
    idea:'Sometimes a given equality already proves the right statement by computation. Write the exact form you need after a colon. Lean checks the proof following ~:=~ against that form.',
    sample:'h : u = v\nhave e : u = v + 0 := h',
    question:'Why can h prove the type written for e?',
    choices:[
      no('have assumes any claim','Every ~have~ needs a proof. Lean still checks that the given fact fits.'),
      yes('v + 0 computes to v','Addition computes on the second input, so both versions of the right side agree.')
    ],
    drills:[drill('(u v : ℕ) (h : u = v) : u = v + 0',
      'Create a fact ~e~ with explicit type ~u = v + 0~, proved by ~h~. Then supply ~e~.',
      'have e : u = v + 0 := h\nexact e','Write the type after ~e :~. The existing proof goes after ~:=~.',
      'Writing the extra zero explicitly can expose a shared input for a cancellation rule.',
      'sorry',data=>data.steps.some(s=>s.have?.formula.lean==='u = v + 0'))]
  },
  {
    before:'0.5/5',title:'Split a number without induction',
    tip:'~cases n~ gives zero and successor branches. Unlike induction, the step has no smaller claim.',
    idea:'Use ~cases~ when the shape of the number is enough. The successor branch has a predecessor ~k~. If that branch contradicts an assumption, ~False.elim~ turns the contradiction into a proof of the current goal.',
    sample:'cases n\ncase zero   => …\ncase succ k => …',
    question:'What extra input does the successor branch give you?',
    choices:[
      yes('k : ℕ','You know the original number is ~Nat.succ k~. There is no inductive assumption.'),
      no('ih','Only induction gives a claim for the smaller input. A case split gives the two possible shapes.')
    ],
    drills:[
      drill('(a : ℕ) (impossible : False) : a = 7',
        'Supply ~False.elim~ with the given contradiction ~impossible~. Use ~exact~ to finish.',
        'exact False.elim impossible','Write the rule followed by the name of the fact of type ~False~.',
        'A contradiction rules out the branch regardless of its target.','sorry',uses('False.elim')),
      drill('(m : ℕ) (h : m = 0) : m + 2 = 2',
        'In the successor branch, ~h~ would equate a successor to zero. Split that impossible equality with ~cases~.',
        'cases h','The first command split the number. The second should split the impossible fact, named ~h~.',
        'The zero branch computes. The successor branch has no possible equality of the required kind.',
        'cases m\ncase zero => rfl\ncase succ k => sorry')
    ]
  }
]
