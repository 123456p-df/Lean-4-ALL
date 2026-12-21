import type {MathNode,Step} from './types'
import {rewriteChange} from './scene.ts'
import {sameNode,type RuleInfo,type RuleStatement} from './rules.ts'

function patternMatch(pattern:MathNode,target:MathNode,variables:Set<string>,bindings:Map<string,MathNode>):boolean {
  if(pattern.kind==='atom'&&variables.has(pattern.name)){
    const prior=bindings.get(pattern.name)
    if(prior)return sameNode(prior,target)
    bindings.set(pattern.name,target)
    return true
  }
  if(pattern.kind!==target.kind||pattern.name!==target.name)return false
  const left=pattern.args??[],right=target.args??[]
  return left.length===right.length&&left.every((n,i)=>patternMatch(n,right[i],variables,bindings))
}
function unbound(n:MathNode,variables:Set<string>,bindings:Map<string,MathNode>):boolean{
  return (n.kind==='atom'&&variables.has(n.name)&&!bindings.has(n.name))||!!n.args?.some(a=>unbound(a,variables,bindings))
}
function instantiate(node:MathNode,variables:Set<string>,bindings:Map<string,MathNode>):MathNode {
  if(node.kind==='atom'&&variables.has(node.name))return bindings.get(node.name)??node
  return {...node,args:node.args?.map(child=>instantiate(child,variables,bindings))}
}
function firstMatch(target:MathNode,pattern:MathNode,variables:Set<string>,replacement:MathNode):
  {matched:MathNode,replacement:MathNode}|undefined {
  if(target.kind==='raw')return
  const bindings=new Map<string,MathNode>()
  if(patternMatch(pattern,target,variables,bindings)){
    if(unbound(replacement,variables,bindings))return
    const inserted=instantiate(replacement,variables,bindings)
    return {matched:target,replacement:inserted}
  }
  if(['forall','exists','lambda'].includes(target.kind))return
  for(const child of target.args??[]){
    const result=firstMatch(child,pattern,variables,replacement)
    if(result)return result
  }
}

// rw selects an instance of the rule, then rewrites occurrences of that
// same expression. For instance, one_mul can remove both copies of 1 * a.
function replaceIdentical(n:MathNode,from:MathNode,to:MathNode):MathNode {
  if(sameNode(n,from))return to
  if(!n.args||['forall','exists','lambda'].includes(n.kind))return n
  return {...n,args:n.args.map(child=>replaceIdentical(child,from,to))}
}

function applyRule(before:MathNode,rule:RuleStatement) {
  let relation=rule.statement
  while(relation?.name==='implies')relation=relation.args?.[1]
  if(!relation||!['Eq','Iff'].includes(relation.name)||relation.args?.length!==2)return
  const from=relation.args[rule.reverse?1:0],to=relation.args[rule.reverse?0:1]
  const match=firstMatch(before,from,rule.variables,to)
  if(!match)return
  return {...match,node:replaceIdentical(before,match.matched,match.replacement)}
}

function smallEnough(node:MathNode){
  let remaining=512
  const visit=(n:MathNode):boolean=>--remaining>=0&&(!n.args||n.args.every(visit))
  return visit(node)
}

export function rewritePlan(step:Step,rule:RuleInfo) {
  const change=rewriteChange(step)
  const original=change.before.tree
  if(change.after){
    // Lean reports only the combined result of a sequence.
    if(rule.multiple)return change
    const match=applyRule(original,rule)
    if(!match||!sameNode(match.node,change.after.tree))return change
    return {...change,parts:[match.matched,match.replacement] as [MathNode,MathNode]}
  }
  // No after snapshot exists for a solved goal. Verify that applying the
  // displayed rule(s) really makes the relation reflexive. Never present
  // reconstructed intermediate states as Lean snapshots.
  if(step.afterCount||!original.args||!['Eq','Iff','LE.le','GE.ge'].includes(original.name)||
    !rule.sequence.length||rule.sequence.length>12)return change
  let current=original
  let parts:[MathNode,MathNode]|undefined
  for(const item of rule.sequence){
    const match=applyRule(current,item)
    if(!match||!smallEnough(match.node))return change
    current=match.node
    parts??=[match.matched,match.replacement]
  }
  if(!current.args||current.name!==original.name||!sameNode(current.args[0],current.args[1]))return change
  if(rule.multiple){
    const [a,b]=original.args
    const leftUnchanged=sameNode(a,current.args[0]),rightUnchanged=sameNode(b,current.args[1])
    if(leftUnchanged===rightUnchanged)return leftUnchanged?change:{...change,parts,firstOnly:true}
    parts=leftUnchanged?[b,a]:[a,b]
  }
  return {...change,parts}
}
