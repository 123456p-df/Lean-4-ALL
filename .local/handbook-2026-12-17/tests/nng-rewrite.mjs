import assert from 'node:assert/strict'
import {Worker} from '../server/worker.mjs'
import {prepare} from '../server/runtime.mjs'
import {normalize} from '../server/normalize.mjs'
import {levelById} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {eligible} from '../src/course/practiceRules.ts'
import {formsIn} from '../src/course/recognize.ts'

const worker=new Worker(prepare())
const attempt=async(n,tactic,status='proved')=>{
  const [proof]=proofsFor(levelById('0.1/'+n))
  const code=tactic?proof.starter.replace('sorry',tactic):proof.answer
  const data=normalize(code,await worker.run({code,trace:false}))
  assert.equal(data.status,status,code+' '+JSON.stringify(data.messages))
  assert.equal(eligible(proof,code,data),status==='proved')
  return data
}
try{
  const second=levelById('0.1/2'),fourth=levelById('0.1/4')
  assert.match(second.task,/rw \[h\]/)
  assert.match(second.task,/left to right/)
  assert.match(second.task,/x \+ 7/)
  assert.match(fourth.task,/rw \[← /)
  assert.match(fourth.solution,/rw \[← (?:NNG\.)?one_eq_succ_zero/)
  assert(!formsIn(fourth.solution).includes('change'))
  for(let n=1;n<=8;n++){
    assert.doesNotMatch(levelById('0.1/'+n).solution,/\bchange\b/)
    await attempt(n)
  }
  for(const spelling of ['rw[← NNG.one_eq_succ_zero]','rw [← one_eq_succ_zero]','rw [<- one_eq_succ_zero]',
    'rw[NNG.two_eq_succ_one]','rw [NNG.two_eq_succ_one, NNG.one_eq_succ_zero]',
    'rw [← one_eq_succ_zero, ← two_eq_succ_one]']){
    for(const n of [3,4]){
      const data=await attempt(n,spelling)
      assert.equal(data.steps.length,1)
      assert.equal(data.steps[0].afterCount,0)
    }
  }
  for(const target of ['Nat.succ (Nat.succ 0)','NNG.succ (NNG.succ 0)','succ (succ 0)']){
    const code='open NNG\nexample : 2 = '+target+' := by\n  rw [← NNG.one_eq_succ_zero]'
    const data=normalize(code,await worker.run({code}))
    assert.equal(data.status,'proved',code)
  }
  const extra=await attempt(3,'rw[NNG.two_eq_succ_one]\n  rw[NNG.one_eq_succ_zero]','error')
  assert.equal(extra.steps[0].afterCount,0)
  assert(extra.messages.some(m=>m.line===4&&/no goals to be solved/i.test(m.text)))
  const wrong=await attempt(3,'rw [← NNG.four_eq_succ_three]','error')
  assert(wrong.messages.some(m=>m.line===3&&/did not find an occurrence/i.test(m.text)))
  console.log('NNG 1–8 · checked answers, both directions, qualified names, true mismatch and redundant line')
} finally {worker.close()}
