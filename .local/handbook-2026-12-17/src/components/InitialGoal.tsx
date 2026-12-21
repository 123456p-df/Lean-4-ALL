import {useLayoutEffect,useRef} from 'react'
import {ChevronDown} from 'lucide-react'
import type {Goal,Hypothesis,Result,Statement,Step} from '../types'
import {FormulaView} from './Common'

// For partial declarations Lean often still reports the by-tactic context.
// Term-style holes have only a checked statement. Neither is a proof step.
export function unstartedDeclaration(data:Result|undefined,position?:number){
  if(!data||!['incomplete','error'].includes(data.status))return
  const {statements,keywords,steps,messages}=data
  const issue=messages.find(m=>m.severity==='error')??
    keywords.find(k=>k.word==='sorry'||k.word==='admit')
  const picked=position?statements.findLast(s=>s.to<=position):undefined
  const statement=picked??(issue&&statements.findLast(s=>s.to<=issue.from))??
    (statements.length===1?statements[0]:undefined)
  if(!statement)return
  const end=statements.find(s=>s.from>statement.from)?.from??Infinity
  const here=(s:{from:number})=>s.from>=statement.to&&s.from<end
  if(steps.some(here))return
  if(statements.length>1&&!messages.some(m=>m.severity==='error'&&here(m))&&
    !keywords.some(k=>(k.word==='sorry'||k.word==='admit')&&here(k)))return
  return statement
}

function startingGoal(data:Result,step?:Step,statement?:Statement):Goal|undefined {
  const before=step?.before[0]
  const end=statement&&data.statements.find(s=>s.from>statement.from)?.from
  const block=data.proofs.find(p=>step?p.from<=step.from&&p.to>=step.to:
    !statement||p.from>=statement.to&&p.from<(end??Infinity))
  if(block)return block.goal
  if(before)return before
  if(statement&&(data.status==='incomplete'||data.status==='error')){
    return {id:'statement-'+statement.from,tag:'',locals:statement.locals,target:statement.result}
  }
}

export function useInitialGoal(data:Result|undefined,step:Step|undefined,code:string,pending?:Statement) {
  const statement=pending??(step&&data?.statements.findLast(s=>s.to<=step.from))
  const goal=data&&startingGoal(data,step,statement)
  const last=useRef<{prefix:string,goal:Goal}|undefined>(undefined)
  useLayoutEffect(()=>{
    if(!data)return
    const body=statement&&code.indexOf(':=',statement.to)
    // During debounce retain only a confirmed, unchanged declaration header.
    // Never retain old tactics, success, or a subgoal from inside a calc.
    last.current=goal&&statement&&body!==undefined&&body>=0&&statement.result.lean===goal.target.lean
      ?{prefix:code.slice(0,body+2),goal}:undefined
  },[data,goal,statement,code])
  if(!data&&last.current&&code.startsWith(last.current.prefix))return last.current.goal
  return goal
}

function groups(locals:Hypothesis[]) {
  const rows:{names:string[],h:Hypothesis}[]=[]
  for(const h of locals){
    const prev=rows.at(-1)
    if(!h.isProp&&prev&&!prev.h.isProp&&prev.h.type.lean===h.type.lean)prev.names.push(h.name)
    else rows.push({names:[h.name],h})
  }
  return rows
}

export function InitialContext({goal}:{goal:Goal}) {
  if(!goal.locals.length)return null
  return <details className="initial-context" open>
    <summary><ChevronDown/>Initial context</summary>
    <div className="given-list">
      {groups(goal.locals).map(({names,h},i)=><div key={i} className={h.isProp?'given-fact':'given-input'}>
        <code>{names.join(' ')}</code><span>:</span>
        {!h.isProp&&h.type.tree.kind==='atom'?<span>{h.type.lean}</span>:<FormulaView f={h.type}/>}
      </div>)}
    </div>
  </details>
}

export function EmptyProof({goal,focus,pending}:{goal:Goal,focus:()=>void,pending?:boolean}) {
  return <>
    <InitialContext goal={goal}/>
    <div className="tree-stage initial-stage">
      <small>{pending?'Starting goal · checking…':'Starting goal'}</small>
      <button className="tree-node" aria-label={'Goal '+goal.target.lean} title="Return to the editor" onClick={focus}>
        <FormulaView f={goal.target}/>
      </button>
    </div>
  </>
}
