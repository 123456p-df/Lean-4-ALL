import assert from 'node:assert/strict'
import {levels} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {Worker} from '../server/worker.mjs'
import {prepare} from '../server/runtime.mjs'
import {hintAnswer,notesByProof} from '../src/course/hintNotes.ts'

const proofs=levels.flatMap(proofsFor)
let checked=0
const worker=new Worker(prepare())
try{
  for(const p of proofs){
    const text=hintAnswer(p)
    const long=p.answer.split('\n').length>=10||p.body.split('\n').length>=7||p.answer.length>=350
    if(!long){assert.equal(text,p.answer,p.key);continue}
    const notes=notesByProof[p.key]
    assert(notes?.length,p.key)
    assert.equal(text.split('\n').length,p.answer.split('\n').length+notes.length,p.key)
    let original=text
    for(const [,reason] of notes){
      assert(text.includes('-- '+reason+'\n'),p.key+' '+reason)
      original=original.split('\n').filter(line=>line.trim()!=='-- '+reason).join('\n')
    }
    assert.equal(original,p.answer,p.key)
    assert.equal(text.indexOf('-- Textbook excerpt'),p.answer.indexOf('-- Textbook excerpt'),p.key)
    const r=await worker.run({code:text})
    assert(r.proofCount>0&&!r.incomplete&&!r.messages.some(m=>m.severity==='error'),p.key+JSON.stringify(r.messages))
    checked++
  }
  assert.equal(checked,Object.keys(notesByProof).length)
  console.log(checked,'annotated proofs checked by Lean,',proofs.length-checked,'short answers unchanged')
}finally{worker.close()}
