import {CheckCircle2, CircleAlert, CircleDashed, Info, ListFilter, ArrowUpRight} from 'lucide-react'
import type {Result,Goal,Span,Choice} from '../types'
import {FormulaView} from './Common'

export function Status({data,error,run}:{data?:Result,error?:string,run:()=>void}) {
  const label = data?.status==='proved'?'Proof complete':data?.status==='incomplete'?'Incomplete proof':
    data?.status==='error'?'Check failed':data?'Checked':error?.includes('timed out')?'Timed out':
      error?.includes('Cannot reach')?'Disconnected':error?'Check unavailable':'Checking…'
  return <div className={'check-row '+(error?'error':data?.status??'')} role="status">
    {error||data?.status==='error'?<CircleAlert/>:data?.status==='proved'||data?.status==='checked'?<CheckCircle2/>:<CircleDashed/>}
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
  data?:Result, active:number, after:boolean, setAfter:(b:boolean)=>void,
  error?:string, translate:(c:Choice)=>void, jump:(span:Span)=>void
}
export function InfoView({data,active,after,setAfter,error,translate,jump}:InfoProps) {
  const step=data?.steps[active]
  const goals=step?(after?step.after:step.before):data?.proofs.map(p=>p.goal)??[]
  const total=step?(after?step.afterCount:step.beforeCount):goals.length
  const issues=data?.messages??[]
  const messages=issues.map((m,i)=><button className={'issue '+m.severity} key={i} onClick={()=>jump(m)}>
    <strong>Line {m.line} · {m.severity}</strong><pre>{m.text}</pre></button>)
  return <section className="info-panel" aria-label="Lean InfoView">
    <div className="info-title">
      <ListFilter/> <h2>InfoView</h2>
      {step&&<div className="segment flush">{['Before','After'].map((v,i)=>
        <button key={v} aria-pressed={after===Boolean(i)} onClick={()=>setAfter(Boolean(i))}>{v}</button>)}</div>}
    </div>
    <div className="info-content" key={active+'-'+after+'-'+Boolean(data)}>
      {error&&<div className="issue error">{error}</div>}
      {!data&&!error&&<div className="skeleton" aria-label="Loading proof state"><i/><i/></div>}
      {data?.status==='error'&&messages}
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
      {data&&!goals.length&&!issues.length&&<p className="proof-note">{step?.placeholder?'Admitted. Replace the placeholder to finish the proof.':step?'No goals left in this branch.':data.status==='proved'?'Proof verified without tactic steps.':'Enter a proof to see its goals.'}</p>}
      {data?.status!=='error'&&messages}
      {data?.limited && <p className="proof-note"><Info/>Some states exceed the inspection limit. Try a shorter proof.</p>}
    </div>
  </section>
}
