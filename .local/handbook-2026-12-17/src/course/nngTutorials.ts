import type {Result} from '../types'
import {nngLevels} from './nng.ts'
import {nngAliases,nngResultsByLevel} from './handbook.generated.ts'
import {formsIn} from './recognize.ts'
import {firstProofs} from './tutorials/firstProofs.ts'
import {addition} from './tutorials/addition.ts'
import {implication} from './tutorials/implication.ts'
import {algorithms} from './tutorials/algorithms.ts'
import {cancellation} from './tutorials/cancellation.ts'
import {order} from './tutorials/order.ts'
import {multiplication} from './tutorials/multiplication.ts'
import {products} from './tutorials/products.ts'
import {powers} from './tutorials/powers.ts'
import type {Drill,Tutorial} from './tutorials/drill.ts'
export type {Drill,Tutorial} from './tutorials/drill.ts'

export const tutorials:Tutorial[]=[...firstProofs,...addition,...implication,...algorithms,...cancellation,...order,...multiplication,...products,...powers]

// Every exercise either introduces a tutorial or deliberately revisits a
// particular technique. A new level must choose one, even mid-section.
const revisits:Record<string,string>={
  '0.4/5':'0.3/5','0.4/6':'0.3/9','0.4/9':'0.4/8',
  '0.5/6':'0.5/5',
  '0.6/2':'0.6/1','0.6/3':'0.6/1','0.6/9':'0.6/4','0.6/11':'0.6/10',
  '0.7/3':'0.7/2','0.7/5':'0.7/4','0.7/6':'0.7/1','0.7/8':'0.7/7','0.7/9':'0.7/7',
  '0.8/6':'0.6/6','0.8/10':'0.5/2',
  '0.9/3':'0.9/2','0.9/5':'0.9/2'
}
const byAnchor=new Map(tutorials.map(t=>[t.before,t]))
export const tutorialFor=(id:string)=>byAnchor.get(revisits[id]??id)
export function tutorialForSyntax(form:ReturnType<typeof formsIn>[number]){
  return tutorials.find(t=>t.drills.some(d=>formsIn(d.solution).includes(form)))
}

export function prerequisiteLevels(id:string){
  const level=nngLevels.find(l=>l.id===id)
  if(!level)return []
  const refs=new Set(level.refs.split(' ').map(name=>nngAliases[name]??name))
  return nngLevels.filter(l=>refs.has(nngResultsByLevel[l.id]))
}

export function tutorialOutcome(drill:Drill,code:string,data:Result){
  if(!code.startsWith(drill.header))return 'statement'
  if(data.status==='error')return 'error'
  if(data.status!=='proved')return 'incomplete'
  if(data.statements.length!==1||data.limited)return 'statement'
  // Lean decides mathematical validity. For guided practice also ask for
  // the taught operations, using parsed keywords so comments cannot count.
  const body=code.slice(drill.header.length).replaceAll('<-','←')
  const expected=formsIn(drill.solution.slice(drill.header.length))
  const words=data.keywords.filter(k=>k.from>=drill.header.length).map(k=>k.word)
  const forms=formsIn(body)
  const syntaxOnly=['reverse','pair','alternatives','bullet','sequence','symm','orIntro','infer','iff']
  if(!expected.includes('reverse')&&data.steps.some(s=>s.rewriteStates?.some(r=>/^(?:←|<-)/.test(r.rule))))return 'method'
  // Inside a witness pair rfl is a proof term, not a tactic keyword.
  const present=(f:typeof expected[number])=>syntaxOnly.includes(f)?forms.includes(f):
    words.includes(f)||(f==='rfl'&&expected.includes('pair')&&data.terms.some(t=>
      (t.symbol==='rfl'||t.symbol==='Eq.refl')&&t.from>=drill.header.length))
  if(!data.steps.length||!expected.every(present))return 'method'
  if(words.some(w=>!['case','with','_'].includes(w)&&!expected.some(f=>f===w)))return 'method'
  if(drill.demonstrate&&!drill.demonstrate(data))return 'method'
  return 'complete'
}
