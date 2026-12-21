import {type Tutorial,yes,no,drill,uses,appliesWith} from './drill.ts'

export const order:Tutorial[]=[
  {
    before:'0.6/1',title:'Choose the gap',
    tip:'To prove ~x ≤ y~, choose the gap ~d~ with ~apply Nat.le.intro (k := d)~. Then prove ~x + d = y~.',
    idea:'Read ~x ≤ y~ as “x is at most y”. For natural numbers you can prove it by providing the missing distance. The rule names this distance ~k~. Parentheses let you supply it explicitly.',
    sample:'Goal   3 ≤ 8\nMove   apply Nat.le.intro (k := 5)',
    question:'What equality remains?',
    choices:[
      no('8 + 5 = 3','Start at the smaller number. Adding a natural number cannot take you backwards.'),
      yes('3 + 5 = 8','The left endpoint plus the chosen gap must be the right endpoint. This one computes, so ~rfl~ works.')
    ],
    drills:[drill('(n : ℕ) : n ≤ n + 4',
      'Choose the distance from ~n~ to ~n + 4~ with ~Nat.le.intro~. On a new line close the matching equality.',
      'apply Nat.le.intro (k := 4)\nrfl','Use the name ~k~ and the number 4 inside the parentheses. Then compare the two sides.',
      'After selecting 4, Lean asked for ~n + 4 = n + 4~. To compare a number with itself, pick a different gap.',
      'sorry',data=>appliesWith('k')(data)&&uses('Nat.le.intro')(data))]
  },
  {
    before:'0.6/4',title:'Open a gap proof',
    tip:'~Nat.le.dest h~ says a gap exists. ~rcases~ gives you its value and the equation it satisfies.',
    idea:'Read ~∃~ as “there exists”. From ~h : x ≤ y~, ~Nat.le.dest h~ gives ~∃ d, x + d = y~. Use ~rcases … with ⟨d, hd⟩~ to name the number first and its proof second.',
    sample:'h : x ≤ y\nrcases Nat.le.dest h with ⟨d, hd⟩',
    question:'What does hd prove?',
    choices:[
      yes('x + d = y','The first name is the gap. The second is evidence that the gap reaches ~y~.'),
      no('d ≤ y','A distance is provided together with the exact equation connecting the endpoints.')
    ],
    drills:[drill('(u v : ℕ) (h : u ≤ v) : u ≤ v',
      'Unpack the gap with ~rcases Nat.le.dest h with ⟨d, hd⟩~. Rebuild the inequality with ~Nat.le.intro~ and ~exact hd~. Type ~\\<~ and ~\\>~ followed by Tab for the angle brackets.',
      'rcases Nat.le.dest h with ⟨d, hd⟩\napply Nat.le.intro (k := d)\nexact hd',
      'Use ~d~ for the value of ~k~. Keep all three commands aligned. To insert both brackets at once type ~\\<>~ and Tab.',
      'You opened an inequality and rebuilt it from the gap. To chain two inequalities, unpack two gaps and add them.',
      'sorry',data=>appliesWith('k')(data)&&uses('Nat.le.dest')(data)&&uses('Nat.le.intro')(data))]
  },
  {
    before:'0.6/5',title:'Feed a rule its inputs',
    tip:'Read theorem arguments from left to right. Supply the numbers first and the evidence they require next.',
    idea:'In ~∀ a b : ℕ, a + b = 0 → a = 0~, the rule takes two numbers and then a proof. Spaces apply those arguments in order. Parentheses keep a longer expression together as one input.',
    sample:'first : ∀ a b : ℕ, a + b = 0 → a = 0\nh : u + v = 0',
    question:'Which expression supplies the inputs in order?',
    choices:[
      no('first h u v','The first input must be a number. The proof belongs after both numbers.'),
      yes('first u v h','The type of ~h~ matches the premise after replacing ~a~ and ~b~ with ~u~ and ~v~.')
    ],
    drills:[drill('(x d : ℕ) (e : x + d = 0)\n    (first : ∀ a b : ℕ, a + b = 0 → a = 0) : x = 0',
      'Give ~exact~ the result of applying ~first~ to two numbers and the fact ~e~.',
      'exact first x d e','The number before the plus sign comes first. The proof comes last.',
      'The rule extracted a zero input. In NNG 44 obtain a gap and its equation before supplying them.')]
  },
  {
    before:'0.6/6',title:'Prove a helper fact inside a proof',
    tip:'~have e : claim := by~ opens a smaller proof. Indent its steps, then return to the previous column to use ~e~.',
    idea:'When a proof needs several intermediate steps, give a smaller claim its own block. Use ~:= by~ after that claim and indent the next line two extra spaces. Returning to the original indentation ends the block.',
    sample:'have copy : x = z := by\n  rw [xy, yz]\nexact copy',
    question:'Where does exact copy belong?',
    choices:[
      yes('Aligned with have','The helper must be finished before you can refer to it. Return to the indentation of ~have~.'),
      no('Aligned with rw','That would keep you inside the proof of the helper. Its name is available only after the block ends.')
    ],
    drills:[drill('(u v w : ℕ) (a : u = v) (b : v = w) : w = u',
      'Make a helper ~e : u = w~ using a ~by~ block and the two rewrites. Return to the outer indentation for ~exact e.symm~.',
      'have e : u = w := by\n  rw [a, b]\nexact e.symm',
      'Use four spaces before ~rw~ and two before ~have~ and ~exact~. The rule ~a~ exposes the input of ~b~.',
      'A helper proof has its own goal. The outer proof can now use the result by name.',
      'sorry',data=>data.steps.some(s=>s.have?.kind==='inline'&&s.have.status==='proved'))]
  },
  {
    before:'0.6/7',title:'Choose a side or handle both',
    tip:'For a goal ~A ∨ B~ choose ~left~ or ~right~. For a given “or”, split the two possibilities with ~rcases~.',
    idea:'The sign ~∨~ means “or”. When proving an “or”, one side suffices. When using an “or” as evidence, you do not know which side holds. The bar in ~rcases h with a | b~ creates two branches. A bullet ~·~ focuses one branch.',
    sample:'h : x = 2 ∨ y = 4\nGoal   y = 4 ∨ x = 2\nrcases h with a | b',
    question:'In the first branch a proves x = 2. Which side of the new goal fits?',
    choices:[
      no('left','The first side of the new goal is ~y = 4~. Read the order in the goal, not the given fact.'),
      yes('right','Choose the second side. Then ~exact a~ closes this branch.')
    ],
    drills:[
      drill('(x y : ℕ) (h : x = 2) : y = 4 ∨ x = 2',
        'Choose the side that matches ~h~ with ~left~ or ~right~. On the next line use ~exact h~.',
        'right\nexact h','The matching equality is the second alternative. Choose it with ~right~.',
        'You only needed one proof because the “or” was the goal.'),
      drill('(x y : ℕ) (h : x = 2 ∨ y = 4) : y = 4 ∨ x = 2',
        'Unpack ~h~ with ~rcases h with a | b~. Type ~\\.~ then Space for each bullet. Use ~· right~ with ~exact a~ indented below, then ~· left~ with ~exact b~.',
        'rcases h with a | b\n· right\n  exact a\n· left\n  exact b',
        'Both bullets line up with ~rcases~. Each ~exact~ lines up with the command after its bullet.',
        'You handled both possible inputs. Inside each branch you chose only the output you could prove.')
    ]
  },
  {
    before:'0.6/8',title:'Keep an input free',
    tip:'~induction n generalizing b~ lets the smaller claim take a new value of ~b~.',
    idea:'A second input may need to change in the step. Put ~generalizing b~ after the number you split. Lean now gives you a rule ~ih~ that accepts an input. Write ~ih j~ to use the smaller claim at ~j~.',
    sample:'induction n generalizing b\ncase zero => …\ncase succ k ih => …',
    question:'How can you use the claim for k with a second input j?',
    choices:[
      yes('ih j','The generalized input is an argument. Supply it with a space after the name.'),
      no('ih k','The smaller index ~k~ is already fixed by the step. The argument selects the other input.')
    ],
    drills:[
      drill('(n b : ℕ) : b + n = b + (0 + n)',
        'Induct on ~n~ while generalizing ~b~. Zero computes. In the step, ~ih b~ is an equality. Give it to ~congrArg Nat.succ~ with parentheses around ~ih b~.',
        'induction n generalizing b\ncase zero => rfl\ncase succ k ih => exact congrArg Nat.succ (ih b)',
        'Use ~case succ k ih =>~ on the third line. Both sides at a successor compute to successors of the two sides in ~ih b~.',
        'The induction hypothesis took a second input. You used ~b~ here, but the same rule could take a different input.'),
      drill('(u v : ℕ) : u = 0 ∨ 0 < Nat.succ v',
        '~Or.inl~ builds an “or” from a left proof and ~Or.inr~ from a right proof. Every successor is positive. Use ~exact Or.inr (Nat.succ_pos _)~. Here ~_~ asks Lean to infer the input.',
        'exact Or.inr (Nat.succ_pos _)','The goal names ~v~. An underscore lets Lean infer that number in the positivity proof.',
        'You built the right alternative in one expression. The expected type supplied the missing argument.',
        'sorry',uses('Nat.succ_pos'))
    ]
  },
  {
    before:'0.6/10',title:'Use one direction of an equivalence',
    tip:'In ~h : A ↔ B~, ~h.mp~ goes from A to B. ~h.mpr~ goes from B to A.',
    idea:'An equivalence gives two implications. Compare the fact you have with the two sides. To turn a bound of zero into equality, use the direction that starts with the bound.',
    sample:'link : n ≤ 0 ↔ n = 0\nh : n ≤ 0',
    question:'Which expression proves n = 0?',
    choices:[
      no('link.mpr h','The reverse direction expects the equality as input. Your fact is a bound.'),
      yes('link.mp h','The forward implication expects the bound and produces the equality.')
    ],
    drills:[
      drill('(x : ℕ) (link : x ≤ 0 ↔ x = 0) (bound : x ≤ 0) : x = 0',
        'Provide the forward implication of ~link~ with the input ~bound~. Give the result to ~exact~.',
        'exact link.mp bound','Write ~.mp~ directly after the name of the equivalence.',
        'You converted a bound into an equality. That equality can now serve as a rewrite rule.'),
      drill('(x : ℕ) : x = x ∨ x = 5',
        'You can put two tactics on one line with ~;~. Choose the left side and finish by reflexivity in a single line.',
        'left; rfl','Write ~left~, a semicolon and then ~rfl~.',
        'Both commands ran in order. This compact layout is useful for short branches.')
    ]
  }
]
