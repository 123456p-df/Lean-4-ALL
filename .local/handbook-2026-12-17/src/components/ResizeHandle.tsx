import {useRef} from 'react'

type Props = {
  axis: 'x'|'y', min: number, max: number, step: number, value: number,
  region: string, label: string, pixels?: boolean, scale?: () => number, onSize: (size:number,commit:boolean) => void
}

export default function ResizeHandle({axis,min,max,step,value,region,label,pixels,scale,onSize}:Props) {
  const drag=useRef<{id:number,start:number,value:number,scale:number,last:number}|null>(null)
  const clamp=(n:number)=>Math.round(Math.max(min,Math.min(max,n)))
  return <div className={'resize-handle resize-'+axis} role="separator" tabIndex={0}
    aria-label={label} aria-controls={region} aria-orientation={axis==='x'?'vertical':'horizontal'}
    aria-valuemin={min} aria-valuemax={max} aria-valuenow={clamp(value)}
    aria-valuetext={clamp(value)+(axis==='x'&&!pixels?' percent':' pixels')} title={label}
    onKeyDown={e=>{
      const inc=axis==='x'?'ArrowRight':'ArrowDown'
      const dec=axis==='x'?'ArrowLeft':'ArrowUp'
      if(![inc,dec,'Home','End'].includes(e.key))return
      e.preventDefault()
      onSize(clamp(e.key==='Home'?min:e.key==='End'?max:value+(e.key===inc?step:-step)),true)
    }}
    onPointerDown={e=>{
      if(e.button!==0||!e.isPrimary)return
      e.preventDefault()
      drag.current={id:e.pointerId,start:axis==='x'?e.clientX:e.clientY,value,
        last:value,scale:scale?.()??1}
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
      const d=drag.current
      if(d?.id!==e.pointerId)return
      const next=clamp(d.value+((axis==='x'?e.clientX:e.clientY)-d.start)*d.scale)
      if(next!==d.last){d.last=next;onSize(next,false)}
    }}
    onLostPointerCapture={e=>{
      const d=drag.current
      if(d?.id!==e.pointerId)return
      drag.current=null
      if(d.last!==d.value)onSize(d.last,true)
    }}><span aria-hidden="true"/></div>
}
