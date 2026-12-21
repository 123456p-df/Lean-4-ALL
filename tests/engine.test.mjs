import test, {after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepare} from '../server/runtime.mjs'
import {normalize, readTrace} from '../server/normalize.mjs'
import {Worker} from '../server/worker.mjs'
import {serve} from '../server/app.mjs'
import {byId} from '../src/course/lessons.ts'
import {notes} from '../src/course/relations.ts'
import {buildForest} from '../src/graph.ts'
import {tex,hasRaw,expansions} from '../src/math.ts'

const worker = new Worker(prepare())
after(()=>worker.close())
async function check(code, wanted, symbol='', trace=true) {
  const result = normalize(code,await worker.run({code,symbol,trace}))
  assert.equal(result.status, wanted, code.slice(0,140)+'\n'+JSON.stringify(result.messages).slice(0,800))
  return result
}
const and=byId('3.4').example
const simp=byId('2.1').example

test('A · declarations, data and actual propositions have distinct outcomes', async()=>{
  for(const code of ['#check le_trans','example : ℕ := 3','example : ℕ := by exact 3',
    'def myNumber : ℕ := 1','example (P : Prop) (hp : P) : Prop := P','']) {
    await check(code, 'checked')
  }
  for(const code of ['example : True := True.intro','theorem a : True := by trivial',
    'example (p : Prop) (h : p) : p := by exact h','example : True := by trivial -- sorry']) {
    await check(code, 'proved')
  }
  for(const body of ['sorry','by admit','by exact (by sorry)','by\n  have _h : True := by sorry\n  trivial']) {
    const code='example : True := '+body
    await check(code,'incomplete')
  }
  await check('example : True := by sorry\n'+and, 'incomplete')
  await check('example : True := by exact ?_', 'error')
  await check('example : True := by impossible_tactic\n'+and, 'error')
  await check('example : ( := by', 'error')
})

test('A/G · current document and selected Lean imports only',async()=>{
  const name='LfaIsolatedLocal'
  const first=await check('def '+name+' := 12','checked',name)
  assert.equal(first.detail.name,name)
  const next=await check('#check '+name,'error',name)
  assert.equal(next.detail,null)
  for (const code of ['#eval 2+3','import Mathlib','axiom p : False','set_option pp.all true']) {
    const r=await check(code,'error')
    assert(r.messages.some(m=>m.text.includes('unavailable in the course sandbox')))
  }
})

test('B · exact Lean assignments, before and after, anchor offsets and failure',async()=>{
  const code='-- ∀ mathematical 𝕏\n'+and
  const good=await check(code,'proved')
  const [head,left,right]=good.steps
  assert.deepEqual(good.steps.map(s=>code.slice(s.from,s.to)),['constructor','exact hp','exact hq'])
  assert.deepEqual(head.after.map(g=>g.id),[left.before[0].id,right.before[0].id])
  assert.deepEqual(head.before[0].locals.map(h=>h.name),['P','Q','hp','hq'])
  const [tree]=buildForest(good.steps)
  assert.deepEqual(tree.next.map(child=>[child.goal.target.lean,child.state]),[['P','solved'],['Q','solved']])
  // Removing the assignment evidence must prevent a guessed tree.
  assert.equal(buildForest([{...head,links:[]},left,right]),null)
  const bad=await check(code.replace('exact hq','exact hp'),'error')
  assert(bad.steps.at(-1).failed)
  assert.equal(buildForest(bad.steps)?.[0].next[1].state,'error')
  assert(bad.messages.some(m=>m.severity==='error'&&m.line===6))
  const admitted=await check(code.replace('exact hq','sorry'),'incomplete')
  assert.equal(buildForest(admitted.steps)[0].next[1].state,'admitted')
})

test('B/G · a partially admitted step cannot hide the remaining goal',async()=>{
  const r=await check('example (P Q : Prop) (hq : Q) : P ∧ Q := by\n  refine ⟨sorry, ?_⟩\n  exact hq','incomplete')
  assert(r.steps[0].placeholder)
  assert.equal(r.steps[0].after[0].target.lean,'Q')
  assert.equal(r.steps[1].before[0].id,r.steps[0].after[0].id)
  assert.equal(buildForest(r.steps),null)
})

test('B/G · 17 goals report a true count and an inspection cap',async()=>{
  const r=await check('example (P : Prop) (p : P) (h : '+'P → '.repeat(17)+'P) : P := by\n  apply h\n  all_goals exact p','proved')
  assert(r.limited)
  assert.equal(r.steps[0].afterCount,17)
  assert.equal(r.steps[0].after.length,16)
  assert.equal(r.steps[0].truncated,true)
  assert.equal(buildForest(r.steps),null)
})

test('C · real simplification trace, no trace, and unsupported messages',async()=>{
  const r=await check(simp,'proved')
  assert.deepEqual(r.steps[0].rewrites.map(x=>x.rule),['mul_one','zero_add','zero_mul','add_zero','add_zero','eq_self'])
  assert.equal(r.steps[0].afterCount,0)
  const clean=await check(simp,'proved','',false)
  assert.deepEqual(clean.steps[0].rewrites,[])
  const text='[Meta.Tactic.simp.rewrite] add_zero:1000:\n  x + 0\n  ==>\n  x'
  assert.deepEqual(readTrace({trace:false,text}),[])
  assert.deepEqual(readTrace({trace:true,text:text+'\n[Meta.Tactic.simp.rewrite] rejected'}),[])
  assert.deepEqual(readTrace({trace:true,text:'not a rewrite'}),[])
  const residual=await check('example (x y : ℝ) (h : x = y) : x + 0 = y := by\n  simp\n  exact h','proved')
  assert.equal(residual.steps[0].after[0].target.lean,'x = y')
})

test('D · instantiate sequence, zero limit and product without extra simplification',async()=>{
  const code=byId('3.6').example.split('  intro ε')[0]+'  sorry'
  for(const op of ['<','≤']){
    const r=await check(code.replace('< ε',op+' ε'),'incomplete','ConvergesTo')
    const apps=r.terms.filter(t=>t.proposition && t.symbol==='ConvergesTo').map(t=>t.formula.tree)
    assert.equal(apps.length,3)
    const [s,t,prod]=apps
    for(const a of apps){
      assert(a.expanded.lean.endsWith(op+' ε'))
      assert(tex(a,new Set(['0'])).includes(op==='<'?'<':'\\le'))
      assert(expansions(a).some(item=>item.node.name==='abs'))
    }
    assert.equal(tex(s).includes('\\to'),op==='<')
    assert.match(tex(s,new Set(['0'])),/s_\{n\} - a/)
    assert.match(tex(t,new Set(['0'])),/t_\{n\} - 0/)
    assert.match(tex(prod,new Set(['0'])),/s_\{n\} \\cdot t_\{n\} - 0/)
    assert(r.proofs[0].statement.lean.includes('ConvergesTo s a'))
  }
  const r=await check('def ConvergesTo (s : ℕ → ℝ) (a : ℝ) := s 7 = a\nexample (s : ℕ → ℝ) : ConvergesTo s (s 7) := by rfl','proved')
  const tree=r.steps[0].before[0].target.tree
  assert(!tex(tree).includes('\\to'))
  assert.equal(tree.expanded.lean,'s 7 = s 7')
})

test('D/G · arity, membership and common classroom notation',async()=>{
  const r=await check('example (f g : ℕ → ℕ) (x : ℕ) : (f ∘ g) x = f (g x) := by rfl','proved')
  const lhs=r.steps[0].before[0].target.tree.args[0]
  assert(hasRaw(lhs))
  assert.match(lhs.name,/f ∘ g/)
  const partial=await check('#check (Eq (1 : ℕ))','checked')
  assert(partial.terms.some(t=>t.symbol==='Eq'&&hasRaw(t.formula.tree)))
  const mem=await check('example (x : ℕ) (s : Set ℕ) (h : x ∈ s) : x ∈ s := by exact h','proved')
  assert.equal(tex(mem.steps[0].before[0].target.tree),'x \\in s')
  const inequality=await check('example : ∀ x : ℝ, x ≥ 0 → x ^ 2 ≥ 0 := by intro x h; exact sq_nonneg x','proved')
  const math=tex(inequality.steps[0].before[0].target.tree)
  for (const part of ['\\forall x \\in \\mathbb{R}','\\ge 0','\\implies','{x}^{2}'])assert(math.includes(part),math)
  assert.equal(typeof tex({kind:'atom',name:'toString'}),'string')
})

test('E · source signature, real premises, references and course links',async()=>{
  const r=await check(byId('2.3').example,'proved','le_trans')
  assert.equal(r.detail.name,'le_trans')
  assert.match(r.detail.signature,/Preorder α/)
  assert.match(r.detail.module,/^Mathlib\./)
  assert.deepEqual(r.detail.premises.map(f=>f.lean),['a ≤ b','b ≤ c'])
  assert.equal(r.detail.conclusion.lean,'a ≤ c')
  assert(r.detail.params.some(p=>p.name==='a'))
  const decl=await check('theorem lfaOrder {a b c : ℝ} (h : a ≤ b) (k : b ≤ c) : a ≤ c := le_trans h k','proved','lfaOrder')
  assert(decl.detail.dependencies.includes('le_trans'))
  const exported=await check('','checked','zero_mul')
  assert.equal(exported.detail.canonical,'MulZeroClass.zero_mul')
  const opened=await check('open Real\n#check exp','checked','exp')
  assert.equal(opened.detail.canonical,'Real.exp')
  const names=new Set(Object.keys(notes))
  for(const note of Object.values(notes)){
    if(note.use)await check(note.use,'proved')
    for (const target of [...note.related??[],...note.next??[]])names.add(target)
  }
  for(const name of names){
    const found=await check('','checked',name)
    assert.equal(found.detail?.name,name)
  }
})

test('D · a proof term has a proposition without manufactured tactic steps',async()=>{
  const code='theorem pairUp (P Q : Prop) (hp : P) (hq : Q) : P ∧ Q := ⟨hp,hq⟩\nexample (x : ℝ) : x = x := rfl'
  const result=await check(code,'proved')
  assert.equal(result.steps.length,0)
  assert.equal(result.statements.length,2)
  const [thm,ex]=result.statements
  assert.equal(code.slice(thm.from,thm.to),'P ∧ Q')
  assert.equal(thm.result.lean,'P ∧ Q')
  assert.match(thm.statement.lean,/P → Q → P ∧ Q/)
  assert.deepEqual(thm.locals.map(h=>h.name),['P','Q','hp','hq'])
  assert.match(ex.statement.lean,/∀.*x.*ℝ.*x = x/)
})

test('D · sets and group inverses keep their argument order',async()=>{
  for (const [statement,expected] of [
    ['(s t : Set ℝ) : s ∩ t ⊆ s ∪ t','s \\cap t \\subseteq s \\cup t'],
    ["(f : ℝ → ℝ) (s : Set ℝ) : f ⁻¹' s = s",'{f}^{-1}\\left(s\\right) = s'],
    ["(f : ℝ → ℝ) (s : Set ℝ) : f '' s ⊆ Set.range f",'f\\left(s\\right) \\subseteq \\operatorname{range}\\left(f\\right)'],
    ['(a : ℝ) : a ∈ {x : ℝ | x > 0}','a \\in \\left\\{x \\in \\mathbb{R} \\mid x > 0\\right\\}'],
    ['(a b : ℝ) : a⁻¹ = b⁻¹','{a}^{-1} = {b}^{-1}']
  ]) {
    const r=await check('example '+statement+' := by sorry','incomplete')
    assert.equal(tex(r.steps[0].before[0].target.tree),expected)
  }
})

test('G · real worker restart after an execution timeout',async()=>{
  await worker.run({code:'#check True'})
  await assert.rejects(worker.run({code:byId('3.6').example},{timeout:1}),{status:504})
  assert.equal(worker.ready,false)
  await check(and,'proved')
})

test('Ops · local transport guards and recovery',async()=>{
  const site=await serve(worker)
  try{
    const send=(body,headers={})=>fetch(site.url+'/api/check',{method:'POST',headers:{'Content-Type':'application/json',...headers},body})
    const actual=JSON.stringify({code:and})
    assert.equal((await send(actual,{Origin:'https://unrelated.invalid'})).status,403)
    assert.equal((await send(actual,{'Content-Type':'text/plain'})).status,415)
    assert.equal((await send('bad')).status,400)
    assert.equal((await send(JSON.stringify({code:'ℕ'.repeat(6000)}))).status,413)
    assert.equal((await fetch(site.url+'/.local/packages')).status,404)
    const res=await send(actual)
    assert.equal((await res.json()).status,'proved')
    assert(res.headers.get('content-security-policy').includes("frame-ancestors 'none'"))
    assert.equal((await (await fetch(site.url+'/api/health')).json()).version,readFileSync('lean-toolchain','utf8').trim().split(':v')[1])
  } finally {await site.close()}
})
