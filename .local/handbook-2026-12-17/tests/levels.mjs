import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {milLevels as levels,textbookLevels,preservedStatements,sectionLabel} from '../src/course/levels.ts'
import {milLessons as lessons} from '../src/course/lessons.ts'
import {convergenceReading} from '../src/meaning.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'

const demonstrations=new Set(['1.2/6','3.1/6','3.1/8','3.1/11'])
const advertised=[]
for(const filename of readdirSync('public/book').filter(file=>file.endsWith('.json'))) {
  const section=filename.slice(0,-5)
  const {blocks}=JSON.parse(readFileSync('public/book/'+filename,'utf8'))
  for(const [i,b] of blocks.entries()) {
    const id=section+'/'+i
    if(b.type==='code' && /\bsorry\b/u.test(b.text.replace(/--[^\n]*/gu,'')) && !demonstrations.has(id))advertised.push(id)
  }
}
assert.deepEqual(textbookLevels.map(l=>l.id),advertised)
assert.equal(new Set(levels.map(l=>l.id)).size,77)
assert.deepEqual(levels.filter(l=>l.kind==='guided').map(l=>l.id),lessons.map(l=>l.id))
assert.equal(sectionLabel(levels[0].section),'C01 S01')
assert.equal(sectionLabel(levels.at(-1).section),'C03 S06')
assert.equal(levels.at(-1).id,'3.6/27')

const worker=new Worker(prepare())
const check=async code=>normalize(code,await worker.run({code}))
try {
  for(const level of levels) {
    const answer=await check(level.answer)
    assert.equal(answer.status,'proved',level.id+' '+JSON.stringify(answer.messages))
    const starter=await check(level.starter)
    assert.equal(starter.status,'incomplete',level.id+' '+JSON.stringify(starter.messages))
    if(level.kind==='textbook') {
      assert.equal(preservedStatements(level,level.answer,answer),true,level.id)
      assert.equal(preservedStatements(level,level.starter,starter),true,level.id)
      assert.equal(preservedStatements(level,'example : True := by trivial',answer),false)
    }
  }
  console.log('77 starters and complete answers passed the real Lean worker.')

  const code=lessons.at(-1).example
  const result=await check(code)
  const have=result.steps.find(s=>s.tactic.startsWith('have ha'))
  assert(have)
  assert.equal(have.have.status,'proved')
  assert.equal(have.have.kind,'inline')
  assert.equal(have.have.name,'ha')
  assert.equal(have.have.formula.lean,'0 < |a| + 1')
  assert.equal(have.before[0].target.lean,have.after[0].target.lean)
  assert(!have.before[0].locals.some(h=>h.name==='ha'))
  assert(have.after[0].locals.some(h=>h.name==='ha'))
  assert.equal(result.steps.find(s=>s.tactic.startsWith('have h₁')).have.kind,'term')
  const full=convergenceReading(result.steps[0].before[0].target.tree)
  const tail=convergenceReading(have.before[0].target.tree)
  assert(full?.toleranceCondition,'Detect the full condition from Lean')
  assert(tail && !tail.toleranceCondition,'Detect the condition after intro')
  const inclusive=await check(code.split('  intro ε')[0].replace('< ε','≤ ε')+'  sorry')
  assert.equal(convergenceReading(inclusive.steps[0].before[0].target.tree)?.inclusive,true)

  for(const [proof,expected] of [['sorry','admitted'],['exact False.elim (by trivial)','failed']]) {
    const observed=await check('example : True := by\n  have h : True := by '+proof+'\n  exact h')
    const fact=observed.steps.find(s=>s.tactic.startsWith('have h'))?.have
    assert(fact,proof+' is missing its helper fact')
    assert.equal(fact.formula.lean,'True')
    assert.equal(fact.status,expected)
  }
  const pending=await check('example : True := by\n  have h : True := ?_\n  · exact h\n  · trivial')
  assert.equal(pending.status,'proved')
  const separate=pending.steps.find(s=>s.tactic.startsWith('have h'))?.have
  assert.equal(separate?.status,'open')
  assert.equal(separate?.kind,'separate')
  console.log('Lean confirmed full/introduced/edited convergence and proved/open/admitted/failed helper facts.')
} finally {worker.close()}
