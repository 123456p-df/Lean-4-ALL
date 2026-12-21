import {type Tutorial,yes,no,drill,rewrites,uses} from './drill.ts'

export const multiplication:Tutorial[]=[
  {
    before:'0.7/1',title:'Open a product',
    tip:'Multiplication adds copies. ~Nat.mul_succ~ turns the product ~a * Nat.succ k~ into ~a * k + a~.',
    idea:'The second input counts copies. Zero copies give zero by ~Nat.mul_zero~. A successor adds one more copy. The tactic ~change~ can display the number 1 as ~Nat.succ 0~ when a rule needs a successor.',
    sample:'a * Nat.succ 2 = a * 2 + a',
    question:'What does Nat.mul_succ leave for a * Nat.succ 0?',
    choices:[
      yes('a * 0 + a','You have zero earlier copies plus one new copy. Now ~Nat.mul_zero~ can rewrite the smaller product.'),
      no('a * 0 + 1','A new copy contributes ~a~. The number of copies increases by one.')
    ],
    drills:[drill('(a : ℕ) : a * 2 = a * 1 + a',
      'Use ~change~ to display 2 as ~Nat.succ 1~ on the left. Restate the entire equality, then rewrite with ~Nat.mul_succ~.',
      'change a * Nat.succ 1 = a * 1 + a\nrw [Nat.mul_succ]',
      'The right side stays ~a * 1 + a~. The new left side is ~a * Nat.succ 1~.',
      'Now you can open a product one copy at a time. For NNG 51 start with one copy and expose the product by zero.',
      'sorry',uses('Nat.mul_succ'))]
  },
  {
    before:'0.7/2',title:'Find the smaller product',
    tip:'Induct on the copy count. Use ~Nat.mul_succ~ to expose a product that ~ih~ can rewrite.',
    idea:'If you see ~a * Nat.succ k~, the product for ~k~ copies is still hidden. Expand the multiplication first. The smaller product and the extra term play different roles.',
    sample:'ih     0 * k = 0\nGoal   0 * Nat.succ k = 0',
    question:'Which expression can ih rewrite after the expansion?',
    choices:[
      no('Nat.succ k','The induction hypothesis describes a product. Its left side has a multiplication sign.'),
      yes('0 * k','Opening the product gives ~0 * k + 0~. The smaller product now matches.')
    ],
    drills:[drill('(p q k : ℕ) (ih : p * k = q) : p * Nat.succ k = q + p',
      'Use the supplied smaller equality as a practice induction hypothesis. Expand the product and rewrite the exposed part.',
      'rw [Nat.mul_succ, ih]','The first rule exposes ~p * k~. Only then can you use ~ih~.',
      'The extra copy ~p~ was untouched. The smaller product became ~q~.',
      'sorry',data=>uses('Nat.mul_succ')(data)&&rewrites(data).length===2)]
  },
  {
    before:'0.7/4',title:'Match both product orientations',
    tip:'Before swapping factors, check which side contains the successor. The two expansion rules give different expressions.',
    idea:'If the new copy is on the right, increase the count with the right-hand rule. If the successor is on the left, use the left-hand version. The earlier exercises give you both orientations.',
    sample:'expandR   a * Nat.succ k = a * k + a\nexpandL   Nat.succ k * a = k * a + a',
    question:'Which rule exposes k * a?',
    choices:[
      yes('expandL','The successor is the first input. This rule leaves a product starting with ~k~.'),
      no('expandR','Its smaller product starts with ~a~. Inspect the order of the two factors.')
    ],
    drills:[drill('(p k : ℕ) (flip : p * k = k * p)\n    (expandL : Nat.succ k * p = k * p + p) : p * Nat.succ k = Nat.succ k * p',
      'Use ~Nat.mul_succ~ on the left and the supplied rule ~expandL~ on the right. Then turn the smaller product around with ~flip~.',
      'rw [Nat.mul_succ, expandL, flip]','List the two expansion rules followed by the fact that matches only the smaller product.',
      'The new copies were already equal. The smaller products needed the swap. The same idea drives the inductive step.',
      'sorry',uses('Nat.mul_succ'))]
  },
  {
    before:'0.7/7',title:'Distribute or factor',
    tip:'A distribution rule opens a product of a sum. Read it backwards to combine two products with a shared factor.',
    idea:'Multiplying a sum creates two products. Locate the factor they share. To use a distribution rule, the shared factor must occur on the same side in both products.',
    sample:'dist   u * (v + w) = u * v + u * w\nGoal   u * v + u * w = u * t',
    question:'How do you expose v + w on the left?',
    choices:[
      no('rw [dist]','This looks for a product of a sum. The current left side is a sum of products.'),
      yes('rw [← dist]','Factoring out ~u~ creates ~u * (v + w)~. Now a rule about ~v + w~ can apply.')
    ],
    drills:[drill('(a b c d : ℕ) (dist : a * (b + c) = a * b + a * c)\n    (gap : b + c = d) : a * b + a * c = a * d',
      'Factor the left side using ~dist~ in reverse. Then use ~gap~ on the sum in parentheses.',
      'rw [← dist, gap]','The two products have the same first input. Read ~dist~ from right to left.',
      'The new sum matched ~gap~. Distribution in the other direction can expose smaller products for induction.')]
  }
]
