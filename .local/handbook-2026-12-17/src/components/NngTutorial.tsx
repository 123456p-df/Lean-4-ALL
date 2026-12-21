import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Check,ChevronRight,Clock3,GraduationCap,Lightbulb,List,Play,RotateCcw,X} from 'lucide-react'
import {checkCode} from '../api'
import {nngLessons,nngLevels} from '../course/nng'
import {nngResources} from '../course/nngResources'
import {tutorials,tutorialOutcome,type Drill,type Tutorial} from '../course/nngTutorials'
import {formsIn} from '../course/recognize'
import {explainDiagnostic} from '../diagnostics'
import {draft,load,save} from '../storage'
import type {EditorApi,Result} from '../types'
import {Rich} from './Common'
import Editor from './Editor'
import {Modal} from './Navigation'

const path=(t:Tutorial)=>'tutorial/nng/'+t.before
const finished=(t:Tutorial)=>load(path(t)+'/done',false)
export {finished as tutorialFinished}
export function practicedForms(){
  return new Set(tutorials.filter(finished).flatMap(t=>t.drills.flatMap(d=>formsIn(d.solution))))
}
function position(t:Tutorial){
  const step=load(path(t)+'/step',0)
  return Number.isInteger(step)&&step>=0&&step<=t.drills.length?step:0
}

export function TutorialEntry({lesson,start,browse}:{lesson:Tutorial,start:()=>void,browse:()=>void}){
  const done=finished(lesson)
  return <div className="tutorial-entry" data-done={done}>
    <GraduationCap aria-hidden="true"/>
    <div><strong>{done&&<Check aria-label="Completed"/>}Tutorial · {lesson.title}</strong>
      {!done&&<p><Rich text={lesson.tip}/></p>}</div>
    <div className="tutorial-links">
      <button className={done?'secondary':'run'} onClick={start} aria-haspopup="dialog">
        {done?'Review tutorial':position(lesson)?'Continue tutorial':'Start tutorial'}<ArrowRight aria-hidden="true"/>
      </button>
      <button className="link" onClick={browse} aria-haspopup="dialog">All tutorials</button>
    </div>
  </div>
}

function useRevealFeedback(change:unknown){
  const area=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(change!==undefined)area.current?.scrollIntoView({block:'nearest',behavior:'instant'})
  },[change])
  return area
}

function Predict({lesson,advance}:{lesson:Tutorial,advance:()=>void}){
  const [selected,pick]=useState<number>()
  const choice=selected===undefined?undefined:lesson.choices[selected]
  const feedback=useRevealFeedback(choice)
  return <>
    <p className="tutorial-tip"><Rich text={lesson.tip}/></p>
    <p><Rich text={lesson.idea}/></p>
    <pre className="tutorial-sample">{lesson.sample}</pre>
    <fieldset className="predict">
      <legend>{lesson.question}</legend>
      {lesson.choices.map(({answer,correct},i)=>
        <button key={i} aria-pressed={i===selected} onClick={()=>pick(i)}
          data-answer={selected===i?(correct?'yes':'no'):undefined}>
          <span aria-hidden="true">{i===selected?(correct?<Check/>:<X/>):String.fromCharCode(65+i)}</span>
          <code>{answer}</code>
        </button>)}
    </fieldset>
    <div className="tutorial-feedback" ref={feedback}>
      <div role="status" className="tutorial-response" data-correct={choice?.correct}>
        {choice&&<p><strong>{choice.correct?'Correct. ':'Try again. '}</strong><Rich text={choice.reason}/></p>}
      </div>
      {choice?.correct&&<div className="tutorial-next"><button className="run" onClick={advance}>Try in Lean<ArrowRight/></button></div>}
    </div>
  </>
}

type Props={
  lesson:Tutorial,completion:boolean,close:()=>void,practice:(id:string)=>void,targetId:string,indexFirst:boolean
}
type TryProps={
  drill:Drill,lesson:Tutorial,storageKey:string,completion:boolean,section:string,onSuccess:()=>void,advance:()=>void,nextLabel:string,
  nextLesson?:()=>void,review:boolean
}
// Use individual rewrite checkpoints, including the state before rw tries
// reflexivity. Never infer a formula from the learner's predicted answer.
function RewriteSteps({result}:{result:Result}){
  const states=result.steps.flatMap(step=>step.rewriteStates??[])
  if(!states.length)return null
  return <ol className="tutorial-changes" aria-label="Rewrites checked by Lean">
    {states.map(({before,after,rule},index)=>{
      const changed=after.locals.filter(h=>h.isProp&&before.locals.some(old=>old.name===h.name&&old.type.lean!==h.type.lean))
      return <li key={index}>
        <code>{rule}</code><ArrowRight aria-hidden="true"/>
        <code>{changed.length?changed.map(h=>h.name+' : '+h.type.lean).join(', '):after.target.lean}</code>
      </li>
    })}
  </ol>
}
function TryProof({drill,lesson,storageKey,completion,section,onSuccess,advance,nextLabel,nextLesson,review}:TryProps){
  // A review starts blank only for an already checked draft. Keep the last
  // solution until the learner actually types, then preserve it as a backup.
  const checkedKey=storageKey+'/checked'
  const [previous]=useState(()=>draft(storageKey,drill.starter))
  const [code,setCode]=useState(()=>review&&load(checkedKey,false)?drill.starter:previous)
  const fresh=useRef(code!==previous)
  const [version,remount]=useState(0)
  const [checking,setChecking]=useState(false)
  const [error,setError]=useState<string>()
  const [result,setResult]=useState<Result>()
  const [help,show]=useState(0)
  const request=useRef<AbortController|null>(null)
  const editor=useRef<EditorApi>(null)
  const scope=useMemo(()=>nngResources(section,[]),[section])
  const state=result&&tutorialOutcome(drill,code,result)
  const feedback=useRevealFeedback(result??error)
  const helpArea=useRevealFeedback(help||undefined)
  const message=result?.messages.find(m=>m.severity==='error')
  const advice=message&&explainDiagnostic(message,result?.steps,code)
  const clueShown=state==='method'||state==='error'
  useLayoutEffect(()=>()=>request.current?.abort(),[])
  useEffect(()=>{
    const pos=code.indexOf('sorry')
    if(pos>=0)editor.current?.select({from:pos,to:pos+5})
    editor.current?.focus()
  },[version])
  function edit(value:string){
    request.current?.abort()
    if(fresh.current){save(storageKey+'.previous',previous);fresh.current=false}
    if(load(checkedKey,false))save(checkedKey,false)
    setChecking(false);setResult(undefined);setError(undefined)
    setCode(value);save(storageKey,value)
  }
  async function run(){
    request.current?.abort()
    const pending=new AbortController()
    request.current=pending
    setChecking(true);setResult(undefined);setError(undefined)
    try {
      const data=await checkCode(code,'',pending.signal)
      if(pending.signal.aborted)return
      setResult(data)
      if(tutorialOutcome(drill,code,data)==='complete'){
        if(draft(storageKey,drill.starter)===code)save(checkedKey,true)
        onSuccess()
      }
    } catch(e) {
      if(!pending.signal.aborted)setError((e as Error).message)
    } finally {
      if(!pending.signal.aborted)setChecking(false)
    }
  }
  return <>
    <p><Rich text={drill.prompt}/></p>
    <details className="tutorial-recap">
      <summary>Review the example</summary>
      <p><Rich text={lesson.tip}/></p>
      <pre className="tutorial-sample">{lesson.sample}</pre>
    </details>
    <div className="tutorial-editor">
      <Editor name={storageKey+version} region="tutorial-editor" initial={code} api={editor}
        items={[]} completion={completion} nng={scope} tutorialInput onEdit={edit} onRun={run}
        onSelect={()=>{}} issues={result?.messages??[]}/>
      <div className="tutorial-actions">
        <button className="link" disabled={code===drill.starter} onClick={()=>{
          save(storageKey+'.previous',code);edit(drill.starter);remount(v=>v+1)
        }}><RotateCcw/>Reset proof</button>
        {completion&&<small>Ctrl + Space for suggestions</small>}
        <button className="run" disabled={checking} onClick={run}><Play/>Run</button>
      </div>
    </div>
    <div className="tutorial-feedback" ref={feedback}>
    <div role="status" className="tutorial-response" data-outcome={state} data-correct={state&&state==='complete'}>
      {checking?<p>Checking with Lean…</p>:error?<p>{error}</p>:state==='statement'?
        <p>Keep the original statement and write just one proof. Use Reset proof to restore the starting code.</p>:
        state==='incomplete'?<p>The proof is unfinished. Replace the placeholder <code>sorry</code>, then press Run.</p>:
        state==='error'?<p><strong>Line {message?.line} · {advice?.title}</strong><br/>
          {advice?.facts?.map(({label,value})=><span className="tutorial-fact" key={label}>{label} <code>{value}</code></span>)}
          <Rich text={drill.clue}/></p>:
        state==='method'?<p>Lean accepted the proof. This tutorial asks you to practice a specific step. <Rich text={drill.clue}/></p>:
        state==='complete'&&<p><strong><Check/> Lean checked your proof. </strong><Rich text={drill.takeaway}/></p>}
    </div>
    {result&&state!=='statement'&&<RewriteSteps result={result}/>}
    {message&&<details className="tutorial-message"><summary>Lean message</summary><pre>{message.text}</pre></details>}
    {state==='complete'?<div className="tutorial-next">
      <button className="run" onClick={advance}>{nextLabel}<ArrowRight/></button>
      {nextLesson&&<button className="secondary" onClick={nextLesson}>Next tutorial<ChevronRight/></button>}
    </div>:null}
    </div>
    {state!=='complete'&&<div className="tutorial-help" ref={helpArea}>
        {help>=1&&!clueShown&&<p><Rich text={drill.clue}/></p>}
        {help===2?<pre className="tutorial-sample" aria-label="Tutorial solution">{drill.solution}</pre>:
          <button className="link" onClick={()=>show(help||clueShown?2:1)}><Lightbulb/>{help||clueShown?'Show tutorial solution':'Give me a clue'}</button>}
      </div>}
  </>
}

const ordinal=(id:string)=>nngLevels.findIndex(l=>l.id===id)+1

function TutorialIndex({active,choose}:{active:Tutorial,choose:(t:Tutorial)=>void}){
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{
    heading.current?.closest('.dialog-body')?.scrollTo(0,0)
    heading.current?.focus({preventScroll:true})
  },[])
  return <div className="tutorial-index">
    <h3 ref={heading} tabIndex={-1}>All tutorials</h3>
    <p>Predict the next step, then try it in Lean. The numbers show where each skill first appears. Later exercises may revisit it.</p>
    <div className="tutorial-count"><Check/>{tutorials.filter(finished).length} of {tutorials.length} complete</div>
    {nngLessons.map(unit=>{
      const group=tutorials.filter(t=>t.before.startsWith(unit.id+'/'))
      return <details className="tutorial-group" key={unit.id} data-section={unit.id} open={group.includes(active)}>
        <summary>{unit.id} {unit.title}<span>{group.filter(finished).length} / {group.length}</span></summary>
        {group.map(t=>{
          const done=finished(t)
          return <button data-tutorial={t.before} key={t.before} data-done={done}
            aria-current={active===t?'step':undefined} onClick={()=>choose(t)}>
            <span>NNG {ordinal(t.before)}</span>
            <span>{t.title}</span>
            {done?<Check aria-label="Completed"/>:position(t)?<small>Continue</small>:<ChevronRight aria-hidden="true"/>}
          </button>
        })}
      </details>
    })}
  </div>
}

function TutorialPage({lesson,completion,close,practice,targetId,nextLesson}:Omit<Props,'indexFirst'>&{nextLesson?:()=>void}){
  const [review]=useState(()=>finished(lesson))
  const [step,setStep]=useState(()=>review?0:position(lesson))
  const heading=useRef<HTMLHeadingElement>(null)
  const target=ordinal(targetId)
  const last=step===lesson.drills.length
  const go=(n:number)=>{save(path(lesson)+'/step',n);setStep(n)}
  useEffect(()=>{
    heading.current?.closest('.dialog-body')?.scrollTo(0,0)
    if(!step)heading.current?.focus({preventScroll:true})
  },[step])
  return <>
    <div className="tutorial-page">
      <div className="tutorial-position">
        <span>Before NNG {target}</span><ChevronRight/><span>Step {step+1} of {lesson.drills.length+1}</span>
        <span className="tutorial-dots" aria-hidden="true">
          {Array.from({length:lesson.drills.length+1},(_,i)=><i key={i} data-active={i<=step}/>)}
        </span>
      </div>
      <h3 ref={heading} tabIndex={-1}>{lesson.title}</h3>
      {!step?<Predict lesson={lesson} advance={()=>go(1)}/>:
        <TryProof key={step} lesson={lesson} drill={lesson.drills[step-1]} storageKey={path(lesson)+'/draft/'+step} review={review}
          section={lesson.before.split('/')[0]} completion={completion}
          onSuccess={()=>{if(last)save(path(lesson)+'/done',true)}}
          advance={last?()=>practice(targetId):()=>go(step+1)}
          nextLabel={last?'Practice NNG '+target:'Next step'} nextLesson={last?nextLesson:undefined}/>}
    </div>
    <div className="tutorial-footer">
      <button className="link" onClick={()=>step?go(step-1):close()}><ArrowLeft/>{step?'Previous step':'Back to lesson'}</button>
      <small><Clock3/>Timer paused · No points</small>
    </div>
  </>
}

export default function NngTutorial({lesson,completion,close,practice,targetId,indexFirst}:Props){
  const [index,showIndex]=useState(indexFirst)
  const [active,select]=useState(lesson)
  const choose=(t:Tutorial)=>{select(t);showIndex(false)}
  const next=tutorials[tutorials.indexOf(active)+1]
  const action=index?<button className="link" onClick={()=>showIndex(false)}><ArrowLeft/>Back</button>:
    <button className="link" onClick={()=>showIndex(true)}><List/>All tutorials</button>
  return <Modal title="NNG tutorials" className="tutorial-dialog" close={close} actions={action}>
    {index?<TutorialIndex active={active} choose={choose}/>:
      <TutorialPage key={active.before} lesson={active} completion={completion} close={close} practice={practice}
        targetId={active===lesson?targetId:active.before} nextLesson={next?()=>choose(next):undefined}/>}
  </Modal>
}
