import assert from 'node:assert/strict'
import { Worker } from '../server/worker.mjs'
import { prepare } from '../server/runtime.mjs'
import { normalize } from '../server/normalize.mjs'

const worker = new Worker(prepare())
const check = async (code, symbol, trace = true) => {
  const start = performance.now()
  const result = normalize(code, await worker.run({ code, symbol, trace }))
  console.log(result.status, Math.round(performance.now() - start) + 'ms', result.steps.map(s => s.tactic).join(' → '))
  return result
}
try {
  const conjunction = `example (P Q : Prop) (hp : P) (hq : Q) : P ∧ Q := by
  constructor
  · exact hp
  · exact hq`
  const a = await check(conjunction)
  assert.equal(a.status, 'proved')
  assert.deepEqual(a.steps.map(s => s.tactic), ['constructor', 'exact hp', 'exact hq'])
  assert.deepEqual(a.steps[0].after.map(g => g.target.lean), ['P', 'Q'])
  assert.deepEqual(a.steps[0].links, a.steps.slice(1).map(s => [a.steps[0].before[0].id, s.before[0].id]))
  assert(a.steps.slice(1).every(s => s.after.length === 0))
  const bad = await check(conjunction.replace('exact hp', 'exact hq'))
  assert.equal(bad.status, 'error')
  assert(bad.messages.some(m => /Type mismatch/i.test(m.text)))
  assert.equal((await check(conjunction.replace('exact hp', 'sorry'))).status, 'incomplete')
  const simp = 'example (x y : ℝ) : 0 + (x * 1) + (0 * y) + 0 = x := by\n  simp'
  const b = await check(simp)
  assert.equal(b.status, 'proved')
  assert.equal(b.steps[0].after.length, 0)
  assert(b.steps[0].rewrites.some(r => r.rule === 'mul_one'))
  console.log(b.steps[0].rewrites)
  assert.equal((await check(simp, '', false)).steps[0].rewrites.length, 0)
  const limit = `def ConvergesTo (s : ℕ → ℝ) (a : ℝ) :=
  ∀ ε > 0, ∃ N, ∀ n ≥ N, |s n - a| < ε

example {s t : ℕ → ℝ} {a : ℝ} (cs : ConvergesTo s a)
    (ct : ConvergesTo t 0) : ConvergesTo (fun n ↦ s n * t n) 0 := by
  intro ε εpos
  dsimp
  sorry`
  for (const op of ['<', '≤']) {
    const c = await check(limit.replace('< ε', op + ' ε'), 'ConvergesTo')
    assert.equal(c.status, 'incomplete')
    const defs = c.terms.filter(t => t.symbol === 'ConvergesTo' && t.proposition)
      .map(t => t.formula.tree.expanded)
    assert.equal(defs.length, 3)
    assert(defs.every(d => d.lean.endsWith(op + ' ε')))
    assert.match(defs[0].lean, /s n - a/)
    assert.match(defs[1].lean, /t n - 0/)
    assert.match(defs[2].lean, /s n \* t n/)
    assert.match(JSON.stringify(defs[2].tree), /HMul.hMul/)
    console.log(defs.map(d => d.lean))
  }
  const d = await check('example (a b c : ℝ) (hab : a ≤ b) (hbc : b ≤ c) : a ≤ c := by\n  apply le_trans hab\n  exact hbc', 'le_trans')
  assert.equal(d.status, 'proved')
  assert.equal(d.detail.name, 'le_trans')
  assert.deepEqual(d.detail.premises.map(x => x.lean), ['a ≤ b', 'b ≤ c'])
  assert.equal(d.detail.conclusion.lean, 'a ≤ c')
  console.log(d.detail.signature)
  console.log('Lean probe passed.')
} finally { worker.close() }
