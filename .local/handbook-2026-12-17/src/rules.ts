import type {Goal,Hypothesis,MathNode,Step,Term} from './types'

export function introduced(before:Goal,after?:Goal):Hypothesis[] {
  return after?.locals.filter(h=>!before.locals.some(old=>old.name===h.name&&old.type.lean===h.type.lean))??[]
}

export function contextLabel(locals:Hypothesis[]){
  if(locals.every(h=>h.isProp))return locals.length===1?'New assumption':'New assumptions'
  if(locals.every(h=>!h.isProp))return locals.length===1?'New variable':'New variables'
  return 'New variables and assumptions'
}

export type RuleStatement={
  name:string
  local:boolean
  signature?:string
  statement?:MathNode
  variables:Set<string>
  reverse:boolean
}
export type RuleInfo=RuleStatement&{
  supplied:Hypothesis[]
  multiple:boolean
  sequence:RuleStatement[]
}

const identifier=/^([\p{L}_][\p{L}\p{M}\p{N}_'.!?]*)/u

// Keep the Lean source ranges. In "apply le_trans (h x xs) h'", the proof
// argument is the entire parenthesized expression, never h or xs separately.
function argumentsIn(source:string,start:number,comma:boolean) {
  const parts:{text:string,from:number}[]=[]
  let depth=0,begin=0
  for(let i=0;i<=source.length;i++){
    const c=source[i]
    if(i===source.length||!depth&&(comma?c===',':/\s/.test(c))){
      const raw=source.slice(begin,i),text=raw.trim()
      if(text)parts.push({text,from:start+begin+raw.indexOf(text)})
      begin=i+1
    }else if('([{⟨'.includes(c))depth++
    else if(')]}⟩'.includes(c))depth--
  }
  return parts
}

// The math tree can use b✝ for an outer b when a rule also binds b.
// Use Lean's printed binder b_1 only when both ranges confirm the clash.
function separateNames(tree:MathNode,renames:Map<string,string>):MathNode {
  if(tree.kind==='atom'&&renames.has(tree.name))return {...tree,name:renames.get(tree.name)!}
  if(!tree.args||['forall','exists','lambda'].includes(tree.kind))return tree
  return {...tree,args:tree.args.map(n=>separateNames(n,renames))}
}

export function ruleInfo(step:Step,terms:Term[]=[]):RuleInfo {
  const apply=step.kind.split('.').at(-1)==='apply'
  const start=apply?(step.tactic.match(/^\s*apply\s+/)?.[0].length??0):step.tactic.indexOf('[')+1
  const source=step.tactic.slice(start,apply?undefined:step.tactic.lastIndexOf(']'))
  const parts=argumentsIn(source,step.from+start,!apply)
  const locals=step.before[0]?.locals??[]
  const within=terms.filter(t=>t.from>=step.from&&t.to<=step.to)
  const termAt=(from:number,text:string)=>within.find(t=>t.from===from&&t.to===from+text.length)
  const read=({text,from}:{text:string,from:number}):RuleStatement=>{
    const dir=text.match(/^(←|<-)\s*/)?.[0]??''
    const expression=text.slice(dir.length)
    const name=expression.replace(/^@/,'').match(identifier)?.[1]??''
    const head=termAt(from+dir.length+Number(expression.startsWith('@')),name)
    const whole=termAt(from+dir.length,expression)
    const local=locals.find(h=>h.name===name)
    // Prefer the specialized equality that Lean assigns to e.g. mul_comm c a.
    const actual=(!apply&&whole?.proof?whole.formula:undefined)??local?.type??head?.formula
    const expansion=actual?.tree.expanded
    const type=!apply&&expansion?.tree.kind==='forall'?expansion:actual
    const variables=new Set<string>()
    let statement=type?.tree
    while(statement?.kind==='forall'&&statement.args?.length===2){
      variables.add(statement.name)
      statement=statement.args[1]
    }
    if(!apply&&type&&statement&&whole){
      const renames=new Map<string,string>()
      for(const v of [...variables]){
        const binder=v+'_1'
        if(!type.lean.includes('('+binder+' :')||variables.has(binder)||
          !locals.some(h=>h.name===v)||locals.some(h=>h.name===v+'✝'||h.name===binder)||
          !within.some(t=>t.from>whole.from&&t.to<=whole.to&&t.formula.lean===v))continue
        renames.set(v,binder)
        renames.set(v+'✝',v)
        variables.delete(v)
        variables.add(binder)
      }
      if(renames.size)statement=separateNames(statement,renames)
    }
    return {name:head?.symbol??name,local:!!local,signature:type?.lean,statement,variables,reverse:!!dir}
  }
  const sequence=(apply?parts.slice(0,1):parts).map(read)
  const first=sequence[0]??read({text:'',from:step.from})
  const supplied:Hypothesis[]=[]
  if(apply&&first.statement){
    const args=parts.slice(1)
    for(const {text,from} of args){
      const arg=termAt(from,text)
      if(arg?.proof)supplied.push({name:text,type:arg.formula,isProp:true})
    }
    // Some nested arguments have no separate term entry. For transitivity
    // recover the missing left premise only if the theorem, application
    // result and remaining right premise all agree on their endpoints.
    const full=termAt(step.from+start,source.trimEnd())
    if(args[0]?.text.startsWith('(')&&!args[0].text.includes(':=')&&full?.proof&&
      args.length===supplied.length+1&&args.length<=2){
      const application=full.formula.tree
      const right=supplied[0]?.type.tree??step.after[0]?.target.tree
      const target=step.before[0]?.target.tree
      const partial=application.name==='implies'&&application.args
      const matches=partial?args.length===1&&step.afterCount===1&&right&&sameNode(partial[0],right)&&sameNode(partial[1],target):
        args.length===2&&!step.afterCount&&sameNode(application,target)
      if(matches&&right){
        const left=transitivePremise(first.statement,target,right)
        if(left)supplied.unshift({name:args[0].text,type:left,isProp:true})
      }
    }
  }
  return {...first,supplied,sequence,multiple:sequence.length>1}
}

export function sameNode(a:MathNode,b:MathNode):boolean {
  if(a.kind!==b.kind||a.name!==b.name)return false
  const x=a.args??[],y=b.args??[]
  return x.length===y.length&&x.every((n,i)=>sameNode(n,y[i]))
}

function middleOf(target:MathNode,left:MathNode,right:MathNode) {
  if(!['LE.le','LT.lt','GE.ge','GT.gt'].includes(target.name))return
  const [a,b]=left.args??[],[c,d]=right.args??[]
  if(!a||!b||!c||!d||!target.args||!sameNode(a,target.args[0])||!sameNode(b,c)||!sameNode(d,target.args[1]))return
  const direction=target.name.startsWith('L')?['LE.le','LT.lt']:['GE.ge','GT.gt']
  if([left,right].every(n=>n.kind==='op'&&direction.includes(n.name)))return b
}

function transitivePremise(statement:MathNode,target:MathNode,right:MathNode){
  if(statement.name!=='implies'||statement.args?.[1].name!=='implies')return
  const [first,tail]=statement.args
  const [second,conclusion]=tail.args??[]
  if(!second||!conclusion||!middleOf(conclusion,first,second)||
    target.name!==conclusion.name||right.name!==second.name)return
  const a=target.args?.[0],b=right.args?.[0]
  if(a?.kind!=='atom'||b?.kind!=='atom')return
  const tree={...first,args:[a,b]}
  if(!middleOf(target,tree,right))return
  const op=({'LE.le':'≤','LT.lt':'<','GE.ge':'≥','GT.gt':'>'} as Record<string,string>)[first.name]
  return {tree,lean:a.name+' '+op+' '+b.name}
}

export function chain(step:Step,rule:RuleInfo){
  const [left,right]=[...rule.supplied.map(h=>h.type),...step.after.map(g=>g.target)]
  const target=step.before[0]?.target.tree
  if(!left||!right||!target)return
  const middle=middleOf(target,left.tree,right.tree)
  if(!middle)return
  // A bare apply can leave a third goal for the value itself. The goal
  // tag includes a hygiene suffix inside a nested case.
  const third=step.after[2]
  const tag=third?.tag.replace(/\._@.*$/,'')
  const unknown=third&&step.after.length===3&&!rule.supplied.length&&middle.kind==='raw'&&
    middle.name.replace(/✝[₀-₉]*$/,'')==='?'+tag?third:undefined
  return {left,right,middle,unknown}
}
