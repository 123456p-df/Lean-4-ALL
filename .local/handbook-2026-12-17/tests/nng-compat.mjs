import assert from 'node:assert/strict'
import {targets} from '../src/course/nngTargets.generated.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'
import {findItems,findTopics,forProof,library} from '../src/course/handbook.ts'
import {nngEntries} from '../src/course/handbook.generated.ts'
import {levelById} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {eligible,restrictedWord} from '../src/course/practiceRules.ts'

const names=[...new Set(Object.values(targets).flat().map(item=>item.name).filter(Boolean))]
const extra=['succ','zero','one','pred','is_zero','ofNat','toNat','one_eq_succ_zero',
  'two_eq_succ_one','three_eq_succ_two','four_eq_succ_three','pred_succ','is_zero_zero',
  'is_zero_succ','succ_inj','zero_ne_succ','zero_ne_one','one_ne_zero','le_one','le_two',
  'add_left_eq_self','add_right_eq_self','add_left_eq_zero','add_right_eq_zero',
  'MyNat.ofNat','MyNat.toNat']
const worker=new Worker(prepare())
const check=async(code,symbol='')=>normalize(code,await worker.run({code,symbol,trace:false}))
try{
  const inventory='open NNG\n'+[...new Set([...names,...extra])].map(name=>`#check ${name.startsWith('MyNat.')?name:'NNG.'+name}`).join('\n')
  const listed=await check(inventory)
  assert.deepEqual(listed.messages.filter(m=>m.severity==='error'),[],JSON.stringify(listed.messages))

  const lookup=await check('open NNG\n#check one_eq_succ_zero','one_eq_succ_zero')
  assert.equal(lookup.status,'checked')
  assert.equal(lookup.detail?.canonical,'NNG.one_eq_succ_zero')
  assert.equal(lookup.detail?.signature,'1 = Nat.succ 0')
  assert.equal((await check('open NNG','NNG.succ')).detail?.canonical,'Nat.succ')

  const examples=[
    ['open NNG\nexample : (2 : ℕ) = succ (succ zero) := by\n  rw [two_eq_succ_one, one_eq_succ_zero]','numeral rewrites'],
    ['open NNG\nexample (a b n : ℕ) (h : a + n = b + n) : a = b := by\n  exact add_right_cancel h','additive cancellation'],
    ['open NNG\nexample (P Q : Prop) (hp : P) (hq : Q) : Q ∧ P := by\n  tauto','propositional logic'],
    ['open NNG\nexample (a b c d e f g h : ℕ) : (d + f) + (h + (a + c)) + (g + e + b) = a + b + c + d + e + f + g + h := by\n  simp_add','simp_add'],
    ['open NNG\nexample : pred 0 = 37 := rfl\nexample : pred (succ 4) = 4 := rfl\nexample : is_zero 0 = True := rfl\nexample : is_zero 4 = False := rfl\nexample : toNat (ofNat 17) = 17 := rfl\nexample : MyNat.toNat (MyNat.ofNat 17) = 17 := rfl','NNG definitions on standard Nat']
  ]
  for(const [code,label] of examples){
    const data=await check(code)
    assert.equal(data.status,'proved',label+JSON.stringify(data.messages))
  }
  for(const [id,tactic] of [['0.4/4','simp_add'],['0.3/6','tauto']]){
    const [proof]=proofsFor(levelById(id))
    const code=proof.starter.replace('sorry',tactic)
    const data=await check(code)
    assert.equal(data.status,'proved',id+' '+tactic)
    assert(restrictedWord(proof,tactic),id+' '+tactic+' must remain restricted')
    assert(!eligible(proof,code,data),id+' '+tactic+' must not earn credit')
  }
  const available=library(forProof('1.1/proof/1'))
  for(const name of ['one_eq_succ_zero','two_eq_succ_one','three_eq_succ_two','four_eq_succ_three','pred','is_zero','add_right_cancel','pow_pow','add_sq']){
    assert(findItems(available,name).some(item=>item.name===name),`Handbook index omits ${name}`)
  }
  assert(nngEntries.some(item=>item.name==='MyNat.ofNat'&&/ℕ → ℕ/.test(item.signature)))
  assert(nngEntries.some(item=>item.name==='MyNat.toNat'&&/ℕ → ℕ/.test(item.signature)))
  for(const name of ['tauto','simp_add']){
    assert(findTopics(name).some(topic=>topic.id===name),`${name} must be indexed as syntax`)
    assert(!nngEntries.some(item=>item.name===name),`${name} is a tactic, not a declaration`)
  }
  console.log('NNG compatibility ·',names.length,'named world theorems · definitions, numeral rewrites, cancellation, tauto and simp_add')
}finally{worker.close()}
