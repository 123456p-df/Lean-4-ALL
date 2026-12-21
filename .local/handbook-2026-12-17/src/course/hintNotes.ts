import type {Practice} from './practice'
import {excerptMarker} from './levels.ts'

// Anchors are successive line prefixes in the target declaration. Never
// insert a note in the read-only context, which is checked for credit.
type Notes = [lineStart:string, reason:string][]
const squares:Notes=[
  ["have h' :", "Subtract the right side to get a difference of squares equal to zero."],
  ["have h'' :", "Factor the difference into a sum times a difference."],
  ["rcases", "If the sum vanishes, take the negative root. Otherwise the difference vanishes."]
]
const strict:Notes=[
  ["· rintro", "Keep the forward bound. Equality would also give the forbidden reverse bound."],
  ["rintro", "For the reverse direction, two opposite bounds would force equality."]
]
export const notesByProof:Record<string,Notes>={
  '0.3/11/proof/1':[
    ['intro h','Assume that the two numbers are equal.'],
    ['have h₁','Strip the four outer successors shared by both sides.'],
    ['exact NNG.zero_ne_one','Use the earlier result that zero cannot equal one.']
  ],
  '0.5/1/proof/1':[
    ['induction','Keep the equality inside the goal so ih can accept a smaller equality.'],
    ['case succ','Cancel one successor before using the induction hypothesis.']
  ],
  '0.5/5/proof/1':[
    ['cases a','A natural number is either zero or a successor.'],
    ['rw [Nat.succ_add','A sum starting with a successor is itself a successor, contradicting h.']
  ],
  '0.6/6/proof/1':[
    ['rcases Nat.le.dest hxy','Name the two gaps around the round trip.'],
    ['have loop','Combine the gaps. The return point is the starting point.'],
    ['have zero','Cancel x. A zero sum forces the first gap to be zero.'],
    ['rw [az','With no gap left, the first equation says x = y.']
  ],
  '0.6/8/proof/1':[
    ['induction x','Keep y arbitrary so the smaller comparison can use any second input.'],
    ['cases y','Zero is below every successor. Otherwise compare both predecessors.'],
    ['rcases ih','Lift the comparison by one in whichever direction holds.']
  ],
  '0.6/10/proof/1':[
    ['cases x','Zero gives the first alternative immediately.'],
    ['have h','Removing one successor leaves an upper bound of zero.']
  ],
  '0.6/11/proof/1':[
    ['cases x','Separate zero from all successors.'],
    ['cases k','When k is zero, its successor x equals one.'],
    ['have h','After two steps the bound leaves no room for a positive remainder.']
  ],
  '0.8/6/proof/1':[
    ['have hp','A product equal to one is nonzero.'],
    ['have upper','Bound x by the product, which equals one.'],
    ['exact Nat.le_antisymm','The lower and upper bounds coincide.']
  ],
  '0.8/7/proof/1':[
    ['cases b','Since b is nonzero, only the successor case can occur.'],
    ['rw [Nat.mul_succ','The product becomes a * k + a. If this sum is zero, then a is zero too.']
  ],
  '0.8/8/proof/1':[
    ['by_cases','A zero left factor gives the first alternative.'],
    ['by_contra','If b were also nonzero, the product would contradict h.']
  ],
  '0.8/9/proof/1':[
    ['have equal_of_gap','First prove cancellation when the smaller factor is on the left.'],
    ['rcases Nat.le.dest','Write v as u + d. The extra term in the product is a * d.'],
    ['have product_zero','Adding a * d leaves the product unchanged, so a * d = 0.'],
    ['rcases NNG.mul_eq_zero','Since a is nonzero, d must be zero. This gives u = v.'],
    ['rcases Nat.le_total','Use the helper in the order given by the comparison of b and c.']
  ],
  '0.9/7/proof/1':[
    ['induction','At exponent zero, all three powers reduce to one.'],
    ['rw [pow_succ','Expand the successor powers and use the smaller equality.'],
    ['rw [Nat.mul_assoc','Regroup so the two middle factors can be exchanged.']
  ],
  '0.9/9/proof/1':[
    ['rw [pow_two','Replace each square with two identical factors.'],
    ['rw [Nat.mul_comm','Write both cross terms as a * b and split the doubled product.'],
    ['rw [← Nat.add_assoc','Group the two cross terms, then move the square of b next to the square of a.']
  ],
  '2.1/33/proof/1':[
    ['calc','Expand both factors and group the two cross terms.'],
    ['_ = a * a + 2','Turn b * a into a * b so the middle terms combine.']
  ],
  '2.1/37/proof/1':[
    ['rw [pow_two','Expand both squares and align the cross terms.'],
    ['rw [←','Regroup the subtraction so the equal cross terms cancel.']
  ],
  '2.2/29/proof/1':[
    ['have h','Write zero as 0 + 0 and distribute. This gives a common left summand.'],
    ['rw [add_left','Cancel that summand to isolate 0 * a.']
  ],
  '2.2/31/proof/2':[['symm','Reverse the goal so the helper theorem can identify the negative of b.']],
  '2.2/31/proof/3':[['apply','Use the fact that adding a to its negative gives zero.']],
  '2.2/41/proof/1':[['rw','Write 2 as 1 + 1, then distribute over a.']],
  '2.2/47/proof/1':[
    ['have h','Group the middle pair as a⁻¹ * a so the known left inverse law applies.'],
    ['rw [← h','Replace 1 by the product in h, then cancel its first two factors.']
  ],
  '2.2/47/proof/2':[['rw','Write 1 as a⁻¹ * a to expose a * a⁻¹ on the left.']],
  '2.2/47/proof/3':[['rw','Insert the inverse pair for a * b. Cancel b with b⁻¹ first, then a with a⁻¹.']],
  '2.3/26/proof/1':[['apply','Remove the common c, compare the exponents, then use d ≤ e.']],
  '2.3/26/proof/2':[
    ['have','The logarithm comparison needs a positive lower input.'],
    ['apply add','The common 1 preserves the order of the exponentials.']
  ],
  '2.3/36/proof/1':[['apply','Subtracting from c reverses the order. Compare the exponentials in the original order.']],
  '2.3/44/proof/1':[
    ['apply','Split the absolute value into upper bounds on a*b and on -(a*b).'],
    ['· nlinarith','The two differences are half the squares of a - b and a + b, respectively.']
  ],
  '2.4/14/proof/1':[['apply le_antisymm','Prove both inequalities. In each, bound both inputs by the other maximum.']],
  '2.4/14/proof/2':[
    ['apply le_antisymm','Prove equality by establishing both orders.'],
    ['· apply le_min','First bound the left side by a, then by both b and c.'],
    ['apply le_min','To reach b, go through min a b. The bound by c is direct.'],
    ['apply le_min','Reverse the comparison. First bound the right side by min a b.'],
    ['apply le_trans','Reach b through min b c. Use the same minimum to reach c.']
  ],
  '2.4/18/proof/1':[['apply le_min','Compare with each input of the minimum. Both comparisons share + c.']],
  '2.4/18/proof/2':[
    ['apply le_antisymm','The helper proves the forward inequality directly.'],
    ['have h','Subtract and add c so both sides have the same final summand.'],
    ['apply le_trans','Use the helper again with -c, then cancel each c.']
  ],
  '2.4/23/proof/1':[
    ['calc','Write a as (a - b) + b to expose the triangle inequality.'],
    ['_ ≤ |a - b| :=','The extra |b| cancels the one we subtracted.']
  ],
  '2.4/28/proof/1':[
    ['apply dvd_add','Split the sum. The first two terms already contain a factor x.'],
    ['rw [pow_two]','Expand w² and use the given divisibility of w.']
  ],
  '2.4/32/proof/1':[['apply Nat.dvd_antisymm','Show mutual divisibility. Each gcd divides both arguments of the other.']],
  '2.5/20/proof/1':[['apply','Compare in both directions. A meet lies below each of its inputs.']],
  '2.5/20/proof/2':[
    ['apply le_antisymm','Compare both ways using the three separate bounds x, y and z.'],
    ['· apply le_inf','Go through x ⊓ y to reach x and y. The bound by z is direct.'],
    ['apply le_inf','The remaining target is y ⊓ z. Prove its two bounds.'],
    ['apply le_inf','Reverse direction. This time reach y and z through y ⊓ z.'],
    ['trans y ⊓ z','Project from y ⊓ z to reach y, then do the same for z.']
  ],
  '2.5/20/proof/3':[['apply','Compare in both directions. Each input lies below the join in either order.']],
  '2.5/20/proof/4':[
    ['apply le_antisymm','Show that each join is an upper bound for the other.'],
    ['· apply sup_le','Fit x directly into the right side and route y through y ⊔ z.'],
    ['trans y ⊔ z','Use the same intermediate join for z.'],
    ['apply sup_le','Reverse direction. Now route x and y through x ⊔ y.'],
    ['apply sup_le','Split the remaining join y ⊔ z. The bound for z is direct.']
  ],
  '2.5/23/proof/1':[['apply','The meet is below x. Conversely, x is below both x and x ⊔ y.']],
  '2.5/23/proof/2':[['apply','Both parts of the join are below x. In reverse, use the left input of the join.']],
  '2.5/28/proof/1':[['rw','Distribute on the right, then swap the meet inputs to expose the absorption laws.']],
  '2.5/28/proof/2':[['rw','Distribute the join on the right, then swap its inputs so absorption applies.']],
  '2.5/34/proof/3':[
    ['have hd','Turn a ≤ b into a nonnegative difference. Multiplication by c preserves its sign.'],
    ['rw','Expand the difference and turn nonnegativity back into an inequality.']
  ],
  '2.5/38/proof/1':[
    ['have','Use the triangle inequality for the round trip from x to y and back.'],
    ['linarith','Symmetry makes both legs equal, so each has nonnegative length.']
  ],
  '3.1/14/proof/1':[
    ['calc','Split the absolute value of the product into two factors.'],
    ['_ ≤','Bound |y| by ε. Then |x| < ε ≤ 1 and ε > 0 give the strict step.']
  ],
  '3.1/22/proof/1':[['intro','Fix x and add the two lower bounds at that same input.']],
  '3.1/22/proof/2':[['intro','At each x, both factors are nonnegative.']],
  '3.1/22/proof/3':[
    ['apply mul','Supply the upper bounds for f x and g x in that order.'],
    ['apply nng','The comparison also needs g x ≥ 0 and a ≥ 0.']
  ],
  '3.1/39/proof/1':[['calc','Each odd factor changes sign at -x. The two signs cancel.']],
  '3.1/39/proof/2':[['dsimp','Only the odd factor changes sign, so the product changes sign.']],
  '3.1/39/proof/3':[['dsimp','The inner function changes sign. The outer even function ignores that sign.']],
  '3.1/46/proof/1':[['intro','For each x in s, chain x ≤ a with a ≤ b.']],
  '3.1/50/proof/1':[['intro','Work backwards from x₁ = x₂. Injectivity of f reduces this to equality of its outputs, then use g.']],
  '3.2/17/proof/1':[
    ['rcases','Unpack each lower bound into a number and a proof valid for every x.'],
    ['use','Choose their sum and add the two inequalities at x.']
  ],
  '3.2/17/proof/2':[['rcases','Choose an upper bound a. Since c ≥ 0, scaling each side by c preserves the order.']],
  '3.2/48/proof/1':[['intro','Work backwards from z. Find a preimage under g, then a preimage of that value under f.']],
  '3.3/8/proof/1':[['rintro','Suppose a is a lower bound. The hypothesis gives an input where f drops below a.']],
  '3.3/8/proof/2':[['rintro','Test the proposed upper bound a at the larger input a + 1.']],
  '3.3/12/proof/1':[['apply lt','If b ≤ a, monotonicity gives f b ≤ f a, contradicting the strict inequality.']],
  '3.3/12/proof/2':[['intro','A monotone f would preserve a ≤ b, ruling out f b < f a.']],
  '3.3/14/proof/1':[
    ['let f','A constant function is monotone but cannot distinguish 1 from 0.'],
    ["have h'","Apply the proposed implication to equal outputs. It would give 1 ≤ 0."]
  ],
  '3.3/19/proof/3':[
    ['by_contra nh','Suppose no counterexample exists. To contradict h, prove P for every x.'],
    ['by_contra npx','If P fails here, this very x is a counterexample.']
  ],
  '3.3/25/proof/1':[
    ['by_contra','If no value exceeds a, then a itself is an upper bound.'],
    ['intro x','To show f x ≤ a, rule out the possibility that this x exceeds the bound.']
  ],
  '3.4/13/proof/1':[
    ['rcases','Keep the divisibility proof and the inequality as separate facts.'],
    ['intro h2','Divisibility in both directions would imply m = n.']
  ],
  '3.4/24/proof/1':strict,
  '3.4/26/proof/2':[
    ['· intro','Apply aux to the first square, then swap the summands to handle the second.'],
    ['rintro','For the converse, substitute zero for both variables.']
  ],
  '3.4/30/proof/1':[['rw','Find ordered inputs whose outputs go in the opposite direction. Try 0 and 1.']],
  '3.4/32/proof/1':[['rw','Rewrite strict order as a forward bound with no reverse bound.'],...strict],
  '3.4/34/proof/2':[
    ['simp','Unpack both strict comparisons so their non-strict bounds can be chained.'],
    ['intro h4','A reverse bound c ≤ a would give b ≤ a, contradicting h1.']
  ],
  '3.5/14/proof/3':[
    ['rcases','The sign of x + y determines which absolute value formula to use.'],
    ['· rw [abs_of_neg','For a negative sum, bound -x and -y separately.']
  ],
  '3.5/16/proof/1':[
    ['rcases','Split on the sign of y to decide whether |y| is y or -y.'],
    ['· rw','Here y ≥ -y. Either bound on x implies x < y.'],
    ['rw [abs_of_neg','Here -y is larger. Use the right alternative in the forward direction.'],
    ["rcases h'","In reverse, compare each alternative with -y."]
  ],
  '3.5/16/proof/2':[
    ['rcases','Split on the sign of x to remove |x|.'],
    ['· rw','When x ≥ 0, the upper bound x < y also gives -y < x.'],
    ['· rw','When x < 0, use -x < y to get both bounds.'],
    ['linarith','The lower bound -y < x is equivalent to -x < y.']
  ],
  '3.5/24/proof/1':squares,'3.5/24/proof/2':squares,
  '3.5/27/proof/1':squares,'3.5/27/proof/2':squares,
  '3.5/34/proof/1':[
    ['by_cases','If P holds, apply the implication to obtain Q. Otherwise keep ¬P.'],
    ['rintro','For the converse, split the disjunction. A contradiction proves Q in the first case.']
  ],
  '3.6/15/proof/1':[
    ['have ε2pos','Give each sequence half the allowed error.'],
    ['use max','Beyond the larger cutoff, both estimates hold at the same n.'],
    ['calc','Regroup the error as a sum, then use the triangle inequality.'],
    ['_ <','Each error is below ε / 2, so their sum is below ε.']
  ],
  '3.6/18/proof/1':[
    ['by_cases','Split off c = 0 before dividing by |c|.'],
    ['· convert','For c = 0 the scaled sequence is constantly zero.'],
    ['have acpos','In the remaining case c ≠ 0, so |c| is positive.'],
    ['have εcpos','Use ε / |c| so scaling the error gives ε.'],
    ['use Ns','The same cutoff Ns works for the scaled sequence.'],
    ['calc','Factor out |c|. Since |c| > 0, multiplying the bound from hs preserves <.'],
    ['_ = ε','Cancel the nonzero factor |c| to recover ε.']
  ],
  '3.6/20/proof/1':[
    ['rcases','Choose tolerance 1. From N onward every term lies within 1 of a.'],
    ['calc','Add and subtract a so the triangle inequality gives the bound |a| + 1.']
  ],
  '3.6/23/proof/1':[
    ['rcases exists','Unpack a cutoff N₀, a bound B and the proof h₀ for the tail of s.'],
    ['have Bpos','At N₀ the bound exceeds a nonnegative absolute value, so B > 0.'],
    ['have pos₀','Make the second factor smaller than ε / B.'],
    ['use max','Choose the later cutoff to use both bounds at once.'],
    ['calc','Multiply the two bounds. The positive factor B cancels with the denominator.']
  ],
  '3.6/27/proof/1':[
    ['by_contra','Suppose the limits differ. Their distance must then be positive.'],
    ['let ε','Choose half the distance so the two open ε-neighborhoods cannot overlap.'],
    ['rcases sa','Get a cutoff and an error estimate for each proposed limit.'],
    ['let N','At the larger cutoff, the same term s N must be close to both limits.'],
    ['have : |a - b| <','Route the distance from a to b through s N and use the triangle inequality.'],
    ['_ < ε','Both errors are strictly below ε, yet twice ε is the entire distance.'],
    ['exact lt_irrefl','No number is strictly less than itself.']
  ]
}

export function hintAnswer(p:Practice) {
  const notes=notesByProof[p.key]
  if(!notes)return p.answer
  const start=p.kind==='textbook'?p.answer.indexOf(excerptMarker)+excerptMarker.length:0
  let next=0
  const lines=p.answer.slice(start).split('\n').map(line=>{
    const note=notes[next]
    if(!note||!line.trimStart().startsWith(note[0]))return line
    next++
    return line.match(/^ */)![0]+'-- '+note[1]+'\n'+line
  })
  return p.answer.slice(0,start)+lines.join('\n')
}
