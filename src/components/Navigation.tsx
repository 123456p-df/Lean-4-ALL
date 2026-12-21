import {useEffect,useMemo,useRef,useState, type ReactNode} from 'react'
import {ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, Command, FileCode2, Search, Settings2, X, Moon, Sun, PanelLeft, GraduationCap, CircleHelp, BookMarked} from 'lucide-react'
import {chapters,lessons,type Lesson} from '../course/lessons'
import {snippet,type Block} from '../course/context'
import {IconButton,Rich} from './Common'

type ModalProps={title:string,children:ReactNode,close:()=>void,wide?:boolean}
export function Modal({title,children,close,wide}:ModalProps) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=ref.current!
    el.showModal()
    el.querySelector('input')?.focus()
    return ()=>el.close()
  },[])
  return <dialog ref={ref} className={wide?'reader':''} aria-label={title} onCancel={close} onClick={e=>{
    if(e.target===ref.current) {
      const box=ref.current.getBoundingClientRect()
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close()
    }
  }}>
    <div className="dialog-top"><h2>{title}</h2><IconButton label="Close" onClick={close}><X/></IconButton></div>
    <div className="dialog-body">{children}</div>
  </dialog>
}

export function Header({lesson,dark,toggleTheme,toggleSide,show}:{lesson:Lesson,dark:boolean,toggleTheme:()=>void,toggleSide:()=>void,show:(s:string)=>void}) {
  return <header>
    <div className="brand"><img src="/mark.svg" width="36" height="36" alt=""/>Lean for All</div>
    <IconButton className="sidebar-btn" label="Toggle course outline" onClick={toggleSide}><PanelLeft/></IconButton>
    <div className="crumbs">
      <BookOpen/><span>Mathematics in Lean</span><ChevronRight/>
      <span>{chapters[Number(lesson.id[0])-1]}</span><ChevronRight/><strong>{lesson.id}</strong>
    </div>
    <div className="header-actions flush">
      <button className="search-btn" aria-label="Search lessons and theorems" onClick={()=>show('search')}>
        <Search/><span>Search</span><kbd><Command/>K</kbd>
      </button>
      <IconButton label={dark?'Light mode':'Dark mode'} onClick={toggleTheme}>{dark?<Sun/>:<Moon/>}</IconButton>
      <IconButton label="Settings" onClick={()=>show('settings')}><Settings2/></IconButton>
    </div>
  </header>
}

interface NavProps { lesson:Lesson, go:(l:Lesson)=>void, done:string[], show:(s:string)=>void }
export function Sidebar({lesson,go,done,show}:NavProps) {
  const [groups,setGroups]=useState([Number(lesson.id[0])])
  useEffect(()=>{setGroups(g=>[...new Set([...g,Number(lesson.id[0])])])},[lesson])
  return <aside>
    <nav aria-label="Course outline">
      <div className="nav-title"><BookMarked/>Course outline</div>
      {chapters.map((c,i)=>{
        const open=groups.includes(i+1)
        return <section key={c} className="chapter">
          <button className="chapter-btn" aria-expanded={open} onClick={()=>setGroups(open?groups.filter(g=>g!==i+1):[...groups,i+1])}>
            <span>{i+1}.</span> {c} {open?<ChevronDown/>:<ChevronRight/>}
          </button>
          {open&&<div className="chapter-items">{lessons.filter(l=>Number(l.id[0])===i+1).map(l=>
            <button title={l.title} key={l.id} onClick={()=>go(l)} aria-current={l.id===lesson.id?'page':undefined}>
              <span>{l.id}</span><span>{l.short}</span>{done.includes(l.id)&&<Check/>}
            </button>)}</div>}
        </section>
      })}
    </nav>
    <div className="sidebar-bottom">
      <div className="progress-box">
        <div>Course progress<span>{done.length} / {lessons.length}</span></div>
        <progress max={lessons.length} value={done.length} aria-label="Exercises completed"/>
        <small>{done.length} of {lessons.length} exercises completed</small>
      </div>
      <button onClick={()=>show('help')}><CircleHelp/>Quick guide</button>
      <button onClick={()=>show('credits')}><GraduationCap/>About this course</button>
    </div>
  </aside>
}

export function SearchPanel({go,explore}:{go:(l:Lesson)=>void,explore:(s:string)=>void}) {
  const [q,setQ]=useState('')
  const s=q.trim().toLowerCase()
  const matches=lessons.filter(l=>(l.title+' '+l.id+' '+l.summary+' '+l.example).toLowerCase().includes(s))
  const names = [...new Set(['le_trans','ConvergesTo','And.intro','zero_add','mul_one','lt_trans','le_antisymm','le_refl',...lessons.map(l=>l.symbol)])].filter(n=>n.toLowerCase().includes(s))
  const known=names.find(n=>n.toLowerCase()===s)
  const canSearch = /^[\p{L}_][\p{L}\p{N}_'.!?]*$/u.test(q.trim())
  if(canSearch && !names.includes(q.trim())) names.push(q.trim())
  return <>
    <label className="search-input"><Search/><input aria-label="Search" value={q} onChange={e=>setQ(e.target.value)}
      placeholder="Lesson, tactic or Lean name" onKeyDown={e=>{if(e.key==='Enter'){
        if(known)explore(known)
        else if(canSearch&&!matches.length)explore(q.trim())
        else if(matches.length)go(matches[0])
      }}}/></label>
    {names.length>0&&<><h3>Explore a declaration</h3><div className="related">{names.slice(0,8).map(n=>
      <button key={n} onClick={()=>explore(n)}>{n}<ArrowUpRight/></button>)}</div></>}
    <h3>Lessons</h3>
    {matches.length?matches.map(l=><button key={l.id} className="search-result" onClick={()=>go(l)}><span>{l.id}</span>{l.title}<ArrowRight/></button>):<p>No matching lessons.</p>}
  </>
}
type Book={source:string,heading:string,blocks:Block[]}
export function Reader({lesson,current,openSnippet}:{lesson:Lesson,current?:number,openSnippet:(n:number,code:string)=>void}) {
  const [book,setBook]=useState<Book>()
  const [error,setError]=useState(false)
  const source=useRef<HTMLDivElement>(null)
  useEffect(()=>{source.current?.scrollIntoView({block:'center'})},[book,current])
  useEffect(()=>{
    const ctl=new AbortController()
    fetch('/book/'+lesson.id+'.json',{signal:ctl.signal}).then(r=>r.json()).then(setBook).catch(()=>{if(!ctl.signal.aborted)setError(true)})
    return ()=>ctl.abort()
  },[lesson])
  const content=useMemo(()=>book?.blocks.map((b,i)=>{
    if(b.type==='p')return <p key={i}><Rich text={b.text}/></p>
    const code=snippet(lesson.id,i,book.blocks)
    return <div key={i} className="book-code" ref={i===current?source:null} aria-current={i===current?'location':undefined}><pre>{b.text}</pre>
      {code===null?<small>Proof state · textbook illustration</small>:
        <button onClick={()=>openSnippet(i,code)}><FileCode2/>{lesson.id==='1.1'?'Open as #check':'Open in editor'}</button>}
    </div>
  }),[book,lesson.id,current,openSnippet])
  return <article>
    {book?<><div className="book-credit">Mathematics in Lean · Jeremy Avigad &amp; Patrick Massot · <a href="/licenses/NOTICE.txt" target="_blank" rel="noreferrer">CC BY 4.0</a></div>
      <div className="reader-tip">Open a snippet to try it in Lean. The editor includes any earlier definitions it needs and adapts older syntax. Exercises marked with <code>sorry</code> are yours to finish.</div>
      {content}
      <a href={'https://leanprover-community.github.io/mathematics_in_lean/'+book.source} target="_blank" rel="noreferrer">See current online edition<ArrowUpRight className="external" aria-hidden="true"/></a></>:error?'Could not open the textbook. Check the server and reopen this section.':'Opening the textbook…'}
  </article>
}
export function Credits() {
  return <div className="prose"><p><b>Make every mathematical proposition explorable.</b></p>
    <p>Lean for All is an interactive companion to the first three chapters of <i>Mathematics in Lean</i>. Lean checks your proof. The tree, animations and notation help you understand each step.</p>
    <p>Text © 2020–2025 Jeremy Avigad and Patrick Massot, licensed under <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The reading view adapts the layout, links and mathematical typesetting. Introductions and practice prompts are new.</p>
    <p>Adapted Lean examples use the <a href="/licenses/MIL-Apache-2.0.txt" target="_blank" rel="noreferrer">Apache 2.0 license</a>. See the <a href="/licenses/NOTICE.txt" target="_blank" rel="noreferrer">source and changes</a>.</p>
    <p><a href="https://github.com/leanprover-community/mathematics_in_lean/tree/dd6d752fedb14082f557913c2dccb2d4851e5173" target="_blank" rel="noreferrer">Original course repository<ArrowUpRight className="external" aria-hidden="true"/></a></p>
    <p><a href="/licenses/third-party.txt" target="_blank" rel="noreferrer">Software and font licenses</a></p>
    </div>
}
