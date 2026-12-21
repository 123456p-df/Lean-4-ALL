import assert from 'node:assert/strict'
import {syntaxForms,callArguments} from '../src/course/handbook.ts'
import {entries} from '../src/course/handbook.generated.ts'
import {Worker} from '../server/worker.mjs'
import {prepare} from '../server/runtime.mjs'

for(const d of Object.values(entries)){
  const args=callArguments(d)
  assert.deepEqual(args.map(({slot,...b})=>b),d.binders.filter(b=>!b.implicit),d.name)
  assert.equal(new Set(args.map(b=>b.slot)).size,args.length,d.name)
  assert(args.every(b=>b.slot&&!b.slot.includes('✝')),d.name)
}

// Put each displayed line in a tiny proof, with its own concrete context.
const cases=[]
function check(id,context,rest='',before=''){
  const i=cases.filter(c=>c.id===id).length
  const lines=syntaxForms[id][i]?.[1]?.split('\n')
  assert.ok(lines,id+' form '+i)
  const preamble=[]
  while(lines[0]?.startsWith('open '))preamble.push(lines.shift())
  const proof=before+lines.join('\n')+(rest?'\n'+rest:'')
  cases.push({id,code:[...preamble,'example '+context+' := by\n  '+proof.replaceAll('\n','\n  ')].join('\n')})
}
check('induction','(n : ℕ) : 0 + n = n')
check('induction','(n : ℕ) : 1 + n = Nat.succ n')
check('generalizing','(n b : ℕ) : 0 + (b + n) = b + n')
check('cases','(n : ℕ) : n = n')
check('cases','(n : ℕ) (h : Nat.succ n = 0) : False')
check('decide',': (10 : ℕ) ≠ 11')
check('simp_add','(a b c d e f g h : ℕ) : (d + f) + (h + (a + c)) + (g + e + b) = a + b + c + d + e + f + g + h')
check('tauto','(P Q : Prop) (hp : P) (hq : Q) : Q ∧ P')
const abc='(A B C : Prop) '
const nat='(a b c : ℕ) '
const chain=nat+'(hab : a ≤ b) (hbc : b ≤ c) : a ≤ c'
check('rcases',abc+'(h : A ∧ B) : A','exact ha')
check('rcases',abc+'(h : A ∧ B ∧ C) : C','exact hc')
check('rcases','(h : ∃ x y : ℕ, x < y) : ∃ x y : ℕ, x < y','exact ⟨x, y, hxy⟩')
check('rcases',abc+'(h : A ∨ B) : B ∨ A','· exact Or.inr ha\n· exact Or.inl hb')
check('rcases',abc+'(h₁ : A ∧ A) (h₂ : B ∧ B) (h₃ : C ∧ C) : B','exact hb')
check('rintro',abc+': A → B → C → B','exact hb')
check('rintro',abc+': A ∧ B ∧ C → B','exact hb')
check('intro',': ∀ x : ℕ, x = x','rfl')
check('intro',': ∀ x y : ℕ, x ≤ y → x ≤ y','exact hxy')
check('exact',abc+'(h : A) : A')
check('exact',chain)
check('constructor',': True')
check('apply',chain,'· exact hab\n· exact hbc')
check('apply',chain,'exact hbc')
check('rw',nat+'(h₁ : a = b) (h₂ : c = b) : a = c')
check('rw',nat+'(h : a * b = c) : b * a = c','exact h')
check('reverse',nat+': a * (b * c) = a * b * c')
check('at',nat+'(e : a = b) (h₁ : a ≤ c) (h₂ : c ≤ a) : b = c','exact le_antisymm h₁ h₂')
check('at',nat+': 0 + a = a')
check('simp',nat+': 0 + a = a')
check('simp',nat+'(h₁ : a = 0) (h₂ : b = 0) (h : a + b = c) : 0 = c','exact h')
check('only',nat+'(h₁ : a = 0) (h₂ : b = 0) : a = b')
check('simpa',nat+'(h : a ≤ b) : 0 + a ≤ b')
check('simpa',nat+'(e₁ : a = 0) (e₂ : b = 0) (h : a + b = c) : 0 = c')
check('dsimp',nat+'(h : a ≤ b) : a ≤ b','exact h','let f := a\nlet g := b\nchange f ≤ g at h\n')
check('pair',abc+'(ha : A) (hb : B) : A ∧ B')
check('pair','(x y : ℕ) (hxy : x < y) : ∃ a b : ℕ, a < b')
check('use','(x : ℕ) : ∃ n : ℕ, n = x')
check('use','(x y z : ℕ) : ∃ a b c : ℕ, a + b + c = x + y + z')
check('have','(P : Prop) (p : P) : P','exact h')
check('have','(f : ℕ → ℕ → Prop) (x y : ℕ) : True','trivial')
check('let',': ∃ k : ℕ, k = 3','exact ⟨n, rfl⟩')
check('let',': ∃ k : ℕ, k = 3','exact ⟨n, rfl⟩')
check('fun','(f : ℕ → ℕ) : ∃ g : ℕ → ℕ, g = f', 'rfl','refine ⟨?_, ?_⟩\n· exact ')
check('fun',': ∃ g : ℕ → ℕ → ℕ, g 1 2 = 3','rfl','refine ⟨?_, ?_⟩\n· exact ')
check('trans',nat+': a + b = a + b','· rfl\n· rfl')
check('norm_num',': (2 : ℕ) < 3')
check('norm_num',nat+'(e : a = 2) (h : a + 1 = b) : 3 = b','exact h')
for(const id of ['linarith','linarith','linarith','nlinarith'])check(id,'(x : ℝ) (h₁ : 0 < x) (h₂ : x < 2) : 0 < 2 * x')
check('nlinarith','(x y : ℝ) : 0 ≤ x ^ 2 + y ^ 2')
check('by_cases','(x : ℕ) : x = 0 ∨ x ≠ 0','· exact Or.inl h\n· exact Or.inr h')
check('by_contra','(P : Prop) (h : P) : P','exact hn h')
check('congr',nat+'(f : ℕ → ℕ) (h : b = a) : f a = f b','exact h.symm')
check('congr',nat+'(f : ℕ → ℕ) : f (a + b) = f (b + a)','exact Nat.add_comm a b')
check('change','(P : Prop) (h : P) : id P','exact h')
check('change','(P : Prop) (h : id P) : P','exact h')
for(const id of ['convert','convert'])check(id,nat+'(P : ℕ → Prop) (h : P a) (e : a = b) : P b','exact e.symm')
check('iff',abc+'(e : A ↔ B) (ha : A) : B')
check('iff',abc+'(e : A ↔ B) (hb : B) : A')
for(const id of ['implicit','implicit'])check(id,'(n : ℕ) : n = n','','exact ')
assert.equal(cases.length,Object.values(syntaxForms).flat().length)
const worker=new Worker(prepare())
try{
  const failures=[]
  for(const {code} of cases){
    const r=await worker.run({code})
    if(!r.proofCount||r.incomplete||r.messages.some(m=>m.severity==='error'))failures.push({code,messages:r.messages})
  }
  assert.deepEqual(failures,[])
  console.log(cases.length,'handbook forms checked in context and',Object.keys(entries).length,'argument lists in Lean order')
}finally{worker.close()}
