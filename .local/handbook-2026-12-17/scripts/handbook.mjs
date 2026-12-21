import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {levels,excerptMarker} from '../src/course/levels.ts'
import {isPrelude} from '../src/course/nng.ts'
import {lessons} from '../src/course/lessons.ts'
import {proofsFor} from '../src/course/practice.ts'
import {prepare,version} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'

// Names mentioned by the reference proof come from Lean term ranges. These
// additional choices cover proofs by local assumptions, notation and tactics.
const suggested={
  '1.1':'id', '1.2':'add_zero zero_add',
  '2.1/example':'zero_add mul_one zero_mul add_zero',
  '2.1/33':'add_assoc', '2.2':'pow_two add_mul mul_sub', '2.3':'le_trans lt_trans',
  '2.4/proof/1':'Eq.symm Eq.subst', '2.4/example':'Eq.subst',
  '3.1/example':'id', '3.1/37':'Monotone', '3.1/39':'FnEven FnOdd',
  '3.1/44':'Set.Subset.trans', '3.1/50':'Function.Injective.comp',
  '3.2':'Exists.intro', '3.2/proof/1':'pow_two', '3.2/38':'dvd_def mul_add',
  '3.2/48':'Function.Surjective.comp', '3.3':'Not False.elim',
  '3.3/8':'not_exists', '3.3/19':'Exists.intro not_exists', '3.3/23':'not_not',
  '3.3/29':'Monotone Not', '3.4':'And.intro', '3.4/proof/1':'Iff.intro And.left And.right',
  '3.4/24':'lt_iff_le_not_ge', '3.5':'Or.inl Or.inr',
  '3.6/proof/1':'sub_self abs_zero'
}
const names=/^[\p{L}_][\p{L}\p{M}\p{N}_'.!?]*$/u
const definitions=/^(?:Monotone|Injective|Surjective|Fn\w+|ConvergesTo|SetUb|Even|Odd)$/
const nngVocabulary=[
  'succ','zero','one','pred','is_zero','ofNat','toNat',
  'one_eq_succ_zero','two_eq_succ_one','three_eq_succ_two','four_eq_succ_three',
  'pred_succ','is_zero_zero','is_zero_succ','succ_inj','zero_ne_succ','zero_ne_one','one_ne_zero','le_succ_self','le_one','le_two',
  'add_left_eq_self','add_right_eq_self','add_right_eq_zero','add_left_eq_zero',
  'succ_eq_add_one','add_zero','add_succ','zero_add','succ_add','add_comm','add_assoc','add_right_comm','add_left_comm',
  'add_right_cancel','add_left_cancel','succ_ne_zero','succ_ne_succ','le_refl','zero_le','le_trans','le_zero',
  'le_antisymm','le_total','le_of_succ_le_succ','mul_one','mul_zero','mul_succ','zero_mul','succ_mul','mul_comm',
  'one_mul','two_mul','mul_add','add_mul','mul_assoc','pow_zero','pow_succ','pow_one','one_pow','pow_two','pow_add','mul_pow',
  'mul_le_mul_right','mul_left_ne_zero','eq_succ_of_ne_zero','one_le_of_ne_zero','le_mul_right','mul_right_eq_one','mul_ne_zero',
  'mul_eq_zero','mul_left_cancel','mul_right_eq_self','zero_pow_zero','zero_pow_succ','pow_pow','add_sq'
].map(name=>'NNG.'+name)
nngVocabulary.push('MyNat.ofNat','MyNat.toNat','Nat','Nat.zero','Nat.pred','Eq','Eq.refl','Eq.subst','Eq.symm',
  'id','congrArg','Not','Ne.symm','False.elim','True.intro','And.intro','And.left','And.right','Or.inl','Or.inr',
  'Iff.mp','Iff.mpr','Iff.intro','Exists.intro','Decidable','Nat.succ.inj','Nat.pred_succ','Nat.noConfusion',
  'Nat.le.intro','Nat.le.dest','Nat.succ_le_succ','Nat.succ_pos','Nat.le_add_left','Nat.mul_ne_zero')
const nngIndex=[]
for(const l of lessons.filter(l=>isPrelude(l.id)))suggested[l.id+'/example']=l.symbol
for(const p of levels.filter(l=>l.kind==='nng')){
  suggested[p.id]=p.refs
}
const docs=[...levels.flatMap(proofsFor),...lessons.map(l=>({id:l.id,key:l.id+'/example',starter:l.example,answer:l.example}))]
const worker=new Worker(prepare())
const check=async(code,symbol='')=>normalize(code,await worker.run({code,symbol,trace:false}))
const catalogue={},items={},unresolved=[]
const shared=new Map()
try {
  const nngTheorems=new Map()
  for(const p of levels.filter(l=>l.kind==='nng'&&l.theorem)){
    if(nngTheorems.has(p.theorem))continue
    const d=(await check(p.starter,'NNG.'+p.theorem)).detail
    assert(d,'Missing NNG level name '+p.theorem)
    nngTheorems.set(p.theorem,d.canonical)
  }
  for(const p of docs) {
    const {answer,starter,key,id}=p
    const data=await check(answer)
    assert.equal(data.status,'proved',key+' '+JSON.stringify(data.messages))
    const start=answer.includes(excerptMarker)?answer.indexOf(excerptMarker)+excerptMarker.length:0
    const choices=new Map()
    for(const term of data.terms){
      if(!term.symbol||term.from<start)continue
      const word=answer.slice(term.from,term.to)
      if(!names.test(word)||word==='rfl')continue
      if(!term.proof&&!term.theorem&&!definitions.test(word))continue
      if(word===term.symbol||term.symbol.endsWith('.'+word)&&!['mp','mpr','symm'].includes(word)){
        choices.set(term.symbol,word)
      }else if(['Iff.mp','Iff.mpr','And.left','And.right','Eq.symm','Ne.symm'].includes(term.symbol)){
        choices.set(term.symbol,term.symbol)
      }
    }
    for(const source of new Set([suggested[id],suggested[key]])) {
      if(source)for(const name of source.split(' '))choices.set(name,name)
    }
    if(p.kind==='nng'&&p.theorem){
      const name=nngTheorems.get(p.theorem)
      if(name)choices.set(name,name)
    }
    const list=[]
    for(const [canonical,alias] of choices){
      const cache=shared.get(canonical)
      if(cache&&cache.name===alias){list.push(cache.ref);continue}
      // Use the fully resolved name even after an excerpt closes a namespace.
      const d=(await check(starter,canonical)).detail
      if(!d||d.canonical!==canonical&&canonical!==alias){
        unresolved.push([key,canonical,alias,d?.canonical])
        continue
      }
      const ref=d.module?d.canonical:key+'/'+d.canonical
      const entry={name:alias,canonical:d.canonical,kind:d.kind,local:!d.module,
        binders:d.binders,conclusion:d.conclusion.lean,signature:d.signature,shortType:d.shortType}
      if(d.module)shared.set(canonical,{name:alias,ref})
      if(items[ref])assert.deepEqual(items[ref],entry,key+' '+canonical)
      items[ref]=entry
      list.push(ref)
    }
    catalogue[key]=[...new Set(list)]
    if(!list.length)unresolved.push([key,'no entries'])
  }
  const indexed=new Set(),nngAliases={}
  const nngResultsByLevel=Object.fromEntries(levels.filter(l=>l.kind==='nng'&&l.theorem)
    .map(l=>[l.id,nngTheorems.get(l.theorem)]))
  for(const name of nngVocabulary){
    const d=(await check('open NNG',name)).detail
    assert(d,name+' must resolve in the isolated Lean worker')
    const alias=name.startsWith('NNG.')?name.slice(4):name
    nngAliases[name]=d.canonical
    nngAliases[alias]=d.canonical
    const key=alias+'\u0000'+d.canonical
    if(indexed.has(key))continue
    indexed.add(key)
    nngIndex.push({name:alias,canonical:d.canonical,kind:d.kind,local:!d.module,
      binders:d.binders,conclusion:d.conclusion.lean,signature:d.signature,shortType:d.shortType})
  }
  assert.deepEqual(unresolved,[])
  assert.equal(Object.keys(catalogue).filter(id=>!isPrelude(id)).length,127)
  assert.equal(Object.keys(catalogue).length,215)
  const out='// Generated by scripts/handbook.mjs with Lean '+version+'.\n'+
    "import type {HandbookItem} from './handbook'\n"+
    'export const nngEntries:HandbookItem[] = '+JSON.stringify(nngIndex)+'\n'+
    'export const nngAliases:Record<string,string> = '+JSON.stringify(nngAliases)+'\n'+
    'export const nngResultsByLevel:Record<string,string> = '+JSON.stringify(nngResultsByLevel)+'\n'+
    'export const byProof:Record<string,string[]> = '+JSON.stringify(catalogue,null,2)+'\n'+
    'export const entries:Record<string,HandbookItem> = {\n'+Object.entries(items).map(([ref,d])=>'  '+JSON.stringify(ref)+': '+JSON.stringify(d)).join(',\n')+'\n}\n'
  const target='src/course/handbook.generated.ts'
  if(process.argv.includes('--write'))writeFileSync(target,out)
  else assert.equal(readFileSync(target,'utf8')===out,true,'Handbook no longer matches the Lean course. Review and regenerate.')
  console.log('Lean',version,'·',Object.keys(catalogue).length,'documents ·',Object.keys(items).length,'types ·',Object.values(catalogue).flat().length,'suggestions')
}finally{worker.close()}
