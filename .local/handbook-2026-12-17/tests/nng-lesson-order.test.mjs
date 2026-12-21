import assert from 'node:assert/strict'
import test from 'node:test'
import {nngLevels,nngLessons} from '../src/course/nng.ts'
import {tutorialFor,tutorials} from '../src/course/nngTutorials.ts'
import {syntax} from '../src/course/syntax.ts'
import {formsIn} from '../src/course/recognize.ts'

test('A qualified theorem is not an extra tactic, while a later intro remains visible',()=>{
  assert.deepEqual(formsIn('apply Nat.le.intro (k := 4)\nrfl'),['apply','rfl'])
  assert.deepEqual(formsIn('exact And.intro hp hq'),['exact'])
  assert.deepEqual(formsIn('apply And.intro\n· intro h\n  exact h.symm'),['apply','bullet','intro','exact','symm'])
  assert.deepEqual(formsIn('rw [h] /- one /- two -/ exact ⟨a, b⟩ -/ -- apply g\nrfl'),['rw','rfl'])
  assert.deepEqual(formsIn('exact h /- " -- inner /- · -/ ⟨x,y⟩ -/'),['exact'])
})

test('Section examples use only the opening tutorial and earlier skills',()=>{
  const available=new Set(),jumps=[]
  for(const unit of nngLessons){
    const first=tutorialFor(unit.id+'/1')
    for(const d of first.drills)for(const form of formsIn(d.solution))available.add(form)
    for(const form of formsIn(unit.example))if(!available.has(form))jumps.push(unit.id+' '+form)
    for(const l of nngLevels.filter(l=>l.section===unit.id))for(const f of formsIn(l.solution))available.add(f)
  }
  assert.deepEqual(jumps,[])
  assert.match(nngLessons[8].example,/pow_zero/)
  assert.doesNotMatch(syntax.rfl.code,/Nat\.add_zero/)
  assert.doesNotMatch(syntax.rfl.code,/Nat\.add_zero/)
})

test('NNG 13 teaches how to select a pair before requiring two positional arguments',()=>{
  const t=tutorialFor('0.2/5')
  assert.match(t.idea,/∀.*for (every|all)/i)
  assert.match(t.idea,/space/i)
  assert.match(t.sample,/swap b c/)
  assert.match(t.drills.at(-1).solution,/swap q r, ← group/)
  assert.match(t.drills.at(-1).takeaway,/two (inputs|arguments)/i)
})

test('Early illustrations avoid later arithmetic rules and unexplained abstract notation',()=>{
  assert.doesNotMatch(syntax.simp.code+syntax.simp.explanation,/mul_one/)
  assert.match(syntax.rcases.code,/Nat.le.dest/)
  assert.match(syntax.pair.code,/∃/)
  for(const id of ['left','right','alternatives','orIntro','infer','sequence','iff','by_cases','by_contra']){
    assert.doesNotMatch(syntax[id].code+syntax[id].explanation,/\bProp\b|~calc~|∧|¬/,id)
  }
})

test('A first-use demonstration never depends on a tactic from a later NNG exercise',()=>{
  const learned=new Set(),jumps=[]
  for(const level of nngLevels){
    const current=formsIn('by\n'+level.solution)
    const available=new Set([...learned,...current])
    for(const form of current){
      if(learned.has(form))continue
      const later=formsIn(syntax[form].code).filter(k=>!available.has(k))
      if(later.length)jumps.push([level.id,form,later])
      learned.add(form)
    }
  }
  assert.deepEqual(jumps,[])
})

test('First proofs gives a new hands-on task for each action, including the repeated statements',()=>{
  const first=nngLevels.slice(0,8)
  for(const level of first)assert.equal(tutorialFor(level.id)?.before,level.id,level.id)
  const topics=first.map(l=>tutorialFor(l.id))
  assert.equal(new Set(topics).size,8)
  for(const [i,t] of topics.entries()){
    const text=[t.tip,t.idea,t.sample,...t.drills.map(d=>d.prompt)].join(' ')
    assert.match(text,[/sorry/,/rw \[.*\]/,/Nat\.succ/,/\\l.*Space/,/Nat\.add_zero/,/Nat\.add_zero [a-z]/,/Nat\.add_succ/,/both|every/][i])
    assert.equal(t.choices.filter(c=>c.correct).length,1)
    assert(t.choices.every(c=>c.reason.length>18))
    assert(t.drills.every(d=>d.starter.includes('sorry')&&d.solution!==first[i].answer))
  }
  assert.match(tutorialFor('0.1/3').drills.at(-1).solution,/rw \[[^\]]+,/)
  assert.match(tutorialFor('0.1/4').drills.at(-1).solution,/rw \[← /)
})

test('Induction gets separate work on branches and the smaller case before a full proof',()=>{
  const induction=tutorials.find(t=>t.before==='0.2/1')
  assert(induction?.drills.length>=3)
  assert.match(induction.drills[0].starter,/case zero => sorry/)
  assert.match(induction.drills[1].starter,/case succ.*=> sorry/)
  assert.match(induction.drills.at(-1).solution,/induction .*case zero.*case succ.*ih.*rw .*ih/s)
  assert.doesNotMatch(induction.drills.at(-1).starter,/case|induction/)
})

test('The first three sections teach each new proof move before independent work',()=>{
  const taught=new Set(),missing=[]
  const topics=new Map()
  for(const level of nngLevels.slice(0,24)){
    const t=tutorialFor(level.id)
    if(!t||t.before!==level.id){missing.push(level.id);continue}
    assert.equal(t.choices.filter(c=>c.correct).length,1)
    assert(t.choices.length>=2)
    const forms=new Set(t.drills.flatMap(d=>formsIn(d.solution)))
    const required=formsIn('by\n'+level.solution)
    for(const form of required)if(!taught.has(form)&&!forms.has(form))missing.push(level.id+' '+form)
    for(const form of forms)taught.add(form)
    topics.set(level.id,[t.tip,t.idea,t.sample,...t.drills.flatMap(d=>[d.prompt,d.clue])].join(' '))
  }
  assert.deepEqual(missing,[])
  for(const [id,pattern] of Object.entries({
    '0.2/2':/induct.*second/i,'0.2/3':/earlier|earned/i,'0.2/4':/parenthes/i,
    '0.2/5':/swap/i,'0.3/1':/exact /,'0.3/2':/ at h/,'0.3/3':/apply /,
    '0.3/4':/Nat\.succ\.inj/,'0.3/5':/congrArg/,'0.3/6':/intro /,
    '0.3/7':/Nat\.succ\.inj/,'0.3/8':/False/,'0.3/9':/cases /,
    '0.3/10':/Ne\.symm/,'0.3/11':/have /
  }))assert.match(topics.get(id),pattern,id)
})

test('Every NNG exercise has a tutorial in reach, with hands-on coverage at or before each new syntax form',()=>{
  const errors=[],covered=new Set(),origins=new Set()
  for(const [i,l] of nngLevels.entries()){
    const tutorial=tutorialFor(l.id)
    if(!tutorial){errors.push('No tutorial for '+l.id);continue}
    const anchor=nngLevels.findIndex(n=>n.id===tutorial.before)
    assert(anchor>=0&&anchor<=i,'Do not teach from a future level')
    if(anchor===i){
      origins.add(tutorial)
      for(const drill of tutorial.drills)for(const form of formsIn(drill.solution))covered.add(form)
      assert(tutorial.drills.length>0)
      assert(tutorial.choices.length>1)
      assert(tutorial.choices.every(c=>c.reason.length>18))
      assert.equal(tutorial.choices.filter(c=>c.correct).length,1)
      assert.equal(new Set(tutorial.choices.map(c=>c.answer)).size,tutorial.choices.length)
    }
    for(const form of formsIn('by\n'+l.solution))if(!covered.has(form))errors.push(l.id+' '+form)
  }
  assert.deepEqual(errors,[])
  assert.deepEqual([...origins],tutorials)
  assert.equal(new Set(tutorials.map(t=>t.before.split('/')[0])).size,9)
  assert.match(tutorialFor('0.9/10').idea,/assumption|given/)
  assert.match(tutorialFor('0.6/4').tip,/gap/i)
  assert.match(tutorialFor('0.4/3').tip,/simp only/)
  assert.match(tutorialFor('0.7/1').tip,/product|multipli/)
  assert.match(tutorialFor('0.8/8').tip,/by_cases/)
})
