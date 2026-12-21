import {ArrowDown, ArrowRight, ArrowUpRight, Check, GitFork, Plus} from 'lucide-react'
import {FormulaView, MathText} from './Common'
import type {Step} from '../types'
import {tex} from '../math'
import {ease, fade, rewriteChange, type Effect} from '../scene'

export function Outcome({step}:{step:Step}) {
  return <>
    {step.failed?<span className="error">Tactic failed</span>:
      step.placeholder?<span className="warning">Admitted · proof needed</span>:
      step.afterCount===0?<span className="outcome"><Check/>Goal solved</span>:null}
    {step.afterCount>step.after.length&&<small>First {step.after.length} of {step.afterCount} goals</small>}
    {!!step.after.length&&<div className="new-goals">
      {step.after.map(g=><span className="result-goal" key={g.id}><FormulaView f={g.target}/></span>)}
    </div>}
  </>
}

interface Props {
  step:Step,p:number,reduce:boolean,effect:Effect,
  reference?:string,explore:(name:string)=>void
}

function Rule({step,reference,explore}:Props) {
  const label=step.tactic.slice(0,150)+(step.tactic.length>150?'…':'')
  return reference?
    <button className="rule-code" title={'Explore '+reference} onClick={()=>explore(reference)}><code>{label}</code><ArrowUpRight/></button>:
    <code className="rule-code">{label}</code>
}

function Exact({step,p,reduce}:Props){
  const proof=step.tactic.slice('exact'.length).trim()
  const progress=reduce?1:ease((p-.17)/.52)
  const goal=step.before[0].target
  const shift=(1-progress)*13
  return <div className={'match-proof'+(p>=.69?' joined':'')}>
    <div className="puzzle">
      <svg viewBox="0 0 360 148" aria-hidden="true">
        <path className="puzzle-target" d="M165 24H44Q32 24 32 36V112Q32 124 44 124H165V88C165 81 148 95 143 80C138 64 151 57 161 63Q165 65 165 60Z"/>
        <path className="puzzle-term" style={{transform:'translateX('+shift+'%)'}}
          d="M165 24H298Q310 24 310 36V112Q310 124 298 124H165V88C165 81 148 95 143 80C138 64 151 57 161 63Q165 65 165 60Z"/>
      </svg>
      <div className="match-target" title={goal.lean}><small>Goal</small><FormulaView f={goal}/></div>
      <div className="match-term" style={{left:(66+shift)+'%'}} title={proof}><small>Proof term</small><code>{proof}</code></div>
    </div>
    <div className="match-outcome" style={{opacity:fade(p,.66,.12)}}><Outcome step={step}/></div>
  </div>
}

function Rewrite(props:Props) {
  const {step,p,reduce}=props
  const {before,after,parts,title}=rewriteChange(step)
  const progress=reduce?1:ease((p-.25)/.5)
  return <div className="transition effect-rw">
    <div className="anim-before"><small>{title} before</small><div><FormulaView f={before}/></div></div>
    <Rule {...props}/>
    {parts&&<div className="substitution">
      <span className="old-term" style={{opacity:1-.43*progress}}><MathText value={tex(parts[0])}/></span>
      <ArrowRight/>
      <span className="new-term" style={{opacity:fade(p,.25,.22),transform:'translateX('+((progress-1)*16)+'px)'}}>
        <MathText value={tex(parts[1])}/>
      </span>
    </div>}
    <div className="anim-after" style={{opacity:fade(p,.53,.2),transform:'translateY('+((1-progress)*15)+'px)'}}>
      {after&&title!=='Goal'?<><small>{title} after</small><div className="new-goals"><span className="result-goal"><FormulaView f={after}/></span></div></>:
        <>{after&&<small>After</small>}<Outcome step={step}/></>}
    </div>
  </div>
}

function Fork(props:Props) {
  const {step,p,reduce,effect}=props
  const split=effect==='constructor'
  const progress=reduce?1:ease((p-.2)/.55)
  const count=step.after.length
  return <div className={'transition fork effect-'+effect}>
    <div className="anim-before"><small>{split?'Goal':'Conclusion to prove'}</small>
      <div><FormulaView f={step.before[0].target}/></div>
    </div>
    <div className="anim-rule" style={{opacity:fade(p,.05,.13)}}><Rule {...props}/></div>
    {count===2?<svg className="fork-lines" viewBox="0 0 224 42" aria-hidden="true">
      {[55,169].map(x=><path key={x} pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress}
        d={'M112 0C112 16 '+x+' 12 '+x+' 40'}/>)}
    </svg>:count===1?<ArrowDown style={{opacity:progress}}/>:count>2?<GitFork/>:null}
    <div className="anim-after" style={{opacity:fade(p,.38,.23)}}>
      {count>0?<><div className="new-goals">{step.after.map((g,i)=>
        <span key={g.id} className="result-goal" style={{transform:'translate('+((1-progress)*(count-1-2*i)*45)+'px, '+((progress-1)*21)+'px)'}}>
          <FormulaView f={g.target}/></span>)}</div>
        <small>{split?'Subgoals':count===1?'Remaining premise':'Remaining premises'}</small></>:<Outcome step={step}/>}
    </div>
  </div>
}

function Introduce(props:Props) {
  const {step,p,reduce}=props
  const added=step.after[0]?.locals.filter(h=>!step.before[0].locals.some(o=>o.name===h.name&&o.type.lean===h.type.lean))??[]
  const progress=reduce?1:ease((p-.14)/.53)
  return <div className="transition effect-intro">
    <div className="anim-before"><small>Before</small><div><FormulaView f={step.before[0].target}/></div></div>
    <Rule {...props}/>
    <div className="intro-results">
      <div className="anim-after" style={{opacity:fade(p,.15,.28),transform:'translate('+((1-progress)*45)+'px, '+((progress-1)*79)+'px)'}}>
        <small>Local context</small>
        {added.map((h,i)=><div className="into-context" key={i}><Plus/><code>{h.name}</code> : <FormulaView f={h.type}/></div>)}
      </div>
      <div className="anim-after" style={{opacity:fade(p,.45,.22),transform:'translateY('+((progress-1)*30)+'px)'}}>
        <small>Remaining goal</small><Outcome step={step}/>
      </div>
    </div>
  </div>
}

function StateChange(props:Props) {
  const {step,p,reduce}=props
  return <div className="transition effect-state">
    <div className="anim-before"><small>Before{step.beforeCount>step.before.length&&' · first '+step.before.length+' of '+step.beforeCount}</small>
      {step.before.map(g=><div key={g.id}><FormulaView f={g.target}/></div>)}
    </div>
    <div className="anim-rule"><Rule {...props}/><ArrowDown/></div>
    <div className="anim-after" style={{opacity:fade(p,.33,.25),transform:reduce?'none':'translateY('+(ease((p-.14)/.48)-1)*24+'px)'}}>
      <small>After</small><Outcome step={step}/>
    </div>
  </div>
}

const transitions={exact:Exact,constructor:Fork,apply:Fork,intro:Introduce,rw:Rewrite,state:StateChange,simp:StateChange}
export default function Transition(props:Props) {
  const Component=transitions[props.effect]
  return <Component {...props}/>
}
