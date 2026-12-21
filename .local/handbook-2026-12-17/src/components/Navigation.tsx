import {useEffect,useLayoutEffect,useMemo,useRef,useState, type ReactNode} from 'react'
import {ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, Command, FileCode2, Search, Settings2, X, Moon, Sun, PanelLeft, GraduationCap, CircleHelp, BookMarked, ListChecks, Trophy, Map as MapIcon, List} from 'lucide-react'
import CourseMap from './CourseMap'
import {isPrelude,nngLevels,nngSection,nngUrl} from '../course/nng'
import {chapters,lessons,type Lesson} from '../course/lessons'
import {snippet,type Block} from '../course/context'
import {levels,milLevels,levelById,levelOrdinal,sectionLabel,type Level} from '../course/levels'
import {proofsFor,type Practice} from '../course/practice'
import type {NngResources} from '../course/nngResources'
import {IconButton,Rich} from './Common'

type ModalProps={title:string,children:ReactNode,close:()=>void,wide?:boolean,className?:string,actions?:ReactNode}
export function Modal({title,children,close,wide,className,actions}:ModalProps) {
  const ref=useRef<HTMLDialogElement>(null)
  // Open before child focus effects run and restore focus before removal.
  useLayoutEffect(()=>{
    const el=ref.current!
    el.showModal()
    el.querySelector('input')?.focus()
    return ()=>el.close()
  },[])
  return <dialog ref={ref} className={wide?'reader':className} aria-label={title} onCancel={close} onClick={e=>{
    if(e.target===ref.current) {
      const box=ref.current.getBoundingClientRect()
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close()
    }
  }}>
    <div className="dialog-top"><h2>{title}</h2>{actions}<IconButton label="Close" onClick={close}><X/></IconButton></div>
    <div className="dialog-body">{children}</div>
  </dialog>
}

export function Header({lesson,dark,toggleTheme,toggleSide,show,score,side}:{lesson:Lesson,side:boolean,dark:boolean,toggleTheme:(button:HTMLButtonElement)=>void,toggleSide:()=>void,show:(s:string)=>void,score:number}) {
  return <header>
    <div className="brand"><img src="/mark.svg" width="36" height="36" alt=""/>Lean 4 ALL</div>
    <IconButton className="sidebar-btn" label="Toggle course outline" aria-expanded={side} aria-controls={side?"outline":undefined} onClick={toggleSide}><PanelLeft/></IconButton>
    <div className="crumbs">
      <BookOpen/><span>{isPrelude(lesson.id)?'Prelude':'Mathematics in Lean'}</span><ChevronRight/>
      <span>{chapters[Number(lesson.id[0])]}</span><ChevronRight/><strong>{lesson.id}</strong>
    </div>
    <div className="header-actions flush">
      <button className="score-btn" aria-label="Score" aria-haspopup="dialog" onClick={()=>show('score')}>
        <Trophy aria-hidden="true"/><span>Score</span><strong title={score+' points'}>{score}</strong>
      </button>
      <button className="search-btn" aria-label="Search lessons and theorems" onClick={()=>show('search')}>
        <Search/><span>Search</span><kbd><Command/>K</kbd>
      </button>
      <IconButton label={dark?'Light mode':'Dark mode'} onClick={event=>toggleTheme(event.currentTarget)}>{dark?<Sun/>:<Moon/>}</IconButton>
      <IconButton label="Settings" onClick={()=>show('settings')}><Settings2/></IconButton>
    </div>
  </header>
}

export interface LevelNav {
  lesson:Lesson, active?:Level, done:string[], open:(level:Level)=>void, completed:(p:Practice)=>boolean
}
interface NavProps extends LevelNav { go:(l:Lesson)=>void, show:(s:string)=>void }
export function Sidebar({lesson,go,done,show,active,open,completed}:NavProps) {
  const primerDone=nngLevels.filter(l=>done.includes(l.id)).length
  const [groups,setGroups]=useState([Number(lesson.id[0])])
  const [expanded,expand]=useState(lesson.id)
  const current=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    setGroups(g=>[...new Set([...g,Number(lesson.id[0])])])
    expand(lesson.id)
  },[lesson,active])
  useEffect(()=>{current.current?.scrollIntoView({block:'nearest'})},[active,expanded])
  return <aside id="outline">
    <div className="nav-title"><BookMarked/>Course outline
      <button aria-label="Open course map" aria-haspopup="dialog" onClick={()=>show('map')}><MapIcon/>Map</button>
    </div>
    <nav aria-label="Course outline">
      {chapters.map((c,i)=>{
        const visible=groups.includes(i)
        return <section key={c} className="chapter">
          <button className="chapter-btn" data-chapter={i} aria-expanded={visible} onClick={()=>setGroups(visible?groups.filter(g=>g!==i):[...groups,i])}>
            <span>{i}.</span> {c} {visible?<ChevronDown/>:<ChevronRight/>}
          </button>
          {visible&&<div className="chapter-items">{lessons.filter(l=>Number(l.id[0])===i).map(l=>{
            const entries=levels.filter(level=>level.section===l.id)
            const unfolded=expanded===l.id
            const disclosure=(unfolded?'Collapse':'Expand')+' levels for '+l.id+' '+l.short
            return <div className="outline-lesson" key={l.id}>
              <div className="section-heading" data-current={l===lesson}>
                <button title={l.title} onClick={()=>{expand(l.id);go(l)}} aria-current={l===lesson&&!active?'page':undefined}>
                  <span>{l.id}</span><span>{l.short}</span>
                  {entries.every(level=>done.includes(level.id))&&<Check aria-label="Section complete"/>}
                </button>
                <button className="level-disclosure" aria-expanded={unfolded} data-section={l.id}
                  title={disclosure} aria-label={disclosure} onClick={()=>expand(unfolded?'':l.id)}>
                  {unfolded?<ChevronDown/>:<ChevronRight/>}
                </button>
              </div>
              {unfolded&&<ol className="outline-levels" aria-label={l.short+' levels'}>
                {entries.map(level=>{
                  const selected=active===level, solved=done.includes(level.id)
                  const parts=proofsFor(level), count=parts.filter(completed).length
                  const n=levelOrdinal(level).number
                  return <li key={level.id}>
                    <button data-level={level.id} ref={selected?current:null} onClick={()=>open(level)}
                      aria-current={selected?'step':undefined} title={'Level '+n+' · '+level.title}>
                      <span className="outline-number">{solved?<Check aria-label="Completed"/>:String(n).padStart(2,'0')}</span>
                      <span>{level.title}</span>
                      {parts.length>1&&!solved&&<small aria-label={count+' of '+parts.length+' proofs complete'}>{count}/{parts.length}</small>}
                    </button>
                  </li>
                })}
              </ol>}
            </div>
          })}</div>}
        </section>
      })}
    </nav>
    <div className="sidebar-bottom">
      <div className="progress-box">
        <div>Course progress<span>{done.length} / {levels.length}</span></div>
        <progress max={levels.length} value={done.length} aria-label="Exercises completed"/>
        <small className="course-parts" title={done.length+' of '+levels.length+' levels completed'}>
          <span>NNG {primerDone} / {nngLevels.length}</span>
          <span>MIL {done.length-primerDone} / {milLevels.length}</span>
        </small>
      </div>
      <button onClick={()=>show('levels')}><ListChecks/>All levels</button>
      <button onClick={()=>show('help')}><CircleHelp/>Quick guide</button>
      <button onClick={()=>show('credits')}><GraduationCap/>About this course</button>
    </div>
  </aside>
}
export function LevelDialog({map,show,...nav}:LevelNav & {map:boolean,show:(s:string)=>void}) {
  const {lesson,active,done,open,completed}=nav
  const [section,select]=useState(lesson)
  const chapter=Number(section.id[0])
  const current=useRef<HTMLButtonElement>(null)
  useEffect(()=>{if(!map)current.current?.scrollIntoView({block:'nearest'})},[chapter,map])
  const views=<div className="picker-views" role="group" aria-label="Level view">
    <button aria-pressed={map} onClick={()=>show('map')}><MapIcon/>Map</button>
    <button aria-pressed={!map} onClick={()=>show('levels')}><List/>List</button>
  </div>
  return <Modal title={map?'Course map':'Course levels'} actions={views} className={map?'map-dialog':'levels-dialog'} close={()=>show('')}>
    <div className="level-picker">
      <div className="level-filter" role="group" aria-label="Chapters">{chapters.map((title,i)=>{
        const entries=levels.filter(l=>Number(l.section[0])===i)
        return <button key={title} className="secondary" aria-pressed={chapter===i}
          onClick={()=>select(Number(lesson.id[0])===i?lesson:lessons.find(l=>l.id.startsWith(i+'.'))!)}>
          <span>{i}.</span> {title}
          {map&&<small>{entries.filter(l=>done.includes(l.id)).length}/{entries.length}</small>}
        </button>})}</div>
    {map?<CourseMap {...nav} section={section} select={select}/>:lessons.filter(l=>l.id.startsWith(chapter+'.')).map(l=><section key={l.id} aria-labelledby={'levels-'+l.id}>
      <h3 id={'levels-'+l.id}><code>{sectionLabel(l.id)}</code> {l.title}</h3>
      <ol className="level-list">{levels.filter(entry=>entry.section===l.id).map(level=>{
        const solved=done.includes(level.id)
        const selected=active?.id===level.id
        const parts=proofsFor(level)
        return <li key={level.id}><button ref={selected?current:null} aria-current={selected?'step':undefined} onClick={()=>open(level)}>
          {solved?<Check className="level-check" aria-label="Completed"/>:<FileCode2 aria-hidden="true"/>}
          <span>{level.title}<small>{level.kind==='nng'?'NNG '+levelOrdinal(level).number+' · 1 proof':level.kind==='guided'?'Guided exercise':parts.length>1?parts.filter(completed).length+' of '+parts.length+' proofs complete':'1 proof'}</small></span>
          <ChevronRight aria-hidden="true"/>
        </button></li>
      })}</ol>
    </section>)}
    </div>
  </Modal>
}

export function SearchPanel({go,explore,open,nng}:{open:(level:Level)=>void,go:(l:Lesson)=>void,explore:(s:string)=>void,nng?:NngResources}) {
  const [q,setQ]=useState('')
  const s=q.trim().toLowerCase().replaceAll("'","’")
  const number=s.match(/^nng\s*(\d+)$/)?.[1]
  const exerciseId=/^0\.\d+\/\d+$/.test(s)
  const sectionId=/^\d+\.\d+$/.test(s)
  const declaration=/^[\p{L}_][\p{L}\p{M}\p{N}_'.!?]*$/u.test(q.trim())
  const declarationOnly=Boolean(nng&&declaration&&/[._]/.test(s))
  const exercises=s&&!declarationOnly?nngLevels.filter((l,i)=>{
    if(number)return i+1===Number(number)
    if(exerciseId)return l.id===s
    if(sectionId)return l.section===s
    const visible=l.title+' '+l.id+' '+l.task+' NNG'
    return (nng?visible:visible+' '+l.theorem+' '+l.target+' '+l.refs).toLowerCase().includes(s)
  }):[]
  const matches=declarationOnly?[]:lessons.filter(l=>sectionId?l.id===s:
    (l.title+' '+l.id+' '+l.summary+(nng?'':' '+l.example)+(isPrelude(l.id)?' NNG Natural Number Game':'')).toLowerCase().includes(s))
  const scoped=nng&&s&&!sectionId&&!exerciseId&&!number?nng.search(q):[]
  const names = nng?scoped.map(d=>d.canonical):[...new Set(['le_trans','ConvergesTo','And.intro','zero_add','mul_one','lt_trans','le_antisymm','le_refl',...lessons.map(l=>l.symbol)])].filter(n=>n.toLowerCase().includes(s))
  const known=nng?nng.lookup(q)?.canonical:names.find(n=>n.toLowerCase()===s)
  const canSearch = !nng&&!number&&declaration
  const unavailable=declarationOnly&&!known&&!names.length
  if(canSearch && !names.includes(q.trim())) names.push(q.trim())
  return <>
    <label className="search-input"><Search/><input aria-label="Search" aria-describedby="course-search-help" value={q} onChange={e=>setQ(e.target.value)}
      placeholder={nng?'Lesson, NNG exercise or available rule':'Lesson, NNG exercise or Lean name'} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){
        // Opening an exercise moves focus to its syntax preview. Consume the
        // search key here so the same Enter cannot click “Skip preview”.
        e.preventDefault()
        if(known)explore(known)
        else if(number||exerciseId){if(exercises[0])open(exercises[0])}
        else if(canSearch&&(!matches.length||s.includes('.')||s.includes('_')))explore(q.trim())
        else if(matches.length)go(matches[0])
        else if(exercises.length)open(exercises[0])
      }}}/></label>
    <p className="lookup-help" id="course-search-help">Find a lesson or an exercise such as <code>NNG 12</code>.
      {nng?<> You can also look up an available rule such as <code>Nat.succ</code>.</>:
        <> Enter a Lean name such as <code>le_trans</code> to explore its type.</>}</p>
    {unavailable&&<p role="status">This name is unavailable in the NNG Handbook.</p>}
    {names.length>0&&<><h3>Explore a declaration</h3><div className="related">{names.slice(0,8).map(n=>
      <button key={n} onClick={()=>explore(n)}>{n}<ArrowUpRight/></button>)}</div></>}
    {!!exercises.length&&<><h3>Natural Number Game exercises</h3>
      {exercises.map(l=><button key={l.id} className="search-result" onClick={()=>open(l)}>
        <span>{l.id}</span>{l.title}<ArrowRight/></button>)}</>}
    {!declarationOnly&&<><h3>Lessons</h3>
      {matches.length?matches.map(l=><button key={l.id} className="search-result" onClick={()=>go(l)}><span>{l.id}</span>{l.title}<ArrowRight/></button>):<p>No matching lessons.</p>}</>}
  </>
}
type Book={source:string,heading:string,blocks:Block[]}
type ReaderProps={lesson:Lesson,current?:number,openSnippet:(n:number,code:string)=>void,openLevel:(level:Level)=>void}
export function Reader(props:ReaderProps) {
  return isPrelude(props.lesson.id)?<PreludeReader {...props}/>:<TextbookReader {...props}/>
}

function PreludeReader({lesson,current,openLevel,openSnippet}:ReaderProps) {
  const unit=nngSection(lesson.id)!
  const source=useRef<HTMLDivElement>(null)
  useEffect(()=>{source.current?.scrollIntoView({block:'center'})},[current])
  return <article className="prelude-reader">
    <div className="book-credit">Natural Number Game · Kevin Buzzard &amp; Jon Eugster · <a href="/licenses/NOTICE.txt" target="_blank" rel="noreferrer">Credits and adaptations</a></div>
    <div className="reader-tip">These exercises use Lean’s standard natural numbers. Open a level to earn points, or open an independent draft in the editor to experiment.</div>
    {unit.reading.map(p=><p key={p}><Rich text={p}/></p>)}
    <h3>Worked example</h3>
    <div className="book-code"><pre>{lesson.example}</pre></div>
    <h3>Exercises</h3>
    {nngLevels.filter(l=>l.section===lesson.id).map(l=>
      <div key={l.id} className="book-code" ref={l.block===current?source:null}
        aria-current={l.block===current?'location':undefined} data-nng={l.id}>
        <h4>{l.block}. {l.title}</h4>
        <p><Rich text={l.task}/></p>
        {l.source.endsWith('/L10FLT.lean')&&<div className="original-claim">
          <strong>Original statement · for reading</strong>
          <pre>{'example '+l.target}</pre>
          <p>The original level skips this proof. Here <code>flt</code> is an assumption. You will prove an application of it.</p>
        </div>}
        <pre>{l.starter}</pre>
        <div className="book-actions">
          <button onClick={()=>openSnippet(l.block,l.starter)}><FileCode2/>Open in editor</button>
          <button onClick={()=>openLevel(l)}><ListChecks/>Open as level</button>
          <a href={l.source} target="_blank" rel="noreferrer">Source<ArrowUpRight className="external" aria-hidden="true"/></a>
        </div>
      </div>)}
  </article>
}

function TextbookReader({lesson,current,openSnippet,openLevel}:ReaderProps) {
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
    const level=levelById(lesson.id+'/'+i)
    return <div key={i} className="book-code" ref={i===current?source:null} aria-current={i===current?'location':undefined}><pre>{b.text}</pre>
      {code===null?<small>Proof state · textbook illustration</small>:
        <div className="book-actions"><button onClick={()=>openSnippet(i,code)}><FileCode2/>{lesson.id==='1.1'?'Open as #check':'Open in editor'}</button>
          {level&&<button onClick={()=>openLevel(level)}><ListChecks/>Open as level</button>}</div>}
    </div>
  }),[book,lesson.id,current,openSnippet,openLevel])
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
    <p>Chapter 0 adapts the mathematical exercises of the <a href={nngUrl} target="_blank" rel="noreferrer">Natural Number Game</a> by Kevin Buzzard and Jon Eugster, with additional authors credited in the <a href="/licenses/NOTICE.txt" target="_blank" rel="noreferrer">source notes</a>. The <a href="/licenses/NNG4-Apache-2.0.txt" target="_blank" rel="noreferrer">Apache 2.0 license</a> applies. This edition uses standard natural numbers and original teaching notes.</p>
    <p>Text © 2020–2025 Jeremy Avigad and Patrick Massot, licensed under <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The reading view adapts the layout, links and mathematical typesetting. Introductions and practice prompts are new.</p>
    <p>Adapted Lean examples use the <a href="/licenses/MIL-Apache-2.0.txt" target="_blank" rel="noreferrer">Apache 2.0 license</a>. See the <a href="/licenses/NOTICE.txt" target="_blank" rel="noreferrer">source and changes</a>.</p>
    <p><a href="https://github.com/leanprover-community/mathematics_in_lean/tree/dd6d752fedb14082f557913c2dccb2d4851e5173" target="_blank" rel="noreferrer">Original course repository<ArrowUpRight className="external" aria-hidden="true"/></a></p>
    <p><a href="/licenses/third-party.txt" target="_blank" rel="noreferrer">Software and font licenses</a></p>
    </div>
}
