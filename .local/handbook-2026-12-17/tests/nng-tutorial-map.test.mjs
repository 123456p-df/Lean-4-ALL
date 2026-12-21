import test from 'node:test'
import assert from 'node:assert/strict'
import {nngLevels} from '../src/course/nng.ts'
import {nngResultsByLevel} from '../src/course/handbook.generated.ts'
import {nngResources} from '../src/course/nngResources.ts'
import {prerequisiteLevels,tutorialFor,tutorialForSyntax,tutorials} from '../src/course/nngTutorials.ts'
import {formsIn} from '../src/course/recognize.ts'

test('Every referenced rule is given or comes from a linked, strictly earlier proof',()=>{
  for(const [index,l] of nngLevels.entries()){
    const needed=prerequisiteLevels(l.id)
    assert(needed.every(n=>nngLevels.indexOf(n)<index),'No future levels for '+l.id)
    assert.equal(new Set(needed).size,needed.length)
    const resources=nngResources(l.section,needed.map(n=>n.id))
    for(const ref of l.refs.split(' '))assert(resources.lookup(ref),l.id+' '+ref)
    for(const n of needed){
      const without=nngResources(l.section,needed.filter(k=>k!==n).map(n=>n.id))
      assert(l.refs.split(' ').some(r=>!without.lookup(r)),'Unneeded dependency '+n.id+' in '+l.id)
    }
  }
  assert.deepEqual(prerequisiteLevels('0.2/3').map(n=>n.id),['0.2/1','0.2/2'])
  assert.deepEqual(prerequisiteLevels('0.1/1'),[])
})

test('Revisited tutorials are chosen for a specific skill, including earlier chapters',()=>{
  assert.equal(tutorialFor('0.4/5').before,'0.3/5')
  assert.equal(tutorialFor('0.4/6').before,'0.3/9')
  assert.equal(tutorialFor('0.6/9').before,'0.6/4')
  assert.equal(tutorialFor('0.7/6').before,'0.7/1')
  assert.equal(tutorialFor('0.9/5').before,'0.9/2')
  assert.equal(tutorialFor('0.10/1'),undefined)
  assert.equal(tutorialFor('0.1/9'),undefined)
})

test('First-encounter syntax cards open a tutorial that practices that move',()=>{
  for(const form of ['by','rfl','rw','reverse','induction','exact','at','apply','change','have',
    'intro','cases','symm','repeat','simp','only','decide','rcases','right','alternatives',
    'left','orIntro','infer','sequence','iff','pair','by_cases','by_contra']){
    const t=tutorialForSyntax(form)
    assert(t,form)
    assert(t.drills.some(d=>formsIn(d.solution).includes(form)),form+' must practice the requested move')
  }
  assert.equal(tutorialForSyntax('induction')?.before,'0.2/1')
  assert.equal(tutorialForSyntax('rw')?.before,'0.1/2')
})

test('Every tutorial stands alone without naming any result still to be earned',()=>{
  const results=Object.values(nngResultsByLevel)
  for(const t of tutorials){
    const code=t.drills.map(d=>d.solution).join('\n')
    for(const name of results)assert(!code.includes(name),t.before+' depends on '+name)
    for(const m of code.matchAll(/\b(?:Nat|NNG)\.[a-zA-Z0-9_.]+/g)){
      assert(nngResources(t.before.split('/')[0],[]).lookup(m[0]),t.before+' '+m[0])
    }
  }
})
