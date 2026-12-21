import assert from 'node:assert/strict'
import {Worker} from '../server/worker.mjs'
import {prepare} from '../server/runtime.mjs'
import {normalize} from '../server/normalize.mjs'
import {buildForest} from '../src/graph.ts'
import {inductionFrames,inductionParent} from '../src/induction.ts'
import {grouped,separate,partial,failed,missing,outOfOrder,bullets,direct,simultaneous,
  extraDirect,bulletRewrite,bulletFailure,bulletHole,multiGoalBranch} from './nng-induction-fixtures.mjs'

const worker=new Worker(prepare())
try {
  for (const [label,code,status] of [
    ['grouped',grouped,'proved'],['separate',separate,'proved'],['placeholder',partial,'incomplete'],
    ['failed',failed,'error'],['missing',missing,'error'],['out-of-order',outOfOrder,'proved']
  ]) {
    const raw=await worker.run({code,trace:false})
    const data=normalize(code,raw)
    assert.equal(data.status,status,label)
    assert.deepEqual(data.steps[0].after.map(g=>g.tag),['zero','succ'],label+' split')
    assert(data.steps[0].beforeCount===1&&data.steps[0].afterCount===2,label+' counts')
    const branches=data.steps.slice(1).filter(s=>s.branch&&s.kind!=='Lean.Parser.Tactic.case')
    assert(branches.some(s=>s.branch==='zero'&&/^(rw|rfl)/.test(s.tactic)),label+' zero tactic')
    if(label!=='missing'){
      const succ=branches.find(s=>s.branch==='succ')
      assert(succ.before[0].locals.some(h=>h.name==='ih'&&h.isProp),label+' named hypothesis')
      if(status==='proved'){
        assert(branches.some(s=>s.branch==='succ'&&s.rewriteStates?.some(r=>r.rule==='ih')),label+' actual ih rewrite')
      }
      if(label==='failed')assert(succ.failed&&succ.after[0]?.id===succ.before[0].id,label+' retained goal')
      if(label==='placeholder')assert(succ.placeholder,label+' retained hole')
    }
    const forest=buildForest(data.steps)
    assert.equal(forest?.length,1,label+' one root')
    assert.deepEqual(forest[0].next.map(x=>x.goal.tag),['zero','succ'],label+' tree branches')
    assert(data.steps.every(s=>code.slice(s.from,s.to)===s.tactic),label+' source ranges')
    console.log(label, data.status, data.steps.map(s=>[s.tactic,s.beforeCount,s.afterCount,s.branch]))
  }
  for (const [label,code,status,expected] of [
    ['bullets',bullets,'proved',['solved','solved']],
    ['direct',direct,'proved',['solved','solved']],
    ['direct with an extra tactic',extraDirect,'error',['solved','solved']],
    ['rewrite with bullets',bulletRewrite,'proved',['solved','solved']],
    ['failure with bullets',bulletFailure,'error',['solved','failed']],
    ['placeholder with bullets',bulletHole,'incomplete',['solved','admitted']],
    ['multiple goals in one branch',multiGoalBranch,'proved',['solved','solved']]
  ]) {
    const data=normalize(code,await worker.run({code,trace:false}))
    assert.equal(data.status,status,label)
    const frames=inductionFrames(data.steps[0],data.steps,0)
    const finish=frames.at(-1)
    assert.equal(finish?.kind,'finish',label)
    assert.deepEqual(finish.branches.map(b=>b.state),expected,label)
    assert.deepEqual(frames.filter(f=>f.kind==='branch').map(f=>f.branch),['zero','succ'],label)
    assert.equal(inductionParent(data.steps,data.steps.length-1),0,label)
    if(code===bulletRewrite)assert(frames.some(f=>f.kind==='rewrite'&&f.record.rule==='ih'),label)
    if(code===multiGoalBranch)assert.deepEqual(frames.filter(f=>f.kind==='result'&&f.branch==='zero')
      .map(f=>[f.state,f.step.afterCount]),[['open',2],['open',1],['solved',0]],label)
    console.log(label,data.status,expected.join(' / '))
  }
  const wide=normalize(simultaneous,await worker.run({code:simultaneous,trace:false}))
  assert.equal(wide.status,'proved')
  assert.deepEqual(inductionFrames(wide.steps[0],wide.steps,0),[],'Simultaneous tactics must use the ordinary view')
} finally {worker.close()}
