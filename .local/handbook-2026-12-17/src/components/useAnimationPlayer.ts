import {useEffect,useRef,useState} from 'react'

export function useAnimationPlayer(last:number,reduce:boolean,preview=false,suspended=false) {
  const start=preview&&reduce?last:0
  // Leave room for the impact and each side of the comparison to be seen
  // in a single run. The progress value still moves continuously from 0 to 1.
  const stageMs=last===1?(preview?1550:2100):(preview?760:1120)
  const [frame,setFrame]=useState(start)
  const [sample,setSample]=useState(start)
  const [auto,setAuto]=useState(preview&&!reduce)
  const [paused,setPaused]=useState(false)
  const sampleRef=useRef(start)
  const position=reduce?frame:sample
  const moving=position!==frame
  const stopped=paused||suspended
  const playing=!stopped&&(moving||auto)

  function publish(value:number) {
    sampleRef.current=value
    setSample(value)
  }
  useEffect(()=>{
    if(reduce){publish(frame);return}
    if(stopped||sampleRef.current===frame)return
    const from=sampleRef.current
    const duration=stageMs*Math.abs(frame-from)
    const start=performance.now()
    let request=0
    const tick=(now:number)=>{
      const fraction=Math.max(0,Math.min(1,(now-start)/duration))
      publish(fraction===1?frame:from+(frame-from)*fraction)
      if(fraction<1)request=requestAnimationFrame(tick)
    }
    request=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(request)
  },[frame,stopped,reduce,stageMs])
  useEffect(()=>{
    if(!auto||stopped||moving)return
    if(frame===last){setAuto(false);return}
    const timer=window.setTimeout(()=>setFrame(n=>n+1),reduce?1900:preview?360:850)
    return ()=>window.clearTimeout(timer)
  },[auto,frame,last,moving,stopped,reduce,preview])

  const seek=(next:number)=>{setAuto(false);setPaused(false);setFrame(next)}
  const reset=(play=false)=>{setFrame(0);publish(0);setPaused(false);setAuto(play)}
  const toggle=()=>{
    if(playing){setPaused(true);return}
    if(paused&&(moving||auto)){setPaused(false);return}
    if(frame===last)reset(true)
    else{setPaused(false);setAuto(true)}
  }
  const finish=()=>{seek(last);publish(last)}
  return {frame,position,moving:moving&&!stopped,seek,reset,finish,playback:{playing,toggle,replay:()=>reset(true)}}
}
