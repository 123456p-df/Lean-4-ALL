import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {milLevels as levels,levelById,excerptMarker,preservedStatements} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {eligible,explicitPractice,restrictedWord} from '../src/course/practiceRules.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'

const proofs=levels.flatMap(proofsFor)
const targets=id=>proofsFor(levelById(id))
assert.equal(levels.length,77)
assert.equal(proofs.length,114)
assert.equal(proofs.filter(p=>p.kind==='textbook').length,101)
assert.equal(new Set(proofs.map(p=>p.key)).size,114)
assert.deepEqual(targets('3.6/27').map(p=>p.holes),[4])
assert.deepEqual(targets('2.1/33').map(p=>p.holes),[3])
assert.deepEqual(targets('2.3/26').map(p=>p.holes),[1,2])
assert.deepEqual(targets('2.2/31').map(p=>p.holes),[1,1,1])
assert.equal(targets('3.1/39').length,3)
assert.ok(!targets('3.4/30')[0].body.includes('push_neg'))
assert.ok(!targets('2.3/26')[0].body.includes('linarith'))
assert.ok(!targets('2.1/37')[0].body.includes('#check'))
assert.ok(!targets('2.1/10')[0].answer.includes('← mul_assoc'))
assert.ok(targets('2.4/18')[1].starter.includes('theorem aux'))
for(const level of levels) {
  const parts=proofsFor(level)
  assert.equal(parts.reduce((n,p)=>n+p.holes,0),level.holes,level.id)
  if(level.kind==='guided')continue
  const src=JSON.parse(readFileSync('public/book/'+level.section+'.json','utf8')).blocks[level.block].text
  const original=src.replace(/--[^\n]*/gu,'').split(/^(?=(?:example|theorem)\b)/mu).filter(d=>/\bsorry\b/u.test(d))
  assert.equal(parts.length,original.length,level.id)
  for(const [i,p] of parts.entries()) {
    const selected=p.starter.split(excerptMarker)[1]
    assert.equal(selected.match(/^(?:example|theorem)\b/gmu)?.length,1,p.key)
    assert.equal(selected.split(':=')[0].trim(),original[i].split(':=')[0].trim(),p.key)
    assert.ok(!p.starter.split(excerptMarker)[0].includes('sorry'))
    assert.equal(p.statements.length,1)
  }
}
console.log('114 distinct proof targets match the 77 course levels and the pinned reader.')
if(process.argv.includes('--inventory'))process.exit(0)

const worker=new Worker(prepare())
const check=async code=>normalize(code,await worker.run({code}))
try {
  for(const p of proofs) {
    const a=await check(p.answer),s=await check(p.starter)
    assert.equal(s.status,'incomplete',p.key+' '+JSON.stringify(s.messages))
    assert.equal(a.status,'proved',p.key+' '+JSON.stringify(a.messages))
    assert(eligible(p,p.answer,a),p.key+' reference proof must remain eligible')
    assert(!eligible(p,p.starter,s),p.key+' no credit for a placeholder')
    assert.equal(explicitPractice(p),p.section[0]!=='3',p.key)
    if(explicitPractice(p)){
      for(const word of ['simp','simp?','simp!','simp_all','aesop','grind','norm_num','ring_nf']){
        assert(restrictedWord(p,word),p.key+' must restrict '+word)
      }
      for(const token of ['rw','exact','calc','rfl','apply','intro'])assert(!restrictedWord(p,token),token)
    }
    if(p.kind==='guided')continue
    for(const [code,result] of [[p.starter,s],[p.answer,a]]){
      assert.ok(preservedStatements(p,code,result),p.key)
      const wanted=result.statements.filter(st=>st.from>=code.indexOf(excerptMarker)+excerptMarker.length)
      assert.deepEqual(wanted.map(st=>st.statement.lean),p.statements,p.key)
    }
    if(proofsFor(p).length>1)assert.ok(!preservedStatements(p,'example : True := by trivial',a))
  }
  console.log('Lean checked all 114 independent starters and answers, including dependent proofs and multi-hole targets.')
}finally{worker.close()}
