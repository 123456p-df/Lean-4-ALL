import {useEffect, useState} from 'react'
import {Play, Pause, RotateCcw, ArrowDown, ChevronLeft, ChevronRight, ArrowUpRight} from 'lucide-react'
import {IconButton} from './Common'
import {effectName} from '../scene'
import type {Step,Term} from '../types'
import Transition, {Outcome} from './Transitions'
import FastSimp from './SimpScene'

const kinds:Record<string,string>={
  constructor:'Split the goal into the parts needed by its constructor.',
  intro:'Move a premise or a variable into the local context.',
  exact:'Supply a term whose type matches the goal.',
  apply:'Work backwards from the conclusion to the remaining premises.',
  rw:'Replace one expression using an equality or equivalence.',
  simp:'Use simplification rules to remove redundant structure.',
  ring:'Compare polynomial normal forms in the ring.',
  linarith:'Use linear combinations of the available arithmetic facts.'
}

interface Props {step:Step,terms:Term[],steps:Step[],active:number,select:(i:number)=>void,reduce:boolean,explore:(n:string)=>void}
export default function Animation(props:Props){
  return <Scene key={props.active} {...props}/>
}
function Scene({step,steps,terms,active,select,reduce,explore}:Props){
  const effect=effectName(step)
  const reference=terms.find(t=>t.from>=step.from&&t.to<=step.to&&t.theorem&&t.symbol)?.symbol??undefined
  const [detail,setDetail]=useState(false)
  const [run,setRun]=useState(0)
  const [playing,setPlaying]=useState(!reduce)
  const [p,seek]=useState(reduce?1:0)
  const records=step.rewrites
  const duration=detail?Math.max(2800,records.length*1350):effect==='simp'?3900:3000
  const row=Math.min(records.length-1,Math.floor(p*records.length))
  const name=step.tactic.trim().split(/\s/)[0]
  useEffect(()=>{
    if(!playing)return
    const initial=performance.now()-p*duration
    let frame=0
    function tick(now:number){
      const v=Math.min(1,Math.max(0,(now-initial)/duration))
      seek(v)
      if(v<1) frame=requestAnimationFrame(tick)
      else setPlaying(false)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[playing,duration,run])
  useEffect(()=>{if(reduce){setPlaying(false);seek(1)}},[reduce])
  const start=()=>{seek(0);setRun(n=>n+1);setPlaying(true)}
  const switchMode=(next:boolean)=>{
    setDetail(next)
    if(!reduce)start()
    else{seek(1);setPlaying(false)}
  }
  const gotoRewrite=(n:number)=>{setPlaying(false);seek(n===records.length-1?1:(n+.1)/records.length)}
  return <div className="animation">
    <div className="animation-head">
      <code>{name}</code>
      <div className="flush">
        <IconButton label="Previous tactic" disabled={active===0} onClick={()=>select(active-1)}><ChevronLeft/></IconButton>
        {active+1} / {steps.length}
        <IconButton label="Next tactic" disabled={active===steps.length-1} onClick={()=>select(active+1)}><ChevronRight/></IconButton>
      </div>
    </div>
    <p>{step.failed?'Lean rejected this step. Inspect the error in InfoView.':step.placeholder?'This placeholder still needs a proof.':Object.hasOwn(kinds,name)?kinds[name]:'Compare the goals reported by Lean before and after this tactic.'}</p>
    {effect==='simp'&&<div className="animation-toggle">
      <div className="segment"><button aria-pressed={!detail} onClick={()=>{if(detail){switchMode(false)}}}>Quick</button>
        <button disabled={!records.length} aria-pressed={detail} onClick={()=>{if(!detail){switchMode(true)}}}>Detailed</button></div>
      <small>{records.length?records.length+' Lean rewrites':'No trace · states only'}</small>
    </div>}
    <div className="scene" data-effect={effect} key={detail?1:0}>
      {detail&&records.length?<div className="trace">
        <div className="trace-nav">
          <IconButton label="Previous rewrite" disabled={row===0} onClick={()=>gotoRewrite(row-1)}><ChevronLeft/></IconButton>
          <small>Rewrite {row+1} of {records.length}</small>
          <IconButton label="Next rewrite" disabled={row===records.length-1} onClick={()=>gotoRewrite(row+1)}><ChevronRight/></IconButton>
        </div>
        <code>{records[row].before}</code>
        <button onClick={()=>explore(records[row].rule)}>{records[row].rule}<ArrowUpRight/></button>
        <ArrowDown/><code>{records[row].after}</code>
        {p===1&&<Outcome step={step}/>}
      </div>:effect==='simp'&&records.length?<FastSimp step={step} p={p} reduce={reduce}/>:<Transition step={step} p={p} effect={effect} reduce={reduce} reference={reference} explore={explore}/>}
    </div>
    <div className="player">
      <IconButton label="Replay animation" onClick={start}><RotateCcw/></IconButton>
      <IconButton className="play" label={playing?'Pause animation':'Play animation'} onClick={()=>{
        if(!playing&&p>=1)start();else setPlaying(!playing)
      }}>{playing?<Pause/>:<Play/>}</IconButton>
      <input aria-label="Animation position" type="range" min="0" max="1000" value={Math.round(p*1000)} onChange={e=>{setPlaying(false);seek(+e.target.value/1000)}}/>
      <span>{Math.round(100*p)}%</span>
    </div>
  </div>
}
