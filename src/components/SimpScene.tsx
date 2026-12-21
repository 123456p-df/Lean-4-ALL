import {useLayoutEffect, useRef, useState} from 'react'
import {MathText} from './Common'
import {Outcome} from './Transitions'
import {tex} from '../math'
import {ease,fade,survivor} from '../scene'
import type {MathNode, Step} from '../types'

function SimpMark({progress:p}:{progress:number}) {
  const fall=Math.min(1,p/.41)
  const burst=ease((p-.405)/.4)
  return <>
    <svg className="simp-mark" aria-hidden="true" viewBox="0 0 110 115"
      style={{opacity:1-fade(p,.41,.05), transform:`translate(-50%, ${-165+139*fall*fall}px) rotate(${(1-fall)*-23}deg) scale(${1+.12*fall})`}}>
      <path d="M63 39Q66 13 87 16" fill="none" stroke="#89704e" strokeWidth="4" strokeLinecap="round"/>
      <path d="M88 2l3 9 10-3-7 8 8 5-11-1-4 9-1-10-10 1 8-6-6-8 9 5Z" fill="#f4a83d"/>
      <path d="M46 38l5-14 25 8-5 14" fill="#363059"/>
      <circle cx="50" cy="70" r="39" fill="#302a52"/>
      <path d="M20 57Q26 42 43 39" stroke="#8d86c2" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <rect x="16" y="56" width="68" height="30" rx="8" fill="#f8f6ff"/>
      <text x="50" y="77" textAnchor="middle" fontFamily="monospace" fontSize="21" fontWeight="700" fill="#4c3dd5">simp</text>
    </svg>
    {p>.4&&p<.85&&<div className="particles" aria-hidden="true">
      {Array.from({length:42},(_,i)=>{
        const a=i*2.39996
        const speed=55+((i*17)%115)
        return <i key={i} style={{
          background:['#7c66fd','#e99c30','#27b198','#c2baff'][i%4],
          opacity:1-fade(p,.48,.35),
          transform:`translate(${Math.cos(a)*speed*burst}px,${Math.sin(a)*speed*burst+45*burst*burst}px) rotate(${a*61*burst}deg) scale(${1.6-burst})`
        }}/>
      })}
    </div>}
  </>
}

type Piece={value:string,keep?:boolean}
function pieces(n:MathNode, keep:MathNode, right=false):Piece[] {
  if(n.kind==='op'&&n.args && (n.name==='HAdd.hAdd'||n.name==='HMul.hMul')){
    const times=n.name==='HMul.hMul'
    // Keep the grouping of both products and nested sums.
    const parts=[...pieces(n.args[0],keep,times),{value:times?'\\cdot':'+'},...pieces(n.args[1],keep,true)]
    return (times||right)?[{value:'('},...parts,{value:')'}]:parts
  }
  return [{value:tex(n),keep:n.kind==='atom'&&n.name===keep.name}]
}

export default function FastSimp({step,p,reduce}:{step:Step,p:number,reduce:boolean}) {
  const initial=step.before[0].target
  const result=survivor(step)
  const bits:Piece[]=result?pieces(initial.tree.args![0],result):[{value:tex(initial.tree)}]
  const index=bits.filter(b=>b.keep).length===1 ? bits.findIndex(b=>b.keep):-1
  const active=useRef<HTMLSpanElement>(null)
  const [offset,setOffset]=useState({x:0,y:0})
  useLayoutEffect(()=>{
    const word=active.current
    const stage=word?.offsetParent
    if(!word||!stage)return
    function measure() {
      if(!stage||!word)return
      setOffset({x:stage.clientWidth/2-word.offsetLeft-word.offsetWidth/2,
        y:stage.clientHeight/2-word.offsetTop-word.offsetHeight/2-26})
    }
    const resize=new ResizeObserver(measure)
    resize.observe(stage)
    resize.observe(word)
    measure()
    return ()=>resize.disconnect()
  },[step])
  const spread=ease((p-.405)/.23)
  const slide=ease((p-.44)/.32)
  const gone=1-fade(p,.43,.19)
  return <div className="fast-simp">
    <div className="simp-bits" aria-label={result?'Left side of the equality':'Before'}>
      {bits.map((bit,i)=>{
        const stay=index===i
        const style=stay?{
          opacity:reduce?gone:1, color:p>.32?'var(--purple-deep)':'inherit',
          transform:reduce?'none':'translate('+offset.x*slide+'px,'+offset.y*slide+'px) scale('+(1+.55*slide)+')'
        }:{
          opacity:gone,
          color:p>.28&&p<.53?'var(--warn)':'inherit',
          transform:reduce?'none':'translate('+((i-bits.length/2)*spread*12)+'px,'+Math.sin(2*i)*65*spread+
            'px) rotate('+Math.cos(i)*54*spread+'deg) scale('+(1-spread*.53)+')'
        }
        return <span className={stay?'surviving-term':''} key={i} ref={stay?active:undefined} style={style}>
          <MathText value={bit.value}/>
        </span>
      })}
    </div>
    {!reduce&&<SimpMark progress={p}/>}
    <div className="simp-result" style={{opacity:fade(p,.6,.16)}}>
      {result&&(index===-1||reduce)?<MathText value={tex(result)}/>:result?<span className="reserve-term"/>:null}
      <Outcome step={step}/>
    </div>
  </div>
}
