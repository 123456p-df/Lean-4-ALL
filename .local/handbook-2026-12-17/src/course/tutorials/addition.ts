import {type Tutorial,yes,no,drill,rewrites,uses,rewritesWithInductionHypothesis,ruleInputs} from './drill.ts'

export const addition:Tutorial[]=[
  {
    before:'0.2/1',title:'Prove zero, then the next number',
    independent:'Prove the claim for zero, then show how the claim for ~k~ helps you handle its successor.',
    tip:'~induction n~ creates two cases. Prove zero, then use ~ih~ for the smaller number ~k~.',
    idea:'To cover all natural numbers, prove the goal at zero and show how to go from any ~k~ to ~Nat.succ k~. The second case gives you the claim for ~k~ as a fact, named ~ih~. This is the induction hypothesis.',
    sample:'Claim    1 + n = Nat.succ n\nZero     1 + 0 = Nat.succ 0\nStep     1 + Nat.succ k = Nat.succ (Nat.succ k)',
    question:'Which fact may you use as ih in the step?',
    choices:[
      no('1 + 0 = Nat.succ 0','That is the base case. In the step, you can assume the claim for any smaller input ~k~ right before its successor.'),
      yes('1 + k = Nat.succ k','Right. Expose ~1 + k~ with ~Nat.add_succ~, then rewrite with ~ih~.'),
      no('1 + Nat.succ k = Nat.succ (Nat.succ k)','That is the goal of the step. Assuming it would use the very fact we need to prove.')
    ],
    drills:[
      drill('(n : ℕ) : 1 + n = Nat.succ n',
        'The first line ~induction n~ splits the goal. Each ~case~ names a branch and ~=>~ starts its proof. The step is supplied. In ~case zero~, both sides compute to 1. Replace only ~sorry~.',
        'rfl','At zero the goal is ~1 + 0 = Nat.succ 0~. A matching equality needs just three letters.',
        'At zero, both sides reduce to 1. The supplied step uses ~ih~ only after moving the successor outside the sum.',
        'induction n\ncase zero => sorry\ncase succ k ih => rw [Nat.add_succ, ih]'),
      drill('(n : ℕ) : 1 + n = Nat.succ n',
        'Now finish ~case succ k ih =>~. The rule ~Nat.add_succ~ exposes ~1 + k~. Use ~ih : 1 + k = Nat.succ k~ as the second rule in the same list.',
        'rw [Nat.add_succ, ih]','Write one ~rw~ command. Put the addition rule first, then a comma and the name of the smaller claim.',
        'The goal became ~Nat.succ (1 + k) = Nat.succ (Nat.succ k)~. Replacing ~1 + k~ with ~Nat.succ k~ made both sides match.',
        'induction n\ncase zero => rfl\ncase succ k ih => sorry',rewritesWithInductionHypothesis),
      drill('(t : ℕ) : 0 + t = t + 0',
        'Put the branches together for ~t~. Start with ~induction t~. On two new lines, align ~case zero =>~ and ~case succ k ih =>~ under it. Use ~rfl~ for zero and rewrite with ~Nat.add_succ~ and ~ih~ in the step.',
        'induction t\ncase zero => rfl\ncase succ k ih => rw [Nat.add_succ, ih]',
        'Use three lines, all indented two spaces. Here ~ih~ says ~0 + k = k + 0~. The right side computes to ~k~.',
        'You covered zero and every successor. For NNG 9 the right side is just ~n~, so read the new ~ih~ before using it.',
        'sorry',data=>rewritesWithInductionHypothesis(data)&&uses('Nat.add_succ')(data))
    ]
  },
  {
    before:'0.2/2',title:'Choose what to induct on',
    independent:'Which input should you split so that addition can use its successor rule on both sides?',
    tip:'For addition, induct on the second input. ~Nat.add_succ~ needs a successor there.',
    idea:'With several letters, look for the input that makes a rule usable. In ~a + b~, splitting ~b~ gives you either ~a + 0~ or ~a + Nat.succ k~. Splitting ~a~ leaves the second input unchanged.',
    sample:'Goal   p + q = s + q\nFact   h : p = s',
    question:'Which split exposes a successor on the right of both sums?',
    choices:[
      no('induction p','That changes the first input of only one sum. Look for the shared second input.'),
      yes('induction q','Both sums now have ~Nat.succ k~ in the step. Move each successor out before using ~ih~.')
    ],
    drills:[drill('(p s q : ℕ) (h : p = s) : p + q = s + q',
      'In the step, expose ~p + k~ and ~s + k~ using ~Nat.add_succ~ twice. Then use ~ih~. Put all three rules in one list.',
      'rw [Nat.add_succ, Nat.add_succ, ih]','Write the same rule twice, separated by a comma. The last rule comes from ~case succ k ih~.',
      'The two sums have different first inputs, so each needed its own rewrite. Then the smaller equality matched.',
      'induction q\ncase zero => rw [h]\ncase succ k ih => sorry',
      data=>rewritesWithInductionHypothesis(data)&&rewrites(data).filter(r=>r.rule.includes('add_succ')).length===2)]
  },
  {
    before:'0.2/3',title:'Reuse a result you proved',
    tip:'Use earlier results from the NNG Handbook. Match the side on which zero or the successor appears.',
    idea:'In the Handbook, “Proved in NNG” lists the rules you earned. Read an equality in the #check row before using its name in ~rw~. The zero rules differ only in the position of zero. Here the left rule is supplied as ~leftZero~.',
    sample:'leftZero        0 + m = m\nNat.add_zero    m + 0 = m\nGoal            0 + m = m + 0',
    question:'Which rule can change the left side?',
    choices:[
      yes('leftZero','Its pattern starts with zero. The built-in rule ~Nat.add_zero~ matches the sum on the right.'),
      no('Nat.add_zero','This rule needs the second input to be zero. The left side has ~m~ in that position.')
    ],
    drills:[drill('(m : ℕ) (leftZero : 0 + m = m) : 0 + m = m + 0',
      'Use one rewrite list. Start with ~leftZero~, then use ~Nat.add_zero~ on the other side.',
      'rw [leftZero, Nat.add_zero]','~rw~ can mix a name from the statement with a rule from the Handbook.',
      'Both sums reduce to ~m~. In NNG 11 use the left-zero result earned in NNG 9. The successor case also uses NNG 10.',
      'sorry',data=>rewrites(data).length===2&&ruleInputs(rewrites(data)[0].rule)[0]==='leftZero'&&uses('Nat.add_zero')(data))]
  },
  {
    before:'0.2/4',title:'Read the parentheses',
    tip:'In ~a + (b + c)~, work on the inside sum first. Use an argument to say which sum you mean.',
    idea:'Parentheses change the order of the additions. The outer sum below has second input ~(b + Nat.succ k)~. The pattern for ~Nat.add_succ~ is already present inside it.',
    sample:'a + (b + Nat.succ k)\n    └── inner sum ──┘',
    question:'Which rule application matches the inner sum?',
    choices:[
      no('Nat.add_succ a','That would need ~a + Nat.succ …~. The outer input is still a sum.'),
      yes('Nat.add_succ b','The inner sum becomes ~Nat.succ (b + k)~. Now the outer rule can match too.')
    ],
    drills:[drill('(a b k : ℕ) : a + (b + Nat.succ k) = Nat.succ (a + (b + k))',
      'Move the successor outwards twice. Use ~Nat.add_succ b~ and ~Nat.add_succ a~ in that order.',
      'rw [Nat.add_succ b, Nat.add_succ a]','Both rules have an argument. Use a space before each letter, and a comma between the rules.',
      'Working from the inside out exposed a match for the second rewrite.',
      'sorry',data=>{
        const moves=rewrites(data)
        return moves.length===2&&uses('Nat.add_succ',2)(data)&&
          moves.every((r,i)=>ruleInputs(r.rule)[1]===['b','a'][i])
      })]
  },
  {
    before:'0.2/5',title:'Regroup, swap, regroup',
    tip:'To choose a pair, give the rule two inputs in order. A comma starts a new rule.',
    idea:'Read ~∀ x y : ℕ~ as “for every pair of natural numbers x and y”. In ~swap b c~, spaces separate the inputs. The first replaces ~x~ and the second replaces ~y~. Without parentheses, ~a + b + c~ means ~(a + b) + c~.',
    sample:'swap : ∀ x y : ℕ, x + y = y + x\nswap b c    b + c = c + b\n\nStart       a + (b + c)\nWant        a + (c + b)',
    question:'Which command swaps just the inner pair?',
    choices:[
      no('rw [swap a b]','That needs ~a + b~ as one expression. Here ~a~ is added to the whole sum ~b + c~.'),
      yes('rw [swap b c]','The first input is ~b~ and the second is ~c~. Only the sum inside the parentheses matches.'),
      no('rw [swap b, c]','A comma starts a second rule. The letter ~c~ is a number, so leave a space before it.')
    ],
    drills:[drill('(p q r : ℕ) (swap : ∀ x y : ℕ, x + y = y + x)\n    (group : p + r + q = p + (r + q)) : p + (q + r) = p + r + q',
      'Give ~swap~ both letters of the inner sum, in order. Then use ~group~ backwards to restore the grouping.',
      'rw [swap q r, ← group]','Use spaces between ~swap~, ~q~ and ~r~. Put a comma before ~← group~.',
      'The two inputs chose exactly which sum to swap. In NNG 13, first use associativity to expose the pair. Then give the commutativity rule both inputs and undo the grouping.',
      'sorry',data=>{
        const [first,second]=rewrites(data)
        return ruleInputs(first?.rule??'').join(' ')==='swap q r'&&
          ruleInputs(second?.rule??'').join(' ').replace('<-','←').replace(/\s/g,'')==='←group'
      })]
  },
]
