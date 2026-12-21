import {useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties} from 'react'
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleAlert, Code2, GitFork, RotateCcw, Play, Film, Sigma, Network, Lightbulb, ListChecks, X} from 'lucide-react'
import {isPrelude} from './course/nng'
import {byId, lessons, type Lesson} from './course/lessons'
import {excerptMarker,levelById,levels,levelOrdinal,preservedStatements,sectionLabel,type Level} from './course/levels'
import {proofsFor,type Practice} from './course/practice'
import {eligible,explicitPractice,restriction,taughtAutomation} from './course/practiceRules'
import type {HandbookItem} from './course/handbook'
import {courseReferences,nngResources,type NngResources} from './course/nngResources'
import {rankReferences} from './course/referenceOrder'
import Hint from './components/Hint'
import {closedBefore} from './diagnostics'
import {inductionParent} from './induction'
import {formsIn} from './course/recognize'
import type {Choice, EditorApi, Mode, Span, Term, View, Diagnostic} from './types'
import {revealTheme} from './theme'
import {useProof} from './api'
import {draft,load,resetProgress,save,useSetting} from './storage'
import {Header,Sidebar,Modal,SearchPanel,Reader,Credits,LevelDialog} from './components/Navigation'
import {Busy,IconButton,Rich} from './components/Common'
import Editor from './components/Editor'
import {InfoView, Status} from './components/Info'
import ProofTree from './components/ProofTree'
import {EmptyProof,InitialContext,unstartedDeclaration,useInitialGoal} from './components/InitialGoal'
import ReadingGuide from './components/ReadingGuide'
import Translation from './components/Translation'
import Explorer from './components/Explorer'
import Handbook,{ReferenceBar} from './components/Handbook'
import Animation from './components/Animation'
import ResizeHandle from './components/ResizeHandle'
import StepControls from './components/StepControls'
import Score from './components/Score'
import SyntaxPreview,{useSyntaxPreview} from './components/SyntaxPreview'
import CalcTutorial from './components/CalcTutorial'
import NngTutorial,{TutorialEntry,practicedForms,tutorialFinished} from './components/NngTutorial'
import {tutorialFor,tutorialForSyntax,type Tutorial} from './course/nngTutorials'
import {useCourseScore,useLevelClock} from './courseScore'
import {points,totalPoints} from './score'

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
type Doc = { id:string, mode:Mode, snippet?:number, excerpt?:string, proof?:number }
const first:Doc={id:lessons[0].id, mode:'Example'}
function ConfirmReset({close}:{close:()=>void}){
  const [state,setState]=useState<'ready'|'saving'|'error'>('ready')
  const saving=state==='saving'
  const confirm=async()=>{
    setState('saving')
    try{await resetProgress()}catch{setState('error')}
  }
  return <Modal title="Reset all progress?" close={()=>{if(!saving)close()}}>
    <p>Start all four chapters over at <strong>0.1 First proofs</strong>. This resets your scores, timers, drafts, tutorials and syntax previews in this browser.</p>
    <p>Your settings will stay the same. This browser will save a backup before resetting your progress.</p>
    {state==='error'&&<p className="error" role="alert">Couldn’t reset progress. Copy any unsaved work and check browser storage before trying again.</p>}
    <div className="reset-actions">
      <button className="secondary" disabled={saving} onClick={close}>Cancel</button>
      <button className="secondary confirm-reset" disabled={saving} onClick={confirm}>{saving?'Resetting…':'Reset all progress'}</button>
    </div>
  </Modal>
}

export default function App(){
  const [where,setWhere]=useSetting('location',first)
  const {book,award,completed}=useCourseScore()
  const done=Object.keys(book)
  const [dark,setDark]=useSetting('dark',false)
  const [reduce,setReduce]=useSetting('reduce',window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [completion,setCompletion]=useSetting('completion',true)
  const [font,setFont]=useSetting('font',15)
  const [editorHeight,resizeHeight]=useState(()=>load('editorHeight',0))
  const [editorShare,resizeShare]=useState(()=>load('editorShare',49))
  const [side,setSide]=useState(window.innerWidth>1060)
  const [handbook,setHandbook]=useSetting('handbook',false)
  const [bookWidth,setBookWidth]=useState(()=>load('handbookWidth',320))
  const [viewport,setViewport]=useState(window.innerWidth)
  const bookMax=Math.max(248,Math.min(480,viewport<=1060?viewport-20:viewport-800))
  const width=Math.min(bookWidth,bookMax)
  useEffect(()=>{
    const resized=()=>setViewport(window.innerWidth)
    window.addEventListener('resize',resized)
    return ()=>window.removeEventListener('resize',resized)
  },[])
  const [modal,show]=useState('')
  const [confirmReset,setConfirmReset]=useState(false)
  const [calcOpen,setCalcOpen]=useState(false)
  const [unsafe,setUnsafe]=useState(false)
  const [symbol,setSymbol]=useState<{name:string,request:number}>()
  const close=()=>show('')
  const learnCalc=()=>{close();setCalcOpen(true)}
  const lesson=byId(where.id)
  const nng=useMemo(()=>isPrelude(lesson.id)?nngResources(lesson.id,Object.keys(book)):undefined,[lesson.id,book])
  const targetId=isPrelude(where.id)?where.id+'/'+(where.snippet??1):where.id
  const level=levelById(where.mode==='Exercise'?targetId:where.mode==='Textbook level'?where.id+'/'+where.snippet:undefined)
  const proof=level?proofsFor(level)[where.proof??0]:undefined
  const go=(l:Lesson,mode:Mode='Example')=>{
    const snippet=isPrelude(l.id)&&l.id===where.id?where.snippet:undefined
    close();setWhere({id:l.id,mode,snippet});setSymbol(undefined)
    if(window.innerWidth<=1060)setSide(false)
  }
  const openLevel=(next:Level,index?:number)=>{
    if(next.kind==='guided')return go(byId(next.section),'Exercise')
    close();setSymbol(undefined)
    if(next.kind==='nng'){
      setWhere({id:next.section,mode:'Exercise',snippet:next.block})
      if(window.innerWidth<=1060)setSide(false)
      return
    }
    const part=index??(level===next?proof?.index:undefined)??proofsFor(next).find(p=>!completed(p))?.index??0
    setWhere({id:next.section,mode:'Textbook level',snippet:next.block,proof:part})
    if(window.innerWidth<=1060)setSide(false)
  }
  useLayoutEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light'
    document.documentElement.dataset.motion=reduce?'reduce':'full'
    document.documentElement.style.setProperty('--code-size',font+'px')
  },[dark,reduce,font])
  useEffect(()=>{
    const shortcuts=(e:KeyboardEvent)=>{
      if(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(!document.querySelector('dialog[open]'))show('search')}
      if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')){
        if(handbook)setHandbook(false)
        else if(window.innerWidth<=1060)setSide(false)
      }
    }
    const onStorageError=()=>setUnsafe(true)
    window.addEventListener('keydown',shortcuts)
    window.addEventListener('draft-storage-error',onStorageError)
    return ()=>{window.removeEventListener('keydown',shortcuts);window.removeEventListener('draft-storage-error',onStorageError)}
  },[handbook])
  useEffect(()=>{document.title=lesson.title+' · Lean for All'},[lesson])
  const explore=(name:string)=>{
    if(nng&&!nng.lookup(name))return
    if(name==='ConvergesTo' && lesson.id!=='3.6')go(byId('3.6'))
    setSymbol({name,request:Date.now()});close()
  }
  const key=level&&proof&&(level.kind==='nng'||proofsFor(level).length>1)?proof.key:[lesson.id,where.mode,where.mode==='Example'?undefined:where.snippet].join('/')
  const credit=level?book[level.id]:undefined
  return <div className={'app'+(side||handbook?' with-side':'')+(handbook?' with-handbook':'')}
    style={{'--handbook-width':width+'px'} as CSSProperties}>
    <Header lesson={lesson} dark={dark} toggleTheme={button=>revealTheme(button,dark,reduce,setDark)} side={side&&!handbook}
      toggleSide={()=>{if(handbook){setHandbook(false);setSide(true)}else setSide(!side)}} show={show} score={totalPoints(book)}/>
    {handbook?<button className="side-backdrop" aria-label="Dismiss handbook" onClick={()=>setHandbook(false)}/>:
      side&&<><button className="side-backdrop" aria-label="Close outline" onClick={()=>setSide(false)}/><Sidebar lesson={lesson} go={go} done={done} show={show} active={level} open={openLevel} completed={completed}/></>}
    {unsafe&&<div className="save-error" role="alert">Browser storage unavailable. Keep a copy of your code before closing this tab.</div>}
    <Workspace key={key} docKey={key} lesson={lesson} where={where} go={go} show={show} mark={award}
      level={level} proof={proof} completed={completed} openLevel={openLevel} request={symbol} credit={credit&&points(credit.activeMs)} reduce={reduce}
      completion={completion} nng={nng} calcOpen={calcOpen} learnCalc={learnCalc} editorHeight={editorHeight} editorShare={editorShare}
      handbook={handbook} setHandbook={setHandbook} bookWidth={width} bookMax={bookMax}
      onBookWidth={(n,commit)=>{setBookWidth(n);if(commit)save('handbookWidth',n)}}
      onHeight={(n,commit)=>{resizeHeight(n);if(commit)save('editorHeight',n)}}
      onShare={(n,commit)=>{resizeShare(n);if(commit)save('editorShare',n)}}/>
    {modal==='map'||modal==='levels'?<LevelDialog map={modal==='map'} show={show} lesson={lesson} active={level} done={done} open={openLevel} completed={completed}/>:
      modal&&<Modal title={({settings:'Settings',help:'Quick guide',credits:'About this course',search:'Search',score:'Score',reader:lesson.id+'  '+lesson.title})[modal]??''} close={close} wide={modal==='reader'}>
      {modal==='score'?<Score book={book} open={openLevel}/>:
      modal==='search'?<SearchPanel go={go} explore={explore} open={openLevel} nng={nng}/>:modal==='reader'?<Reader lesson={lesson} current={level?.kind==='nng'?level.block:where.mode==='Example'?undefined:where.snippet} openLevel={openLevel}
        openSnippet={(snippet,excerpt)=>{close();setSymbol(undefined);setWhere({id:lesson.id,mode:'Textbook',snippet,excerpt})}}/>:
      modal==='credits'?<Credits/>:modal==='settings'?<div className="settings">
        <label>Dark mode<input type="checkbox" checked={dark} onChange={e=>setDark(e.target.checked)}/></label>
        <label>Reduce motion<input type="checkbox" checked={reduce} onChange={e=>setReduce(e.target.checked)}/></label>
        <label>Code completion<input type="checkbox" checked={completion} onChange={e=>setCompletion(e.target.checked)}/></label>
        <label>Editor text size<select value={font} onChange={e=>setFont(Number(e.target.value))}>
          {[13,14,15,16,18,20].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>
        <p>Press Ctrl + Space for suggestions, Tab or Enter to insert, and Escape to dismiss. Square brackets pair automatically.</p>
        <div className="progress-settings">
          <div><strong>Course progress</strong><p>Edits stay in this browser. Lean runs locally.</p></div>
          <button className="secondary reset-progress" aria-haspopup="dialog" onClick={()=>setConfirmReset(true)}>
            <RotateCcw aria-hidden="true"/>Reset progress
          </button>
        </div>
      </div>:<div className="prose">
        <h3>Start with natural numbers</h3>
        <p>Choose <button className="link" onClick={()=>show('map')}>Course map</button> to explore a chapter. Select a section to see its levels, then choose a title to start. The outline keeps its expandable list.</p>
        <p>Open <button className="link" onClick={()=>go(byId('0.1'))}>0.1 First proofs</button> and choose Start tutorial. Predict a step and write a short proof checked by Lean. All tutorials lets you revisit a skill. These steps pause the exercise timer and earn no points.</p>
        <p>Choose Exercise to replace <code>sorry</code> for credit. Hint offers a clue, links to earlier exercises and a separate option to reveal the solution. The last level of chapter 0 leads to <button className="link" onClick={()=>go(byId('1.1'))}>1.1 Getting Started</button> in Mathematics in Lean. You can enter either course directly.</p>
        <h3>Try a step</h3><p>Click a tactic in the editor to follow its effect in the proof tree. Select a node to jump back. Switch between Before and After in InfoView.</p>
        <h3>Explore the mathematics</h3><p>Open Animation for a visual explanation. Select a definition to unfold it or a theorem to inspect its premises. Try <button className="link" onClick={()=>go(byId('2.1'))}>simp</button>{!nng&&<>, <button className="link" onClick={()=>explore('le_trans')}>le_trans</button></>} or <button className="link" onClick={()=>go(byId('3.6'))}>convergence</button>.</p>
        <h3>Enter symbols</h3><p>Type <code>\and</code>, <code>\to</code>, <code>\forall</code>, <code>\R</code> or <code>\.</code> followed by Space or Tab. Press Ctrl/⌘ + Enter to run. Press Escape then Tab to leave the editor.</p>
        <h3>Learn a new tactic</h3><p>New syntax appears the first time you meet it in practice. Each animation uses a separate Lean example. Skip preview dismisses all remaining topics for this proof. Look up any topic in Handbook. The timer pauses during previews.</p>
        <p><button className="link" onClick={learnCalc}>Learn calc</button> in a separate, unscored proof. Lean checks the reason for each line.</p>
        <h3>Finish a lesson</h3><p>Open Exercise, keep the statement and replace <code>sorry</code> with a valid proof. Use the arrow beside a section in the course outline to see its levels. When a level has several proofs, use the numbered buttons to practice them separately. Each has its own draft. Finish them all to earn the level’s points once.</p>
      </div>}
    </Modal>}
    {confirmReset&&<ConfirmReset close={()=>setConfirmReset(false)}/>}
    {calcOpen&&<CalcTutorial completion={completion} close={()=>setCalcOpen(false)}/>}
  </div>
}

interface WorkspaceProps {
  completion:boolean, nng?:NngResources
  calcOpen:boolean,learnCalc:()=>void
  handbook:boolean, setHandbook:(v:boolean)=>void,bookWidth:number,bookMax:number,onBookWidth:(n:number,commit:boolean)=>void
  lesson:Lesson, docKey:string, where:Doc, reduce:boolean, credit?:number,
  go:(l:Lesson,mode?:Mode)=>void, mark:(proof:Practice,activeMs:number)=>void, show:(v:string)=>void,
  level?:Level, proof?:Practice, completed:(p:Practice)=>boolean, openLevel:(level:Level,index?:number)=>void,
  request?:{name:string,request:number}
  editorHeight:number, editorShare:number, onHeight:(n:number,commit:boolean)=>void, onShare:(n:number,commit:boolean)=>void
}
function Workspace({completion,nng,calcOpen,learnCalc,lesson,where,docKey,go,mark,show,request,credit,reduce,editorHeight,editorShare,onHeight,onShare,level,proof,completed,openLevel,
  handbook,setHandbook,bookWidth,bookMax,onBookWidth}:WorkspaceProps) {
  const mode=where.mode
  const parts=level?proofsFor(level):[]
  const original=proof?.starter??(mode==='Textbook'?where.excerpt??'':lesson.example)
  const [code,setCode]=useState(()=>draft(docKey,original))
  const [ticket,bump]=useState(0)
  const [instant,setInstant]=useState(true)
  const [editorKey,reload]=useState(0)
  const [view,setView]=useState<View>('Proof tree')
  const [animationKey,replay]=useState(0)
  const [index,setIndex]=useState<number>()
  const [proofStarted,setProofStarted]=useState(false)
  const [editPosition,setEditPosition]=useState<number>()
  const [referencePosition,setReferencePosition]=useState<number>()
  const [choice,setChoice]=useState<Choice>()
  const [symbol,setSymbol]=useState(proof?.kind==='nng'?proof.refs.split(' ')[0]:lesson.symbol)
  const [hint,setHint]=useState(false)
  const [learning,setLearning]=useState<'lesson'|'index'>()
  const [syntaxLesson,setSyntaxLesson]=useState<Tutorial>()
  const targetId=lesson.id+'/'+(where.snippet??1)
  const tutorial=nng&&tutorialFor(targetId)
  const independent=tutorial?.before===targetId&&tutorialFinished(tutorial)?tutorial.independent:undefined
  const learn=()=>{setHint(false);setSyntaxLesson(undefined);setLearning('lesson')}
  const learnSyntax=(form:Parameters<typeof tutorialForSyntax>[0])=>{
    setHint(false);setSyntaxLesson(tutorialForSyntax(form));setLearning('lesson')
  }
  const [afterChoice,setAfter]=useState<boolean>()
  const [full,setFull]=useState(false)
  const [reset,setReset]=useState(false)
  const [reference,setReference]=useState<{item?:HandbookItem,id:number}>({id:0})
  const items=useMemo(()=>courseReferences(proof?.key??lesson.id+'/example',nng),[proof,lesson,nng])
  const visibleSymbol=nng?nng.lookup(symbol)?.canonical??items[0]?.canonical??'Nat':symbol
  const calcRelevant=useMemo(()=>formsIn(proof?.body??original).includes('calc'),[proof,original])
  function showHandbook(item?:HandbookItem) {
    setReference(v=>({item,id:v.id+1}))
    setHandbook(Boolean(item)||!handbook)
  }
  const [stepCancel,cancelStepping]=useState(0)
  const [measuredHeight,setMeasuredHeight]=useState(260)
  const layout=useRef<HTMLDivElement>(null)
  const editorPanel=useRef<HTMLDivElement>(null)
  const editor=useRef<EditorApi>(null)
  const preview=useSyntaxPreview(proof?.body,proof?.kind==='nng'?practicedForms:undefined)
  const previewOpen=Boolean(preview.queue)
  const levelTime=useLevelClock(level?.id,credit!==undefined||previewOpen||calcOpen||!!learning)
  const submissionTime=useRef<number|undefined>(undefined)
  const job=useProof(code,ticket,instant,proof&&credit===undefined?result=>{
    if(draft(docKey,original)===code&&eligible(proof,code,result))mark(proof,submissionTime.current??levelTime())
  }:undefined)
  const {data:raw,error}=job??{}
  const excerptStart=mode==='Textbook'||level?.kind==='textbook'?code.indexOf(excerptMarker):-1
  const data=useMemo(()=>{
    if(!raw||proof?.kind!=='textbook'||excerptStart<0)return raw
    // Keep the helper declarations available in the editor, while the
    // animation, tree and InfoView all follow the selected declaration.
    const target=(s:Span)=>s.from>=excerptStart+excerptMarker.length
    return {...raw,steps:raw.steps.filter(target),proofs:raw.proofs.filter(target),statements:raw.statements.filter(target)}
  },[raw,proof,excerptStart])
  const steps=data?.steps??[]
  const firstStep=excerptStart<0?0:steps.findIndex(s=>s.from>=excerptStart)
  const issue=data?.messages.find(m=>m.severity==='error')
  const closed=issue&&closedBefore(issue,steps,code)
  const edited=editPosition===undefined?(index??closed??firstStep):editPosition===0?(closed??steps.findIndex(s=>s.failed)):steps.findLastIndex(s=>s.from<=editPosition)
  const pending=index===undefined||editPosition!==undefined||!steps.length?unstartedDeclaration(data,editPosition):undefined
  const active=pending?-1:Math.max(0,Math.min(edited,steps.length-1))
  const focusStep=(i:number)=>{setEditPosition(undefined);setIndex(i)}
  const step=steps[active]
  const after=afterChoice??(closed===active)
  const starting=useInitialGoal(data,step,code,pending)
  const referenceStep=referencePosition===undefined
    ?steps.find(s=>s.placeholder||s.failed)
    :steps.findLast(s=>s.from<=referencePosition)
  const referenceGoal=referenceStep&&(referenceStep.failed||referenceStep.placeholder||referencePosition===undefined||referencePosition<referenceStep.to
    ?referenceStep.before[0]:referenceStep.after[0])
  const nearby=useMemo(()=>rankReferences(items,proof,code,referencePosition,referenceGoal?.target.lean),
    [items,proof,code,referencePosition,referenceGoal])
  const currentLocals=(step&&!step.failed&&!step.placeholder?step.after[0]:undefined)?.locals??step?.before[0]?.locals??starting?.locals
  const checkedLocals=useRef<typeof currentLocals>(undefined)
  useLayoutEffect(()=>{if(data)checkedLocals.current=currentLocals},[data,currentLocals])
  const position=lessons.indexOf(lesson)
  const statementIntact=proof?.kind==='textbook'?preservedStatements(proof,code,data):code.startsWith(proof?.kind==='nng'?proof.starter.slice(0,proof.starter.lastIndexOf('\n')):lesson.starter)
  const blocked=restriction(proof,data)
  const proved=Boolean(proof&&raw&&eligible(proof,code,raw))
  const levelPosition=level?levels.indexOf(level):-1
  const ordinal=level&&levelOrdinal(level)
  const previous=levels[levelPosition-1], next=levels[levelPosition+1]
  // Footer navigation can leave a narrow screen at the bottom of the old level.
  useLayoutEffect(()=>{
    if(proof)window.scrollTo({top:0,behavior:'instant'})
  },[proof])
  useEffect(()=>{
    if(proof&&proved&&credit===undefined&&!previewOpen&&!learning)mark(proof,submissionTime.current??levelTime())
  },[proved,proof,mark,credit,levelTime,previewOpen,learning])
  useEffect(()=>{if(request){setSymbol(request.name);setView('Explorer')}},[request])
  useEffect(()=>{
    const onEsc=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))setFull(false)}
    window.addEventListener('keydown',onEsc)
    return ()=>window.removeEventListener('keydown',onEsc)
  },[])
  useEffect(()=>{
    const host=editorPanel.current?.querySelector('#proof-editor-region')
    if(!host)return
    const observer=new ResizeObserver(([size])=>{if(size.contentRect.height>0)setMeasuredHeight(size.contentRect.height)})
    observer.observe(host)
    return ()=>observer.disconnect()
  },[editorKey])
  function run() { submissionTime.current=levelTime();setInstant(true);bump(t=>t+1) }
  function edit(text:string,anchor=0) {
    submissionTime.current=levelTime()
    save(docKey,text);setCode(text);setInstant(false);bump(n=>n+1)
    setReferencePosition(anchor||undefined)
    setEditPosition(anchor);setAfter(undefined);setChoice(undefined);setProofStarted(true)
  }
  function jump(span:Span){editor.current?.select(span)}
  function choose(i:number,automatic=false) {
    if(!automatic)cancelStepping(n=>n+1)
    focusStep(i);setChoice(undefined);setAfter(automatic);setProofStarted(true)
    setReferencePosition(automatic?steps[i]?.to:steps[i]?.from)
    if(steps[i])jump(steps[i])
  }
  const proofOrigin=Math.max(0,firstStep)
  const proofFrame=proofStarted?Math.max(0,active+1-proofOrigin):0
  function browseProof(frame:number) {
    choose(proofOrigin+Math.max(0,frame-1),true)
    if(frame===0){setReferencePosition(steps[proofOrigin]?.from);setProofStarted(false);setAfter(false)}
  }
  function change(v:View){setView(v)}
  function chooseView(v:View){
    if(v==='Animation'&&view!==v&&step){
      const parent=inductionParent(steps,active)
      if(parent>=0)choose(parent)
    }
    change(v)
  }
  function translate(c:Choice){setChoice(c);change('Translation');if(c.span)jump(c.span)}
  function explore(name:string){
    if(nng&&!nng.lookup(name))return
    setSymbol(name);change('Explorer')
  }
  function selected(pos:number,click:boolean){
    setReferencePosition(pos)
    if(!data) return
    const i=steps.findIndex(s=>contains(s,pos))
    const term=atPosition(pos,data.terms)
    if(i>=0) {focusStep(i);setChoice(undefined);cancelStepping(n=>n+1);setProofStarted(true)}
    if(!click) return
    if(term?.proof&&term.symbol&&(!nng||nng.lookup(term.symbol))) {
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
  const span=(view==='Translation'||view==='Explorer')&&choice?.span?choice.span:step
  return <>
    {handbook&&<Handbook key={reference.id} items={items} select={reference.item} initial={starting}
      nng={nng} code={code} body={proof?.body??original} width={bookWidth} max={bookMax} setWidth={onBookWidth}
      close={()=>setHandbook(false)} explore={name=>{explore(name);setHandbook(false)}} learnCalc={learnCalc}/>}
    <main>
    <div className="intro">
      <div className="lesson-heading"><h1><span>{lesson.id}</span>{lesson.title}</h1>
        <div className="lesson-actions">
          <button className="levels-btn secondary" onClick={()=>show('levels')}><ListChecks/>Levels</button>
          <button className="reading-btn" aria-label="Read section" onClick={()=>show('reader')}><BookOpen/>Read section</button>
        </div>
      </div>
      {tutorial&&<TutorialEntry lesson={tutorial} start={learn} browse={()=>setLearning('index')}/>}
      {level?.kind==='nng'?<div className="level-intro nng-intro">
        <p><strong>{level.title}</strong> · <Rich text={independent??level.task}/></p>
        <span>NNG {ordinal?.number} of {ordinal?.total}</span>
        {level.id==='0.9/10'&&<div className="fermat-exit">
          <p>Skip this exercise to continue to Mathematics in Lean 1.1. Your draft stays saved, and skipping earns no proof credit.</p>
          <button className="secondary" aria-label="Skip NNG 79 and continue to Mathematics in Lean 1.1"
            onClick={()=>openLevel(levelById('1.1')!)}>Skip to MIL 1.1<ArrowRight/></button>
        </div>}
      </div>:level?.kind==='textbook'&&proof?<div className="level-intro">
        <p><code>{sectionLabel(lesson.id)}</code> <strong>{level.title}</strong></p>
        <span>Level {ordinal?.number} of {ordinal?.total} · {proof.holes} {proof.holes===1?'proof hole':'proof holes'}</span>
      </div>:<p><Rich text={mode==='Exercise'?lesson.task:mode==='Textbook'?isPrelude(lesson.id)?'Independent practice draft. Open Exercise to work on the scored version.':'Textbook excerpt adapted for the course. Edit the code here, or reopen the section to compare it with the original.':lesson.summary}/></p>}
      {level&&proof&&parts.length>1&&<div className="practice-switch" role="group" aria-label="Proofs in this level">
        <strong>Proof</strong>
        <IconButton label="Previous proof" disabled={!proof.index} onClick={()=>openLevel(level,proof.index-1)}><ArrowLeft/></IconButton>
        {parts.map((p,i)=><button key={p.key} data-proof={i+1} data-complete={completed(p)}
          aria-label={'Proof '+(i+1)+(completed(p)?', complete':'')} aria-current={p===proof?'step':undefined}
          onClick={()=>openLevel(level,i)}>{i+1}{completed(p)&&<Check aria-hidden="true"/>}</button>)}
        <IconButton label="Next proof" disabled={proof.index===parts.length-1} onClick={()=>openLevel(level,proof.index+1)}><ArrowRight/></IconButton>
        <small role="status">{parts.filter(completed).length} of {parts.length} complete</small>
      </div>}
      <ReferenceBar items={items} ranked={nearby} active={handbook} show={showHandbook} tutorial={calcRelevant?learnCalc:undefined}/>
    </div>
    <div ref={layout} className={'workspace'+(full?' wide':'')} data-sized={Boolean(editorHeight)&&!full?true:undefined}
      style={{'--editor-share':editorShare+'%','--editor-height':editorHeight+'px'} as CSSProperties}>
      <div className="editor-panel surface" ref={editorPanel} id="proof-editor-panel">
        <div className="editor-top">
          <div className="mode-tabs">
            {(['Example','Exercise',...(mode==='Textbook'||mode==='Textbook level'?[mode]:[])] as Mode[]).map(m=>
              <button key={m} aria-pressed={m===mode} onClick={()=>{if(m!==mode)go(lesson,m)}}>
                {m==='Example'&&<Code2/>}{m==='Textbook level'?'Level':m}{m===mode&&level&&credit!==undefined&&<Check/>}
              </button>)}
          </div>
          <div className="flush editor-controls">
            {level&&<button className="hint-action secondary" aria-label="Show hint" aria-haspopup="dialog" onClick={()=>setHint(true)}><Lightbulb/><span>Hint</span></button>}
            <IconButton label="Reset code" disabled={code===original} onClick={()=>setReset(true)}><RotateCcw/></IconButton>
            <button className="run" onClick={run} title="Run proof (Ctrl or ⌘ + Enter)"><Play/>Run</button>
          </div>
        </div>
        {level&&!statementIntact&&<div className="hint warn">Restore the starting statement to earn credit.</div>}
        {proof&&explicitPractice(proof)&&<div className={'practice-rule'+(blocked?' blocked':'')} data-restricted={blocked?.word} role="note">
          {blocked?<><code>{blocked.word}</code> is unavailable for credit here. {proof.section==='2.1'?'Rewrite each step with rw.':'Look up the steps in Handbook.'}</>:
            taughtAutomation(proof)?<>Practice <code>{taughtAutomation(proof)}</code>. Other shortcuts are off.</>:
            <>Show your steps. Automatic tactics are off for this proof.</>}
        </div>}
        <Editor name={docKey+editorKey} api={editor} initial={code} startAt={excerptStart} onEdit={edit} onRun={run}
          completion={completion} items={items} nng={nng} proof={proof} locals={data?currentLocals:starting&&checkedLocals.current}
          onSelect={selected} span={span} terms={data?.terms} issues={data?.messages??empty}/>
        <ResizeHandle axis="y" min={130} max={680} step={32} value={editorHeight||measuredHeight}
          region="proof-editor-region" label="Resize editor height" onSize={onHeight}/>
        <Status data={data} error={error} run={run} restricted={Boolean(blocked)}/>
        <InfoView data={data} active={active} initial={!step?starting:undefined} after={after} setAfter={setAfter}
          code={code} error={error} translate={translate} jump={m=>{
            const done=closedBefore(m,steps,code)
            const owner=done??steps.findIndex(s=>contains(s,m.from))
            if(owner>=0)choose(owner,done!==undefined)
            jump(m)
            editor.current?.focus()
          }}/>
      </div>
      {!full&&<ResizeHandle axis="x" min={36} max={64} step={3} value={editorShare} region="proof-editor-panel"
        label="Resize editor width" scale={()=>100/Math.max(1,layout.current?.clientWidth??1)} onSize={onShare}/>}
      <section className="visual-panel surface" aria-label="Proof tools">
        <div className="tools-tabs">
          {views.map(([v,Icon])=><button key={v} aria-pressed={view===v} onClick={()=>chooseView(v)}><Icon/>{v}</button>)}
        </div>
        {full&&view!=='Proof tree'&&<IconButton className="exit-full" label="Exit wide view" onClick={()=>setFull(false)}><X/></IconButton>}
        {view==='Proof tree'&&!step&&starting&&!error?<EmptyProof goal={starting} pending={!data} focus={()=>editor.current?.focus()}/>:
        !data ? error?<div className="empty"><CircleAlert/>{error}<button className="secondary" onClick={run}>Retry</button></div>:<Busy/>:
        view==='Translation'?<Translation data={data} step={step} choice={choice} select={translate} explore={explore}/>:
        view==='Explorer'?<Explorer code={code} symbol={visibleSymbol} explore={explore} translate={translate} data={data} nng={nng}/>:
        !step?<div className="empty"><GitFork/>{data.status==='error'?'Fix the Lean errors in InfoView to inspect this proof.':
          data.statements.length?<>{data.status==='proved'?'This term proof has no tactic steps.':'There are no tactic steps to display.'}
            <button className="secondary" onClick={()=>change('Translation')}>View statement <ChevronRight/></button></>:
          'Write a proof using “by” and a tactic to see it here.'}</div>:
        view==='Animation'?<Animation key={animationKey} step={step} terms={data.terms} steps={steps} active={active} status={data.status} select={choose} reduce={reduce} explore={explore} canExplore={nng?name=>Boolean(nng.lookup(name)):undefined}/>:
        <>{starting&&<InitialContext goal={starting}/>}
        <ProofTree terms={data.terms} steps={steps} active={active} applied={proofFrame} origin={proofOrigin} select={choose} full={full} toggleFull={()=>setFull(!full)}
          animate={i=>{choose(i);change('Animation')}}/>
        <StepControls kind="proof" index={proofFrame} count={steps.length-proofOrigin+1} reduce={reduce} cancel={stepCancel} onSelect={browseProof}/></>}
      </section>
      {view==='Proof tree'&&step&&!full&&<ReadingGuide/>}
    </div>
    {level?<footer className="level-footer">
      <button aria-label="Previous level" disabled={!previous} onClick={()=>openLevel(previous)}><ArrowLeft/>
        <span className="level-neighbor">{level.kind==='guided'&&previous?.kind==='nng'?'0.9 Powers':previous?.title??'Previous'}</span><span className="level-direction">Previous</span>
      </button>
      {proved&&credit===undefined&&parts.length>1?
        <button className="practice continue-proof" onClick={()=>openLevel(level,parts.find(p=>!completed(p))?.index)}>
          <Check/>Continue proof {1+(parts.find(p=>!completed(p))?.index??0)}<ChevronRight/>
        </button>:proved?<span className="passed"><Check/>Exercise complete{credit!==undefined&&<button className="level-credit" onClick={()=>show('score')} aria-label="View score">{credit} pts</button>}</span>:
        <button className="practice" onClick={()=>show('levels')}><ListChecks/>All levels</button>}
      <button aria-label="Next level" disabled={!next} onClick={()=>openLevel(next)}>
        <span className="level-neighbor">{level.kind==='nng'&&next?.kind==='guided'?'1.1 Getting Started':next?.title??'Next'}</span><span className="level-direction">Next</span><ArrowRight/>
      </button>
    </footer>:<footer>
      <button disabled={position===0} onClick={()=>go(lessons[position-1])}><ArrowLeft/>{lessons[position-1]?.short??'Previous'}</button>
      <button className="practice" onClick={()=>go(lesson,'Exercise')}>Try the exercise<ChevronRight/></button>
      <button disabled={position===lessons.length-1} onClick={()=>go(lessons[position+1])}>{lessons[position+1]?.short??'Next'}<ArrowRight/></button>
    </footer>}
    {preview.queue&&<SyntaxPreview key={preview.queue.join('/')} queue={preview.queue} close={preview.close} learnCalc={learnCalc}
      learnNng={tutorial?learnSyntax:undefined} suspended={!!learning}
      reduce={reduce||window.matchMedia('(prefers-reduced-motion: reduce)').matches}/>}
    {learning&&tutorial&&<NngTutorial lesson={syntaxLesson??tutorial} targetId={targetId} indexFirst={learning==='index'}
      completion={completion} close={()=>setLearning(undefined)}
      practice={id=>{setLearning(undefined);if(previewOpen&&id===targetId)preview.resume();openLevel(levelById(id)!)}}/>}
    {hint&&proof&&<Hint proof={proof} lessonHint={lesson.hint} learn={learn} completed={completed}
      close={()=>setHint(false)} openLevel={l=>{setHint(false);openLevel(l)}}/>}
    {reset&&<Modal title="Reset this code?" close={()=>setReset(false)}>
      <p>Return to the starting code for this {mode.toLowerCase()}. Your other drafts and exercise progress will stay as they are.</p>
      <div className="reset-actions"><button className="secondary" onClick={()=>setReset(false)}>Cancel</button>
      <button className="run" onClick={()=>{save(docKey+'.previous',code);edit(original);setIndex(undefined);setEditPosition(undefined);setProofStarted(false);reload(n=>n+1);setReset(false)}}>Reset code</button></div>
    </Modal>}
  </main></>
}
