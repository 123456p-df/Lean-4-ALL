import {ArrowDown,Check,CircleAlert,CircleDashed} from 'lucide-react'
import type {Goal,Result} from '../types'
import {branchName,hypothesisFor,type BranchResult,type InductionFrame} from '../induction'
import {FormulaView} from './Common'

function GoalCard({goal,original,tag}:{goal:Goal,original:Goal,tag?:'zero'|'succ'}){
  const local=tag==='succ'?hypothesisFor(goal,original):[]
  return <article className="induction-card" data-case={tag}>
    <strong>{tag?branchName(tag):'Original goal'}</strong>
    {local.length>0&&<div className="induction-hypotheses">
      <small>{local.length===1?'Induction hypothesis':'New hypotheses'}</small>
      {local.map(h=><div key={h.name}><code>{h.name}</code><span>:</span><FormulaView f={h.type}/></div>)}
    </div>}
    <div className="induction-formula"><FormulaView f={goal.target}/></div>
  </article>
}

function ResultText({branch}:{branch:BranchResult}){
  const {tag,state}=branch
  const text=state==='solved'?'The '+tag+' case is proved':state==='failed'?'Lean rejected a tactic in the '+tag+' case':
    state==='admitted'?'The '+tag+' case still needs a proof':'The '+tag+' case is still open'
  const Icon=state==='solved'?Check:state==='failed'?CircleAlert:CircleDashed
  return <p className={'induction-outcome '+state}><Icon aria-hidden="true"/>{text}</p>
}

export default function InductionScene({frame,original,status,opacity,shift}:{frame:InductionFrame,original:Goal,
  status:Result['status'],opacity:number,shift:number}){
  return <div className="induction-replay" data-induction-frame data-stage={frame.kind}
    data-branch={'branch' in frame?frame.branch:undefined} style={{opacity,transform:shift?'translateY('+shift+'px)':undefined}}>
    {frame.kind==='start'?<><GoalCard goal={frame.goal} original={original}/><p>Prove the statement for zero and show how the proof extends to the successor of a smaller number.</p></>:
      frame.kind==='split'?<>
        <div className="induction-split" aria-hidden="true"><svg viewBox="0 0 220 32">
          <path d="M110 2V12 M27 31V22Q27 12 39 12H181Q193 12 193 22V31"/>
        </svg></div>
        <div className="induction-branches">{frame.branches.map(({tag,goal})=><GoalCard key={tag} tag={tag} goal={goal} original={original}/>)}</div>
      </>:frame.kind==='branch'?<>
        <GoalCard goal={frame.goal} original={original} tag={frame.branch}/>
        <p>{frame.branch==='zero'?'Set the induction variable to zero. This branch does not need an induction hypothesis.':
          'Assume the statement for the smaller number. Use that evidence to prove the successor goal.'}</p>
      </>:frame.kind==='rewrite'?<>
        <strong>{branchName(frame.branch)} · {frame.record.before.locals.some(h=>h.name===frame.record.rule&&h.isProp)?'Use '+frame.record.rule:'Rewrite'}</strong>
        {frame.record.before.locals.filter(h=>h.name===frame.record.rule&&h.isProp).map(h=><div className="induction-hypotheses" key={h.name}>
          <small>Use the smaller case</small><div><code>{h.name}</code><span>:</span><FormulaView f={h.type}/></div>
        </div>)}
        <div className="induction-equations">
          <div className="induction-formula"><small>Before</small><FormulaView f={frame.record.before.target}/></div>
          <code>{frame.record.rule}</code><ArrowDown aria-hidden="true"/>
          <div className="induction-formula"><small>After</small><FormulaView f={frame.record.after.target}/></div>
        </div>
      </>:frame.kind==='result'?<>
        <code className="induction-tactic">{frame.step.tactic}</code>
        <ResultText branch={{tag:frame.branch,state:frame.state,goal:frame.step.before[0]}}/>
        {(frame.state==='failed'||frame.state==='admitted')&&!frame.step.after.length?
          <GoalCard goal={frame.step.before[0]} original={original} tag={frame.branch}/>:
          frame.step.after.map(goal=><GoalCard key={goal.id} goal={goal} original={original} tag={frame.branch}/>)}
      </>:<>
        {frame.branches.every(b=>b.state==='solved')&&<strong>Both cases proved</strong>}
        {frame.branches.map(b=><div className="induction-result" key={b.tag}><ResultText branch={b}/>
          {b.state!=='solved'&&<div className="induction-formula"><FormulaView f={b.goal.target}/></div>}</div>)}
        {status==='error'&&<p className="induction-outcome failed">The full document still has Lean errors. See InfoView.</p>}
      </>}
  </div>
}
