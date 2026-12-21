import {useMemo,useState} from 'react'
import {ArrowDown, ChevronLeft, ChevronRight, ArrowUpRight} from 'lucide-react'
import {IconButton} from './Common'
import {animationStops, animationProgress, effectName, focusedStep, fade, type Effect} from '../scene'
import type {Result,Step,Term} from '../types'
import {inductionFrames} from '../induction'
import InductionScene from './InductionScene'
import {chain,contextLabel,introduced,ruleInfo,type RuleInfo} from '../rules'
import Transition, {Outcome} from './Transitions'
import FastSimp from './SimpScene'
import StepControls from './StepControls'
import {useAnimationPlayer} from './useAnimationPlayer'
import {topicNamed} from '../course/handbook'

const kinds:Record<string,string>={
  constructor:'Split the goal into the parts needed by its constructor.',
  intro:'Move the next assumption or variable into the local context.',
  exact:'Supply a term whose type matches the goal.',
  apply:'Lean checks the theorem’s conclusion against the goal, then leaves any unsupplied premises for you to prove.',
  have:'Establish a helper fact, then use it in the main proof.',
  use:'Choose a witness for the existential goal, then check the resulting condition.',
  'use!':'Choose a witness for the existential goal, then check the resulting condition.',
  rw:'Match the rule to the highlighted part of the goal or hypothesis, then replace it.',
  ring:'Expand products and collect like terms on each side. If the two polynomials match, the equality holds.'
}

const frames:Record<Effect,string[]> = {
  constructor:['Original goal','Split into parts','Resulting goals'],
  intro:['Goal before intro','Add the assumption','Goal to prove next'],
  exact:['Goal and proof term','Match their types','Lean’s result'],
  apply:['Conclusion to prove','Theorem type','Match premises','Prove next'],
  rw:['Goal before rewrite','Show the rule','Find a match','Rewrite result'],
  simp:['Original expression','Lean’s result'],
  ring:['Original equality','Compare sides'],
  have:['Main goal','Reveal the auxiliary fact','Lean’s result'],
  use:['Existential goal','Choose the witness','Replace the variable','Remove the quantifier','Lean’s result'],
  state:['Before','Apply the tactic','Lean’s result']
}

function applyMeaning(step:Step,rule:RuleInfo) {
  const link=chain(step,rule)
  if(!link)return kinds.apply
  if(link.unknown)return 'Use transitivity. Find a middle value that connects both inequalities.'
  const text='To prove '+step.before[0].target.lean+', show '+link.left.lean+' and '+link.right.lean+'.'
  return text.length<=80?text:'Use transitivity. The two inequalities share a middle term.'
}

function introMeaning(step:Step) {
  const added=introduced(step.before[0],step.after[0])
  const next=step.after[0]?.target
  if(!added.length||!next)return kinds.intro
  const h=added[0]
  const short=next.lean.length<32
  if(added.length>1)return contextLabel(added)+' enter the local context. Prove the statement that remains.'
  if(!h.isProp)return 'Let '+h.name+' be any value of type '+h.type.lean+'. Prove the statement for this arbitrary value.'
  const premise=h.type.lean.length<36?'Assume '+h.type.lean+' and call its proof '+h.name+'.':'Name the new assumption '+h.name+'.'
  if(next.tree.name==='False')return premise+' Use the assumptions to derive a contradiction.'
  return premise+(short?' Now prove '+next.lean+'.':' Now prove the conclusion.')
}

interface Props {step:Step,terms:Term[],steps:Step[],active:number,status:Result['status'],select:(i:number)=>void,reduce:boolean,explore:(n:string)=>void,canExplore?:(n:string)=>boolean}
export default function Animation(props:Props){
  return <Scene key={props.active} {...props}/>
}
function Scene({step:original,steps,terms,active,status,select,reduce,explore,canExplore}:Props){
  const step=useMemo(()=>focusedStep(original),[original])
  const others=original.beforeCount-step.beforeCount
  const effect=useMemo(()=>effectName(step),[step])
  const rule=useMemo(()=>effect==='apply'||effect==='rw'?ruleInfo(step,terms):undefined,[step,terms,effect])
  const candidate=rule?(rule.local?undefined:rule.name):terms.find(t=>t.from>=step.from&&t.to<=step.to&&t.theorem&&t.symbol)?.symbol??undefined
  const reference=candidate&&(!canExplore||canExplore(candidate))?candidate:undefined
  const [detail,setDetail]=useState(false)
  const records=step.rewrites
  const name=step.tactic.trim().split(/\s/)[0]
  const simpleState=effect==='state'&&!step.failed&&!step.placeholder&&(name==='ring'||name==='simp')
  const stops=animationStops(simpleState?name:effect)
  const induction=useMemo(()=>inductionFrames(original,steps,active),[original,steps,active])
  const isInduction=induction.length>0
  const last=isInduction?induction.length-1:detail?records.length+1:stops.length-1
  const {frame,position,moving,seek,reset,playback}=useAnimationPlayer(last,reduce)
  const p=isInduction||detail?0:animationProgress(stops,Math.min(position,stops.length-1))
  const visible=induction[Math.round(position)]
  const change=Math.min(1,2*Math.abs(position-Math.round(position)))
  const record=detail?records[frame-1]:null
  const detailReveal=reduce?1:fade(position-frame+1,.25,.65)
  const label=isInduction?induction[frame]?.label:detail
    ? (frame===0?'Original expression':frame===last?'Lean’s result':'Rewrite '+frame+' of '+records.length)
    : simpleState&&frame===1?'Lean’s result':
      effect==='intro'&&frame===1?contextLabel(introduced(step.before[0],step.after[0])):
      effect==='apply'&&frame===3&&!step.afterCount?'Lean’s result':
      effect==='rw'&&frame===0&&step.tactic.includes(' at ')?'Hypothesis before rewrite':frames[effect][frame]
  const switchMode=(next:boolean)=>{setDetail(next);reset()}
  return <div className="animation" data-induction={isInduction||undefined}>
    <div className="animation-head">
      <code>{name}</code>
      <div className="flush">
        <IconButton label="Previous tactic" disabled={active===0} onClick={()=>select(active-1)}><ChevronLeft/></IconButton>
        {active+1} / {steps.length}
        <IconButton label="Next tactic" disabled={active===steps.length-1} onClick={()=>select(active+1)}><ChevronRight/></IconButton>
      </div>
    </div>
    <p>{isInduction?'Follow the zero case and the successor case in the order Lean checked them.':step.failed?'Lean rejected this step. Inspect the error in InfoView.':step.placeholder?'This placeholder still needs a proof.':effect==='intro'?introMeaning(step):effect==='apply'&&rule?applyMeaning(step,rule):effect==='state'&&name==='ring'?'Compare the original goal with Lean’s result. No polynomial expansion is shown for this expression.':Object.hasOwn(kinds,name)?kinds[name]:topicNamed(name)?.summary??'Compare the goals reported by Lean before and after this tactic.'}
      {others>0&&<> {others} other {others===1?'goal stays':'goals stay'} open.</>}</p>
    {effect==='simp'&&<div className="animation-toggle">
      <div className="segment"><button aria-pressed={!detail} onClick={()=>{if(detail){switchMode(false)}}}>Quick</button>
        <button disabled={!records.length} aria-pressed={detail} onClick={()=>{if(!detail){switchMode(true)}}}>Detailed</button></div>
      <small>{records.length?records.length+' Lean rewrites':'No trace · states only'}</small>
    </div>}
    <div className="scene" data-effect={isInduction?'induction':effect} data-frame={frame} data-progress={isInduction||detail?position:p} data-moving={moving}>
      {visible?<InductionScene frame={visible} original={original.before[0]} status={status}
        opacity={reduce?1:1-change*.52} shift={reduce?0:change*12}/>:detail?(record?<div className="trace">
        <code>{record.before}</code>
        {!canExplore||canExplore(record.rule)?<button onClick={()=>explore(record.rule)}>{record.rule}<ArrowUpRight/></button>:<code>{record.rule}</code>}
        <ArrowDown style={{opacity:detailReveal}}/><code style={{opacity:detailReveal,transform:'translateY('+((1-detailReveal)*-12)+'px)'}}>{record.after}</code>
      </div>:frame===last?<div className="trace" style={{opacity:detailReveal}}><Outcome step={step}/></div>:
        <Transition step={step} p={0} effect="state" reduce={reduce} explore={explore}/>):
      effect==='simp'&&records.length?<FastSimp step={step} p={p} reduce={reduce}/>:
        <Transition step={step} p={p} effect={effect} reduce={reduce} reference={reference} rule={rule} explore={explore}/>}
    </div>
    <StepControls key={String(detail)} kind="animation" index={frame} count={last+1} label={label} reduce={reduce} onSelect={seek} playback={playback}/>
  </div>
}
