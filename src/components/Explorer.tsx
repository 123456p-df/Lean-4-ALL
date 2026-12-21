import {useEffect,useState} from 'react'
import {ArrowDown, ArrowUpRight, Search, ArrowLeft} from 'lucide-react'
import {checkCode} from '../api'
import type {Choice,Declaration,Formula,Result} from '../types'
import {notes} from '../course/relations'
import {FormulaView,Busy} from './Common'

interface Props {code:string, symbol:string, explore:(n:string)=>void, translate:(c:Choice)=>void, data:Result}
export default function Explorer({code,symbol,explore,translate,data}:Props) {
  const [history,remember]=useState<string[]>([])
  const [query,setQuery]=useState(symbol)
  const [found,setFound]=useState<{name:string,detail?:Declaration|null,error?:string}>()
  const [retry,setRetry]=useState(0)
  useEffect(()=>{
    setQuery(symbol)
    const ctl=new AbortController()
    checkCode(code,symbol,ctl.signal).then(r=>{
      if(!ctl.signal.aborted)setFound({name:symbol,detail:r.detail})
    }).catch(e=>{if(!ctl.signal.aborted)setFound({name:symbol,error:e.message})})
    return ()=>ctl.abort()
  },[symbol,code,retry])
  const open=(n:string)=>{
    if(!n.trim()||n===symbol)return
    remember([...history,symbol]);explore(n.trim())
  }
  const local=[...new Set(data.terms.filter(t=>t.theorem || t.formula.tree.expanded).map(t=>t.symbol).filter((n):n is string=>!!n))]
  return <div className="scroll-view explorer" key={symbol}>
    <form className="lookup" onSubmit={e=>{e.preventDefault();open(query)}}>
      {history.length>0&&<button type="button" aria-label="Previous declaration" onClick={()=>{
        explore(history.at(-1)!);remember(history.slice(0,-1))
      }}><ArrowLeft/></button>}
      <input aria-label="Lean declaration" placeholder="Lean name, e.g. le_trans" value={query} onChange={e=>setQuery(e.target.value)} maxLength={160}/>
      <button aria-label="Look up declaration"><Search/></button>
    </form>
    {found?.name!==symbol?<Busy label="Reading the Lean environment"/>:found.error?<p>{found.error} <button className="link" onClick={()=>{setFound(undefined);setRetry(r=>r+1)}}>Retry</button></p>:
      !found.detail?<p>No declaration named <code>{symbol}</code> in this environment. Use its full Lean name.</p>:
      <Detail d={found.detail} open={open} translate={translate}/>}
    <Links title="In your code" values={local} open={open}/>
    <Links title="Course suggestions" values={['le_trans','And.intro','zero_add','abs'].filter(s=>s!==symbol)} open={open}/>
  </div>
}
function Links({title,values,open}:{title:string,values?:string[],open:(n:string)=>void}) {
  return values?.length?<><h3>{title}</h3><div className="related">{values.map(n=>
    <button key={n} onClick={()=>open(n)}>{n}<ArrowUpRight/></button>)}</div></>:null
}
function Detail({d,open,translate}:{d:Declaration,open:(n:string)=>void,translate:(c:Choice)=>void}) {
  const note=d.module&&Object.hasOwn(notes,d.name)?notes[d.name]:undefined
  const pick=(title:string,f:Formula)=>translate({title,formula:f})
  const module=d.module
  const source=module?.startsWith('Mathlib.')?'https://github.com/leanprover-community/mathlib4/blob/v4.30.0/'+module.replaceAll('.','/')+'.lean':
    module?.startsWith('Init.')?'https://github.com/leanprover/lean4/blob/v4.30.0/src/'+module.replaceAll('.','/')+'.lean':null
  return <>
    <div className="view-heading"><h2>{d.name}</h2><span>{d.kind}</span></div>
    {d.name!==d.canonical&&<small>Resolved by Lean to <code>{d.canonical}</code></small>}
    {(note?.meaning||d.doc)&&<p>{note?.meaning||d.doc}</p>}
    <div className="inference">
      {d.premises.length>0&&<>
        <span>Premises</span>
        <div>{d.premises.map((f,i)=><button key={i} onClick={()=>pick('Premise '+(i+1),f)}><FormulaView f={f}/></button>)}</div>
        <ArrowDown/><code>{d.name}</code><ArrowDown/>
      </>}
      <span>{d.kind==='definition'?'Result type':'Conclusion'}</span>
      <button onClick={()=>pick('Conclusion',d.conclusion)}><FormulaView f={d.conclusion}/></button>
    </div>
    <h3>Lean signature</h3>
    <pre className="source">{d.name}{d.universes.length?'.{'+d.universes.join(', ')+'}':''} : {d.signature}</pre>
    {d.params.length>0&&<details><summary>Parameters ({d.params.length})</summary>
      {d.params.map((p,i)=><pre key={i}>{p.name} : {p.type}{p.implicit?' (implicit)':''}</pre>)}
    </details>}
    {d.value&&<><h3>Definition</h3><button className="source definition" onClick={()=>pick('Definition',d.value!)}>{d.value.lean}</button></>}
    {note?.use&&<><h3>Example</h3><pre className="source">{note.use}</pre></>}
    <Links title="Related statements" values={note?.related} open={open}/>
    <Links title="Try next" values={note?.next} open={open}/>
    <Links title={d.kind==='theorem'?'Direct proof references':'Direct definition references'} values={d.dependencies} open={open}/>
    {d.dependencies.length>0&&<p className="proof-note">Selected constants in Lean’s term. Related statements and suggestions are teaching links.</p>}
    {source?<a className="link" href={source+(d.line?'#L'+d.line:'')} target="_blank" rel="noreferrer">View source<ArrowUpRight/></a>:<small>{d.module??'Current document'}{d.line?' · line '+d.line:''}</small>}
  </>
}
