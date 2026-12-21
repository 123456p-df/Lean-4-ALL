import assert from 'node:assert/strict'
import {Worker} from '../server/worker.mjs'
import {prepare} from '../server/runtime.mjs'
const worker=new Worker(prepare())
try {
  const check=async(symbol,code='')=>(await worker.run({code,symbol})).detail
  const d=await check('le_trans')
  assert(Array.isArray(d.binders),'the application order must come from Lean')
  const explicit=d=>d.binders.filter(b=>!b.implicit)
  assert.deepEqual(explicit(d).map(b=>[b.proof,b.type]),[[true,'a ≤ b'],[true,'b ≤ c']])
  assert.equal(d.conclusion.lean,'a ≤ c')
  const square=await check('sq_nonneg')
  assert.equal(explicit(square).length,1)
  assert.deepEqual(square.premises,[],'inferred order and algebra instances are not proof obligations')
  assert.equal(square.shortType,'∀ (a : R), 0 ≤ a ^ 2')
  const mixed=explicit(await check('add_le_add_right'))
  assert.deepEqual(mixed.map(b=>b.proof),[true,false])
  const doc='theorem alternate (n : ℕ) (h : n = n) (k : ℕ) : n = n := h'
  assert.deepEqual(explicit(await check('alternate',doc)).map(b=>b.proof),[false,true,false])
  console.log('Lean binder order · implicit data, premises, mixed proof and value parameters')
}finally{worker.close()}
