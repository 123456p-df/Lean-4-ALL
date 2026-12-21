import test from 'node:test'
import assert from 'node:assert/strict'
import {levels,levelById} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {formsIn} from '../src/course/recognize.ts'
import {syntax} from '../src/course/syntax.ts'
import {syntaxSteps} from '../src/course/syntax-steps.generated.ts'

const formsFor=(level,index=0)=>formsIn(proofsFor(levelById(level))[index].body)

test('All 193 target proofs have previews and every illustrated form occurs in this course',()=>{
  const targets=levels.flatMap(proofsFor)
  assert.equal(targets.filter(p=>p.kind!=='nng').length,114)
  assert.equal(targets.filter(p=>p.kind==='nng').length,79)
  assert.equal(targets.length,193)
  const inventory=new Set()
  for(const p of targets) {
    const forms=formsIn(p.body)
    assert.ok(forms.length,p.key)
    assert.deepEqual([...new Set(forms)],forms,p.key)
    for(const id of forms) {
      inventory.add(id)
      assert.ok(Object.hasOwn(syntax,id),id)
      assert.ok(syntax[id].code.startsWith('example '))
      assert.ok(syntax[id].explanation.length>40,id)
      const step=syntaxSteps[id]
      assert.ok(step.before.length&&!step.placeholder&&!step.failed&&!step.truncated,id)
      assert.ok(syntax[id].code.includes(step.tactic),id)
    }
  }
  // These tactics are taught and runnable in Chapter 0, but stay ineligible
  // for credit under the established explicit-practice rules.
  for(const id of ['simp_add','tauto']){
    inventory.add(id)
    assert(syntax[id].code.includes(syntaxSteps[id].tactic),id)
    assert(syntaxSteps[id].before.length&&!syntaxSteps[id].placeholder&&!syntaxSteps[id].failed,id)
  }
  assert.deepEqual([...inventory].sort(),Object.keys(syntax).sort())
  assert.equal(new Set(targets.filter(p=>p.kind!=='nng').flatMap(p=>formsIn(p.body))).size,50)
  assert.equal(inventory.size,56)
  assert.deepEqual(formsFor('3.1/44'),['fun'])
  assert.deepEqual(formsFor('2.1/10'),['by','rw'])
  assert.deepEqual(formsFor('2.1/10',1),['by','rw','reverse'])
  assert.deepEqual(formsFor('3.4/30'),['by','rw','use','norm_num'])
  assert.deepEqual(formsFor('3.4/26'),['have','by','linarith'])
  assert(!formsFor('3.4/26',1).includes('linarith'))
})
test('Case patterns distinguish alternatives, absolute values and ordinary proof terms',()=>{
  assert(!formsFor('3.6/18').includes('alternatives'))
  assert.deepEqual(formsIn('rcases cs (ε / |c|) h with ⟨N, hn⟩'),['rcases'])
  assert.deepEqual(formsIn('rcases ⟨x, rfl⟩ with ⟨n, eq⟩; exact ⟨n, rfl⟩'),['rcases','pair','rfl','sequence','exact'])
  assert.deepEqual(formsIn('rintro ⟨rfl, rfl⟩'),['rintro','subst'])
  assert.deepEqual(formsIn('rintro (h | h)'),['rintro','alternatives'])
  assert.deepEqual(formsFor('3.5/22'),['by','rcases','subst','alternatives','all','linarith'])
})
test('Only the leading calc underscore repeats a previous right side',()=>{
  assert.deepEqual(formsIn('calc\n  i ≤ j := p\n  _ ≤ k := q'),['calc'])
  assert.deepEqual(formsIn('calc\n  i ≤ j := p\n  _ ≤ k := f _ _'),['calc','infer'])
  for(const id of ['3.1/14','3.6/15','3.6/18','3.6/20'])assert(formsFor(id).includes('infer'),id)
})
test('Reference tokens retain first-use order and ignore comments, strings and prefixes',()=>{
  assert.deepEqual(formsIn('by -- apply simp [← h]\n  /- ring\n    intro -/ rw [a]; rw [← b]'),['by','rw','sequence','reverse'])
  assert.deepEqual(formsIn('exact fun _x ↦ "simp" -- rcases h with x | y'),['exact','fun'])
  assert.deepEqual(formsIn('exact Or.inl (e.mpr h.2)'),['exact','orIntro','iff','project'])
  assert.deepEqual(formsIn('by_cases h : A\n· exact h\n· exact h'),['by_cases','bullet','exact'])
  assert.deepEqual(formsIn('simp only [foo_bar, symm_lemma, intro2, h_1, ring_nf]'),['simp','only'])
})
