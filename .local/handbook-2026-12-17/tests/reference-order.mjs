import assert from 'node:assert/strict'
import {milLevels as levels} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {forProof} from '../src/course/handbook.ts'
import {rankReferences} from '../src/course/referenceOrder.ts'
const exercise=i=>proofsFor(levels[i-1])[0]
const p=exercise(74)
const names=(p,code,at,target)=>rankReferences(forProof(p.key),p,code,at,target).map(d=>d.name)
const order=tail=>{
  const text=p.starter.replace('sorry',tail)
  return names(p,text,text.length)
}
assert.equal(order('sorry')[0],'div_pos')
assert.deepEqual(order('intro ε hε\n  dsimp\n  ').slice(0,3),['div_pos','abs_mul','mul_sub'])
assert.equal(order('have h := div_pos hε acpos\n  ')[0],'abs_mul')
assert.equal(order('rw [← abs_mul, ')[0],'mul_sub')
assert.equal(order('rw [← abs_mul, mul_sub]\n  ')[0],'mul_lt_mul_of_pos_left')
assert.equal(order('apply mul_div')[0],'mul_div_cancel₀')
assert.equal(order('apply mul_div_cancel₀')[0],'mul_div_cancel₀')
assert.equal(order('have pos := by positivity\n  rcases cs _ pos with ⟨N, h⟩\n  calc\n    ')[0],'abs_mul')
for(const comment of ['-- div_pos','/- div_pos -/','/- nested /- x -/ div_pos -/','/- div_pos','-- mul_div','"div_pos"','#check mul_div_cancel₀']){
  assert.equal(order(comment)[0],'div_pos',comment)
}
const raw=p.starter.replace('sorry','apply mul_div_cancel₀\n  ')
assert.equal(names(p,raw,raw.indexOf('apply mul_div'))[0],'div_pos')
assert.equal(names(p,raw,raw.length,'0 < x / y')[0],'div_pos')
const unique=exercise(77)
assert.equal(names(unique,unique.starter)[0],'lt_of_le_of_ne')
assert.equal(names(unique,unique.starter,unique.starter.indexOf('sorry',unique.starter.indexOf('have absa')))[0],'le_max_left')
assert.equal(names(unique,unique.starter,unique.starter.lastIndexOf('sorry'))[0],'abs_add_le')
for(const proof of levels.flatMap(proofsFor)){
  const items=forProof(proof.key),initial=items.map(d=>d.canonical)
  for(const code of [proof.starter,proof.answer,'']){
    const ranked=rankReferences(items,proof,code)
    assert.deepEqual(ranked.map(d=>d.canonical).sort(),[...initial].sort(),proof.key)
    assert.deepEqual(items.map(d=>d.canonical),initial)
  }
}
console.log('Reference order · 114 sets, branches, holes, alternative proof, prefixes, comments, rollback and goal')
