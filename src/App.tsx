import {useCallback, useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleAlert, Code2, GitFork, RotateCcw, Play, Pause, SkipBack, SkipForward, Film, Sigma, Network, Lightbulb, X} from 'lucide-react'
import {byId, exercise, lessons, type Lesson} from './course/lessons'
import type {Choice, EditorApi, Mode, Span, Term, View, Diagnostic} from './types'
import {useProof} from './api'
import {draft,save,useSetting} from './storage'
import {Header,Sidebar,Modal,SearchPanel,Reader,Credits} from './components/Navigation'
import {Busy,IconButton,Rich} from './components/Common'
import Editor from './components/Editor'
import {InfoView, Status} from './components/Info'
import ProofTree from './components/ProofTree'
import ReadingGuide from './components/ReadingGuide'
import Translation from './components/Translation'
import Explorer from './components/Explorer'
import Animation from './components/Animation'

const views = [['Proof tree',GitFork],['Animation',Film],['Translation',Sigma],['Explorer',Network]] as const
const empty:Diagnostic[]=[]
const contains=(s:Span,p:number)=>s.from<=p&&s.to>p
const length=(s:Span)=>s.to-s.from

function atPosition(pos:number,terms:Term[]) {
  const found=terms.filter(t=>contains(t,pos))
  const tight=found.sort((a,b)=>length(a)-length(b))[0]
  if(!tight) return
  return found.find(t=>t.symbol===tight.symbol&&t.proposition&&t.formula.tree.expanded) ??
    (tight.symbol || tight.proof ? tight : found.find(t=>t.proposition) ?? tight)
}
type Doc = { id:string, mode:Mode, snippet?:number, excerpt?:string }
const first:Doc={id:'3.4', mode:'Example'}
export default function App(){
  const [where,setWhere]=useSetting('location',first)
  const [done,setDone]=useSetting<string[]>('complete',[])
  const [dark,setDark]=useSetting('dark',false)
  const [reduce,setReduce]=useSetting('reduce',window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [font,setFont]=useSetting('font',15)
  const [side,setSide]=useState(window.innerWidth>1060)
  const [modal,show]=useState('')
  const [unsafe,setUnsafe]=useState(false)
  const [symbol,setSymbol]=useState<{name:string,request:number}>()
  const close=()=>show('')
  const lesson=byId(where.id)
  const go=(l:Lesson,mode:Mode='Example')=>{
    close();setWhere({id:l.id,mode});setSymbol(undefined)
    if(window.innerWidth<=1060)setSide(false)
  }
  useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light'
    document.documentElement.dataset.motion=reduce?'reduce':'full'
    document.documentElement.style.setProperty('--code-size',font+'px')
  },[dark,reduce,font])
  useEffect(()=>{
    const shortcuts=(e:KeyboardEvent)=>{
      if(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();show('search')}
      if(e.key==='Escape'&&window.innerWidth<=1060&&!document.querySelector('dialog[open]'))setSide(false)
    }
    const onStorageError=()=>setUnsafe(true)
    window.addEventListener('keydown',shortcuts)
    window.addEventListener('draft-storage-error',onStorageError)
    return ()=>{window.removeEventListener('keydown',shortcuts);window.removeEventListener('draft-storage-error',onStorageError)}
  },[])
  useEffect(()=>{document.title=lesson.title+' · Lean for All'},[lesson])
  const mark=useCallback((id:string)=>{if(!done.includes(id))setDone([...done,id])},[done])
  const explore=(name:string)=>{
    if(name==='ConvergesTo' && lesson.id!=='3.6')go(byId('3.6'))
    setSymbol({name,request:Date.now()});close()
  }
  const key=[lesson.id,where.mode,where.snippet].join('/')
  return <div className={'app'+(side?' with-side':'')}>
    <Header lesson={lesson} dark={dark} toggleTheme={()=>setDark(!dark)} toggleSide={()=>setSide(!side)} show={show}/>
    {side&&<><button className="side-backdrop" aria-label="Close outline" onClick={()=>setSide(false)}/><Sidebar lesson={lesson} go={go} done={done} show={show}/></>}
    {unsafe&&<div className="save-error" role="alert">Browser storage unavailable. Keep a copy of your code before closing this tab.</div>}
    <Workspace key={key} docKey={key} lesson={lesson} where={where} go={go} show={show} mark={mark}
      request={symbol} complete={done.includes(lesson.id)} reduce={reduce}/>
    {modal&&<Modal title={({settings:'Settings',help:'Quick guide',credits:'About this course',search:'Search',reader:lesson.id+'  '+lesson.title})[modal]??''} close={close} wide={modal==='reader'}>
      {modal==='search'?<SearchPanel go={go} explore={explore}/>:modal==='reader'?<Reader lesson={lesson} current={where.snippet}
        openSnippet={(snippet,excerpt)=>{close();setSymbol(undefined);setWhere({id:lesson.id,mode:'Textbook',snippet,excerpt})}}/>:
      modal==='credits'?<Credits/>:modal==='settings'?<div className="settings">
        <label>Dark mode<input type="checkbox" checked={dark} onChange={e=>setDark(e.target.checked)}/></label>
        <label>Reduce motion<input type="checkbox" checked={reduce} onChange={e=>setReduce(e.target.checked)}/></label>
        <label>Editor text size<select value={font} onChange={e=>setFont(Number(e.target.value))}>
          {[13,14,15,16,18,20].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>
        <p>Edits and exercise progress stay in this browser. Lean checks run on the local server.</p>
      </div>:<div className="prose">
        <h3>Try a step</h3><p>Click a tactic in the editor to follow its effect in the proof tree. Select a node to jump back. Switch between Before and After in InfoView.</p>
        <h3>Explore the mathematics</h3><p>Open Animation for a visual explanation. Select a definition to unfold it or a theorem to inspect its premises. Try <button className="link" onClick={()=>go(byId('2.1'))}>simp</button>, <button className="link" onClick={()=>explore('le_trans')}>le_trans</button> or <button className="link" onClick={()=>go(byId('3.6'))}>convergence</button>.</p>
        <h3>Enter symbols</h3><p>Type <code>\and</code>, <code>\to</code>, <code>\forall</code>, <code>\R</code> or <code>\.</code> followed by Space or Tab. Press Ctrl/⌘ + Enter to run. Press Escape then Tab to leave the editor.</p>
        <h3>Finish a lesson</h3><p>Open Exercise, keep the statement and replace <code>sorry</code> with a valid proof. You can edit the example without changing the exercise.</p>
      </div>}
    </Modal>}
  </div>
}

interface WorkspaceProps {
  lesson:Lesson, docKey:string, where:Doc, reduce:boolean, complete:boolean,
  go:(l:Lesson,mode?:Mode)=>void, mark:(id:string)=>void, show:(v:string)=>void,
  request?:{name:string,request:number}
}
function Workspace({lesson,where,docKey,go,mark,show,request,complete,reduce}:WorkspaceProps) {
  const mode=where.mode
  const original=mode==='Exercise'?exercise(lesson):mode==='Textbook'?where.excerpt??'':lesson.example
  const [code,setCode]=useState(()=>draft(docKey,original))
  const [ticket,bump]=useState(0)
  const [instant,setInstant]=useState(true)
  const [editorKey,reload]=useState(0)
  const [view,setView]=useState<View>('Proof tree')
  const [animationKey,replay]=useState(0)
  const [index,setIndex]=useState<number>()
  const [editPosition,setEditPosition]=useState<number>()
  const [choice,setChoice]=useState<Choice>()
  const [symbol,setSymbol]=useState(lesson.symbol)
  const [hint,setHint]=useState(false)
  const [after,setAfter]=useState(false)
  const [full,setFull]=useState(false)
  const [playing,play]=useState(false)
  const [cursor,setCursor]=useState<number|null>(null)
  const [reset,setReset]=useState(false)
  const editor=useRef<EditorApi>(null)
  const job=useProof(code,ticket,instant)
  const {data,error}=job??{}
  const steps=data?.steps??[]
  const excerptStart=mode==='Textbook'?code.indexOf('-- Textbook excerpt\n'):-1
  const firstStep=excerptStart<0?0:steps.findIndex(s=>s.from>=excerptStart)
  const edited=editPosition===undefined?(index??firstStep):editPosition===0?steps.findIndex(s=>s.failed):steps.findLastIndex(s=>s.from<=editPosition)
  const active=Math.max(0,Math.min(edited,steps.length-1))
  const focusStep=(i:number)=>{setEditPosition(undefined);setIndex(i)}
  const step=steps[active]
  const position=lessons.indexOf(lesson)
  const statementIntact=code.startsWith(lesson.starter)
  const proved=mode==='Exercise'&&data?.status==='proved'&&statementIntact
  useEffect(()=>{if(proved)mark(lesson.id)},[proved,lesson,mark])
  useEffect(()=>{if(request){setSymbol(request.name);setView('Explorer')}},[request])
  useEffect(()=>{
    const onEsc=(e:KeyboardEvent)=>{if(e.key==='Escape')setFull(false)}
    window.addEventListener('keydown',onEsc)
    return ()=>window.removeEventListener('keydown',onEsc)
  },[])
  function run() { setInstant(true);bump(t=>t+1);play(false);setCursor(null) }
  function edit(text:string,anchor=0) {
    save(docKey,text);setCode(text);setInstant(false);bump(n=>n+1)
    setEditPosition(anchor);setAfter(false);setChoice(undefined);play(false);setCursor(null)
  }
  function jump(span:Span){editor.current?.select(span)}
  function choose(i:number) {
    focusStep(i);setChoice(undefined);play(false);setCursor(null);setAfter(false)
    if(steps[i])jump(steps[i])
  }
  function change(v:View){setView(v);play(false);setCursor(null)}
  function translate(c:Choice){setChoice(c);change('Translation');if(c.span)jump(c.span)}
  function explore(name:string){setSymbol(name);change('Explorer')}
  function selected(pos:number,click:boolean){
    if(!data) return
    const i=steps.findIndex(s=>contains(s,pos))
    const term=atPosition(pos,data.terms)
    if(i>=0) {focusStep(i);play(false);setCursor(null);setChoice(undefined)}
    if(!click) return
    if(term?.proof&&term.symbol) {
      setChoice({title:'Theorem',formula:term.formula,symbol:term.symbol,span:term})
      return explore(term.symbol)
    }
    if(term && (i<0||term.formula.tree.expanded)) {
      return translate({title:term.proposition?'Proposition':'Expression',formula:term.formula,symbol:term.symbol,span:term})
    }
    if(i>=0){
      if(view==='Animation')replay(n=>n+1)
      else change('Proof tree')
      setAfter(false)
    }
  }
  function togglePlay(){
    if(playing) {play(false);return}
    const n=cursor!==null && cursor<steps.length ? cursor : 0
    setCursor(n);focusStep(Math.min(n,steps.length-1));setAfter(false);setChoice(undefined);play(true)
    if(steps[n])jump(steps[n])
  }
  useEffect(()=>{
    if(!playing||!steps.length||cursor===null)return
    const timer=setTimeout(()=>{
      if(cursor>=steps.length){play(false);return}
      const next=cursor+1
      setCursor(next)
      focusStep(cursor)
      jump(steps[cursor])
      setAfter(true)
      if(next===steps.length)play(false)
    },reduce?1600:1250)
    return ()=>clearTimeout(timer)
  },[cursor,playing,steps,reduce])
  const span=(view==='Translation'||view==='Explorer')&&choice?.span?choice.span:step
  return <main>
    <div className="intro">
      <div className="lesson-heading"><h1><span>{lesson.id}</span>{lesson.title}</h1>
        <button className="reading-btn" onClick={()=>show('reader')}><BookOpen/>Read section</button>
      </div>
      <p><Rich text={mode==='Exercise'?lesson.task:mode==='Textbook'?'Textbook excerpt adapted for the course. Edit the code here, or reopen the section to compare it with the original.':lesson.summary}/></p>
    </div>
    <div className={'workspace'+(full?' wide':'')}>
      <div className="editor-panel surface">
        <div className="editor-top">
          <div className="mode-tabs">
            {(['Example','Exercise','Textbook'] as Mode[]).filter(m=>m!=='Textbook'||mode==='Textbook').map(m=>
              <button key={m} aria-pressed={m===mode} onClick={()=>{if(m!==mode)go(lesson,m)}}>
                {m==='Example'&&<Code2/>}{m}{m==='Exercise'&&complete&&<Check/>}
              </button>)}
          </div>
          <div className="flush editor-controls">
            {mode==='Exercise'&&<IconButton label="Show hint" aria-pressed={hint} onClick={()=>setHint(!hint)}><Lightbulb/></IconButton>}
            <IconButton label="Reset code" disabled={code===original} onClick={()=>setReset(true)}><RotateCcw/></IconButton>
            <button className="run" onClick={run} title="Run proof (Ctrl or ⌘ + Enter)"><Play/>Run</button>
          </div>
        </div>
        {hint&&<div className="hint"><span><Rich text={lesson.hint}/></span><IconButton label="Hide hint" onClick={()=>setHint(false)}><X/></IconButton></div>}
        {mode==='Exercise'&&!statementIntact&&<div className="hint warn">Restore the exercise statement to earn credit.</div>}
        <Editor name={docKey+editorKey} api={editor} initial={code} startAt={excerptStart} onEdit={edit} onRun={run}
          onSelect={selected} span={span} terms={data?.terms} issues={data?.messages??empty}/>
        <Status data={data} error={error} run={run}/>
        <InfoView data={data} active={active} after={after} setAfter={setAfter}
          error={error} translate={translate} jump={m=>{
            const owner=steps.findIndex(s=>contains(s,m.from))
            if(owner>=0)choose(owner)
            jump(m)
            editor.current?.focus()
          }}/>
      </div>
      <section className="visual-panel surface" aria-label="Proof tools">
        <div className="tools-tabs">
          {views.map(([v,Icon])=><button key={v} aria-pressed={view===v} onClick={()=>change(v)}><Icon/>{v}</button>)}
        </div>
        {full&&view!=='Proof tree'&&<IconButton className="exit-full" label="Exit wide view" onClick={()=>setFull(false)}><X/></IconButton>}
        {!data ? error?<div className="empty"><CircleAlert/>{error}<button className="secondary" onClick={run}>Retry</button></div>:<Busy/>:
        view==='Translation'?<Translation data={data} step={step} choice={choice} select={translate} explore={explore}/>:
        view==='Explorer'?<Explorer code={code} symbol={symbol} explore={explore} translate={translate} data={data}/>:
        !steps.length?<div className="empty"><GitFork/>{data.status==='error'?'Fix the Lean errors in InfoView to inspect this proof.':
          data.statements.length?<>{data.status==='proved'?'This term proof has no tactic steps.':'There are no tactic steps to display.'}
            <button className="secondary" onClick={()=>change('Translation')}>View statement <ChevronRight/></button></>:
          'Write a proof using “by” and a tactic to see it here.'}</div>:
        view==='Animation'?<Animation key={animationKey} step={step} terms={data.terms} steps={steps} active={active} select={choose} reduce={reduce} explore={explore}/>:
        <><ProofTree steps={steps} active={active} select={choose} full={full} toggleFull={()=>setFull(!full)} cursor={cursor}/>
        <div className="player">
          <IconButton label="Replay proof" onClick={()=>{setCursor(0);focusStep(0);setAfter(false);setChoice(undefined);jump(steps[0]);play(true)}}><RotateCcw/></IconButton>
          <IconButton label="Previous step" onClick={()=>choose(active-1)} disabled={active===0}><SkipBack/></IconButton>
          <IconButton className="play" label={playing?'Pause proof':'Play proof'} onClick={togglePlay}>{playing?<Pause/>:<Play/>}</IconButton>
          <IconButton label="Next step" onClick={()=>choose(active+1)} disabled={active===steps.length-1}><SkipForward/></IconButton>
          <input aria-label="Proof step" type="range" min="1" max={steps.length} value={active+1} disabled={steps.length<2}
            onChange={e=>choose(Number(e.target.value)-1)}/>
          <span>Step {active+1} of {steps.length}</span>
        </div></>}
      </section>
      {view==='Proof tree'&&step&&!full&&<ReadingGuide/>}
    </div>
    <footer>
      <button disabled={position===0} onClick={()=>go(lessons[position-1])}><ArrowLeft/>{lessons[position-1]?.short??'Previous'}</button>
      {mode==='Exercise'&&proved?<span className="passed"><Check/>Exercise complete</span>:
      <button className="practice" onClick={()=>go(lesson,mode==='Exercise'?'Example':'Exercise')}>
        {mode==='Exercise'?'Back to example':'Try the exercise'}<ChevronRight/></button>}
      <button disabled={position===lessons.length-1} onClick={()=>go(lessons[position+1])}>{lessons[position+1]?.short??'Next'}<ArrowRight/></button>
    </footer>
    {reset&&<Modal title="Reset this code?" close={()=>setReset(false)}>
      <p>Return to the starting code for this {mode.toLowerCase()}. Your other drafts and exercise progress will stay as they are.</p>
      <div className="reset-actions"><button className="secondary" onClick={()=>setReset(false)}>Cancel</button>
      <button className="run" onClick={()=>{save(docKey+'.previous',code);edit(original);setIndex(undefined);setEditPosition(undefined);reload(n=>n+1);setReset(false)}}>Reset code</button></div>
    </Modal>}
  </main>
}
