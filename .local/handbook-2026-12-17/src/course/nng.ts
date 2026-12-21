// Natural Number Game mathematical targets, adapted for Lean for All.
// See public/licenses/NOTICE.txt. All teaching copy and solutions below
// are written for the standard ℕ in this project's pinned environment.
import type {Lesson} from './lessons'
import {nngRevision,targets} from './nngTargets.generated.ts'

type World = keyof typeof targets
type Task = {
  title:string, task:string, hint:string, solution:string, refs:string,
  automation?:'simp'|'decide'
}
type Unit = {
  world:World, title:string, summary:string, reading:string[], example:string,
  symbol:string, tasks:Task[]
}
export type NngLevel = Task & {
  kind:'nng', id:string, section:string, block:number, holes:1, starter:string,
  answer:string, source:string, theorem:string, target:string
}
const task=(title:string,prompt:string,hint:string,solution:string,refs:string,automation?:Task['automation']):Task=>
  ({title,task:prompt,hint,solution,refs,automation})

const tutorial:Unit={
  world:'Tutorial', title:'First proofs',
  summary:'The example is solved. Start the tutorial for guidance, or choose Exercise to try on your own.',
  reading:[
    'The type ~ℕ~ contains 0, 1, 2 and every larger natural number. In ~example (n : ℕ)~, the letter ~n~ stands for any one of them. The expression after the final colon tells you what to prove.',
    'Read an equality from both ends. When the sides match, ~rfl~ works even if you have no idea how large ~n~ is. Replace ~sorry~ in the editor and keep the indentation under ~by~.',
    'If ~h : u = v~, then ~rw [h]~ replaces ~u~ with ~v~. Write ~rw [← h]~ to go the other way. Type ~\\l~ and press Space for the arrow. To use several rules before Lean checks whether it is done, put them in the same brackets, separated by commas.',
    'The successor ~Nat.succ n~ is the number after ~n~. This chapter uses the same ~ℕ~ as Mathematics in Lean. Some arithmetic computes directly here. Practicing the named rewrites will help when the numbers become variables.'
  ],
  example:'example (n : ℕ) : n + 3 = n + 3 := by\n  rfl', symbol:'Eq.refl',
  tasks:[
    task('Reflexivity with rfl','Compare the two sides. Here ~*~ means multiplication. Keep ~open NNG~ and replace ~sorry~ with ~rfl~.',
      'You can leave ~x~ and ~q~ unknown. The same expression occurs twice.','rfl','Eq.refl'),
    task('Rewrite with a hypothesis','Replace ~sorry~ with ~rw [h]~. Read ~h : y = x + 7~ from left to right. What replaces ~y~ in ~2 * y~?',
      '~rw~ means rewrite. Put the name of the equality in brackets. Here ~2 * y~ becomes ~2 * (x + 7)~, so the two sides match.','rw [h]','Eq.subst'),
    task('Build two from zero','Rewrite ~2~ as ~Nat.succ 1~, then ~1~ as ~Nat.succ 0~. Put both rules in one list, like ~rw [first, second]~.',
      'Use the two rules below in order. After each ~rw~ command Lean tries ~rfl~. Here even ~Nat.succ 1~ and ~Nat.succ (Nat.succ 0)~ compute to the same number, so a separate second command would have no goal left.',
      'rw [two_eq_succ_one, one_eq_succ_zero]','NNG.two_eq_succ_one NNG.one_eq_succ_zero'),
    task('Rewrite in reverse','Use ~rw [← rule]~ to replace the inner ~Nat.succ 0~ on the right with ~1~. Type ~\\l~ then Space for ~←~.',
      'Read ~one_eq_succ_zero~ from right to left. The goal becomes ~2 = Nat.succ 1~. Both sides compute to ~2~, so ~rw~ finishes with ~rfl~.',
      'rw [← one_eq_succ_zero]','NNG.one_eq_succ_zero'),
    task('Remove a trailing zero','Remove the zeros in ~b + 0~ and ~c + 0~, one rewrite at a time.',
      'Each rewrite selects a matching sum. Repeat the rule to clear the second zero.',
      'rw [Nat.add_zero]\nrw [Nat.add_zero]','Nat.add_zero'),
    task('Choose a specific sum','This time, remove the zero next to ~c~ first.',
      'Supply ~c~ as the argument to the rule. The other sum is unchanged by this rewrite.',
      'rw [Nat.add_zero c]\nrw [Nat.add_zero b]','Nat.add_zero'),
    task('Successor as addition','Read ~1~ as the successor of zero and expand the addition on the right.',
      'Use ~one_eq_succ_zero~ first. Now ~Nat.add_succ~ turns ~n + Nat.succ 0~ into ~Nat.succ (n + 0)~. Remove the trailing zero.',
      'rw [one_eq_succ_zero, Nat.add_succ, Nat.add_zero]','NNG.one_eq_succ_zero Nat.add_succ Nat.add_zero'),
    task('Two plus two','Expose a successor in the second summand and compute the result.',
      'The first rule replaces both copies of ~2~ with ~Nat.succ 1~. Then ~Nat.add_succ~ moves the second successor outside the sum. Lean computes the remaining numbers.',
      'rw [two_eq_succ_one, Nat.add_succ]','NNG.two_eq_succ_one Nat.add_succ')
  ]
}

const addition:Unit={
  world:'Addition',title:'Addition',
  summary:'To prove something for every natural number, check zero first. Then assume it for ~k~ and prove it for ~Nat.succ k~. The name ~ih~ holds the induction hypothesis.',
  reading:[
    'Addition on natural numbers computes on its second input. The expression ~n + 0~ reduces to ~n~. With ~0 + n~, Lean needs to know whether ~n~ is zero or a successor.',
    'Write ~induction n~ on its own line. The proof tree shows two goals. Use ~case~ to work on each one by name. The branch ~case zero =>~ has no smaller number. In ~case succ k ih =>~, read the type of ~ih~ before deciding which expression to rewrite.',
    'For several variables, look for the input where the operation computes. To change the order of a sum use commutativity. To change the parentheses use associativity. Supply explicit arguments when several subterms match.'
  ],
  example:'example (n : ℕ) : 1 + n = Nat.succ n := by\n  induction n\n  case zero => rfl\n  case succ k ih => rw [Nat.add_succ, ih]', symbol:'Nat.add_succ',
  tasks:[
    task('Zero on the left','Use induction on ~n~. In the successor branch, move the successor outside the sum.',
      'The induction hypothesis proves ~0 + k = k~. Expose that sum before rewriting it.',
      'induction n\ncase zero => rfl\ncase succ k ih => rw [Nat.add_succ, ih]','Nat.add_succ Nat.add_zero'),
    task('A successor on the left','Induct on ~b~ to move the successor of ~a~ outside the sum.',
      'At the successor step, expand the sum on each side. The smaller equality is exactly ~ih~.',
      'induction b\ncase zero => rfl\ncase succ k ih =>\n  rw [Nat.add_succ, Nat.add_succ, ih]','Nat.add_succ'),
    task('Commute two summands','Prove commutativity by induction on the second input.',
      'Use both zero laws for the base case. In the step, use one rule for each position of the successor.',
      'induction b\ncase zero => rw [Nat.zero_add, Nat.add_zero]\ncase succ k ih => rw [Nat.add_succ, Nat.succ_add, ih]','Nat.zero_add Nat.add_succ Nat.succ_add'),
    task('Regroup three summands','Induct on the last term and keep the inputs in their original order.',
      'Expand the outer sum on the left, then the two sums on the right. Rewrite the smaller equality.',
      'induction c\ncase zero => rfl\ncase succ k ih =>\n  rw [Nat.add_succ, Nat.add_succ b, Nat.add_succ a, ih]','Nat.add_succ'),
    task('Swap the last two terms','Group the final pair together so that a single swap exchanges ~b~ and ~c~.',
      'Use associativity to expose ~b + c~, commute just that pair, then restore the grouping.',
      'rw [Nat.add_assoc]\nrw [Nat.add_comm b c]\nrw [← Nat.add_assoc]','Nat.add_assoc Nat.add_comm')
  ]
}

const implication:Unit={
  world:'Implication',title:'Implication',
  summary:'Start with a fact that already proves the goal. In this example ~hv~ says ~v = 1~, so ~exact hv~ finishes. Later you will learn to use a rule that needs another fact first.',
  reading:[
    'A hypothesis is a named piece of evidence. Compare its type with the goal. If they already match, ~exact h~ finishes the proof. To change a hypothesis instead of the goal, add ~at h~ after a rewrite.',
    'To prove an implication, ~intro h~ assumes the premise and leaves the conclusion. To use an implication, supply its argument. If ~f : P → Q~ and ~hp : P~, the term ~f hp~ proves ~Q~.',
    'An inequality ~x ≠ y~ means that assuming ~x = y~ would give ~False~. You can introduce the equality, derive a contradiction, or apply the inequality directly to a proof of equality.'
  ],
  example:'example (u v : ℕ) (hu : u = 0) (hv : v = 1) : v = 1 := by\n  exact hv',symbol:'id',
  tasks:[
    task('Find the matching fact','Read both hypotheses. Supply the one whose type matches the goal.',
      'The goal mentions a sum equal to 37. Only one hypothesis has that type. Lean may warn that the extra fact is unused. That is intentional.','exact h1','id'),
    task('Rewrite a hypothesis','Remove both leading zeros in ~h~ before using it.',
      'Direct each rewrite at ~h~. The target stays fixed while the type of ~h~ changes.',
      'rw [Nat.zero_add, Nat.zero_add] at h\nexact h','Nat.zero_add'),
    task('Work backwards with apply','Use the implication to replace your goal with its premise.',
      'The conclusion of ~h2~ is the goal. After ~apply h2~, the remaining claim is given by ~h1~.',
      'apply h2\nexact h1','id'),
    task('Cancel one successor','Use ~change … at h~ to write both sides of ~h~ as successors, then use injectivity.',
      '~change~ asks Lean to check that two forms compute to the same thing. Here ~x + 1~ and ~4~ are the successors of ~x~ and ~3~. The rule ~Nat.succ.inj~ removes the outer constructors.',
      'change Nat.succ x = Nat.succ 3 at h\nexact Nat.succ.inj h','Nat.succ.inj'),
    task('Take predecessors','Solve the same problem by applying the predecessor function to both sides.',
      'The predecessor of a successor is its input. Use ~congrArg~ to transport equality through a function.',
      'have hp := congrArg Nat.pred h\nexact hp','congrArg Nat.pred_succ'),
    task('Assume a premise','Introduce the premise and reuse it as the conclusion.',
      'Choose a name after ~intro~. That new hypothesis has the type you need.',
      'intro hx\nexact hx','id'),
    task('Introduce and cancel','Assume the equality, then strip a successor from each side.',
      'Since ~n + 1~ reduces to ~Nat.succ n~, this is an application of injectivity.',
      'intro h\nexact Nat.succ.inj h','Nat.succ.inj'),
    task('Contradict an inequality','Use the two incompatible hypotheses to prove ~False~.',
      'An inequality is a function that takes a proof of equality and returns a contradiction.',
      'apply h2\nexact h1','Not'),
    task('Zero differs from one','Assume zero equals one and distinguish their constructors.',
      'Zero and the successor of zero are built differently. Use ~cases h~ to eliminate the impossible equality.',
      'intro h\ncases h','Nat.noConfusion'),
    task('Reverse an inequality','Turn ~0 ≠ 1~ around using symmetry of inequality.',
      'Apply ~Ne.symm~ and prove zero cannot be the successor of zero.',
      'apply Ne.symm\nexact NNG.zero_ne_one','Ne.symm NNG.zero_ne_one'),
    task('Four is not five','Cancel successors from a hypothetical equality until zero would equal one.',
      'After four cancellations, zero would equal one. Reuse the result you proved in Zero differs from one.',
      'intro h\nhave h₁ := Nat.succ.inj h\nhave h₂ := Nat.succ.inj h₁\nhave h₃ := Nat.succ.inj h₂\nhave h₄ := Nat.succ.inj h₃\nexact NNG.zero_ne_one h₄','Nat.succ.inj NNG.zero_ne_one')
  ]
}

const algorithm:Unit={
  world:'Algorithm',title:'Proof algorithms',
  summary:'First simplify a sum by hand. Remove the zero with ~Nat.add_zero~, then swap the two remaining inputs. Later you will let Lean repeat moves like these.',
  reading:[
    'First put all parentheses on the right. Then use ~Nat.add_left_comm~ to swap the first two terms of a nested sum. With ~Nat.add_comm~, these moves let you put terms in a consistent order.',
    'A rewrite can swap two inputs forever if you keep asking it to. The simplifier orders these swaps. Here ~simp only~ limits the list of rules, and the next exercise lets you use ~simp~ with its usual collection of rules.',
    'The game calls its shortcut ~simp_add~. Here you supply the rules directly. For the eight-term sum, ~Nat.add_left_comm~ and ~Nat.add_comm~ suffice. Compare the result with your earlier manual rewrites.',
    'A proposition such as ~7 + 8 = 15~ has a decision procedure. The tactic ~decide~ computes the answer and checks the evidence. An arbitrary variable usually stops this calculation. Use a proof by induction or rewriting for those goals.'
  ],
  example:'example (u v : ℕ) : v + (u + 0) = u + v := by\n  rw [Nat.add_zero, Nat.add_comm v u]',symbol:'Nat.add_comm',
  tasks:[
    task('Swap the front pair','Swap ~a~ and ~b~ without moving ~c~.',
      'Undo associativity to put ~a~ and ~b~ next to each other, swap them, then regroup.',
      'rw [← Nat.add_assoc, Nat.add_comm a b, Nat.add_assoc]','Nat.add_assoc Nat.add_comm'),
    task('Move a term to the end','Regroup the additions and walk ~b~ past the two remaining inputs.',
      'Right-associate the sums first. One exchange of neighboring inputs leaves a final swap.',
      'repeat rw [Nat.add_assoc]\nrw [Nat.add_left_comm b c]\nrw [Nat.add_comm b d]','Nat.add_assoc Nat.add_left_comm Nat.add_comm'),
    task('Order eight summands','Choose explicit addition laws for ~simp only~ to order all eight terms.',
      'One rule swaps the two inputs of a sum. The other exchanges two terms before a shared tail.',
      'simp only [Nat.add_left_comm, Nat.add_comm]','Nat.add_left_comm Nat.add_comm','simp'),
    task('Use the simplifier','Solve the same sum using ~simp~ with its standard rules and two extra exchange rules.',
      'Use the same list as in the previous exercise, this time without ~only~.',
      'simp [Nat.add_left_comm, Nat.add_comm]','Nat.add_left_comm Nat.add_comm','simp'),
    task('Undo a successor','Apply the same predecessor function to both sides of ~h~.',
      'Use ~congrArg~ to preserve equality. Reduce each predecessor before supplying the result.',
      'have hp := congrArg Nat.pred h\nrw [Nat.pred_succ, Nat.pred_succ] at hp\nexact hp','congrArg Nat.pred_succ'),
    task('Distinguish zero','Show that assuming a successor equals zero would equate two different constructors.',
      'The equality cannot have been built by reflexivity. Splitting it into cases leaves no possible branch.',
      'intro h\ncases h','Nat.noConfusion'),
    task('Successors stay different','Suppose the successors match. What does injectivity say about the inputs?',
      'Apply the original inequality to the equality obtained by cancelling a successor.',
      'intro e\napply h\nexact Nat.succ.inj e','Nat.succ.inj Not'),
    task('Decide a sum','Use ~decide~ to let Lean check an equality of closed natural numbers.',
      'Both sides contain just numerals and addition, so the decision procedure can compute the result.',
      'decide','Decidable Nat.add_succ','decide'),
    task('Decide an inequality','Return to two plus two and use a decision procedure to exclude five.',
      'The whole inequality has a decision procedure, including its negation.',
      'decide','Decidable Not','decide')
  ]
}

const advancedAddition:Unit={
  world:'AdvAddition',title:'Addition and cancellation',
  summary:'An equality of sums often hides a simpler equality. Cancel a shared term, or first turn a lone number into a sum by adding zero.',
  reading:[
    'In ~a + n = b + n~, the common term is on the right. Induct on ~n~ before introducing the equality. This keeps the induction hypothesis in the useful form of an implication.',
    'To cancel a common term on the left you can swap both sums and reuse right cancellation. To prove ~x = 0~, it can be useful to work backwards and compare ~x + y~ with ~0 + y~.',
    'There are no negative natural numbers. If a sum equals zero, neither summand can be a successor. Split a summand into cases, then use the impossibility of a successor equaling zero.'
  ],
  example:'example (x y : ℕ) (e : x + 2 = y + 2) : y = x := by\n  have h := Nat.succ.inj (Nat.succ.inj e)\n  exact h.symm',symbol:'Nat.succ.inj',
  tasks:[
    task('Cancel a suffix','Induct on ~n~ before using ~intro~ so that the smaller case remains a rule.',
      'In the successor branch, remove the common successor and apply the induction hypothesis.',
      'induction n\ncase zero =>\n  intro h\n  exact h\ncase succ k ih =>\n  intro h\n  apply ih\n  exact Nat.succ.inj h','Nat.add_succ Nat.succ.inj'),
    task('Cancel a prefix','Move the shared input to the right and cancel it there.',
      'Commute both sums in the hypothesis. Right cancellation can now see the matching suffix.',
      'intro h\nrw [Nat.add_comm n a, Nat.add_comm n b] at h\nexact Nat.add_right_cancel h','Nat.add_comm Nat.add_right_cancel'),
    task('Find a missing left input','Show that ~x~ can only be zero if adding it on the left preserves ~y~.',
      'Compare ~x + y~ with ~0 + y~. Applying cancellation backwards makes the common term explicit.',
      'intro h\napply Nat.add_right_cancel (m := y)\nrw [h, Nat.zero_add]','Nat.add_right_cancel Nat.zero_add'),
    task('Find a missing right input','Reuse the zero identity to compare two sums with the same left term.',
      'The given equality also proves ~x + y = x + 0~ by computation. Cancel the common prefix.',
      'intro h\nhave e : x + y = x + 0 := h\nexact Nat.add_left_cancel e','Nat.add_left_cancel Nat.add_zero'),
    task('A sum of zero, left input','Consider the two possible shapes of ~a~.',
      'If ~a~ is a successor, rewrite the sum to expose a successor on the left of ~h~. This gives a contradiction.',
      'intro h\ncases a\ncase zero => rfl\ncase succ k =>\n  rw [Nat.succ_add] at h\n  exact False.elim (Nat.succ_ne_zero (k + b) h)','Nat.succ_add Nat.succ_ne_zero False.elim'),
    task('A sum of zero, right input','Consider the possible shapes of the right summand.',
      'A successor on the right already makes the sum a successor by computation. Eliminate the impossible equality.',
      'intro h\ncases b\ncase zero => rfl\ncase succ k => cases h','Nat.add_succ Nat.succ_ne_zero')
  ]
}

const order:Unit={
  world:'LessOrEqual', title:'Order and ≤',
  summary:'Think of ~x ≤ y~ as a distance. A natural number ~d~ fills the gap when ~x + d = y~. Extract a gap with ~Nat.le.dest~ or supply one with ~Nat.le.intro~.',
  reading:[
    'To prove ~x ≤ y~, find a natural number ~d~ and prove ~x + d = y~. The expression ~Nat.le.intro (k := d)~ lets you choose the distance before proving the equality.',
    'If ~h : x ≤ y~, the result of ~Nat.le.dest h~ is an existence proof. Use ~rcases Nat.le.dest h with ⟨d, hd⟩~ to obtain a distance and its equation. Two consecutive distances add.',
    'A proof of ~P ∨ Q~ needs a proof of one side. Choose it with ~left~ or ~right~. When using ~h : P ∨ Q~ as evidence, handle both possible cases. In a chain of alternatives the parentheses group to the right.'
  ],
  example:'example (x : ℕ) : x ≤ x + 3 := by\n  apply Nat.le.intro (k := 3)\n  rfl',symbol:'Nat.le.intro',
  tasks:[
    task('The distance to itself','Exhibit a distance between ~x~ and itself.',
      'Adding zero takes you back to the starting number.',
      'apply Nat.le.intro (k := 0)\nrfl','Nat.le.intro Nat.add_zero'),
    task('Zero is a lower bound','Starting at zero, how far must you move to reach ~x~?',
      'Use ~x~ itself as the distance. The equality that remains has a zero on the left.',
      'apply Nat.le.intro (k := x)\nrw [Nat.zero_add]','Nat.le.intro Nat.zero_add'),
    task('One step forward','Give a distance from a number to its successor.',
      'The next natural number is exactly one step away. Addition by one computes to a successor.',
      'apply Nat.le.intro (k := 1)\nrfl','Nat.le.intro Nat.succ_eq_add_one'),
    task('Chain two inequalities','Extract the two distances and add them to produce a distance from ~x~ to ~z~.',
      'Regroup ~x + (a + b)~ so that the first gap takes you to ~y~. The second takes you to ~z~.',
      'rcases Nat.le.dest hxy with ⟨a, ha⟩\nrcases Nat.le.dest hyz with ⟨b, hb⟩\napply Nat.le.intro (k := a + b)\nrw [← Nat.add_assoc, ha, hb]','Nat.le.dest Nat.le.intro Nat.add_assoc'),
    task('An upper bound of zero','Find the distance from ~x~ to its upper bound of zero.',
      'The distance equation says ~x + d = 0~. Reuse the result that the first summand must be zero.',
      'rcases Nat.le.dest hx with ⟨d, hd⟩\nexact NNG.add_right_eq_zero x d hd','Nat.le.dest NNG.add_right_eq_zero'),
    task('Bounds in both directions','Follow a round trip from ~x~ to ~y~ and back. Prove the first distance is zero.',
      'The sum of both gaps is zero by cancellation. Its first summand is zero, so ~x~ equals ~y~.',
      'rcases Nat.le.dest hxy with ⟨a, ha⟩\nrcases Nat.le.dest hyx with ⟨b, hb⟩\nhave loop : x + (a + b) = x + 0 := by\n  rw [← Nat.add_assoc, ha, hb, Nat.add_zero]\nhave zero : a + b = 0 := Nat.add_left_cancel loop\nhave az : a = 0 := NNG.add_right_eq_zero a b zero\nrw [az, Nat.add_zero] at ha\nexact ha','Nat.le.dest Nat.add_assoc Nat.add_left_cancel NNG.add_right_eq_zero'),
    task('Swap two alternatives','Split the disjunction in ~h~. Choose the matching side in the new order.',
      'The first alternative moves to the right. The second moves to the left.',
      'rcases h with hx | hy\n· right\n  exact hx\n· left\n  exact hy','Or.inl Or.inr'),
    task('Compare any two numbers','Induct on ~x~ while keeping ~y~ arbitrary. Compare the predecessors when both are successors.',
      'With ~generalizing y~, the induction hypothesis can take a smaller second argument. Lift the resulting comparison by one.',
      'induction x generalizing y\ncase zero => exact Or.inl (Nat.zero_le y)\ncase succ k ih =>\n  cases y\n  case zero => exact Or.inr (Nat.zero_le _)\n  case succ j =>\n    rcases ih j with h | h\n    · exact Or.inl (Nat.succ_le_succ h)\n    · exact Or.inr (Nat.succ_le_succ h)','Nat.zero_le Nat.succ_le_succ Or.inl Or.inr'),
    task('Compare predecessors','Keep the distance from the successor inequality and cancel both successors.',
      'Extract a gap. Move the successor outside the sum before using injectivity.',
      'rcases Nat.le.dest hx with ⟨d, hd⟩\napply Nat.le.intro (k := d)\nrw [Nat.succ_add] at hd\nexact Nat.succ.inj hd','Nat.le.dest Nat.le.intro Nat.succ_add Nat.succ.inj'),
    task('At most one','Split ~x~ into zero and a successor. Bound the predecessor by zero.',
      'When ~x~ is a successor, remove a successor from both sides of the bound. Its predecessor must be zero.',
      'cases x\ncase zero => left; rfl\ncase succ k =>\n  right\n  have h : k ≤ 0 := Nat.le_of_succ_le_succ hx\n  rw [Nat.le_zero.mp h]','Nat.le_of_succ_le_succ Nat.le_zero'),
    task('At most two','Split off zero and one, then identify the predecessor left by the final bound.',
      'For two nested successors, cancel twice in the inequality. Only zero remains possible for the inner number.',
      'cases x\ncase zero => left; rfl\ncase succ k =>\n  right\n  cases k\n  case zero => left; rfl\n  case succ j =>\n    right\n    have h : j ≤ 0 := Nat.le_of_succ_le_succ (Nat.le_of_succ_le_succ hx)\n    rw [Nat.le_zero.mp h]','Nat.le_of_succ_le_succ Nat.le_zero')
  ]
}

const multiplication:Unit={
  world:'Multiplication',title:'Multiplication',
  summary:'Multiplying by the successor of ~k~ adds one more copy of the first factor. Use ~Nat.mul_succ~ to see the smaller product and reuse the addition laws.',
  reading:[
    'To understand ~a * Nat.succ k~, picture ~k~ copies of ~a~ followed by one more copy. The multiplication rule turns this into ~a * k + a~.',
    'Induct on the right factor when a product appears on both sides. In the successor case, use the induction hypothesis only after you have exposed the matching smaller product.',
    'Distributing replaces a product with a sum of products. When the sum is on the other side, commute the outer product first. To prove associativity, expand a successor and look for an opportunity to distribute.'
  ],
  example:'example (n : ℕ) : n * 3 = n * 2 + n := by\n  change n * Nat.succ 2 = n * 2 + n\n  rw [Nat.mul_succ]',symbol:'Nat.mul_succ',
  tasks:[
    task('Multiply by one','Interpret one as the successor of zero and expand the product.',
      'The smaller product is zero. Remove the leading zero from the sum.',
      'change m * Nat.succ 0 = m\nrw [Nat.mul_succ, Nat.mul_zero, Nat.zero_add]','Nat.mul_succ Nat.mul_zero Nat.zero_add'),
    task('Zero times a number','Induct on the number of copies of zero.',
      'Expand the successor case once and use the induction hypothesis for the smaller product.',
      'induction m\ncase zero => rfl\ncase succ k ih => rw [Nat.mul_succ, ih]','Nat.mul_succ Nat.add_zero'),
    task('Multiply a successor','Induct on ~b~ and swap the last two terms after expanding the successor case.',
      'Move the successors outside the two sums. Their arguments differ only in the order of the last two terms.',
      'induction b\ncase zero => rfl\ncase succ k ih =>\n  rw [Nat.mul_succ, ih, Nat.mul_succ]\n  rw [Nat.add_succ, Nat.add_succ, Nat.add_right_comm]','Nat.mul_succ Nat.add_succ Nat.add_right_comm'),
    task('Commute two factors','Compare a successor on the right with a successor on the left.',
      'Induct on ~b~. Use the zero laws in the base case and the two successor laws in the step.',
      'induction b\ncase zero => rw [Nat.mul_zero, Nat.zero_mul]\ncase succ k ih => rw [Nat.mul_succ, Nat.succ_mul, ih]','Nat.mul_zero Nat.zero_mul Nat.mul_succ Nat.succ_mul'),
    task('One on the left','Move the one to the side where you already know the identity.',
      'Exchange the two factors, then remove the right unit.',
      'rw [Nat.mul_comm, Nat.mul_one]','Nat.mul_comm Nat.mul_one'),
    task('Double a number','Split two into a successor of one to get two copies of ~m~.',
      'Expand the successor on the left. The smaller product starts with one.',
      'change Nat.succ 1 * m = m + m\nrw [Nat.succ_mul, Nat.one_mul]','Nat.succ_mul Nat.one_mul'),
    task('Distribute over a sum','Induct on the last summand, then regroup the sum of products.',
      'A successor in ~b + c~ becomes a successor of the entire sum. Expand it before applying the induction hypothesis.',
      'induction c\ncase zero => rfl\ncase succ k ih =>\n  rw [Nat.add_succ, Nat.mul_succ, ih, Nat.mul_succ, Nat.add_assoc]','Nat.add_succ Nat.mul_succ Nat.add_assoc'),
    task('Distribute on the other side','Reuse the previous law by putting the sum on the right.',
      'Commute the outer product first. After distributing, commute each product separately.',
      'rw [Nat.mul_comm, Nat.mul_add]\nrw [Nat.mul_comm c a, Nat.mul_comm c b]','Nat.mul_comm Nat.mul_add'),
    task('Regroup three factors','Induct on the final factor. Distribute over the sum that appears on the right.',
      'After using the induction hypothesis, both sides contain ~a * (b * k)~. Expose it with distributivity.',
      'induction c\ncase zero => rfl\ncase succ k ih => rw [Nat.mul_succ, ih, Nat.mul_succ b, Nat.mul_add]','Nat.mul_succ Nat.mul_add')
  ]
}

const advancedMultiplication:Unit={
  world:'AdvMultiplication',title:'Products and order',
  summary:'Use a gap between two numbers to compare products. When cancelling a factor, check that it is nonzero. Otherwise every product could be zero.',
  reading:[
    'If ~a + d = b~, multiplying by ~t~ produces the gap ~d * t~ between the two products. An inequality survives even when the multiplier is zero.',
    'To cancel a common factor from an equality, zero is the exception. A nonzero natural number is a successor, so it is at least one. When products coincide, the gap between the two factors gets multiplied to zero. The common nonzero factor forces that gap to be zero.',
    'A useful way to prove ~a ≠ 0~ is to assume ~a = 0~, rewrite a product and contradict the given nonzero condition. For an alternative such as ~a = 0 ∨ b = 0~, first consider whether ~a~ is zero.'
  ],
  example:'example (a b : ℕ) (h : a * b ≠ 0) : a ≠ 0 := by\n  intro e\n  apply h\n  rw [e, Nat.zero_mul]',symbol:'Nat.zero_mul',
  tasks:[
    task('Scale an inequality','Find the new distance between the products after multiplying by ~t~.',
      'The original gap times ~t~ supplies the new gap. Factor out ~t~ to check the equality.',
      'rcases Nat.le.dest h with ⟨d, hd⟩\napply Nat.le.intro (k := d * t)\nrw [← Nat.add_mul, hd]','Nat.le.dest Nat.le.intro Nat.add_mul'),
    task('A nonzero factor','Prove the right input is nonzero by assuming it equals zero.',
      'A zero right factor would make the whole product zero, contradicting ~h~.',
      'intro e\napply h\nrw [e, Nat.mul_zero]','Nat.mul_zero Not'),
    task('Find a predecessor','Produce a predecessor of a nonzero number.',
      'Splitting the number into cases excludes zero. In the other branch, use the input of the successor.',
      'cases a\ncase zero => exact False.elim (ha rfl)\ncase succ k => exact ⟨k, rfl⟩','False.elim Exists.intro'),
    task('At least one','Use the shape of a nonzero natural number to obtain a lower bound of one.',
      'Exclude zero with ~ha~. In the successor branch lift the inequality ~0 ≤ k~.',
      'cases a\ncase zero => exact False.elim (ha rfl)\ncase succ k => exact Nat.succ_le_succ (Nat.zero_le k)','Nat.zero_le Nat.succ_le_succ False.elim'),
    task('Bound a factor by its product','Show ~b~ is nonzero and scale the bound ~1 ≤ b~ by ~a~.',
      'Multiply on the right using the rule you proved. Remove the unit and commute the factors.',
      'have hb := NNG.mul_left_ne_zero a b h\nhave bound := NNG.mul_le_mul_right 1 b a (NNG.one_le_of_ne_zero b hb)\nrw [Nat.one_mul, Nat.mul_comm b a] at bound\nexact bound','NNG.mul_left_ne_zero NNG.mul_le_mul_right NNG.one_le_of_ne_zero Nat.one_mul Nat.mul_comm'),
    task('A product of one','Bound ~x~ from both sides by one using the product equation.',
      'The product is nonzero, so ~x~ is at least one. Apply the previous bound to put ~x~ below the product, which equals one.',
      'have hp : x * y ≠ 0 := by\n  rw [h]\n  exact NNG.one_ne_zero\nhave hx : x ≠ 0 := by\n  intro e\n  apply hp\n  rw [e, Nat.zero_mul]\nhave lower := NNG.one_le_of_ne_zero x hx\nhave upper := NNG.le_mul_right x y hp\nrw [h] at upper\nexact Nat.le_antisymm upper lower','NNG.one_ne_zero Nat.zero_mul NNG.one_le_of_ne_zero NNG.le_mul_right Nat.le_antisymm'),
    task('A nonzero product','Expand the product using the successor shape of ~b~.',
      'The successor rule makes a sum with ~a~ as its last term. If that sum were zero, ~a~ would be zero too.',
      'cases b\ncase zero => exact False.elim (hb rfl)\ncase succ k =>\n  intro h\n  rw [Nat.mul_succ] at h\n  exact ha (NNG.add_left_eq_zero (a * k) a h)','False.elim Nat.mul_succ NNG.add_left_eq_zero'),
    task('When a product vanishes','Separate the case ~a = 0~. In the other case rule out a nonzero ~b~.',
      'If both factors were nonzero, the product would be nonzero too. Use the given equality to contradict that.',
      'by_cases ha : a = 0\n· left\n  exact ha\n· right\n  by_contra hb\n  exact (NNG.mul_ne_zero a b ha hb) h','NNG.mul_ne_zero Or.inl Or.inr'),
    task('Cancel a nonzero factor','Compare ~b~ and ~c~, then show that the gap between them is zero.',
      'Equal products force the scaled gap to be zero. The multiplier is nonzero, so the gap itself is zero.',
      'have equal_of_gap (u v : ℕ) (uv : u ≤ v) (products : a * u = a * v) : u = v := by\n  rcases Nat.le.dest uv with ⟨d, hd⟩\n  have sum : a * u + a * d = a * u := by\n    rw [← Nat.mul_add, hd, products]\n  have product_zero := NNG.add_right_eq_self (a * u) (a * d) sum\n  rcases NNG.mul_eq_zero a d product_zero with az | dz\n  · exact False.elim (ha az)\n  · rw [dz, Nat.add_zero] at hd\n    exact hd\nrcases Nat.le_total b c with bc | cb\n· exact equal_of_gap b c bc h\n· exact (equal_of_gap c b cb h.symm).symm','Nat.le.dest Nat.mul_add NNG.add_right_eq_self NNG.mul_eq_zero False.elim Nat.add_zero Nat.le_total Eq.symm'),
    task('Recover the unit','Rewrite the right side of the hypothesis as a product by one and cancel.',
      'Apply the cancellation rule from the previous exercise. The remaining equality follows by removing the right unit.',
      'apply NNG.mul_left_cancel a b 1 ha\nrw [Nat.mul_one]\nexact h','NNG.mul_left_cancel Nat.mul_one')
  ]
}

const power:Unit={
  world:'Power',title:'Powers',
  summary:'In ~a ^ n~, the exponent ~n~ counts how many copies of ~a~ to multiply. With zero copies the product is 1. Use ~pow_zero~ to replace ~a ^ 0~ inside the sum.',
  reading:[
    'The starting value of a power is one, including when the base is zero. Each increase in the exponent multiplies the old value by the base. In ~a ^ m ^ n~, exponentiation groups to the right. Use ~(a ^ m) ^ n~ for a power of a power.',
    'To prove a law about ~m + n~ in the exponent, induct on ~n~. To distribute powers over products, compare the factors on each side and exchange only the middle two.',
    'The final exercise uses Fermat’s Last Theorem as an explicit assumption. The original game uses a placeholder for the full theorem. Here you prove that the version with positive inputs and an exponent at least three implies the shifted statement. Only that application earns credit.',
    'After the last exercise, Next level opens 1.1 of Mathematics in Lean. You can reuse the same proof steps and look up unfamiliar results in Handbook.'
  ],
  example:'example (a : ℕ) : a ^ 0 + 2 = 3 := by\n  rw [pow_zero]',symbol:'pow_zero',
  tasks:[
    task('Zero to the zeroth power','Use the starting rule for powers, even at base zero.',
      'The zero exponent rule works with any natural base. Here the base is zero.',
      'rw [pow_zero]','pow_zero'),
    task('Zero to a positive power','Expose a final factor of zero in a power with a successor exponent.',
      'Apply the recursion rule. The product has zero on the right whatever the smaller power is.',
      'rw [pow_succ, Nat.mul_zero]','pow_succ Nat.mul_zero'),
    task('First powers','Calculate the first power using the zeroth power.',
      'Taking out one factor leaves a power with exponent zero. Remove the resulting unit.',
      'rw [pow_succ, pow_zero, Nat.one_mul]','pow_succ pow_zero Nat.one_mul'),
    task('Powers of one','Induct on the exponent and remove a factor of one at each step.',
      'Start with the zero exponent. At the successor step, the previous power is one by induction.',
      'induction m\ncase zero => rw [pow_zero]\ncase succ k ih => rw [pow_succ, ih, Nat.mul_one]','pow_zero pow_succ Nat.mul_one'),
    task('Write a square as a product','Reduce a square to the first power times the base.',
      'Use the successor exponent rule once. Then replace the remaining first power by its base.',
      'rw [pow_succ, pow_one]','pow_succ pow_one'),
    task('Add exponents','Induct on ~n~ to split a sum of exponents into two powers.',
      'Regroup the multiplication after exposing one extra factor on both sides.',
      'induction n\ncase zero => rw [Nat.add_zero, pow_zero, Nat.mul_one]\ncase succ k ih =>\n  rw [Nat.add_succ, pow_succ, ih, pow_succ a k, Nat.mul_assoc]','Nat.add_zero pow_zero Nat.mul_one Nat.add_succ pow_succ Nat.mul_assoc'),
    task('Raise a product','Induct on the exponent. Match the middle two factors in the successor case.',
      'After the induction hypothesis, the factors appear as ~a ^ k~, ~b ^ k~, ~a~, ~b~. Move ~a~ next to its power.',
      'induction n\ncase zero => rw [pow_zero, pow_zero, pow_zero, Nat.one_mul]\ncase succ k ih =>\n  rw [pow_succ, ih, pow_succ a, pow_succ b]\n  rw [Nat.mul_assoc, ← Nat.mul_assoc (b ^ k)]\n  rw [Nat.mul_comm (b ^ k) a, Nat.mul_assoc, ← Nat.mul_assoc]','pow_zero Nat.one_mul pow_succ Nat.mul_assoc Nat.mul_comm'),
    task('Raise a power','Induct on the outer exponent and turn multiplication by a successor into a sum.',
      'The successor step on the left gives one more copy of ~a ^ m~. On the right, split the exponent with ~pow_add~.',
      'induction n\ncase zero => rw [Nat.mul_zero, pow_zero, pow_zero]\ncase succ k ih => rw [pow_succ, ih, Nat.mul_succ, pow_add]','Nat.mul_zero pow_zero pow_succ Nat.mul_succ pow_add'),
    task('Expand a square','Distribute the two sums. Collect the equal cross terms into ~2 * a * b~.',
      'Expand the squares and products first. Commutativity identifies the cross terms, and associativity puts the two pure squares first.',
      'rw [pow_two, pow_two, pow_two]\nrw [Nat.mul_add, Nat.add_mul, Nat.add_mul]\nrw [Nat.mul_comm b a, Nat.two_mul, Nat.add_mul]\nrw [← Nat.add_assoc, Nat.add_assoc (a * a)]\nrw [Nat.add_comm _ (b * b), ← Nat.add_assoc]\nrw [Nat.add_comm (b * b), ← Nat.add_assoc]','pow_two Nat.mul_add Nat.add_mul Nat.mul_comm Nat.two_mul Nat.add_assoc Nat.add_comm'),
    task('Apply Fermat’s Last Theorem','Assume ~flt~. Prove its shifted form by checking positivity and the exponent bound. The theorem itself is given.',
      'Supply the four shifted inputs. The first three obligations say that successors are positive. The last follows by adding a natural number to three.',
      'apply flt (a + 1) (b + 1) (c + 1) (n + 3)\n· exact Nat.succ_pos a\n· exact Nat.succ_pos b\n· exact Nat.succ_pos c\n· exact Nat.le_add_left 3 n','Nat.succ_pos Nat.le_add_left')
  ]
}

const units:Unit[]=[tutorial,addition,implication,algorithm,advancedAddition,order,multiplication,advancedMultiplication,power]
export const nngUrl='https://github.com/leanprover-community/NNG4/tree/'+nngRevision
export const isPrelude=(id:string)=>id.startsWith('0.')
export const nngLevels:NngLevel[]=[]
export const nngLessons:Lesson[]=units.map((unit,i)=>{
  const id='0.'+(i+1)
  const targetsInWorld=targets[unit.world]
  if(targetsInWorld.length!==unit.tasks.length)throw Error('Missing NNG exercise in '+unit.world)
  const exercises=unit.tasks.map((t,j):NngLevel=>{
    const {file,target,name}=targetsInWorld[j]
    // The original final task uses an admission. Keep the conclusion and
    // make the theorem a visible input to a genuine application exercise.
    const assumption=file==='L10FLT'
      ? '(flt : ∀ x y z m : ℕ, 0 < x → 0 < y → 0 < z → 3 ≤ m → x ^ m + y ^ m ≠ z ^ m)\n    '
      : ''
    const statement='open NNG\nexample '+assumption+target+' := by'
    const block=j+1
    return {...t,kind:'nng',section:id,id:id+'/'+block,block,holes:1,theorem:name,target,
      source:nngUrl.replace('/tree/','/blob/')+'/Game/Levels/'+unit.world+'/'+file+'.lean',starter:statement+'\n  sorry',
      answer:statement+'\n  '+t.solution.replaceAll('\n','\n  ')}
  })
  nngLevels.push(...exercises)
  const first=exercises[0]
  return {id,title:unit.title,short:unit.title,example:unit.example,summary:unit.summary,symbol:unit.symbol,
    starter:first.starter.slice(0,first.starter.lastIndexOf('\n')),task:first.task,hint:first.hint,solution:first.solution}
})
export const nngSection=(id:string)=>units.find((_,i)=>id==='0.'+(i+1))
