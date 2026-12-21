import type {Binder,Declaration} from '../types'
import {syntax,type SyntaxId} from './syntax.ts'
import {byProof,entries,nngEntries} from './handbook.generated.ts'
import {notes} from './relations.ts'

export type HandbookItem = {
  name:string,canonical:string,kind:string,local:boolean,
  binders:Binder[],conclusion:string,signature:string,shortType:string
}
export function fromDeclaration(d:Declaration):HandbookItem {
  return {...d,local:!d.module,conclusion:d.conclusion.lean}
}
export const forProof=(key:string)=>(byProof[key]??[]).map(ref=>entries[ref])
const globalItems=Object.values(entries).filter(item=>!item.local).map(item=>
  /^(Real|Function)\./.test(item.canonical)?{...item,name:item.canonical}:item)

export function library(suggested:HandbookItem[]){
  // Put the MIL declarations first and qualify any additional NNG rules.
  // Keep the existing short forms where they do not shadow a MIL rule.
  const claimed=new Set(suggested.flatMap(d=>[d.canonical,d.name]))
  const mil=[...suggested,...globalItems.filter(d=>!claimed.has(d.canonical)&&!claimed.has(d.name))]
  const present=new Set(mil.map(d=>d.canonical))
  const qualified=nngEntries.filter(d=>!present.has(d.canonical)).map(d=>({...d,name:d.canonical}))
  const used=new Set([...mil,...qualified].flatMap(d=>[d.name,d.canonical]))
  const aliases=nngEntries.filter(d=>{
    if(used.has(d.name))return false
    used.add(d.name)
    return true
  })
  return [...mil,...qualified,...aliases]
}

export function statement(d:HandbookItem){
  return d.shortType.replace(/\s+/gu,' ')
}

export const descriptions:Partial<Record<SyntaxId,string>>={
  induction:'Prove the zero case and the successor case using a hypothesis for the smaller input.',
  generalizing:'Keep a variable arbitrary when creating the induction hypothesis.',
  cases:'Split a natural number or evidence into its possible constructors.',
  decide:'Use a decision procedure to prove a concrete proposition by computation.',
  constructor:'Split the goal into the premises needed to build it.',
  simp:'Repeatedly rewrite with simplification rules, including rules you put in brackets.',
  simp_add:'Use the NNG addition shortcut to reorder and regroup natural-number sums.',
  tauto:'Use propositional logic to combine hypotheses and close logical goals.',
  only:'Use just the listed simplification rules and Lean’s built-in reductions.',
  simpa:'Simplify the goal and the type of a supplied proof until they match.',
  dsimp:'Unfold definitions and compute expressions that are equal by definition.',
  ring:'Prove a polynomial identity by expanding and collecting like terms on both sides.',
  linarith:'Combine linear equalities and inequalities. It can add bounds and multiply them by constants.',
  nlinarith:'Add nonlinear facts about squares and products, then try linear arithmetic.',
  norm_num:'Evaluate concrete numerical expressions and prove comparisons such as 5 ^ 2 = 25.',
  ac_rfl:'Regroup and reorder terms using associativity and commutativity.',
  abel:'Collect and cancel additive terms in a commutative group.',
  rcases:'Match names to the structure of the input. One hypothesis can give you two, three or more parts.',
  rintro:'Introduce one or more inputs. Use patterns to split each input as you name its parts.',
  calc:'Join equalities or inequalities. Justify each line after := and reuse its right side with _.',
  rw:'Replace a matching expression using an equality or equivalence.',
  apply:'Match a theorem’s conclusion to your goal. Its missing premises become new goals.',
  exact:'Give Lean a complete term of the required type.',
  intro:'Give a name to a variable or assumption at the start of the goal.'
}
export const topics=(Object.keys(syntax) as SyntaxId[]).map(id=>{
  const card=syntax[id]
  return {id,...card,summary:Object.hasOwn(descriptions,id)?descriptions[id]!:card.title}
})
export const topicNamed=(name:string)=>topics.find(t=>t.label===name||t.id===name)
export const queryText=(s:string)=>s.trim().replace(/^#check\s+/,'').trim()
export const asName=(s:string)=>queryText(s).replace(/\s+/gu,'_')
export const isName=(s:string)=>/^[\p{L}_][\p{L}\p{N}\p{M}_'.!?]*$/u.test(s)
export const noteFor=(d:HandbookItem)=>!d.local&&Object.hasOwn(notes,d.name)?notes[d.name]:undefined

// Prefer exact names and prefixes. Allow “le trans”, symbols, statements and
// the short English explanations even when the learner has forgotten a name.
export function findItems(items:HandbookItem[],q:string) {
  const text=queryText(q).toLowerCase(),needle=asName(text)
  const compact=text.replace(/\s/g,'')
  const rank=(d:HandbookItem)=>{
    const name=d.name.toLowerCase(),full=d.canonical.toLowerCase()
    if(name===needle||full===needle)return 0
    if(name.startsWith(needle)||full.startsWith(needle))return 1
    if(name.includes(needle))return 2
    if(statement(d).toLowerCase().replace(/\s/g,'').includes(compact))return 3
    if(noteFor(d)?.meaning.toLowerCase().includes(text))return 4
    return 5
  }
  const seen=new Set<string>()
  return items.map(item=>({item,score:rank(item)})).filter(x=>x.score<5)
    .sort((a,b)=>a.score-b.score).filter(({item})=>{
      if(seen.has(item.canonical))return false
      seen.add(item.canonical)
      return true
    }).map(x=>x.item)
}
export function findTopics(q:string,catalogue=topics) {
  const text=queryText(q).toLowerCase()
  return catalogue.filter(t=>[t.label,t.title,t.summary].some(s=>s.toLowerCase().includes(text)))
    .sort((a,b)=>Number(b.label===text)-Number(a.label===text))
}

export const workedExamples:Record<string,{explanation:string,code:string}[]>={
  le_trans:[{
    explanation:'The first proof hab gives a ≤ b. Lean infers the middle value b. With the goal a ≤ c, apply now asks only for b ≤ c.',
    code:'example (a b c : ℝ) (hab : a ≤ b) (hbc : b ≤ c) : a ≤ c := by\n  apply le_trans hab\n  exact hbc'
  },{
    explanation:'If both proofs are available, give them in order. The right endpoint of hab must match the left endpoint of hbc.',
    code:'example (a b c : ℝ) (hab : a ≤ b) (hbc : b ≤ c) : a ≤ c := by\n  exact le_trans hab hbc'
  }],
  lt_trans:[{
    explanation:'Supply two strict inequalities with a shared middle value, or use apply lt_trans h to leave y < z.',
    code:'example (x y z : ℝ) (h : x < y) (k : y < z) : x < z := by\n  exact lt_trans h k'
  }],
  sq_nonneg:[{
    explanation:'The input is one number. Parentheses make x - 1 a single argument. Substituting it for a in 0 ≤ a ^ 2 gives the fact below.',
    code:'example (x : ℝ) : 0 ≤ (x - 1) ^ 2 := by\n  exact sq_nonneg (x - 1)'
  },{
    explanation:'Why x - 1? The right side minus the left is x² - 2x + 1, exactly (x - 1)². The brackets give nlinarith this extra proof.',
    code:'example (x : ℝ) : 2 * x ≤ x ^ 2 + 1 := by\n  nlinarith [sq_nonneg (x - 1)]'
  }],
  add_le_add_right:[{
    explanation:'Give the inequality first, then the number to add. This version adds that number on the left of each side.',
    code:'example (a b c : ℝ) (h : b ≤ c) : a + b ≤ a + c := by\n  exact add_le_add_right h a'
  }],
  mul_comm:[{
    explanation:'Without arguments rw picks a matching product. Give both factors to target the product you mean.',
    code:'example (x y z : ℝ) : x * (y * z) = x * (z * y) := by\n  rw [mul_comm y z]'
  }],
  mul_assoc:[{
    explanation:'Supply the three factors in order. Use ← to group the first two instead of the last two.',
    code:'example (x y z : ℝ) : x * (y * z) = x * y * z := by\n  rw [← mul_assoc x y z]'
  }],
  rcases:[{
    explanation:'For A ∧ B ∧ C, ha proves A, hb proves B and hc proves C. With only two names, the second would hold B ∧ C together.',
    code:'example (A B C : Prop) (h : A ∧ B ∧ C) : B := by\n  rcases h with ⟨ha, hb, hc⟩\n  exact hb'
  },{
    explanation:'The first two names are numbers. The last one, hxy, proves x < y.',
    code:'example (h : ∃ x y : ℕ, x < y) : ∃ n : ℕ, 0 < n := by\n  rcases h with ⟨x, y, hxy⟩\n  exact ⟨y, lt_of_le_of_lt (Nat.zero_le x) hxy⟩'
  },{
    explanation:'You can also unpack three separate hypotheses. Put a pattern for each input inside the outer brackets. Each _ leaves a part unnamed.',
    code:'example (A B C : Prop) (h₁ : A ∧ A) (h₂ : B ∧ B) (h₃ : C ∧ C) : B := by\n  rcases h₁, h₂, h₃ with ⟨⟨_, ha⟩, ⟨_, hb⟩, ⟨_, hc⟩⟩\n  exact hb'
  }],
  rintro:[{
    explanation:'Spaces introduce successive inputs. Here three arrows give three hypotheses.',
    code:'example (A B C : Prop) : A → B → C → B := by\n  rintro ha hb hc\n  exact hb'
  },{
    explanation:'Angle brackets unpack one input. This conjunction contains three proofs. A pair of existential witnesses and their evidence can also fill three slots.',
    code:'example (A B C : Prop) : A ∧ B ∧ C → B := by\n  rintro ⟨ha, hb, hc⟩\n  exact hb'
  },{
    explanation:'Read the pattern from left to right. First come the two witnesses, then a proof of their relation.',
    code:'example : (∃ x y : ℕ, x < y) → ∃ n : ℕ, 0 ≤ n := by\n  rintro ⟨x, y, hxy⟩\n  exact ⟨y, le_trans (Nat.zero_le x) hxy.le⟩'
  }],
  linarith:[{
    explanation:'Adding the two bounds gives x + y ≤ 5. No multiplication of unknowns is needed.',
    code:'example (x y : ℝ) (hx : x ≤ 2) (hy : y ≤ 3) : x + y ≤ 5 := by\n  linarith'
  }],
  nlinarith:[{
    explanation:'linarith combines existing bounds. nlinarith can also obtain a bound on a product from the signs of its factors.',
    code:'example (x y : ℝ) (hx : 0 ≤ x) (hy : 0 ≤ y) : 0 ≤ x * y := by\n  nlinarith'
  }]
}
export const examplesFor=(name:string)=>Object.hasOwn(workedExamples,name)?workedExamples[name]:[]


// Show the slots a learner writes, in Lean's binder order. Anonymous binders
// have compiler names such as a✝¹. Give those slots usable example names.
export function callArguments(item:HandbookItem) {
  const used=new Set(item.binders.map(b=>b.name))
  return item.binders.filter(b=>!b.implicit).map((b,i)=>{
    const relation=b.proof&&b.type.match(/^([a-z]) [<≤=∣] ([a-z])$/u)
    let slot=b.name
    if(!slot||slot==='_'||slot.includes('✝')){
      slot=relation?'h'+relation[1]+relation[2]:(b.proof?'h':'x')+(i+1)
      while(used.has(slot))slot+="'"
      used.add(slot)
    }
    return {...b,slot}
  })
}

// Common forms, not a fixed arity. These labels describe the surrounding
// goal or hypotheses needed to interpret each example line.
export const syntaxForms:Partial<Record<SyntaxId,[string,string][]>>={
  induction:[['Open two goals, then prove each one in its own step.','induction n\ncase zero => rfl\ncase succ k ih => rw [Nat.add_succ, ih]'],
    ['The with form groups the branches in one step.','induction n with\n| zero => rfl\n| succ k ih => rw [Nat.add_succ, ih]']],
  generalizing:[['Keep b arbitrary so ih accepts an argument.','induction n generalizing b with\n| zero => exact Nat.zero_add b\n| succ k ih => exact congrArg Nat.succ (ih b)']],
  cases:[['Split a number into its zero and successor cases.','cases n with\n| zero => rfl\n| succ k => rfl'],
    ['Exclude an impossible constructor equality.','cases h']],
  decide:[['Check a closed comparison by computation.','decide']],
  simp_add:[['NNG addition shortcut on standard ℕ','open NNG\nsimp_add']],
  tauto:[['Combine logical hypotheses','tauto']],
  rcases:[
    ['Two parts · h : A ∧ B','rcases h with ⟨ha, hb⟩'],
    ['Three parts · h : A ∧ B ∧ C','rcases h with ⟨ha, hb, hc⟩'],
    ['Two witnesses and a proof · h : ∃ x y : ℕ, x < y','rcases h with ⟨x, y, hxy⟩'],
    ['Two cases · h : A ∨ B','rcases h with ha | hb'],
    ['Three inputs · one pattern per pair','rcases h₁, h₂, h₃ with ⟨⟨_, ha⟩, ⟨_, hb⟩, ⟨_, hc⟩⟩']
  ],
  rintro:[['Three inputs · A → B → C → …','rintro ha hb hc'],['One input · A ∧ B ∧ C → …','rintro ⟨ha, hb, hc⟩']],
  intro:[['One variable or assumption','intro x'],['One name per input, in order','intro x y hxy']],
  exact:[['One proof','exact h'],['One proof built from two others','exact le_trans hab hbc']],
  constructor:[['Let Lean choose the constructor','constructor']],
  apply:[['Start with the theorem alone','apply le_trans'],['Supply the first premise','apply le_trans hab']],
  rw:[['One or more rules, in order','rw [h₁, ← h₂]'],['Choose the factors and the hypothesis','rw [mul_comm a b] at h']],
  reverse:[['Reverse a rule with its arguments','rw [← mul_assoc a b c]']],
  at:[['One or more hypotheses','rw [e] at h₁ h₂'],['Hypotheses and goal','simp at *']],
  simp:[['Default rules','simp'],['Add rules and choose a location','simp [h₁, h₂] at h']],
  only:[['Restrict the rule list','simp only [h₁, h₂]']],
  simpa:[['Proof to simplify','simpa using h'],['Extra rules and a proof','simpa [e₁, e₂] using h']],
  dsimp:[['Unfold named definitions','dsimp [f, g] at h']],
  pair:[['Two proofs','exact ⟨ha, hb⟩'],['Two witnesses and a proof','exact ⟨x, y, hxy⟩']],
  use:[['One witness','use x'],['Successive witnesses','use x, y, z']],
  have:[['Give the name, type and proof','have h : P := p'],['Let Lean infer the type','have h := f x y']],
  let:[['Name and value','let n := 3'],['Name, type and value','let n : ℕ := 3']],
  fun:[['One input','fun x ↦ f x'],['Two inputs','fun x y ↦ x + y']],
  trans:[['One intermediate expression','trans (a + b)']],
  norm_num:[['Compute directly','norm_num'],['Use extra facts at a location','norm_num [e] at h']],
  linarith:[['Use local facts','linarith'],['Add bounds','linarith [h₁, h₂]'],['Use only these bounds','linarith only [h₁, h₂]']],
  nlinarith:[['Use local facts','nlinarith'],['Supply two extra inequalities','nlinarith [sq_nonneg x, sq_nonneg y]']],
  by_cases:[['Name and proposition','by_cases h : x = 0']],
  by_contra:[['Name the negated goal','by_contra hn']],
  congr:[['Let Lean choose the depth','congr'],['Stop after one layer','congr 1']],
  change:[['New form of the goal','change P'],['New form of a hypothesis','change P at h']],
  convert:[['Proof to adapt','convert h'],['Set the depth','convert h using 1']],
  iff:[['Forward · e : A ↔ B','exact e.mp ha'],['Backward · e : A ↔ B','exact e.mpr hb']],
  implicit:[['Infer the type','Eq.refl n'],['Write the type before the value','@Eq.refl ℕ n']]
}
