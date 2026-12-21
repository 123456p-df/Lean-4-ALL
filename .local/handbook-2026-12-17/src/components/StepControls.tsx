import {useEffect,useEffectEvent,useState} from 'react'
import {ChevronLeft,ChevronRight,Pause,Play,RotateCcw} from 'lucide-react'
import {IconButton} from './Common'

type Props={kind:'proof'|'animation',index:number,count:number,label?:string,reduce:boolean,
  cancel?:number,onSelect:(next:number,automatic:boolean)=>void,
  playback?:{playing:boolean,toggle:()=>void,replay:()=>void}}

export default function StepControls({kind,index,count,label,reduce,cancel,onSelect,playback}:Props) {
  const [auto,setAuto]=useState(false)
  const playing=playback?.playing??auto
  const advance=useEffectEvent((next:number)=>onSelect(next,true))
  const last=count-1
  useEffect(()=>{setAuto(false)},[cancel])
  useEffect(()=>{
    if(!auto)return
    if(index>=last){setAuto(false);return}
    const timer=window.setTimeout(()=>advance(index+1),reduce?2100:1900)
    return ()=>window.clearTimeout(timer)
  },[index,last,auto,reduce])
  const change=(i:number)=>{setAuto(false);onSelect(i,false)}
  const start=()=>{onSelect(0,true);setAuto(true)}
  const toggle=()=>{
    if(auto)setAuto(false)
    else if(index===last)start()
    else setAuto(true)
  }
  const step=kind==='proof'?'step':'animation step'
  return <div className="player step-player" aria-label={kind==='proof'?'Proof steps':'Animation steps'}>
    <button className="secondary" aria-label={'Previous '+step} disabled={index===0} onClick={()=>change(index-1)}><ChevronLeft/>Previous</button>
    <div className="step-center">
      <span className="step-readout" aria-live={playing?'off':'polite'}>{label&&<strong>{label}</strong>}{kind==='proof'&&index===0?'Starting goal':`Step ${kind==='proof'?index:index+1} of ${kind==='proof'?last:count}`}</span>
      {count>1&&<div className="step-playback">
        <IconButton label={'Replay '+kind} disabled={index===0&&!playing} onClick={playback?.replay??start}><RotateCcw/></IconButton>
        <IconButton label={(playing?'Pause ':'Play ')+kind} onClick={playback?.toggle??toggle}>{playing?<Pause/>:<Play/>}</IconButton>
      </div>}
    </div>
    <button className="secondary" aria-label={'Next '+step} disabled={index>=last} onClick={()=>change(index+1)}>Next<ChevronRight/></button>
  </div>
}
