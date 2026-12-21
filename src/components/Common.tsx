import {useEffect,useMemo,useState, type ButtonHTMLAttributes, type ReactNode} from 'react'
import katex from 'katex'
import type {Formula} from '../types'
import {tex} from '../math'

export function MathText({value, display=false,concept,fallback}:{value:string,display?:boolean,concept?:(id:string)=>void,fallback?:string}) {
  const interactive=Boolean(concept)
  const markup = useMemo(() => {
    try { return katex.renderToString(value, {
      displayMode:display, strict:'ignore', throwOnError:true, maxSize:10, maxExpand:200,
      trust:ctx=>interactive && ctx.command==='\\htmlData' && Object.keys(ctx.attributes).length===1 &&
        /^0(\.(\d+|e))*$/.test(ctx.attributes['data-concept']??'')
    }) } catch { return null }
  }, [value,display,interactive])
  return markup ? <span className="formula" onClick={concept?e=>{
    const key=(e.target as Element).closest<HTMLElement>('[data-concept]')?.dataset.concept
    if(key)concept(key)
  }:undefined} dangerouslySetInnerHTML={{__html:markup}}/> : <code>{fallback??value}</code>
}
export function FormulaView({f}:{f:Formula}) {
  return f.tree.kind === 'raw' ? <code>{f.lean}</code> : <MathText value={tex(f.tree)} fallback={f.lean}/>
}
export function Rich({text}:{text:string}) {
  return <>{text.split(/(~[^~\n]+~|`[^`\n]+`|\$[^$\n]+\$)/).map((p,i) => {
    if (i%2===0) return p
    if (p[0] !== '$') return <code key={i}>{p.slice(1,-1)}</code>
    const body = p.slice(1,-1).replaceAll('∧','\\land ').replaceAll('∨','\\lor ')
      .replaceAll('→','\\to ').replaceAll('¬','\\neg ').replaceAll('↔','\\iff ').replaceAll('False','\\bot')
    return <MathText key={i} value={body}/>
  })}</>
}
export function IconButton({label,children,className='',...props}:
  {label:string,children:ReactNode} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={'icon-btn '+className} title={label} aria-label={label} {...props}>{children}</button>
}
export function Busy({label='Checking with Lean'}:{label?:string}) {
  const [slow,setSlow]=useState(false)
  useEffect(()=>{
    const timer=setTimeout(()=>setSlow(true),2200)
    return ()=>clearTimeout(timer)
  },[])
  return <div className="empty" role="status"><span className="loading-line"/>{label}…
    {slow&&<small>Loading Mathlib can take a few seconds on the first check.</small>}
  </div>
}
