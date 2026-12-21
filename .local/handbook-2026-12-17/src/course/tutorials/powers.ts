import {type Tutorial,yes,no,drill,rewrites,uses,rewritesWithInductionHypothesis} from './drill.ts'

export const powers:Tutorial[]=[
  {
    before:'0.9/1',title:'Read the exponent',
    tip:'In ~a ^ n~, the exponent ~n~ counts factors of ~a~. With zero factors the result is 1 by ~pow_zero~.',
    idea:'A product starts at 1. Multiplying by the base once gives the first power. Multiplying zero times leaves the starting value. Lean uses this rule for every natural number base, including zero.',
    sample:'a ^ 0 = 1\na ^ 1 = 1 * a\na ^ 2 = (1 * a) * a',
    question:'Which expression matches the left side of pow_zero?',
    choices:[
      no('0 ^ n','The base here is zero. The rule needs a zero in the exponent.'),
      yes('n ^ 0','The exponent counts how many factors you take. The rule works even if you do not know the base.')
    ],
    drills:[drill('(t u : ℕ) : t ^ 0 + u = 1 + u',
      'Use ~pow_zero~ to simplify the power inside the sum. Leave ~u~ unchanged.',
      'rw [pow_zero]','Look to the right of ~^~. The exponent is already zero, so use one rewrite.',
      'The zero exponent supplied the starting value 1. No condition on the base was needed.',
      'sorry',data=>uses('pow_zero')(data)||uses('Nat.pow_zero')(data))]
  },
  {
    before:'0.9/2',title:'Peel off one factor',
    tip:'~pow_succ~ rewrites ~a ^ Nat.succ k~ to ~a ^ k * a~. The base becomes the last factor.',
    idea:'To raise the exponent by one, multiply by one more copy of the base. Exposing this final multiplication lets you use a fact about the smaller power or about the last factor.',
    sample:'Goal   b ^ Nat.succ m = 0\nh : b = 0',
    question:'What appears after applying pow_succ?',
    choices:[
      yes('b ^ m * b = 0','The smaller power is multiplied by one copy of the base. The last factor can now be rewritten.'),
      no('b ^ m + b = 0','Adding a copy is how multiplication grows. A power grows by multiplication.')
    ],
    drills:[drill('(u v k : ℕ) (small : u ^ k = v) : u ^ Nat.succ k = v * u',
      'Expand the power, then use ~small~ on the part that now matches.',
      'rw [pow_succ, small]','Start with ~pow_succ~. The product has the smaller power on the left.',
      'The new factor remained on the right. When that factor is zero, the entire product is zero.',
      'sorry',data=>rewrites(data).length===2&&(uses('pow_succ')(data)||uses('Nat.pow_succ')(data)))]
  },
  {
    before:'0.9/4',title:'Induct on the factor count',
    tip:'Induct on the exponent. Use ~pow_zero~ at zero and expose the smaller power with ~pow_succ~ in the step.',
    idea:'The exponent controls how many factors there are. When it is a successor, the induction hypothesis accounts for all but the last factor. Look for a fact that handles that final factor.',
    sample:'e : p = q\nih : p ^ k = q ^ k\nGoal   p ^ Nat.succ k = q ^ Nat.succ k',
    question:'After opening both powers, which part is handled by ih?',
    choices:[
      no('p = q','Those are the last factors. You have a separate fact named ~e~ for them.'),
      yes('p ^ k = q ^ k','The smaller powers are precisely the two sides of the induction hypothesis.')
    ],
    drills:[drill('(p q n : ℕ) (e : p = q) : p ^ n = q ^ n',
      'Finish the step. Expand both powers, use ~ih~ on the smaller powers and ~e~ on the remaining factor.',
      'rw [pow_succ, pow_succ, ih, e]',
      'The first two rules have the same name because the bases differ. Name the smaller equality before the equality of the bases.',
      'Induction took care of the smaller product. When the base is 1, use the identity for multiplication by one to handle the last factor.',
      'induction n\ncase zero => rw [pow_zero, pow_zero]\ncase succ k ih => sorry',
      data=>rewritesWithInductionHypothesis(data)&&rewrites(data).filter(r=>r.rule.includes('pow_succ')).length===2)]
  },
  {
    before:'0.9/6',title:'Expose a smaller exponent sum',
    tip:'Use ~Nat.add_succ~ within the exponent before ~pow_succ~. This makes the sum in the smaller claim visible.',
    idea:'A successor may sit inside an exponent. Start with the innermost matching rule. Once the entire exponent is a successor, open the power and look for the left side of the smaller claim.',
    sample:'a ^ (m + Nat.succ k)\nih : a ^ (m + k) = a ^ m * a ^ k',
    question:'What must the exponent become before pow_succ can use it?',
    choices:[
      yes('Nat.succ (m + k)','The successor now surrounds the entire sum. Opening the power exposes ~a ^ (m + k)~.'),
      no('Nat.succ m + k','There is still a sum on the outside. The power rule looks for a successor at the outermost position.')
    ],
    drills:[drill('(a m k : ℕ) (ih : a ^ (m + k) = a ^ m * a ^ k) :\n    a ^ (m + Nat.succ k) = (a ^ m * a ^ k) * a',
      'Move the successor outside the sum, open the power and use ~ih~. Keep the three rules in one list.',
      'rw [Nat.add_succ, pow_succ, ih]','The outside operation changes from addition to successor. Only then can you expose the smaller power.',
      'Each rewrite prepared the next match. The exercise also asks you to regroup the final product.',
      'sorry',data=>rewrites(data).length===3&&uses('Nat.add_succ')(data))]
  },
  {
    before:'0.9/7',title:'Exchange the middle factors',
    tip:'To change ~u * v * w~ into ~u * w * v~, group the last two factors before swapping them.',
    idea:'A product with several factors is grouped from the left unless parentheses say otherwise. To exchange an interior pair, make it a subexpression, swap it, then restore the original grouping.',
    sample:'start   (u * v) * w\nstep    u * (v * w)\nend     (u * w) * v',
    question:'Which pair should the swap target?',
    choices:[
      no('u * v','The first factor should remain at the front. Look inside the parentheses of the middle line.'),
      yes('v * w','The target pair is now a single product. Swapping it leaves ~u~ at the front.')
    ],
    drills:[drill('(u v w : ℕ) (group : ∀ x y z : ℕ, x * y * z = x * (y * z))\n    (swap : v * w = w * v) : u * v * w = u * w * v',
      'Use ~group~ to expose the pair, then ~swap~. Use ~group~ in reverse to put the parentheses back.',
      'rw [group, swap, ← group]','The first use of ~group~ forms the pair ~v * w~. The reverse use should match ~u * (w * v)~.',
      'A three-step exchange lets you group matching bases after opening the powers.',
      'sorry',data=>rewrites(data).length===3)]
  },
  {
    before:'0.9/8',title:'Distinguish the two exponents',
    tip:'In ~(a ^ m) ^ n~, the outer exponent ~n~ counts copies of ~a ^ m~. Open the outer power first.',
    idea:'A power can have another power as its base. Put a box around the whole inner power. Taking one more copy of that box contributes ~m~ more factors of ~a~.',
    sample:'(a ^ m) ^ Nat.succ n',
    question:'What is the last factor after opening just the outside?',
    choices:[
      yes('a ^ m','The entire inner power is one copy. The remaining product has ~n~ such copies.'),
      no('a','That would be the last factor if you were opening the inner power. Follow the outer pair of parentheses.')
    ],
    drills:[drill('(a m n t : ℕ) (ih : (a ^ m) ^ n = t) : (a ^ m) ^ Nat.succ n = t * a ^ m',
      'Give ~pow_succ~ the entire base ~(a ^ m)~ as an argument. Then rewrite with ~ih~.',
      'rw [pow_succ (a ^ m), ih]','Place parentheses around the whole base and separate it from the rule name with a space.',
      'One additional copy contributes exactly ~m~ factors. In the exponent this corresponds to adding ~m~.',
      'sorry',data=>rewrites(data).length===2&&rewrites(data)[0].rule.replace(/\s/g,'').includes('(a^m)'))]
  },
  {
    before:'0.9/9',title:'Collect the two cross terms',
    tip:'In a square, expanding the product gives both ~a * b~ and ~b * a~. Put them in the same order before combining.',
    idea:'The two mixed products come from different choices of one term out of each sum. Commutativity makes them identical. Then a rule that expands two copies can also combine them when read backwards.',
    sample:'swap     v * u = u * v\ndouble   2 * x = x + x\nGoal     u * v + v * u = 2 * (u * v)',
    question:'Which step makes the two summands identical?',
    choices:[
      no('rw [← double]','This would need two identical summands at the start. Look at the order within each product.'),
      yes('rw [swap]','The second product becomes ~u * v~. You can now combine the copies.')
    ],
    drills:[drill('(p q : ℕ) (swap : q * p = p * q)\n    (double : ∀ x : ℕ, 2 * x = x + x) : p * q + q * p = 2 * (p * q)',
      'Rewrite with ~swap~ first. Then combine the two copies by using ~double~ backwards.',
      'rw [swap, ← double]','After the first step you want to go from a sum of copies to a product by two.',
      'The mixed terms now have coefficient 2. In the full square, regroup the four terms to put these copies together.')]
  },
  {
    before:'0.9/10',title:'Use a theorem as an assumption',
    tip:'Read the given rule first. Supply the numbers with ~apply~, then prove its remaining conditions one by one.',
    idea:'You can prove a consequence of an assumption without proving the assumption itself. The symbol ~∀~ means “for every”. After you supply the numbers, each premise before an arrow becomes a separate goal.',
    sample:'rule : ∀ u v : ℕ, 0 < u → 0 < v → u + v ≠ 0\nMove   apply rule (x + 1) (y + 1)',
    question:'Which conditions are left to prove?',
    choices:[
      yes('0 < x + 1 and 0 < y + 1','Each input must be positive. Use ~Nat.succ_pos~ to prove that a successor is positive.'),
      no('0 < x and 0 < y','The actual inputs each include a shift by one. They are positive even when the original numbers are zero.')
    ],
    drills:[drill('(rule : ∀ u v : ℕ, 0 < u → 0 < v → u + v ≠ 0)\n    (x y : ℕ) : (x + 1) + (y + 1) ≠ 0',
      'Apply ~rule~ to the two shifted inputs. Use a bullet for each goal. The proof ~Nat.succ_pos x~ shows ~0 < x + 1~.',
      'apply rule (x + 1) (y + 1)\n· exact Nat.succ_pos x\n· exact Nat.succ_pos y',
      'Keep the two bullets aligned. Use ~x~ in the first positivity proof and ~y~ in the second.',
      'You used an assumption and checked its conditions. In NNG 79 the statement of Fermat’s Last Theorem is given as ~flt~. Your task is only to derive the shifted version.',
      'sorry',data=>data.steps.some(s=>s.afterCount===2)&&uses('Nat.succ_pos')(data))]
  }
]
