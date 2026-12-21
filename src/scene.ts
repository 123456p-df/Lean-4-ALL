import type {Formula, MathNode, Step} from './types'

export type Effect='constructor'|'exact'|'rw'|'intro'|'apply'|'simp'|'state'
const effects=new Map<string,Effect>([
  ['constructor','constructor'], ['intro','intro'], ['exact','exact'],
  ['apply','apply'], ['rwSeq','rw'], ['simp','simp']
])

export function effectName(step:Step):Effect {
  if(step.placeholder || step.failed || step.truncated || !step.before.length)return 'state'
  const effect=effects.get(step.kind.split('.').at(-1)!)??'state'
  // For tactics that move several goals at once the state view is safer
  // than assigning every outstanding sibling to the focused goal.
  if(step.before.length>1)return 'state'
  if(effect==='exact'&&step.afterCount!==0)return 'state'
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
