import {CheckCircle2, CircleAlert, CircleDashed, Info, ListFilter, ArrowUpRight} from 'lucide-react'
import type {Result,Goal,Choice,Diagnostic,Step} from '../types'
import {FormulaView} from './Common'
import {explainDiagnostic} from '../diagnostics'

export function Status({data,error,run,restricted}:{data?:Result,error?:string,run:()=>void,restricted?:boolean}) {
  const retry=restricted&&data?.status==='proved'
  const label = retry?'Lean accepted · retry for credit':data?.status==='proved'?'Proof complete':data?.status==='incomplete'?'Incomplete proof':
    data?.status==='error'?'Check failed':data?'Checked':error?.includes('timed out')?'Timed out':
      error?.includes('Cannot reach')?'Disconnected':error?'Check unavailable':'Checking…'
  return <div className={'check-row '+(retry?'incomplete':error?'error':data?.status??'')} role="status">
    {retry||error||data?.status==='error'?<CircleAlert/>:data?.status==='proved'||data?.status==='checked'?<CheckCircle2/>:<CircleDashed/>}
    <b>{label}</b>
    {data && <span>{data.elapsed} ms</span>}
    {error&&<button className="link" onClick={run}>Retry</button>}
    <span className="flush">Lean {data?.version || '4'}</span>
  </div>
}

function Context({goal,translate}:{goal:Goal,translate:(c:Choice)=>void}) {
  return <>
    {goal.locals.length>0&&<div className="info-group">
      <span>Hypotheses</span>
      <div className="hypotheses">
        {goal.locals.map((h,i)=>
          <button key={i} title={'Translate '+h.name} onClick={()=>translate({title:'Hypothesis '+h.name,formula:h.type})}>
            <code>{h.name}</code><span>:</span><FormulaView f={h.type}/>
          </button>)}
      </div>
    </div>}
    <div className="info-group goal-line">
      <span>Goal</span>
      <button title="Translate goal" onClick={()=>translate({title:'Goal',formula:goal.target})}>
        <b>⊢</b><FormulaView f={goal.target}/><ArrowUpRight/>
      </button>
    </div>
  </>
}

interface InfoProps {
  data?:Result, active:number, initial?:Goal, after:boolean, setAfter:(b:boolean)=>void,
  code:string, error?:string, translate:(c:Choice)=>void, jump:(message:Diagnostic)=>void
}
function Issue({message,steps,code,jump}:{message:Diagnostic,steps?:Step[],code:string,jump:(message:Diagnostic)=>void}) {
  const explanation=explainDiagnostic(message,steps,code)
  return <article className={'issue '+message.severity}>
    <div className="issue-first">
      <strong>{explanation.title}</strong>
      <button className="issue-jump" aria-label={'Go to line '+message.line} onClick={()=>jump(message)}>
        Line {message.line}<ArrowUpRight aria-hidden="true"/>
      </button>
    </div>
    {message.severity==='info'?<pre>{message.text}</pre>:<>
      <p>{explanation.description}</p>
      {Boolean(explanation.facts?.length)&&<dl className="issue-facts">
        {explanation.facts?.map((fact,i)=><div key={i}><dt>{fact.label}</dt><dd><code>{fact.value}</code></dd></div>)}
      </dl>}
      {explanation.action&&<p><b>Try this</b> {explanation.action}</p>}
      <details className="issue-original" open={explanation.title==='Lean could not check this line'||explanation.title==='Lean warning'?true:undefined}>
        <summary>Lean message</summary><pre>{message.text}</pre>
      </details>
    </>}
  </article>
}
export function InfoView({data,active,initial,after,setAfter,code,error,translate,jump}:InfoProps) {
  const step=data?.steps[active]
  const goals=step?(after?step.after:step.before):initial?[initial]:data?.proofs.map(p=>p.goal)??[]
  const total=step?(after?step.afterCount:step.beforeCount):goals.length
  const issues=data?.messages??[]
  const messages=issues.map((m,i)=><Issue key={m.from+'-'+m.line+'-'+i} message={m} steps={data?.steps} code={code} jump={jump}/>)
  return <section className="info-panel" aria-label="Lean InfoView">
    <div className="info-title">
      <ListFilter/> <h2>InfoView</h2>
      {step&&<div className="segment flush">{['Before','After'].map((v,i)=>
        <button key={v} aria-pressed={after===Boolean(i)} onClick={()=>setAfter(Boolean(i))}>{v}</button>)}</div>}
    </div>
    <div className="info-content" key={active+'-'+after+'-'+Boolean(data)}>
      {!data&&!error&&<div className="skeleton" aria-label="Loading proof state"><i/><i/></div>}
      {total>goals.length&&<p className="proof-note">Showing the first {goals.length} of {total} goals.</p>}
      {goals.map((goal,i)=><div className="goal-context" key={goal.id+'-'+i}>
        {total>1&&<small>Goal {i+1} of {total}</small>}
        <Context goal={goal} translate={translate}/>
      </div>)}
      {!step&&!goals.length&&data?.statements.map((d,i)=>
        <div className="info-group goal-line" key={d.from}>
          <span>Statement{data.statements.length>1?' '+(i+1):''}</span>
          <button title="Translate statement" onClick={()=>translate({
            title:'Full statement'+(data.statements.length>1?' '+(i+1):''),formula:d.statement,span:d
          })}><FormulaView f={d.result}/><ArrowUpRight/></button>
        </div>)}
      {data&&!total&&step&&<div className="info-group goal-line">
        <span>Goal</span><p className="proof-note">{step.placeholder?'Admitted. Replace the placeholder to finish the proof.':
          step.failed?'No goal state was available after this error.':'No goals left in this branch.'}</p>
      </div>}
      {data&&!step&&!goals.length&&!issues.length&&<p className="proof-note">{data.status==='proved'?'Proof verified without tactic steps.':'Enter a proof to see its goals.'}</p>}
      {error&&<div className="issue error">{error}</div>}
      {messages}
      {data?.limited && <p className="proof-note"><Info/>Some states exceed the inspection limit. Try a shorter proof.</p>}
    </div>
  </section>
}
