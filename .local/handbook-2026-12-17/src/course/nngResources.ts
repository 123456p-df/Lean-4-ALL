import {nngAliases,nngEntries,nngResultsByLevel} from './handbook.generated.ts'
import {asName,findItems,forProof,topics,type HandbookItem} from './handbook.ts'
import type {SyntaxId} from './syntax.ts'

// Foundations are supplied with their teaching section. A named exercise
// result can never be added here, even under a different spelling.
const foundations:Record<string,string[]> = {
  '0.1': ['Nat','Nat.zero','Nat.succ','NNG.zero','NNG.one','Eq','Eq.refl','Eq.subst',
    'NNG.one_eq_succ_zero','NNG.two_eq_succ_one','NNG.three_eq_succ_two','NNG.four_eq_succ_three',
    'Nat.add_zero','Nat.add_succ'],
  '0.3': ['id','Not','Ne.symm','Nat.noConfusion','Nat.succ.inj','Nat.pred','Nat.pred_succ',
    'NNG.pred','NNG.pred_succ','NNG.is_zero','NNG.is_zero_zero','NNG.is_zero_succ',
    'NNG.ofNat','NNG.toNat','MyNat.ofNat','MyNat.toNat'],
  core: ['Decidable','False.elim','True.intro','And.intro','And.left','And.right','Or.inl','Or.inr',
    'Iff.mp','Iff.mpr','Iff.intro','Exists.intro','congrArg','Eq.symm','Nat.succ_pos'],
  '0.6': ['Nat.le.intro','Nat.le.dest','Nat.succ_le_succ'],
  '0.7': ['Nat.mul_zero','Nat.mul_succ'],
  '0.9': ['Nat.pow_zero','Nat.pow_succ','Nat.le_add_left']
}
const syntaxIds=new Set<SyntaxId>([
  'induction','generalizing','cases','decide','by','exact','rw','reverse','at','simp','simp_add','tauto','only',
  'apply','intro','constructor','bullet','pair','project','have','rfl','symm','repeat','rcases','alternatives',
  'left','right','orIntro','iff','by_contra','by_cases','change','infer','sequence','all'
])
export const nngTopics=topics.filter(t=>syntaxIds.has(t.id))
const indexed=new Map(nngEntries.map(d=>[d.canonical,d]))
type SyntaxIllustration={code?:string,explanation?:string,forms?:[string,string][]}
export const nngSyntax:Partial<Record<Exclude<SyntaxId,'constructor'>,SyntaxIllustration>>={
  induction:{
    forms:[['Open two goals, then handle them in order.','induction n\ncase zero => rfl\ncase succ k ih => rw [Nat.add_succ, ih]'],
      ['Put both branches inside the induction.','induction n with\n| zero => rfl\n| succ k ih => rw [Nat.add_succ, ih]']]
  },
  generalizing:{
    code:'example (n b : ℕ) : b + n = b + n := by\n  induction n generalizing b with\n  | zero => rfl\n  | succ k ih => exact congrArg Nat.succ (ih b)',
    explanation:'Keep ~b~ arbitrary. The hypothesis ~ih~ can then be applied to any ~b~.'
  },
  simp:{
    code:'example (m n : ℕ) (h : n + 0 < m) : n < m := by\n  simp [Nat.add_zero] at h\n  exact h',
    explanation:'Use the equality ~Nat.add_zero~ to simplify the type of ~h~. The goal matches the simplified hypothesis.'
  },
  only:{
    code:'example (m n : ℕ) (h : n + 0 < m) : n < m := by\n  simp only [Nat.add_zero] at h\n  exact h',
    explanation:'Give ~simp only~ a list of rules in square brackets. Here only ~Nat.add_zero~ is needed.'
  },
  apply:{
    explanation:'For a local rule ~f : A → B~, ~apply f~ changes the goal from ~B~ to ~A~.'
  },
  infer:{
    code:'example (n : ℕ) : n = n := by\n  exact @Eq.refl ℕ _',
    explanation:'An underscore lets Lean infer the missing argument. The goal tells Lean this argument is ~n~.'
  },
  rw:{
    forms:[['Apply rules in order.','rw [h₁, ← h₂]'],['Direct the rewrite to a hypothesis.','rw [e] at h']]
  },
  reverse:{forms:[['Read the equality from right to left.','rw [← e]']]}
}
// Both versions of the nonzero-product result have the same conclusion.
// Keep their different argument lists intact and award access together.
const equivalents:Record<string,string[]>={'NNG.mul_ne_zero':['Nat.mul_ne_zero']}
const unlockable=new Set([...Object.values(nngResultsByLevel),...Object.values(equivalents).flat()])
const alternatives = Object.entries(nngAliases)

function uniqueItems(items:HandbookItem[]){
  return [...new Map(items.map(d=>[d.canonical,d])).values()]
}

export interface NngResources {
  given:HandbookItem[]
  earned:HandbookItem[]
  items:HandbookItem[]
  lookup:(query:string)=>HandbookItem|undefined
  search:(query:string)=>HandbookItem[]
  names:(item:HandbookItem)=>string[]
}
export function nngResources(section:string,completed:readonly string[]):NngResources {
  const world=Number(section.slice(2))
  const givenNames=Object.entries(foundations).filter(([id])=>id==='core'||Number(id.slice(2))<=world).flatMap(([,names])=>names)
  const earnedNames=completed.flatMap(id=>{
    if(!Object.hasOwn(nngResultsByLevel,id))return []
    const name=nngResultsByLevel[id]
    return [name,...(equivalents[name]??[])]
  })
  const select=(names:string[])=>uniqueItems(names.flatMap(n=>{
    const item=indexed.get(n)
    return item?[item]:[]
  }))
  const given=select(givenNames.filter(n=>!unlockable.has(n)))
  const earned=select(earnedNames)
  const items=[...given,...earned]
  const names=(item:HandbookItem)=>[...new Set([item.name,item.canonical,...alternatives.filter(([,target])=>target===item.canonical).map(([name])=>name)])]
  const byName=new Map(items.flatMap(d=>names(d).map(name=>[name.toLowerCase(),d] as const)))
  const lookup=(query:string)=>byName.get(asName(query).toLowerCase())
  const search=(query:string)=>{
    const q=asName(query).toLowerCase()
    const prefixes=items.filter(d=>names(d).some(name=>name.toLowerCase().startsWith(q)))
    const exact=lookup(query)
    return uniqueItems([...(exact?[exact]:[]),...prefixes,...findItems(items,query)])
  }
  return {given,earned,items,lookup,search,names}
}
export function courseReferences(key:string,nng?:NngResources){
  const items=forProof(key)
  if(!nng)return items
  const allowed=new Set(nng.items.map(i=>i.canonical))
  return uniqueItems(items.flatMap(i=>{
    if(allowed.has(i.canonical))return [i]
    // Some unqualified aliases in the full catalogue are polymorphic. In
    // NNG, show the checked Nat alias with the same spelling only.
    const alias=!i.local&&i.name===i.canonical&&!i.canonical.includes('.')?nng.lookup(i.name):undefined
    return alias?[alias]:[]
  }))
}
