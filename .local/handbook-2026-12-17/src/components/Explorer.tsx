import {useEffect,useState} from 'react'
import {ArrowDown, ArrowRight, ArrowUpRight, Search, ArrowLeft} from 'lucide-react'
import {checkCode} from '../api'
import type {Choice,Declaration,Formula,Result} from '../types'
import {nngTopics,type NngResources} from '../course/nngResources'
import {notes} from '../course/relations'
import {examplesFor,fromDeclaration,topicNamed} from '../course/handbook'
import {ArgumentGuide,Examples,SyntaxEntry} from './ArgumentGuide'
import {FormulaView,Busy} from './Common'

interface Props {code:string, symbol:string, explore:(n:string)=>void, translate:(c:Choice)=>void, data:Result,nng?:NngResources}
export default function Explorer({code,symbol,explore,translate,data,nng}:Props) {
  const [history,remember]=useState<string[]>([])
  const [query,setQuery]=useState(symbol)
  const [found,setFound]=useState<{name:string,detail?:Declaration|null,error?:string}>()
  const [retry,setRetry]=useState(0)
  const [unavailable,setUnavailable]=useState(false)
  useEffect(()=>{
    setQuery(symbol)
    setUnavailable(false)
    const ctl=new AbortController()
    checkCode(code,symbol,ctl.signal).then(r=>{
      if(!ctl.signal.aborted)setFound({name:symbol,detail:r.detail})
    }).catch(e=>{if(!ctl.signal.aborted)setFound({name:symbol,error:e.message})})
    return ()=>ctl.abort()
  },[symbol,code,retry])
  const open=(n:string)=>{
    const name=n.trim()
    if(!name)return
    const item=nng?.lookup(name)
    if(nng&&!item){setUnavailable(true);return}
    setUnavailable(false)
    const target=item?.canonical??name
    if(target===symbol)return
    remember([...history,symbol]);explore(target)
  }
  const local=[...new Set(data.terms.filter(t=>t.theorem || t.formula.tree.expanded).map(t=>t.symbol).filter((n):n is string=>!!n&&(!nng||!!nng.lookup(n))))]
  const allowed=nng?(name:string)=>!!nng.lookup(name):undefined
  return <div className="scroll-view explorer" key={symbol}>
    <form className="lookup" onSubmit={e=>{e.preventDefault();open(query)}}>
      {history.length>0&&<button type="button" aria-label="Previous declaration" onClick={()=>{
        explore(history.at(-1)!);remember(history.slice(0,-1))
      }}><ArrowLeft/></button>}
      <input aria-label="Lean declaration" aria-describedby="lean-lookup-help" placeholder={nng?'Available name, e.g. Nat.succ':'Name to look up, e.g. le_trans'} value={query} onChange={e=>{setQuery(e.target.value);setUnavailable(false)}} maxLength={160}/>
      <button aria-label="Look up declaration"><Search/></button>
    </form>
    <p id="lean-lookup-help" className="lookup-help">{nng?<>Explore an available declaration such as <code>Nat.succ</code>.</>:
      <>Enter a Lean name and press Enter to see its type and meaning. Try <code>id</code>, <code>le_trans</code> or <code>Nat</code>.</>}</p>
    {unavailable?<p role="status">This name is not available in the NNG Handbook.</p>:found?.name!==symbol?<Busy label="Reading the Lean environment"/>:found.error?<p>{found.error} <button className="link" onClick={()=>{setFound(undefined);setRetry(r=>r+1)}}>Retry</button></p>:
      !found.detail&&topicNamed(symbol)&&(!nng||nngTopics.some(t=>t.id===symbol||t.label===symbol))?<SyntaxEntry name={symbol} scoped={Boolean(nng)}/>:
      !found.detail?<p>No declaration named <code>{symbol}</code> in this environment. Use its full Lean name.</p>:
      <Detail d={found.detail} open={open} translate={translate} allowed={allowed}/>}
    <Links title="In your code" values={local} open={open}/>
    <Links title="Course suggestions" values={(nng?nng.given.slice(0,4).map(d=>d.canonical):['le_trans','And.intro','zero_add','abs']).filter(s=>s!==symbol)} open={open}/>
  </div>
}
function Links({title,values,open}:{title:string,values?:string[],open:(n:string)=>void}) {
  return values?.length?<><h3>{title}</h3><div className="related">{values.map(n=>
    <button key={n} onClick={()=>open(n)}>{n}<ArrowUpRight/></button>)}</div></>:null
}
function Detail({d,open,translate,allowed}:{d:Declaration,open:(n:string)=>void,translate:(c:Choice)=>void,allowed?:(name:string)=>boolean}) {
  const note=!allowed&&d.module&&Object.hasOwn(notes,d.name)?notes[d.name]:undefined
  const show=(values?:string[])=>allowed?values?.filter(allowed):values
  const dependencies=show(d.dependencies)
  const pick=(title:string,f:Formula)=>translate({title,formula:f})
  const inputs=d.params.filter(p=>!p.implicit)
  const result=d.conclusion.lean
  const identity=d.module&&d.canonical==='id'
  const callable=d.kind==='definition'&&(inputs.length>0||d.premises.length>0)
  const proposition=result==='Prop'
  const type=/^(?:Sort|Type)(?:\s|$)/.test(result)
  const classification=()=>{
    if(d.kind==='theorem')return ['Theorem',d.premises.length
      ?'To use this result, supply proofs of the premises shown below. You then get the conclusion.'
      :'This statement has already been proved. You can use it when its conclusion matches your goal.']
    if(identity)return ['Identity function','The letter α stands for any type. Give id a value of that type and you get the very same value back. For example, id 7 returns 7.']
    if(d.module&&d.canonical==='Nat')return ['Natural numbers','Nat is the type written ℕ in math. Its values start at 0 and continue with 1, 2, 3 and so on.']
    if(d.kind==='axiom')return ['Axiom','Lean accepts this statement or constant as given.']
    if(d.kind==='constructor')return ['Constructor','Use this to build a value or a proof of the result type shown below.']
    if((d.kind==='inductive'||d.kind==='definition')&&proposition)
      return inputs.length?['Predicate','Supply the inputs to get a statement that you can prove or disprove. Prop is the type of such statements.']:
        ['Proposition','This is a statement. A term of this type is a proof of the statement.']
    if(d.kind==='inductive')return ['Inductive type','Its constructors describe how to build values of this type.']
    if(type)return [inputs.length?'Type constructor':'Type',inputs.length?'Supply the inputs to form a type.':'This name describes a type of value.']
    if(callable)return ['Function definition','The inputs below are what you give this function. Its result has type '+result+'.']
    if(d.kind==='definition')return ['Definition','This name stands for a value of type '+result+'.']
    return ['Lean declaration','The signature below gives the type associated with this name.']
  }
  const [kindLabel,kindMeaning]=classification()
  const showInputs=inputs.length>0&&d.kind!=='theorem'
  const module=d.module
  const source=module?.startsWith('Mathlib.')?'https://github.com/leanprover-community/mathlib4/blob/v4.30.0/'+module.replaceAll('.','/')+'.lean':
    module?.startsWith('Init.')?'https://github.com/leanprover/lean4/blob/v4.30.0/src/'+module.replaceAll('.','/')+'.lean':null
  return <>
    <div className="view-heading"><h2>{d.name}</h2><span>{d.kind}</span></div>
    {d.name!==d.canonical&&<small>Resolved by Lean to <code>{d.canonical}</code></small>}
    <div className="declaration-kind"><strong>{kindLabel}</strong><p>{kindMeaning}</p></div>
    {!allowed&&!identity&&(note?.meaning||d.doc)&&<p>{note?.meaning||d.doc}</p>}
    {(d.kind==='theorem'||d.kind==='constructor')&&<ArgumentGuide item={fromDeclaration(d)} scoped={Boolean(allowed)}/>}
    <div className="inference">
      {showInputs&&<div className="type-flow">
        <div><small>{inputs.length===1?'Input':'Inputs'}</small>{inputs.map((p,i)=><code key={i}>{p.name} : {p.type}</code>)}</div>
        <ArrowRight aria-hidden="true"/><code>{d.name}</code><ArrowRight aria-hidden="true"/>
        <div><small>{proposition?'Statement':type?'Type lives in':'Result type'}</small>
          <button onClick={()=>pick('Result type',d.conclusion)}><FormulaView f={d.conclusion}/></button></div>
      </div>}
      {d.premises.length>0&&<>
        <span>Premises</span>
        <div>{d.premises.map((f,i)=><button key={i} onClick={()=>pick('Premise '+(i+1),f)}><FormulaView f={f}/></button>)}</div>
        {!showInputs&&<><ArrowDown/><code>{d.name}</code><ArrowDown/></>}
      </>}
      {!showInputs&&<><span>{d.kind==='theorem'?'Conclusion':type?'Universe':'Result type'}</span>
        <button onClick={()=>pick('Conclusion',d.conclusion)}><FormulaView f={d.conclusion}/></button></>}
    </div>
    <h3>Lean signature</h3>
    <pre className="source">{d.name}{d.universes.length?'.{'+d.universes.join(', ')+'}':''} : {d.signature}</pre>
    {d.params.length>0&&<details><summary>Parameters ({d.params.length})</summary>
      {d.params.map((p,i)=><pre key={i}>{p.name} : {p.type}{p.implicit?' (implicit)':''}</pre>)}
    </details>}
    {d.value&&<><h3>Definition</h3><button className="source definition" onClick={()=>pick('Definition',d.value!)}>{d.value.lean}</button></>}
    {!allowed&&d.module&&examplesFor(d.name).length>0?<><h3>Worked examples</h3><Examples name={d.name}/></>:
      note?.use&&<><h3>Example</h3><pre className="source">{note.use}</pre></>}
    <Links title="Related statements" values={show(note?.related)} open={open}/>
    <Links title="Try next" values={show(note?.next)} open={open}/>
    <Links title={d.kind==='theorem'?'Direct proof references':'Direct definition references'} values={dependencies} open={open}/>
    {Boolean(dependencies?.length)&&<p className="proof-note">Selected constants in Lean’s term. Related statements and suggestions are teaching links.</p>}
    {source?<a className="link" href={source+(d.line?'#L'+d.line:'')} target="_blank" rel="noreferrer">View source<ArrowUpRight/></a>:<small>{d.module??'Current document'}{d.line?' · line '+d.line:''}</small>}
  </>
}
