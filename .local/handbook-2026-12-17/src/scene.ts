import type {Formula, MathNode, Step} from './types'
import {equalityNormalForms} from './ring.ts'

export type Effect='constructor'|'exact'|'rw'|'intro'|'apply'|'simp'|'ring'|'state'|'have'|'use'
const regularStops=[0,.52,1]
const witnessStops=[0,.24,.56,.83,1]
const rewriteStops=[0,.34,.68,1]
const applyStops=[0,.32,.66,1]
const quickStops=[0,1]
// These effects have a visual sequence, but only one Lean transition.
export const animationStops=(effect:Effect)=>effect==='use'?witnessStops:
  effect==='rw'?rewriteStops:effect==='apply'?applyStops:
  effect==='ring'||effect==='simp'?quickStops:regularStops
export function animationProgress(stops:number[],position:number){
  const left=Math.min(stops.length-2,Math.floor(position))
  return stops[left]+(stops[left+1]-stops[left])*(position-left)
}

const effects=new Map<string,Effect>([
  ['constructor','constructor'], ['intro','intro'], ['exact','exact'],
  ['apply','apply'], ['rwSeq','rw'], ['simp','simp'], ['ring','ring']
])

// Isolate a focused action only if Lean kept every other branch intact.
// A tactic affecting more than one branch still uses the full state view.
export function focusedStep(step:Step):Step {
  if(step.before.length<2||step.truncated||step.placeholder||step.failed||
    !['intro','apply','rwSeq','simp','ring'].includes(step.kind.split('.').at(-1)!))return step
  const [goal,...others]=step.before
  const carried=new Set(others.map(o=>o.id))
  if(others.some(o=>!step.after.some(g=>g.id===o.id&&g.target.lean===o.target.lean)))return step
  const after=step.after.filter(g=>!carried.has(g.id))
  if(after.some(g=>!step.links.some(([from,to])=>from===goal.id&&to===g.id)))return step
  return {...step,before:[goal],beforeCount:1,after,afterCount:after.length}
}

export function effectName(step:Step):Effect {
  if(step.have)return 'have'
  if(step.placeholder || step.failed || step.truncated || !step.before.length)return 'state'
  if(step.witness)return 'use'
  const effect=effects.get(step.kind.split('.').at(-1)!)??'state'
  if(effect==='ring'&&(step.afterCount||!equalityNormalForms(step.before[0])))return 'state'
  if(effect==='exact'){
    const [focus,...rest]=step.before
    const carried=step.after.length===rest.length&&rest.every(goal=>step.after.some(g=>g.id===goal.id&&g.target.lean===goal.target.lean))
    return carried&&!step.links.some(([id])=>id===focus.id)?'exact':'state'
  }
  // For tactics that move several goals at once the state view is safer
  // than assigning every outstanding sibling to the focused goal.
  if(step.before.length>1)return 'state'
  if(['intro','rw','apply','constructor'].includes(effect)&&
    step.after.some(g=>!step.links.some(([a,b])=>a===step.before[0].id&&b===g.id)))return 'state'
  return effect
}
export const ease=(n:number)=>1-Math.pow(1-Math.min(1,Math.max(0,n)),3)
export const fade=(p:number,start:number,duration:number)=>Math.max(0,Math.min(1,(p-start)/duration))

// Compare actual before/after objects. This never infers a rule or fills in
// intermediate states. If two children changed, highlight their whole parent.
function changed(left:MathNode,right:MathNode):[MathNode,MathNode] {
  if(left.kind===right.kind&&left.name===right.name&&left.args&&left.args.length===right.args?.length){
    const indices=left.args.map((_,i)=>i).filter(i=>JSON.stringify(left.args![i])!==JSON.stringify(right.args![i]))
    if(indices.length===1)return changed(left.args[indices[0]],right.args[indices[0]])
  }
  return [left,right]
}
export function rewriteChange(step:Step): {
  title:string, before:Formula,after?:Formula, parts?:[MathNode,MathNode]
} {
  const a=step.before[0],b=step.after[0]
  if(!b)return {title:'Goal',before:a.target}
  if(a.target.lean===b.target.lean){
    for(const h of a.locals){
      const next=b.locals.find(o=>o.name===h.name)
      if(next&&next.type.lean!==h.type.lean)
        return {title:'Hypothesis '+h.name, before:h.type,after:next.type,parts:changed(h.type.tree,next.type.tree)}
    }
  }
  return {title:'Goal',before:a.target,after:b.target,parts:changed(a.target.tree,b.target.tree)}
}

// The equality illustration is only available when the trace reaches the
// same atomic value on both sides before Lean closes the proposition.
export function survivor(step:Step):MathNode|undefined {
  const expr=step.before[0]?.target.tree
  if(step.afterCount || step.failed || step.placeholder || expr?.name!=='Eq' ||
    !expr.args || step.beforeCount!==1)return
  const [left,right]=expr.args
  const last=step.rewrites.at(-1)
  if(right.kind==='atom' && left.kind==='op' && last?.rule==='eq_self' &&
      last.before===right.name+' = '+right.name && last.after==='True' &&
      step.rewrites.slice(0,-1).some(r=>r.after===right.name))return right
}
