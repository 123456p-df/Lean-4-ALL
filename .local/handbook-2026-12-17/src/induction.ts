import type {Goal,Step,RewriteState} from './types.ts'

type Branch = 'zero'|'succ'
type BranchState = 'open'|'solved'|'failed'|'admitted'
export type BranchResult = {tag:Branch,state:BranchState,goal:Goal}
export type InductionFrame =
  | {kind:'start',goal:Goal,label:string}
  | {kind:'split',branches:BranchResult[],label:string}
  | {kind:'finish',branches:BranchResult[],label:string}
  | {kind:'branch',branch:Branch,goal:Goal,label:string}
  | {kind:'rewrite',branch:Branch,record:RewriteState,label:string}
  | {kind:'result',branch:Branch,step:Step,state:BranchState,label:string}

export const isBranch=(tag?:string):tag is Branch=>tag==='zero'||tag==='succ'
export const branchName=(branch:Branch)=>branch==='zero'?'Zero case':'Successor case'
export const hypothesisFor=(goal:Goal,original:Goal)=>goal.locals.filter(h=>h.isProp&&
  !original.locals.some(old=>old.name===h.name&&old.type.lean===h.type.lean))

type Pending = {branch:Branch,goal:Goal,failed:boolean}
type BranchEntry = {branch:Branch,index:number,step:Step,state:BranchState}

function branchEntries(split:Step,steps:Step[],active:number){
  const [original]=split.before
  const goals=split.after
  if(!split.induction||!original||split.failed||split.placeholder||split.truncated||
     goals.length!==2||!goals.some(g=>g.tag==='zero')||!goals.some(g=>g.tag==='succ'))return

  // A bullet may temporarily hide siblings from the snapshot. Keep them
  // pending until a recorded tactic works on their actual Lean goal IDs.
  const pending=new Map<string,Pending>(goals.map(goal=>
    [goal.id,{goal,branch:goal.tag as Branch,failed:false}]))
  const admitted=new Set<Branch>()
  const entries:BranchEntry[]=[]
  for(let index=active+1;index<steps.length&&pending.size;index++){
    const step=steps[index]
    const [focus,...rest]=step.before
    const source=focus&&pending.get(focus.id)
    if(!source){
      if(rest.some(g=>pending.has(g.id)))return
      continue
    }
    if(step.truncated||step.beforeCount!==step.before.length||step.afterCount!==step.after.length)return
    const siblings=new Set(rest.map(g=>g.id)), observed=new Set(step.after.map(g=>g.id))
    // A tactic that changes multiple existing goals has no single-case
    // result. Use the ordinary tactic view when the evidence is ambiguous.
    if(rest.some(g=>!observed.has(g.id)))return
    const targets=step.after.filter(g=>!siblings.has(g.id))
    if(targets.some(g=>g.id!==focus.id&&(pending.has(g.id)||!step.links.some(([from,to])=>from===focus.id&&to===g.id))))return

    const {branch}=source
    pending.delete(focus.id)
    if(step.failed&&!targets.length)pending.set(focus.id,{branch,goal:focus,failed:true})
    for(const goal of targets)pending.set(goal.id,{branch,goal,failed:step.failed})
    if(step.placeholder)admitted.add(branch)
    const remaining=[...pending.values()].filter(g=>g.branch===branch)
    const state=remaining.some(g=>g.failed)?'failed':admitted.has(branch)?'admitted':remaining.length?'open':'solved'
    const after=remaining.map(g=>g.goal)
    entries.push({branch,index,step:{...step,after,afterCount:after.length},state})
  }
  return {original,goals,entries}
}

export function inductionParent(steps:Step[],index:number){
  if(steps[index]?.induction)return -1
  for(let i=index-1;i>=0;i--){
    if(steps[i].induction&&branchEntries(steps[i],steps,i)?.entries.some(entry=>entry.index===index))return i
  }
  return -1
}

export function inductionFrames(split:Step,steps:Step[],active:number):InductionFrame[]{
  const timeline=branchEntries(split,steps,active)
  if(!timeline)return []
  const {original,goals,entries}=timeline
  const header=(s:Step)=>s.kind.endsWith('.case')&&s.tactic.trimEnd().endsWith('=>')&&!s.failed&&!s.placeholder
  const branches:BranchResult[]=goals.map(g=>{
    // A named case or rename_i can make the hypothesis easier to read.
    const named=entries.find(e=>e.step.before[0]?.id===g.id&&(header(e.step)||e.step.kind.endsWith('.renameI')))
    return {tag:g.tag as Branch,goal:named?.step.after[0]??g,state:'open'}
  })
  const frames:InductionFrame[]=[
    {kind:'start',goal:original,label:'Original goal'},
    {kind:'split',branches,label:'Split into zero and successor'}
  ]
  const state=new Map<Branch,BranchResult>(branches.map(b=>[b.tag,b]))
  let current:Branch|undefined
  for(const {branch,step,state:outcome} of entries){
    const latest=state.get(branch)!
    if(current!==branch){
      current=branch
      frames.push({kind:'branch',branch,goal:latest.goal,label:branchName(branch)})
    }
    if(header(step))continue
    state.set(branch,{...latest,goal:step.after[0]??latest.goal,state:outcome})
    for(const record of step.rewriteStates??[])frames.push({kind:'rewrite',branch,record,label:record.rule})
    frames.push({kind:'result',branch,step,state:outcome,label:branchName(branch)+' result'})
  }
  frames.push({kind:'finish',branches:[...state.values()],label:'Induction result'})
  return frames
}
