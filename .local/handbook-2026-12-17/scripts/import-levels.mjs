import assert from 'node:assert/strict'
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {snippet} from '../src/course/context.ts'
import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'

const kind = /^(example|theorem)\b/u
const comments = /--[^\n]*/gu
const hole = /\bsorry\b/gu
const marker = '-- Textbook excerpt\n'

// Pinned reader block numbers. The introductory placeholders in 1.2 and
// 3.1.6/8/11 are teaching examples. The complete 3.1 exercise is block 14.
const slots = {
  '2.1': {10:'Reorder products',14:'Choose a rewrite',18:'Rewrite with a hypothesis',33:'Complete a calculation',35:'Expand two sums',37:'Difference of squares'},
  '2.2': {19:'Cancel an additive inverse',21:'Cancel addition',29:'Multiply by zero on the left',31:'Negatives and multiplication',38:'Subtract a value from itself',41:'Two in any ring',47:'Inverses in a group'},
  '2.3': {11:'Chain mixed inequalities',26:'Exponentials and inequalities',36:'Subtract an exponential',44:'Bound an absolute product'},
  '2.4': {14:'Maximum and minimum',18:'Minimum after adding a constant',23:'Difference of absolute values',28:'Combine divisibility facts',32:'Symmetry of the GCD'},
  '2.5': {20:'Meet and join from their bounds',23:'Absorption laws',28:'Distributive lattice inequalities',34:'Inequalities in ordered rings',38:'Distances are nonnegative'},
  '3.1': {14:'Bound a product with a universal statement',22:'Bounds on sums and products',37:'Compose monotone functions',39:'Even and odd functions',44:'Transitivity of subsets',46:'Raise an upper bound',48:'Injectivity of multiplication',50:'Compose injective functions'},
  '3.2': {17:'Existence of bounds on a sum and a difference',38:'Witnesses for divisibility',42:'Surjectivity of multiplication',48:'Compose surjective functions'},
  '3.3': {8:'Show a function has no bound',12:'Use monotonicity and inequalities',14:'Refute universal statements',17:'Arbitrarily small positive bounds',19:'Negate quantified statements',23:'Double negation and contradiction',25:'A function with no upper bound',29:'Witness that a function is not monotone'},
  '3.4': {13:'Divisibility and inequality together',24:'Characterize a strict comparison',26:'When a sum of squares is zero',30:'Characterize failure of monotonicity',32:'Antisymmetry of strict comparison',34:'Strict comparison in a preorder'},
  '3.5': {14:'Prove the triangle inequality',16:'Split absolute-value bounds',22:'Unpack alternatives and witnesses',24:'Factor equations over the reals',27:'Factor equations in a domain',34:'Rewrite implication as a disjunction'},
  '3.6': {15:'Add convergent sequences',18:'Scale a convergent sequence',20:'A convergent sequence is eventually bounded',23:'Multiply by a sequence that tends to zero',27:'A sequence has only one limit'}
}
const overrides = {
  '2.1/33/0': `\n  calc
    (a + b) * (a + b) = a * a + b * a + (a * b + b * b) := by
      rw [mul_add, add_mul, add_mul]
    _ = a * a + (b * a + a * b) + b * b := by ac_rfl
    _ = a * a + 2 * (a * b) + b * b := by rw [mul_comm b a, two_mul]`,
  '2.1/35/0': ` by
  calc
    (a + b) * (c + d) = (a * c + a * d) + (b * c + b * d) := by
      rw [add_mul, mul_add, mul_add]
    _ = a * c + a * d + b * c + b * d := by rw [← add_assoc]`,
  '2.1/37/0': ` by
  rw [pow_two, pow_two, mul_sub, add_mul, add_mul, mul_comm b a]
  rw [← sub_sub, add_sub_cancel_right]`,
  '2.3/44/0': ` by
  apply abs_le'.mpr
  constructor
  · nlinarith [sq_nonneg (a - b)]
  · nlinarith [sq_nonneg (a + b)]`,
  '2.5/34/0': ' by\n  simpa [sub_eq_add_neg] using add_le_add_right h (-a)',
  '2.5/34/1': ' by\n  simpa using add_le_add_right h a',
  '2.5/34/2': ` by
  have hd : 0 ≤ b - a := sub_nonneg.mpr h
  have hm : 0 ≤ (b - a) * c := mul_nonneg hd h'
  rw [sub_mul] at hm
  exact sub_nonneg.mp hm`,
  '3.3/19/2': ` by
  classical
  by_contra nh
  apply h
  intro x
  by_contra npx
  exact nh ⟨x, npx⟩`
}

const fingerprint = s => s.replace(comments,'').replace(/\s+/gu,'').replaceAll('=>','↦')
const compatible = s => fingerprint(s).replace(/[()]/gu,'')
const lookup = (list, head) => list.find(d => fingerprint(d.head) === fingerprint(head)) ??
  list.find(d => compatible(d.head) === compatible(head))

function declarations(code) {
  return code.split(/^(?=example\b|theorem\b|lemma\b|def\b|noncomputable\b|section\b|namespace\b|end\b|open\b|variable\b|#|\/-)/mu)
    .map(text => {
      const delimiter=text.indexOf(':=')
      return delimiter<0?{text}:{text,head:text.slice(0,delimiter),body:text.slice(delimiter+2)}
    })
}

function solutionBody(id, body) {
  if(id!=='3.6/27')return body
  return body.replace(/(  have : \|a - b\| < \|a - b\|)\n(  calc[\s\S]*?)\n\n  exact/u,
    (_, statement, calc)=>statement+' := by\n'+calc.replace(/^/gmu,'  ')+'\n  exact')
}
function prerequisites(id, examples) {
  if(id!=='2.5/28')return ''
  const facts=['absorb1','absorb2'].map(name=>{
    const found=examples.find(d=>d.head.startsWith('theorem '+name+' '))
    assert(found,'Missing '+name+' in the preceding solutions')
    return found.text.trim()
  })
  return '-- Earlier absorption laws\nsection\nvariable {α : Type*} [Lattice α] (x y : α)\n\n'+
    facts.join('\n\n')+'\nend\n\n'
}

const root=resolve(process.argv[2] || '../upstream/mil430')
assert.equal(readFileSync(join(root,'lean-toolchain'),'utf8').trim(),'leanprover/lean4:v4.30.0')
const chapters=readdirSync(join(root,'MIL')).filter(x=>/^C0/u.test(x))
const worker=new Worker(prepare())
const catalogue=[]
let failures=0
try {
  for (const [section, levels] of Object.entries(slots)) {
    const [chapter,index]=section.split('.').map(Number)
    const dir=join(root,'MIL',chapters[chapter-1],'solutions')
    const filename=readdirSync(dir).find(name=>name.startsWith('Solutions_S0'+index+'_'))
    const examples=declarations(readFileSync(join(dir,filename),'utf8')).filter(d=>d.head&&kind.test(d.head))
    const {blocks}=JSON.parse(readFileSync('public/book/'+section+'.json','utf8'))
    for (const [blockIndex,title] of Object.entries(levels)) {
      const block=Number(blockIndex)
      const id=section+'/'+block
      const adapted=snippet(section,block,blocks)
      assert(adapted && blocks[block].type==='code')
      const starter=prerequisites(id,examples)+(adapted.includes(marker)?adapted:marker+adapted)
      const start=starter.indexOf(marker)+marker.length
      const preamble=starter.slice(0,start)
      const exercise=starter.slice(start)
      let proof=0
      const answer=preamble+declarations(exercise).map(d=>{
        if(!d.head||!kind.test(d.head)||!new RegExp(hole).test(d.body.replace(comments,'')))return d.text
        const key=id+'/'+proof++
        const body=overrides[key]??lookup(examples,d.head)?.body.trimEnd()
        assert(body, key+' has no matching proof')
        return d.head+':='+solutionBody(id,body)+d.text.match(/\s*$/u)[0]
      }).join('')
      const holes=[...exercise.replace(comments,'').matchAll(hole)].length
      assert(holes&&proof&&!new RegExp(hole).test(answer.replace(comments,'')),id+' has an unfilled answer')
      const premise=result=>result.statements.filter(s=>s.from>=start).map(s=>s.statement.lean)
      try {
        const complete=normalize(answer,await worker.run({code:answer}))
        const actual=premise(complete)
        const incomplete=normalize(starter,await worker.run({code:starter}))
        assert.equal(complete.status,'proved', JSON.stringify(complete.messages))
        assert.equal(incomplete.status,'incomplete', JSON.stringify(incomplete.messages))
        assert.ok(actual.length>=proof, id+' is missing checked statements')
        assert.deepEqual(premise(incomplete),actual,id+' statements have changed')
        catalogue.push({id,section,block,title,holes,starter,answer,statements:actual})
        console.log(id,proof+' proofs',holes+' holes')
      } catch (error) {
        failures++
        console.error(id,error.message)
      }
    }
  }
} finally {worker.close()}
assert.equal(failures,0)
writeFileSync('src/course/book-levels.generated.ts','// Generated by scripts/import-levels.mjs. See public/licenses/NOTICE.txt.\n'+
  'export const bookData = '+JSON.stringify(catalogue,null,2)+'\n')
console.log('Imported',catalogue.length,'verified textbook levels.')
