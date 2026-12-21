import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,Check,Clock3,Play,RotateCcw} from 'lucide-react'
import {checkCode} from '../api'
import {syntax} from '../course/syntax'
import {draft,save} from '../storage'
import type {EditorApi,Hypothesis,Result} from '../types'
import Editor from './Editor'
import {Modal} from './Navigation'

const statement='example (a b c : ℝ) (hab : a = b) (hbc : b ≤ c) : a ≤ c := by'
const starter=statement+'\n  sorry'
const key='tutorial/calc'

function outcome(code:string,result:Result){
  if(!code.startsWith(statement+'\n'))return 'statement'
  if(result.status==='error')return 'error'
  if(result.status!=='proved')return 'incomplete'
  const tokens=result.keywords.filter(k=>k.from>=statement.length)
  const calc=tokens[tokens[0]?.word==='exact'?1:0]
  if(calc?.word!=='calc')return 'needs-calc'
  return calc.linked?'complete':'needs-link'
}

const statusLabel={
  statement:'Restore the original example statement before checking this tutorial.',
  error:'Lean could not check this calculation.',
  incomplete:'This calculation still needs a proof. Replace each missing reason.',
  'needs-calc':'Lean accepted this proof. Try again with a calc block to complete the tutorial.',
  'needs-link':'Lean accepted the calculation. Add a second line starting with _ to practice linking steps.',
  complete:'Calculation complete. Lean checked each reason and the full chain.'
}

export default function CalcTutorial({completion,close}:{completion:boolean,close:()=>void}){
  const [code,setCode]=useState(()=>draft(key,starter))
  const [version,remount]=useState(0)
  const [reply,setReply]=useState<Result>()
  const [error,setError]=useState<string>()
  const [checking,setChecking]=useState(false)
  const [locals,setLocals]=useState<Hypothesis[]>()
  const request=useRef<AbortController|null>(null)
  const editor=useRef<EditorApi>(null)
  const result=reply&&outcome(code,reply)
  useEffect(()=>()=>request.current?.abort(),[])
  function edit(value:string){
    request.current?.abort()
    setChecking(false);setReply(undefined);setError(undefined)
    save(key,value);setCode(value)
  }
  async function run(){
    request.current?.abort()
    const pending=new AbortController()
    request.current=pending
    setReply(undefined);setError(undefined);setChecking(true)
    try {
      const checked=await checkCode(code,'',pending.signal)
      if(pending.signal.aborted)return
      if(code.startsWith(statement+'\n'))setLocals(checked.statements[0]?.locals)
      setReply(checked)
    } catch(e) {
      if(!pending.signal.aborted)setError((e as Error).message)
    } finally {
      if(!pending.signal.aborted)setChecking(false)
    }
  }
  return <Modal title="Learn calc" className="calc-tutorial" close={close}>
    <section className="calc-instructions" aria-label="How a calculation works">
      <pre className="source" aria-label="Worked Lean calculation">{syntax.calc.code}</pre>
      <ol>
        <li>Indent each calculation line under <code>calc</code>. Keep the lines aligned.</li>
        <li>After <code>:=</code>, give a proof of that line. The worked example uses <code>p</code> and <code>q</code>.</li>
        <li>Start the next line with <code>_</code>. It means the previous right side, here <code>j</code>.</li>
      </ol>
    </section>
    <div className="calc-task">
      <h3>Try it in Lean</h3>
      <p>Replace <code>sorry</code> with a calculation that goes from <code>a</code> to <code>b</code> to <code>c</code>. Use the given proofs <code>hab</code> and <code>hbc</code>.</p>
    </div>
    <div className="calc-editor">
      <Editor name={key+version} region="calc-editor-region" api={editor} initial={code} completion={completion}
        items={[]} locals={code.startsWith(statement+'\n')?locals:undefined} issues={reply?.messages??[]} onEdit={edit} onSelect={()=>{}} onRun={run}/>
      <div className="calc-actions">
        <button className="link" disabled={code===starter} onClick={()=>{edit(starter);remount(v=>v+1)}}><RotateCcw/>Start again</button>
        <button className="run" disabled={checking} onClick={run}><Play/>Check calculation</button>
      </div>
    </div>
    <div className="calc-check" aria-live="polite">
      {checking?<p>Checking with Lean…</p>:error?<p className="error" role="alert">{error}</p>:result&&reply&&<>
        <p className={result==='complete'?'outcome':result==='error'?'error':'proof-note'} data-calc-status={result}>
          {result==='complete'&&<Check/>}{statusLabel[result]}
        </p>
        {reply.messages.map((m,i)=><div className={'issue '+m.severity} key={i}>
          <button className="link" onClick={()=>{editor.current?.select(m);editor.current?.focus()}}>Line {m.line}</button>
          <pre>{m.text}</pre>
        </div>)}
      </>}
    </div>
    <div className="calc-footer"><span><Clock3/>Course timer paused. No points.</span>
      <button className="secondary" onClick={close}><ArrowLeft/>Return to lesson</button>
    </div>
  </Modal>
}
