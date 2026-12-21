import assert from 'node:assert/strict'
import {nngLevels} from '../src/course/nng.ts'
import {tutorials,tutorialOutcome,tutorialFor} from '../src/course/nngTutorials.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'

const worker=new Worker(prepare())
const check=async(code)=>normalize(code,await worker.run({code,trace:false}))
const failures=[]
let checked=0
try{
  for(const t of tutorials){
    assert(nngLevels.some(l=>l.id===t.before))
    assert.equal(tutorialFor(t.before),t,t.before)
    const target=nngLevels.find(l=>l.id===t.before)
    for(const [i,d] of t.drills.entries()){
      const label=t.before+' #'+(i+1)+' '+t.title
      try{
        assert.equal((d.starter.match(/\bsorry\b/g)??[]).length,1,'Use one editable gap')
        assert(!d.solution.includes('sorry'))
        assert.notEqual(d.starter.split(' := by')[0].replace(/^open NNG\n/,''),target.starter.split(' := by')[0].replace(/^open NNG\n/,''),'Separate practice problem')
        const start=await check(d.starter)
        assert.equal(start.status,'incomplete',d.starter+' '+JSON.stringify(start.messages))
        assert.equal(tutorialOutcome(d,d.starter,start),'incomplete')
        const solved=await check(d.solution)
        assert.equal(solved.status,'proved',d.solution+' '+JSON.stringify(solved.messages))
        assert.equal(tutorialOutcome(d,d.solution,solved),'complete',d.solution+' '+solved.keywords.map(k=>k.word).join(' '))
        assert.equal(tutorialOutcome(d,d.solution+'\nexample : True := by\n  exact True.intro',await check(d.solution+'\nexample : True := by\n  exact True.intro')),'statement')
        checked++
      }catch(e){failures.push(label);console.error(label,e.message)}
    }
  }
  assert.deepEqual(failures,[])
  let variants=0
  const proof=async(id,body,outcome)=>{
    const d=tutorialFor(id).drills.at(-1)
    const code=d.header+'  '+body.replaceAll('\n','\n  ')
    const data=await check(code)
    assert.equal(data.status,'proved',code+' '+JSON.stringify(data.messages))
    variants++
    const actual=tutorialOutcome(d,code,data)
    if(actual!==outcome)failures.push({id,body,actual,expected:outcome})
  }
  await proof('0.1/1','simp -- rfl','method')
  await proof('0.1/1','rfl -- I did it','complete')
  await proof('0.1/2','rw [← same]','method')
  await proof('0.1/2','rw[same] -- ←','complete')
  await proof('0.1/3','rfl','method')
  await proof('0.1/3','rw [NNG.three_eq_succ_two]','method')
  await proof('0.1/3','rw[NNG.three_eq_succ_two, NNG.two_eq_succ_one]','complete')
  await proof('0.1/4','rw [NNG.two_eq_succ_one]','method')
  await proof('0.1/4','rw [<- NNG.two_eq_succ_one]','complete')
  await proof('0.1/6','rw [Nat.add_zero u, Nat.add_zero v]','method')
  await proof('0.1/6','rw [Nat.add_zero v, Nat.add_zero u]','complete')
  await proof('0.1/7','rw [← Nat.add_succ]','method')
  await proof('0.2/1','exact Nat.zero_add _','method')
  await proof('0.2/1','induction t\ncase zero => rfl\ncase succ j h => rw [Nat.add_succ, Nat.zero_add]','method')
  await proof('0.2/1','induction t\ncase zero => rfl\ncase succ j h => rw [Nat.add_succ, h]','complete')
  await proof('0.2/3','rw [Nat.zero_add, Nat.add_zero]','method')
  await proof('0.3/11','have h1 := Nat.succ.inj h\nexact congrArg Nat.pred h1','method')
  await proof('0.5/4','have e := h\nexact e','method')
  await proof('0.6/1','apply Nat.le.intro (k := 4)\nrfl','complete')
  await proof('0.8/3','exact ⟨t, rfl⟩','complete')
  await proof('0.8/3','exact ⟨t, Eq.refl _⟩','complete')
  await proof('0.9/8','rw [pow_succ (a^m), ih]','complete')
  await proof('0.8/3','exact Exists.intro t rfl -- ⟨t, rfl⟩','method')
  await proof('0.1/2','rw [same.symm]','method')
  await proof('0.1/2','rw [Eq.symm same]','method')
  await proof('0.1/2','rw [ (same) ]','complete')
  await proof('0.2/3','rw [ (leftZero), Nat.add_zero m ]','complete')
  await proof('0.2/4','rw [Nat.add_succ, Nat.add_succ]','method')
  await proof('0.2/4','rw [Nat.add_succ b, Nat.add_succ]','method')
  await proof('0.2/4','rw [Nat.add_succ (b), (Nat.add_succ a)]','complete')
  await proof('0.2/4','rw [Nat.add_succ b k, Nat.add_succ a (b + k)]','complete')
  await proof('0.3/4','change t + 1 = 6 at h\nexact Nat.succ.inj h','method')
  await proof('0.3/4','change t.succ = 6 at h\nexact Nat.succ.inj h','method')
  await proof('0.3/4','change t.succ = Nat.succ 5 at h\nexact Nat.succ.inj h','complete')
  await proof('0.3/5','have smaller := congrArg id e\nexact Nat.succ.inj e','method')
  await proof('0.3/5','have claim := congrArg (Nat.pred) e\nexact claim','complete')
  await proof('0.5/3','apply cancel\nexact e','method')
  await proof('0.5/3','apply (cancel (m:=2))\nexact e','complete')
  await proof('0.6/1','apply Nat.le.intro\nrfl','method')
  await proof('0.6/4','rcases Nat.le.dest h with ⟨d, hd⟩\napply Nat.le.intro\nexact hd','method')
  await proof('0.6/4','rcases Nat.le.dest h with ⟨n, proof⟩\napply Nat.le.intro (k := n)\nexact proof','complete')
  await proof('0.8/9','have flip : v = u := by\n  exact h.symm\nexact congrArg Nat.succ flip','method')
  await proof('0.8/9','have back (a b : ℕ) (p : a = b) : b = a := by\n  exact p.symm\nexact congrArg Nat.succ (back u v h)','complete')
  await proof('0.9/4','induction n\ncase zero => rw [pow_zero, pow_zero]\ncase succ k ih => rw [pow_succ, pow_succ, e]','method')
  await proof('0.9/4','induction n\ncase zero => rw [pow_zero, pow_zero]\ncase succ j step => rw [pow_succ, pow_succ, (step), e]','complete')
  await proof('0.2/3','rw [ (/- given -/ leftZero), Nat.add_zero ]','complete')
  await proof('0.2/4','rw [Nat.add_succ /- inner -/ b, Nat.add_succ a]','complete')
  await proof('0.3/5','have p := congrArg Nat.pred e\nexact Nat.succ.inj e -- p','method')
  await proof('0.3/5','have unused := e\nexact congrArg Nat.pred e','method')
  await proof('0.3/5','have t₁ := congrArg Nat.pred e\nexact (t₁)','complete')
  await proof('0.5/3','apply cancel /- (m := 2) -/\nexact e','method')
  await proof('0.5/3','apply cancel (m /- sum -/ := 2)\nexact e','complete')
  await proof('0.6/1','apply Nat.le.intro (k:=4)\nrfl','complete')
  await proof('0.8/9','have flip (x y : ℕ) (e : x = y) : y = x := by\n  exact e.symm\nexact congrArg Nat.succ h.symm -- flip u v h','method')
  await proof('0.8/3','exact Exists.intro t rfl /- outer /- inner -/ ⟨t, rfl⟩ -/','method')
  await proof('0.2/5','rw [swap q, ← group]','method')
  await proof('0.2/5','rw [swap (q) /- pick both -/ r, ← group]','complete')
  await proof('0.2/5','rw [Nat.add_comm q r, ← group]','method')
  assert.deepEqual(failures,[])
  console.log(tutorials.length+' tutorials · '+checked+' separate Lean starters, completions and statement checks · '+variants+' method variants')
}finally{worker.close()}
