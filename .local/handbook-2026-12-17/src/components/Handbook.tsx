import {useLayoutEffect,useEffect,useMemo,useState,useRef} from 'react'
import {ArrowLeft,ArrowUpRight,BookOpenText,Search,X} from 'lucide-react'
import {checkCode} from '../api'
import {asName,findItems,findTopics,fromDeclaration,isName,library,queryText,statement,topics,type HandbookItem} from '../course/handbook'
import type {Goal} from '../types'
import {nngTopics,type NngResources} from '../course/nngResources'
import {formsIn} from '../course/recognize'
import {ArgumentGuide,SyntaxEntry} from './ArgumentGuide'
import {Busy,IconButton} from './Common'
import ResizeHandle from './ResizeHandle'

type Selection={item:HandbookItem}|{syntax:string}|{lookup:string}
type PanelProps={
  code:string,body:string,items:HandbookItem[],initial?:Goal,select?:HandbookItem,
  nng?:NngResources,
  width:number,max:number,setWidth:(n:number,commit:boolean)=>void,
  close:()=>void,explore:(symbol:string)=>void,learnCalc:()=>void
}

function Reference({d,show}:{d:HandbookItem,show:()=>void}){
  return <button type="button" data-ref={d.name} onClick={show} title={d.name+' : '+d.signature}>
    <code>{d.name}</code><span>{statement(d)}</span>
  </button>
}

export function ReferenceBar({items,ranked,active,show,tutorial}:{items:HandbookItem[],ranked:HandbookItem[],active:boolean,
  show:(item?:HandbookItem)=>void,tutorial?:()=>void}){
  const strip=useRef<HTMLDivElement>(null)
  const [overflow,setOverflow]=useState(false)
  useLayoutEffect(()=>{
    const row=strip.current
    if(!row)return
    const measure=()=>setOverflow(row.scrollWidth>row.clientWidth+1)
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(row)
    return ()=>observer.disconnect()
  },[items])
  const shown=overflow?ranked:items
  // Keep the first suggestion visible after an edit. Leave manual scrolling
  // and keyboard focus alone while the user is browsing the row.
  useLayoutEffect(()=>{
    const row=strip.current
    if(row&&!row.contains(document.activeElement))row.scrollLeft=0
  },[shown[0]?.canonical])
  return <div className="reference-bar">
    <button className="show-handbook" aria-label={active?'Hide handbook':'Open handbook'}
      aria-expanded={active} aria-controls={active?'handbook':undefined} onClick={()=>show()}>
      <BookOpenText/>Handbook</button>
    {tutorial&&<button className="calc-link" onClick={tutorial}>Learn calc</button>}
    {items.length>0&&<div ref={strip} className="nearby" role="group" aria-label="Useful declarations">
      <code className="check-label">#check</code>
      {shown.map(d=><Reference key={d.canonical} d={d} show={()=>show(d)}/>)}
    </div>}
  </div>
}

function CheckedEntry({item,explore,live=false,scoped=false}:{item:HandbookItem,explore:(s:string)=>void,live?:boolean,scoped?:boolean}){
  return <>
    <div className="view-heading"><h2>{item.name}</h2><span>{item.kind}</span></div>
    <div className="entry-shape"><code>{statement(item)}</code></div>
    <ArgumentGuide item={item} compact scoped={scoped}/>
    <h3>{live?'Current Lean signature':'Course Lean signature'}</h3>
    <pre className="source">#check {item.name}{'\n'}{item.name} : {item.signature}</pre>
    {item.name!==item.canonical&&<small>Resolved as <code>{item.canonical}</code></small>}
    <button className="link" onClick={()=>explore(item.canonical)}>Open in Explorer<ArrowUpRight/></button>
  </>
}

function LiveEntry({code,name,explore}:{code:string,name:string,explore:(s:string)=>void}){
  const [reply,setReply]=useState<{code:string,item?:HandbookItem,error?:string}>()
  // Only explicit lookups enter the worker queue. Never append the query to a proof.
  useEffect(()=>{
    const controller=new AbortController()
    checkCode(code,name,controller.signal).then(data=>{
      if(!controller.signal.aborted)setReply({code,item:data.detail?fromDeclaration(data.detail):undefined})
    }).catch(e=>{if(!controller.signal.aborted)setReply({code,error:e.message})})
    return ()=>controller.abort()
  },[code,name])
  if(!reply||reply.code!==code)return <Busy label="Checking the Lean name"/>
  return <div className="entry-body">{reply.item?<CheckedEntry item={reply.item} explore={explore} live/>:
    <p>{reply.error??<>No declaration named <code>{name}</code> in this document. Check the spelling or include its namespace.</>}</p>}</div>
}

export default function Handbook({code,body,items,initial,select,nng,width,max,setWidth,close,explore,learnCalc}:PanelProps) {
  const [query,setQuery]=useState('')
  const [current,choose]=useState<Selection|undefined>(select?.local?{lookup:select.canonical}:select?{item:select}:undefined)
  const [lookupCode,setLookupCode]=useState(code)
  const available=useMemo(()=>nng?.items??library(items),[items,nng])
  const suggested=useMemo(()=>new Set(formsIn(body)),[body])
  const text=queryText(query)
  const matches=text?(nng?.search(text)??findItems(available,text)):items
  const syntax=text?findTopics(text,nng?nngTopics:topics):(nng?nngTopics:topics).filter(t=>suggested.has(t.id))
  const locals=initial?.locals.filter(h=>h.isProp)??[]
  const content=useRef<HTMLDivElement>(null)
  const search=useRef<HTMLInputElement>(null)
  useEffect(()=>{
    content.current?.scrollTo(0,0)
  },[current,query])
  useEffect(()=>{if(!select)search.current?.focus({preventScroll:true})},[select])
  const submit=()=>{
    const name=asName(query)
    if(!name)return
    const tactic=syntax.find(t=>t.label===text||t.id===text)
    const item=nng?.lookup(name)??matches.find(t=>t.name===name||t.canonical===name)
    if(tactic)choose({syntax:tactic.id})
    else if(item&&!item.local)choose({item})
    else if(!nng&&isName(name)){
      setLookupCode(code)
      choose({lookup:item?.canonical??name})
    }else if(matches[0])choose({item:matches[0]})
    else if(syntax[0])choose({syntax:syntax[0].id})
  }
  const see=(d:HandbookItem)=>{
    if(d.local){setLookupCode(code);choose({lookup:d.canonical})}
    else choose({item:d})
  }
  return <aside id="handbook" aria-label="Lean handbook" data-scope={nng?'nng':'mil'}>
    <div className="handbook-title"><BookOpenText/><h2>{nng?'NNG Handbook':'Handbook'}</h2>
      <IconButton label="Close handbook" className="flush" onClick={close}><X/></IconButton>
    </div>
    <form className="handbook-search" role="search" onSubmit={e=>{e.preventDefault();submit()}}>
      <input type="search" ref={search} aria-label="Search the handbook" value={query}
        placeholder={nng?'Find a rule, result or tactic':'Theorem, tactic or formula'} maxLength={160} spellCheck={false} autoComplete="off"
        onChange={e=>{setQuery(e.target.value);choose(undefined)}}/>
      <button type="submit" disabled={!text} aria-label={nng?'Search NNG Handbook':'Look up in Lean'}><Search/></button>
    </form>
    <div ref={content} className="handbook-scroll">
      {current?<><button className="link handbook-back" onClick={()=>{choose(undefined);search.current?.focus()}}>
        <ArrowLeft/>{text?'Results':'For this proof'}</button>
        {'lookup' in current?<>{lookupCode!==code&&<button className="link" onClick={()=>setLookupCode(code)}>Refresh for this edit</button>}
          <LiveEntry key={current.lookup} name={current.lookup} code={lookupCode} explore={explore}/></>:
          <div className="entry-body">{'item' in current?<CheckedEntry item={current.item} explore={explore} scoped={Boolean(nng)}/>:
            <><SyntaxEntry name={current.syntax} scoped={Boolean(nng)}/>
              {current.syntax==='calc'&&<button className="link" onClick={learnCalc}>Learn calc</button>}
            </>}</div>}
      </>:<>
        <p className="search-note">{nng?<>Use the supplied rules and results you have proved. Named results appear here when you complete their exercises.</>:
          <>Try <code>le_trans</code> or <code>rintro</code>. Press Enter to look up a full Lean name.</>}</p>
        {!text&&locals.length>0&&<div className="reference-locals"><h3>Given in this proof</h3>
          {locals.map((h,i)=><code key={i}>{h.name} : {h.type.lean}</code>)}
        </div>}
        {matches.length>0&&(Boolean(text)||!nng)&&<div className="declaration-list">
          <h3>{text?'Declarations':'Useful here'} <span>{matches.length}</span></h3>
          {matches.map(d=><Reference key={d.canonical} d={d} show={()=>see(d)}/>)}
        </div>}
        {nng&&!text&&[{heading:'Given rules',rows:nng.given},{heading:'Proved in NNG',rows:nng.earned}]
          .map(({heading,rows})=><div className="declaration-list" key={heading}>
            <h3>{heading} <span>{rows.length}</span></h3>
            {rows.length?rows.map(d=><Reference key={d.canonical} d={d} show={()=>see(d)}/>):
              <p className="search-note">Complete a named exercise to add its result here.</p>}
          </div>)}
        {syntax.length>0&&<div className="declaration-list">
          <h3>{text?'Syntax':'Syntax for this proof'}</h3>
          {syntax.map(t=><button key={t.id} onClick={()=>choose({syntax:t.id})}><code>{t.label}</code><span>{t.summary}</span></button>)}
        </div>}
        {text&&!matches.length&&!syntax.length&&<p className="search-note">{nng?'No available rule, proved result or syntax matches this search.':
          <>No course match. {isName(asName(query))?'Press Enter to check this name in the current Lean document.':'Try part of a name, such as mul_.'}</>}</p>}
      </>}
    </div>
    <ResizeHandle axis="x" min={248} max={max} step={16} value={width} pixels region="handbook" label="Resize handbook" onSize={setWidth}/>
  </aside>
}
