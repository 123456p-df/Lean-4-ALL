import {useEffect,useMemo,useState, type ButtonHTMLAttributes, type ReactNode} from 'react'
import katex from 'katex'
import type {Formula, MathNode} from '../types'
import {containsFalse,formulaLines,quantified,tex} from '../math'

export function MathText({value, display=false,concept,fallback,witnessSlots=false,mark=false}:{value:string,mark?:boolean,display?:boolean,concept?:(id:string)=>void,fallback?:string,witnessSlots?:boolean}) {
  const interactive=Boolean(concept)
  const markup = useMemo(() => {
    try { return katex.renderToString(value, {
      displayMode:display, strict:'ignore', throwOnError:true, maxSize:10, maxExpand:200,
      trust:ctx=>ctx.command==='\\htmlData' && Object.keys(ctx.attributes).length===1 && (
        (mark && ctx.attributes['data-rewrite']==='match') ||
        (interactive && /^0(\.(\d+|e))*$/.test(ctx.attributes['data-concept']??'')) ||
        (witnessSlots && /^0(\.\d+)*$/.test(ctx.attributes['data-witness-slot']??'')))
    }) } catch { return null }
  }, [value,display,interactive,witnessSlots,mark])
  return markup ? <span className="formula" onClick={concept?e=>{
    const key=(e.target as Element).closest<HTMLElement>('[data-concept]')?.dataset.concept
    if(key)concept(key)
  }:undefined} dangerouslySetInnerHTML={{__html:markup}}/> : <code>{fallback??value}</code>
}
export function FormulaNotes({tree,open}:{tree:MathNode,open?:Set<string>}) {
  return containsFalse(tree,open)?<small className="formula-notation">⊥ means False, a contradiction.</small>:null
}
export function FormulaView({f,witnessSlots=false,concept,highlight}:{f:Formula,highlight?:MathNode,witnessSlots?:boolean,concept?:(id:string)=>void}) {
  if(f.tree.kind==='raw')return <code>{f.lean}</code>
  const interactive=Boolean(concept)
  const split=quantified(f.tree)&&(f.lean.length>21||f.tree.args?.[1]?.kind==='forall'||f.tree.args?.[1]?.kind==='exists'||f.tree.args?.[1]?.name==='implies')
  const lines=split?formulaLines(f.tree,new Set(),interactive,witnessSlots,highlight):
    [tex(f.tree,undefined,'0',0,interactive,witnessSlots,highlight)]
  return <span className={'formula-view'+(lines.length>1?' formula-stack':'')}>
    {lines.map((line,i)=><MathText key={i} value={line} fallback={f.lean} concept={concept}
      witnessSlots={witnessSlots} mark={!!highlight}/>)}
    <FormulaNotes tree={f.tree}/>
  </span>
}
export function Rich({text}:{text:string}) {
  return <>{text.split(/(~[^~\n]+~|`[^`\n]+`|\$[^$\n]+\$)/).map((p,i) => {
    if (i%2===0) return p
    if (p[0] !== '$') return <code key={i}>{p.slice(1,-1)}</code>
    const body = p.slice(1,-1).replaceAll('∧','\\land ').replaceAll('∨','\\lor ')
      .replaceAll('→','\\to ').replaceAll('¬','\\neg ').replaceAll('↔','\\iff ').replaceAll('False','\\bot\\,\\text{ (False)}')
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
