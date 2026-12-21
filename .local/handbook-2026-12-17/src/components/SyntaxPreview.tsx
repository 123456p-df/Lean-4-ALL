import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ArrowDown,ArrowLeft,ArrowRight,BookOpen,Check,Clock3,Pause,Play,RotateCcw,SkipForward} from 'lucide-react'
import {syntax,type SyntaxId} from '../course/syntax'
import {syntaxSteps} from '../course/syntax-steps.generated'
import {formsIn} from '../course/recognize'
import {load,save} from '../storage'
import {animationProgress,animationStops,effectName,fade,survivor} from '../scene'
import type {Goal,Step} from '../types'
import {FormulaView,IconButton,Rich} from './Common'
import Transition from './Transitions'
import FastSimp from './SimpScene'
import {useAnimationPlayer} from './useAnimationPlayer'

type Queue=SyntaxId[]
const key=(id:SyntaxId)=>'syntax/'+id
const history=(id:SyntaxId)=>load<string>(key(id),'')
function mark(id:SyntaxId,state:'seen'|'skipped') {
  const previous=history(id)
  if(previous!=='seen'&&previous!==state)save(key(id),state)
}

// The enclosing workspace is keyed by proof. Take a snapshot of this learner's
// queue on entry so completing a card won't reorder the open lesson.
export function useSyntaxPreview(body?:string,practiced?:()=>Set<SyntaxId>) {
  const remaining=()=>{
    const covered=practiced?.()
    const ids=(body?formsIn(body):[]).filter(id=>!history(id)&&!covered?.has(id))
    if(ids.length)return ids
  }
  const [queue,setQueue]=useState<Queue|undefined>(remaining)
  const close=()=>{
    if(queue)for(const id of queue)mark(id,'skipped')
    setQueue(undefined)
  }
  // A tutorial may cover just one move in a longer exercise. Recheck
  // unseen forms on return without marking any unvisited cards as skipped.
  return {queue,close,resume:()=>setQueue(remaining())}
}

function Example({id,step}:{id:SyntaxId,step:Step}){
  const {code}=syntax[id]
  // Some forms surround the tactic Lean reports as the focused step.
  const from=id==='by'?code.indexOf(':= by'):id==='bullet'?code.lastIndexOf('·',step.from):step.from
  const to=id==='by'?from+5:id==='sequence'?code.length:id==='classical'?from+9:step.to
  return <pre className="syntax-code" aria-label="Separate Lean example"><code>{code.slice(0,from)}<mark>{code.slice(from,to)}</mark>{code.slice(to)}</code></pre>
}

// Splitting or changing a hypothesis can leave the target exactly the same.
// Put the changed locals next to their own goal, especially across branches.
function ContextScene({step,p,reduce}:{step:Step,p:number,reduce:boolean}){
  const before=step.before[0]
  const context=(goal:Goal,others:Goal[])=>{
    const changed=goal.locals.filter(h=>!others.every(g=>g.locals.some(o=>o.name===h.name&&o.type.lean===h.type.lean)))
    return <div className="syntax-goal" key={goal.id}>
      {changed.map(h=><div className="syntax-local" key={h.name}><code>{h.name} :</code> <FormulaView f={h.type}/></div>)}
      <div><span aria-label="Goal">⊢</span> <FormulaView f={goal.target}/></div>
    </div>
  }
  const action=fade(p,.06,.38),result=fade(p,.52,.42)
  return <div className="syntax-context">
    {context(before,step.after)}
    <div className="syntax-tactic" style={{opacity:action}}><ArrowDown/><code>{step.tactic}</code></div>
    <div className="syntax-results" aria-hidden={result===0} style={{opacity:result,transform:reduce?'none':'translateY('+(result-1)*14+'px)'}}>
      {step.after.map(g=>context(g,[before]))}
    </div>
  </div>
}

function Illustration({id,reduce,suspended}:{id:SyntaxId,reduce:boolean,suspended:boolean}){
  const step=syntaxSteps[id]
  const effect=useMemo(()=>effectName(step),[step])
  const stops=animationStops(effect),last=stops.length-1
  const {position,playback,finish,seek}=useAnimationPlayer(last,reduce,true,suspended)
  const p=animationProgress(stops,position)
  const done=position===last
  const [explained,setExplained]=useState(reduce)
  const note=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    // The play and fast-forward controls leave the DOM at the last frame.
    // Keep keyboard navigation inside the dialog when a focused button goes.
    if(done&&document.activeElement===document.body)note.current?.focus({preventScroll:true})
  },[done])
  useEffect(()=>{
    if(done&&!suspended){setExplained(true);mark(id,'seen')}
  },[done,id,suspended])
  const contextual=effect==='state'&&step.after.some(g=>g.locals.some(h=>
    !step.before[0].locals.some(o=>o.name===h.name&&o.type.lean===h.type.lean)))
  return <>
    <Example id={id} step={step}/>
    <div className="scene syntax-scene" data-effect={effect} data-progress={p} data-playing={playback.playing}>
      {contextual?<ContextScene step={step} p={p} reduce={reduce}/>:
        effect==='simp'&&survivor(step)&&!reduce?<FastSimp step={step} p={p} reduce={reduce}/>:
        <Transition step={step} effect={effect} p={p} reduce={reduce} explore={()=>{}}/>}
    </div>
    <div className="syntax-controls">
      <span className="syntax-checked"><Check/>Lean example</span>
      {reduce?<button className="link" onClick={()=>seek(done?0:last)}>{done?'Show before':'Show after'}</button>:<>
        {!done&&<button className="link" onClick={finish}>Show explanation</button>}
        {!done&&<IconButton label={playback.playing?'Pause example':'Play example'} onClick={playback.toggle}>
          {playback.playing?<Pause/>:<Play/>}
        </IconButton>}
        <IconButton label="Replay example" onClick={playback.replay}><RotateCcw/></IconButton>
      </>}
    </div>
    <div ref={note} tabIndex={-1} className="syntax-note" aria-live="polite">
      {explained&&<p><Rich text={syntax[id].explanation}/></p>}
    </div>
  </>
}

export default function SyntaxPreview({queue,close,reduce,learnCalc,learnNng,suspended=false}:{queue:Queue,close:()=>void,reduce:boolean,learnCalc:()=>void,learnNng?:(id:SyntaxId)=>void,suspended?:boolean}){
  const ids=queue
  const [index,setIndex]=useState(0)
  const id=ids[index],item=syntax[id]
  const dialog=useRef<HTMLDialogElement>(null)
  const content=useRef<HTMLDivElement>(null)
  const last=index===ids.length-1
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>el.close()
  },[])
  useLayoutEffect(()=>{
    content.current?.scrollTo(0,0)
    if(document.activeElement===document.body)content.current?.focus({preventScroll:true})
  },[index])
  const move=(next:number)=>{
    if(next<0||next>=ids.length)return
    mark(id,'skipped')
    setIndex(next)
  }
  return <dialog ref={dialog} className="syntax-preview" data-card={id} aria-label="New syntax"
    onCancel={e=>{e.preventDefault();close()}}
    onKeyDown={event=>{
      if(event.altKey||event.metaKey||event.ctrlKey)return
      if(event.key==='ArrowRight')move(index+1)
      if(event.key==='ArrowLeft')move(index-1)
    }}>
    <div className="syntax-head">
      <div><BookOpen/>New syntax<small>{index+1} of {ids.length}</small></div>
      <button className="skip-preview" onClick={close}>Skip preview<SkipForward/></button>
    </div>
    <div className="syntax-body" ref={content} tabIndex={-1}>
      <div className="syntax-topic" aria-live="polite">
        <code>{item.label}</code>
        <h2>{item.title}</h2>
      </div>
      <Illustration id={id} key={id} reduce={reduce} suspended={suspended}/>
      {id==='calc'&&<button className="link syntax-tutorial" onClick={learnCalc}>Learn calc</button>}
    </div>
    <div className="syntax-footer">
      <small>{learnNng?<button className="link try-tutorial" onClick={()=>learnNng(id)} aria-haspopup="dialog">Learn this move</button>:<><Clock3/>Timer paused</>}</small>
      {ids.length>1&&<button className="secondary" disabled={index===0} onClick={()=>move(index-1)}><ArrowLeft/>Back</button>}
      <button className="run" onClick={()=>last?close():move(index+1)}>
        {last?'Start practice':'Next'}<ArrowRight/>
      </button>
    </div>
  </dialog>
}
