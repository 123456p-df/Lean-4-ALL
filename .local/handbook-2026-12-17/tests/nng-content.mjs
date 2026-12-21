import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {levels,milLevels,levelById,levelOrdinal} from '../src/course/levels.ts'
import {lessons,milLessons} from '../src/course/lessons.ts'
import {nngLessons,nngLevels,nngSection} from '../src/course/nng.ts'
import {nngRevision,targets} from '../src/course/nngTargets.generated.ts'
import {proofsFor} from '../src/course/practice.ts'
import {hintAnswer} from '../src/course/hintNotes.ts'
import {eligible,explicitPractice,restrictedWord,restriction} from '../src/course/practiceRules.ts'
import {forProof} from '../src/course/handbook.ts'
import {nngResultsByLevel} from '../src/course/handbook.generated.ts'
import {courseReferences,nngResources,nngSyntax} from '../src/course/nngResources.ts'
import {formsIn} from '../src/course/recognize.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {buildForest} from '../src/graph.ts'
import {normalize} from '../server/normalize.mjs'

const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
assert.equal(hash('public/licenses/NNG4-Apache-2.0.txt'),'c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4')
assert(readFileSync('public/licenses/NOTICE.txt','utf8').includes(nngRevision))
assert.equal(nngRevision,'e64e9a071b654e1c1b71d72f2f8b43cfee92e414')
assert.equal(hash('src/course/nngTargets.generated.ts'),'6a2433a83066226565a381b0d44bd290ab6f959ef6cf123b640486ee23f9f1b6')
assert.deepEqual(Object.keys(targets),['Tutorial','Addition','Implication','Algorithm','AdvAddition','LessOrEqual','Multiplication','AdvMultiplication','Power'])
assert.deepEqual(Object.values(targets).map(x=>x.length),[8,5,11,9,6,11,9,10,10])
assert.deepEqual(lessons.map(l=>l.id),[...nngLessons,...milLessons].map(l=>l.id))
assert.equal(milLessons.length,13)
assert.equal(nngLessons.length,9)
assert.equal(milLevels.length,77)
assert.equal(nngLevels.length,79)
assert.equal(new Set(levels.map(l=>l.id)).size,156)
assert.equal(new Set(levels.flatMap(proofsFor).map(p=>p.key)).size,193)
assert.equal(new Set(nngLevels.map(l=>l.source)).size,79)
assert.equal(levels[79].id,'1.1')
assert.equal(levelOrdinal(levels[79]).number,1)
assert.equal(levelOrdinal(levels.at(-1)).number,77)
assert.equal(levelOrdinal(levelById('3.6/18')).number,74)
const expectedAutomation=new Map([['0.4/3','simp'],['0.4/4','simp'],['0.4/8','decide'],['0.4/9','decide']])
for(const [a,b] of [['0.1/3','0.1/4'],['0.1/5','0.1/6'],['0.3/4','0.3/5'],['0.4/3','0.4/4']]){
  const left=levelById(a),right=levelById(b)
  assert.equal(left.starter,right.starter)
  assert.notEqual(left.answer,right.answer)
  assert.notEqual(left.task,right.task)
  assert.notEqual(proofsFor(left)[0].key,proofsFor(right)[0].key)
}
const prior=[]
const countReferences=(key,section,result)=>{
  const scope=nngResources(section,prior)
  const visible=courseReferences(key,scope)
  if(result){
    assert.equal(scope.lookup(result),undefined,key+' must not recommend its own result')
    assert.equal(nngResources(section,[...prior, key.split('/proof/')[0]]).lookup(result)?.canonical,result)
  }
  for(const ref of forProof(key)){
    if(ref.local||ref.canonical===result)continue
    const included=visible.some(d=>d.canonical===ref.canonical||scope.lookup(ref.canonical)?.canonical===d.canonical)
    assert(included,key+' refers to unavailable '+ref.canonical)
  }
  return visible.length
}
const beforeNonzero=nngResources('0.8',['0.8/6'])
for(const name of ['Nat.mul_ne_zero','NNG.mul_ne_zero','mul_ne_zero'])assert.equal(beforeNonzero.lookup(name),undefined,name)
const afterNonzero=nngResources('0.1',['0.8/7'])
assert.equal(afterNonzero.lookup('mul_ne_zero')?.canonical,'NNG.mul_ne_zero')
assert.equal(afterNonzero.lookup('Nat.mul_ne_zero')?.canonical,'Nat.mul_ne_zero')
assert.notEqual(afterNonzero.lookup('Nat.mul_ne_zero').signature,afterNonzero.lookup('mul_ne_zero').signature)
const worker=new Worker(prepare())
const check=async(code,symbol)=>normalize(code,await worker.run({code,symbol,trace:true}))
try{
  let offset=0,branching=0,referenceCount=0
  for(const [i,lesson] of nngLessons.entries()){
    assert.equal(lesson.id,'0.'+(i+1))
    const unit=nngSection(lesson.id)
    assert(unit.reading.length>=3)
    const example=await check(lesson.example,lesson.symbol)
    assert.equal(example.status,'proved',lesson.id)
    assert(example.detail&&example.steps.length)
    if(lesson.id==='0.2')assert.equal(buildForest(example.steps)?.[0].next.length,2)
    assert(forProof(lesson.id+'/example').length)
    referenceCount+=countReferences(lesson.id+'/example',lesson.id)
    for(const [index,item] of targets[unit.world].entries()){
      const p=nngLevels[offset++]
      assert.equal(p.id,lesson.id+'/'+(index+1))
      assert.equal(p.block,index+1)
      assert.equal(p.kind,'nng')
      assert.equal(p.target,item.target)
      assert(p.source.endsWith('/'+nngRevision+'/Game/Levels/'+unit.world+'/'+item.file+'.lean'))
      assert.equal(levelOrdinal(p).number,offset)
      assert.equal(proofsFor(p).length,1)
      const [proof]=proofsFor(p)
      assert.equal(proof.automation,expectedAutomation.get(p.id))
      assert(explicitPractice(proof))
      assert(proof.task&&proof.hint)
      assert(proof.starter.endsWith(item.target+' := by\n  sorry'))
      if(p.id!=='0.9/10')assert.equal(proof.starter,'open NNG\nexample '+item.target+' := by\n  sorry')
      else assert.match(proof.starter,/^open NNG\nexample \(flt : ∀ x y z m : ℕ, 0 < x → 0 < y → 0 < z → 3 ≤ m → x \^ m \+ y \^ m ≠ z \^ m\)/)
      const shown=hintAnswer(proof)
      assert(!/\b(sorry|xyzzy|admit|axiom|unsafe|native_decide)\b/u.test(shown),p.id)
      const start=await check(proof.starter)
      const result=await check(shown)
      assert.equal(start.status,'incomplete',p.id)
      assert.equal(result.status,'proved',p.id+JSON.stringify(result.messages))
      assert.equal(result.statements.length,1,p.id)
      if(/\b(?:induction|cases) \w+(?: generalizing \w+)?\n/.test(proof.body)){
        const split=result.steps.find(s=>/^(?:induction|cases) /.test(s.tactic))
        assert.equal(split?.afterCount,2,p.id)
        assert(buildForest(result.steps),p.id)
        branching++
      }
      if(p.automation)assert.deepEqual(result.messages,[],p.id)
      assert.deepEqual(result.statements.map(x=>x.statement.lean),start.statements.map(x=>x.statement.lean))
      assert(result.steps.length&&!result.steps.some(step=>step.failed||step.placeholder),p.id)
      assert(!eligible(proof,proof.starter,start))
      assert(eligible(proof,shown,result),p.id)
      assert(!eligible(proof,'example : True := by\n  exact True.intro',result))
      assert(forProof(proof.key).length,proof.key)
      referenceCount+=countReferences(proof.key,lesson.id,nngResultsByLevel[p.id])
      prior.push(p.id)
      for(const word of ['simp','simp_add','decide','ring','omega','native_decide','grind','exact?','aesop','linarith','simp_all']){
        assert.equal(restrictedWord(proof,word),p.automation!==word,p.id+' '+word)
      }
      if(proof.automation)assert(formsIn(proof.body).includes(proof.automation))
    }
    console.log(lesson.id,unit.world,targets[unit.world].length,'verified in Lean')
  }
  assert.equal(branching,22)
  for(const [id,sample] of Object.entries(nngSyntax)){
    if(sample.code)assert.equal((await check(sample.code)).status,'proved',id)
  }
  for(const [,form] of nngSyntax.induction.forms){
    const code='example (n : ℕ) : 1 + n = Nat.succ n := by\n  '+form.replaceAll('\n','\n  ')
    assert.equal((await check(code)).status,'proved',form)
  }
  console.log('NNG Handbook reference coverage · 79 exercises and 9 examples · '+referenceCount+' available references')
  const [p]=proofsFor(levelById('0.1/8'))
  for(const t of ['decide','exact (by simp)','first | simp | rfl']){
    const code=p.starter.replace('sorry',t)
    const result=await check(code)
    assert.equal(result.status,'proved')
    assert(restriction(p,result),t)
    assert(!eligible(p,code,result))
  }
  const manual=p.answer+'\n  -- decide simp\n  /- ring -/'
  assert(eligible(p,manual,await check(manual)))
  const [fermat]=proofsFor(levelById('0.9/10'))
  for(const t of ['sorry','admit','xyzzy']){
    const code=fermat.starter.replace('sorry',t)
    const result=await check(code)
    assert.notEqual(result.status,'proved')
    assert(!eligible(fermat,code,result))
  }
  console.log('79 source-linked starters, checked hints, 9 examples, 4 automation exceptions and admission safeguards')
}finally{worker.close()}
