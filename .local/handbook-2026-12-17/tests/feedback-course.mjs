import assert from 'node:assert/strict'
import {milLessons as lessons} from '../src/course/lessons.ts'
import {milLevels as levels} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'
import {effectName,focusedStep} from '../src/scene.ts'
import {chain,introduced,ruleInfo} from '../src/rules.ts'
import {rewritePlan} from '../src/rewrite.ts'
import {equalityNormalForms} from '../src/ring.ts'

const cases=lessons.map(l=>({key:l.id+'/example',answer:l.example})).concat(levels.flatMap(proofsFor))
// Keep the original ring normalization regression as a standalone example.
cases.push({key:'2.1/37 · normalization probe',answer:'example (a b : ℝ) : a*a + a*b - (a*b + b*b) = a*a - b*b := by ring'})
const worker=new Worker(prepare())
const count={rw:0,ring:0,intro:0,le_trans:0,unknown:0}
try {
  for(const {key,answer} of cases){
    const result=normalize(answer,await worker.run({code:answer}))
    assert.equal(result.status,'proved',key)
    for(const original of result.steps){
      const step=focusedStep(original),kind=step.kind.split('.').at(-1)
      const label=key+' · '+step.tactic
      if(kind==='rwSeq'){
        const rule=ruleInfo(step,result.terms)
        assert.equal(effectName(step),'rw',label)
        assert(rule.sequence.length&&rule.sequence.every(t=>t.statement),label)
        const plan=rewritePlan(step,rule)
        assert(plan.parts,label)
        assert.notEqual(plan.parts[0],plan.parts[1],label)
        count.rw++
      }
      if(kind==='intro'){
        assert.equal(effectName(step),'intro',label)
        assert(introduced(step.before[0],step.after[0]).length,label)
        count.intro++
      }
      if(kind==='apply'&&step.tactic.startsWith('apply le_trans')){
        const rule=ruleInfo(step,result.terms),link=chain(step,rule)
        assert.equal(effectName(step),'apply',label)
        assert.equal(rule.statement.name,'implies',label)
        assert(link,label)
        if(step.tactic==='apply le_trans'){
          assert.equal(link.unknown?.id,step.after[2].id,label)
          count.unknown++
        }
        if(step.tactic.includes('(h x xs)')){
          assert.deepEqual(rule.supplied.map(h=>h.name),['(h x xs)',"h'"])
          assert.equal(rule.supplied[0].type.lean,'x ≤ a')
        }
        count.le_trans++
      }
      if(kind==='ring'){
        assert.equal(effectName(step),'ring',label)
        const [left,right]=equalityNormalForms(step.before[0])
        assert.deepEqual(left,right,label)
        count.ring++
      }
    }
  }
}finally{worker.close()}
assert.deepEqual(count,{rw:91,ring:6,intro:63,le_trans:10,unknown:5})
console.log(cases.length+' examples and answers checked with real Lean',count)
