import assert from 'node:assert/strict'
import {levels} from '../src/course/levels.ts'
import {lessons} from '../src/course/lessons.ts'
import {proofsFor} from '../src/course/practice.ts'
import {Worker} from '../server/worker.mjs'
import {prepare} from '../server/runtime.mjs'
import {workedExamples,forProof,library,statement,findItems,findTopics} from '../src/course/handbook.ts'
import {syntax} from '../src/course/syntax.ts'
import {notes} from '../src/course/relations.ts'
const ids=[...lessons.map(l=>l.id+'/example'),...levels.flatMap(proofsFor).map(p=>p.key)]
assert.equal(ids.filter(id=>!id.startsWith('0.')).length,127)
assert.equal(ids.length,215)
for(const id of ids){
  const items=forProof(id)
  assert(items.length,id)
  assert(items.every(d=>d.signature&&d.conclusion&&d.name&&Array.isArray(d.binders)),id)
  assert.equal(new Set(items.map(d=>d.canonical)).size,items.length,id)
}
const common=library([])
assert(!common.some(t=>t.name==='aux'))
const first=forProof('2.4/18/proof/2').find(d=>d.name==='aux')
const second=forProof('3.4/26/proof/2').find(d=>d.name==='aux')
assert.notEqual(first.signature,second.signature)
assert.equal(statement(findItems(common,'le trans')[0]),'a ≤ b → b ≤ c → a ≤ c')
for(const [name,type] of [
  ['id','α → α'],['Not','Prop → Prop'],['Monotone','(α → β) → Prop'],
  ['Iff.intro','(a → b) → (b → a) → (a ↔ b)'],
  ['sq_nonneg','∀ (a : R), 0 ≤ a ^ 2'],
  ['add_le_add_right','b ≤ c → ∀ (a : α), a + b ≤ a + c']
])assert.equal(statement(findItems(common,name)[0]),type,name)
assert.equal(statement(forProof('3.6/example').find(d=>d.name==='ConvergesTo')),'(ℕ → ℝ) → ℝ → Prop')
assert.equal(findItems(common,'#check sq_nonneg')[0].conclusion,'0 ≤ a ^ 2')
assert(findItems(common,'a*0').some(d=>d.name==='mul_zero'))
for(const id of ['rintro','nlinarith','linarith','norm_num','calc','ring','simp'])assert.equal(findTopics(id)[0].id,id)
assert.match(syntax.rintro.explanation,/ha hb hc/)
assert.match(syntax.nlinarith.explanation,/\(x - 1\) \^ 2/)
assert.match(syntax.linarith.explanation,/nlinarith/)
assert.match(notes.sq_nonneg.meaning,/argument/)
const worker=new Worker(prepare())
try {
  const examples=Object.values(workedExamples).flat()
  for(const {code} of examples){
    const raw=await worker.run({code})
    assert(raw.proofCount>0&&!raw.incomplete&&!raw.messages.some(m=>m.severity==='error'),code+' '+JSON.stringify(raw.messages))
  }
  for(const {use} of Object.values(notes)){
    if(!use)continue
    const raw=await worker.run({code:use})
    assert(raw.proofCount>0&&!raw.incomplete&&!raw.messages.some(m=>m.severity==='error'),use)
  }
  console.log(ids.length,'document lists ·',common.length,'shared declarations ·',examples.length,'worked examples plus all note examples checked by Lean')
}finally{worker.close()}
