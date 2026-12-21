import {ArrowDown, ArrowRight, ArrowUpRight, Check, GitFork, Plus, WandSparkles} from 'lucide-react'
import {useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from 'react'
import {FormulaView, MathText} from './Common'
import type {Step} from '../types'
import {tex} from '../math'
import {fade, type Effect} from '../scene'
import {equalityNormalForms} from '../ring'
import TacticBomb from './TacticBomb'
import {rewritePlan} from '../rewrite'
import {contextLabel,chain,introduced,ruleInfo,type RuleInfo} from '../rules'

// The middle stop is 0.52. Leave the result for the next click and use
// smooth acceleration at both ends so a paused or reversed step stays legible.
function motion(p:number,from:number,to:number){
  const t=fade(p,from,to-from)
  return t*t*(3-2*t)
}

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
  reference?:string,rule?:RuleInfo,explore:(name:string)=>void
}

function Rule({step,reference,explore}:Props) {
  const label=step.tactic.slice(0,150)+(step.tactic.length>150?'…':'')
  return reference?
    <button className="rule-code" title={'Explore '+reference} onClick={()=>explore(reference)}><code>{label}</code><ArrowUpRight/></button>:
    <code className="rule-code">{label}</code>
}

function Exact({step,p,reduce}:Props){
  const proof=step.tactic.slice('exact'.length).trim()
  const progress=reduce?Number(p>=.52):motion(p,0,.52)
  const goal=step.before[0].target
  const shift=(1-progress)*13
  return <div className={'match-proof'+(p>=.52?' joined':'')}>
    <div className="puzzle">
      <svg viewBox="0 0 360 148" aria-hidden="true">
        <path className="puzzle-target" d="M165 24H44Q32 24 32 36V112Q32 124 44 124H165V88C165 81 148 95 143 80C138 64 151 57 161 63Q165 65 165 60Z"/>
        <path className="puzzle-term" style={{transform:'translateX('+shift+'%)'}}
          d="M165 24H298Q310 24 310 36V112Q310 124 298 124H165V88C165 81 148 95 143 80C138 64 151 57 161 63Q165 65 165 60Z"/>
      </svg>
      <div className="match-target" title={goal.lean}><small>Goal</small><FormulaView f={goal}/></div>
      <div className="match-term" style={{left:(66+shift)+'%'}} title={proof}><small>Proof term</small><code>{proof}</code></div>
    </div>
    <div className="match-outcome" aria-hidden={p<=.52} style={{opacity:motion(p,.52,.94),
      transform:reduce?'none':'translateY('+((1-motion(p,.52,.94))*15)+'px)'}}>
      <span className="outcome"><Check/>Goal solved</span>
      {!!step.after.length&&<small>{step.after.length} other {step.after.length===1?'goal':'goals'} still open</small>}
    </div>
  </div>
}

function Rewrite(props:Props) {
  const {step,p,reduce}=props
  const rule=useMemo(()=>props.rule??ruleInfo(step),[props.rule,step])
  const plan=useMemo(()=>rewritePlan(step,rule),[step,rule])
  const {title,before,after,parts}=plan
  const reveal=motion(p,.01,.14),type=motion(p,.06,.27),showRule=motion(p,.23,.34)
  const match=motion(p,.35,.49),replace=motion(p,.51,.67),result=motion(p,.7,.96)
  const text=step.tactic
  const label=reduce||type===1?text:text.slice(0,Math.ceil(text.length*type))
  const local=rule.local&&!rule.multiple
  const hypothesis=title!=='Goal'
  return <div className="transition effect-rw">
    <div className={'rule-stage'+(local?' rewrite-hypothesis':'')} inert={!reveal} style={{opacity:reveal,
      transform:reduce?'none':'translateY('+((1-reveal)*-12)+'px)'}}>
      {local?<small>{rule.reverse?'Given · use right to left':'Given'}</small>:
        props.reference?<button className="rule-code" title={'Explore '+props.reference} onClick={()=>props.explore(props.reference!)}>
          <code>{label}</code><ArrowUpRight/></button>:<code className="rule-code">{label}</code>}
      {rule.statement&&!rule.multiple&&<div className="rule-statement" title={rule.signature} style={{opacity:local?reveal:showRule}}>
        {local&&<code>{rule.name} :</code>}<FormulaView f={{lean:rule.signature!,tree:rule.statement}}/>
      </div>}
      {rule.multiple&&<div className="rewrite-rules" style={{opacity:showRule}}>
        {rule.sequence.map((item,i)=>item.statement&&<div className="rule-statement" title={item.signature} key={i}>
          <code>{item.reverse?'← ':''}{item.name}</code>
          <FormulaView f={{lean:item.signature!,tree:item.statement}}/>
        </div>)}
      </div>}
      {local&&<code className="rule-code">{label}</code>}
      {!local&&rule.reverse&&!rule.multiple&&<small>Read the rule from right to left.</small>}
    </div>
    <div className="anim-before" style={{'--match':match} as CSSProperties}>
      <small>{title} before</small>
      <div><FormulaView f={before} highlight={parts?.[0]}/></div>
    </div>
    {parts?<div className="rewrite-match" aria-hidden={!match} style={{opacity:match}}>
      <small>{'firstOnly' in plan?'First match':rule.multiple?'Combined change':'Match and replace'}</small>
      <div className="substitution">
        <span className="old-term" style={{transform:reduce?'none':'translateY('+((match-1)*18)+'px)'}}><MathText value={tex(parts[0])}/></span>
        <ArrowRight style={{opacity:replace}}/>
        <span className="new-term" style={{opacity:replace,transform:reduce?'none':'translateX('+((replace-1)*28)+'px)'}}><MathText value={tex(parts[1])}/></span>
      </div>
    </div>:<small aria-hidden={!match} style={{opacity:match}}>Apply the {rule.multiple?'rules in order':'rule'} to the {title.toLowerCase()}.</small>}
    <div className="anim-after" aria-hidden={!result} style={{opacity:result,transform:reduce?'none':'translateY('+((1-result)*14)+'px)'}}>
      {after&&(hypothesis||step.after.length===1)&&<><small>{title} after</small><div className="result-goal"><FormulaView f={after}/></div></>}
      {hypothesis&&step.after.length>0&&<small>Goal unchanged</small>}
      {(!after||hypothesis||step.after.length>1)&&<Outcome step={step}/>}
    </div>
  </div>
}

function Fork(props:Props) {
  const {step,p,reduce,effect}=props
  const split=effect==='constructor'
  const progress=motion(p,.10,.52)
  const result=motion(p,.52,.97)
  const count=step.after.length
  return <div className={'transition fork effect-'+effect}>
    <div className="anim-before"><small>{split?'Goal':'Conclusion to prove'}</small>
      <div><FormulaView f={step.before[0].target}/></div>
    </div>
    <div className="anim-rule" inert={p===0} style={{opacity:motion(p,0,.28)}}><Rule {...props}/></div>
    {count===2?<svg className="fork-lines" viewBox="0 0 224 42" aria-hidden="true">
      {[55,169].map(x=><path key={x} pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress}
        d={'M112 0C112 16 '+x+' 12 '+x+' 40'}/>)}
    </svg>:count===1?<ArrowDown style={{opacity:progress}}/>:count>2?<GitFork style={{opacity:progress}}/>:null}
    <div className="anim-after" aria-hidden={p<=.52} style={{opacity:result}}>
      {count>0?<><div className="new-goals">{step.after.map((g,i)=>
        <span key={g.id} className="result-goal" style={{transform:reduce?'none':'translate('+((1-result)*Math.sign(count-1-2*i)*45)+'px, '+((result-1)*21)+'px)'}}>
          <FormulaView f={g.target}/></span>)}</div>
        <small>{split?'Subgoals':count===1?'Remaining premise':'Remaining premises'}</small></>:<Outcome step={step}/>}
    </div>
  </div>
}

function ApplyTheorem(props:Props) {
  const {step,p,reduce}=props
  const rule=useMemo(()=>props.rule??ruleInfo(step),[props.rule,step])
  const link=chain(step,rule)
  const reveal=motion(p,.03,.28),split=motion(p,.34,.61),result=motion(p,.69,.96)
  const first=step.after[0]
  const remaining=step.after.length
  const sides=[...rule.supplied.map(h=>({formula:h.type,proof:h.name})),
    ...step.after.filter(g=>g!==link?.unknown).map(g=>({formula:g.target,proof:undefined}))]
  return <div className="transition effect-apply">
    <div className="anim-before"><small>Goal</small><div><FormulaView f={step.before[0].target}/></div></div>
    <div className="theorem-stage" inert={!reveal} style={{opacity:reveal,transform:reduce?'none':'translateY('+((1-reveal)*10)+'px)'}}>
      <Rule {...props}/>
      {rule.statement&&<div className="rule-statement" title={rule.signature}>
        <FormulaView f={{lean:rule.signature!,tree:rule.statement}}/>
      </div>}
    </div>
    {sides.length>0&&<div className="apply-split" aria-hidden={!split} style={{opacity:split}}>
      {link&&<small className="middle-term">{link.unknown?'Choose a middle value':'Middle term'} <MathText value={tex(link.middle)}/>
        {link.unknown&&<>of type <FormulaView f={link.unknown.target}/></>}
      </small>}
      {link&&sides.length===2&&<svg className="premise-fork" viewBox="0 0 228 21" aria-hidden="true">
        {[54,174].map(x=><path key={x} pathLength="1" strokeDasharray="1" strokeDashoffset={1-split}
          d={'M114 0 V3 Q114 9 '+(114+(x-114)/3)+' 9 H'+(x+(114-x)/6)+' Q'+x+' 9 '+x+' 20'}/>)}
      </svg>}
      <div className="theorem-premises">
        {sides.map(({formula,proof},i)=>{
          const next=!!first&&i===rule.supplied.length
          const dx=(i===0?-1:1)*(split-1)*33
          return <div key={i} className={'theorem-premise'+(proof?' supplied':next&&result?' current':'')}
            style={{transform:reduce?'none':'translate('+dx+'px,'+((split-1)*14)+'px)'}}>
            <small>{proof?<><Check/>Given <code>{proof}</code></>:next&&result?'Prove next':link&&i<2?(i?'Right premise':'Left premise'):'Goal '+(i-rule.supplied.length+1)}</small>
            <FormulaView f={formula}/>
          </div>
        })}
      </div>
    </div>}
    <div className="anim-after" aria-hidden={!result} style={{opacity:result}}>
      {remaining?<small>{link?.unknown?'Prove the left inequality first. Its proof can determine the middle value.':
        <>{remaining===1?'Remaining premise':remaining+' remaining goals'} · {link&&remaining>1&&rule.supplied.length===0?'Start with the left inequality.':
        first.target.lean.length<45?'Prove '+first.target.lean+' next.':'Start with the highlighted goal.'}</>}</small>:<Outcome step={step}/>}
    </div>
  </div>
}

function RingScene(props:Props) {
  const {step,p,reduce}=props
  const goal=step.before[0]
  const forms=useMemo(()=>equalityNormalForms(goal),[goal])
  const sides=goal.target.tree.args
  if(!forms||!sides)return <StateChange {...props} effect="state"/>
  const impact=reduce?.37:motion(p,0,.2)*.365+motion(p,.2,.4)*.635
  const split=motion(p,.25,.36),compare=motion(p,.75,.98)
  const reveal=[motion(p,.31,.45),motion(p,.55,.72)]
  return <div className="ring-scene">
    {p<.36&&<div className="ring-start" style={{opacity:1-split}}>
      <div className="anim-before"><small>Equality to prove</small><div><FormulaView f={goal.target}/></div></div>
      {p>0&&<div className="ring-bomb" role="img" aria-label="ring expands both sides">
        <TacticBomb progress={impact} label="ring"/>
      </div>}
    </div>}
    {p>.25&&<div className="ring-sides" style={{opacity:split}}>
      {sides.map((side,i)=><div key={i} className={'ring-side'+(reveal[i]?' is-normal':'')}
        style={{transform:reduce?'none':'translateX('+((1-split)*(i?-1:1)*30)+'px)'}}>
        <small>{i?'Right side':'Left side'}</small>
        <MathText value={tex(side)}/>
        <div className="ring-normal" aria-hidden={!reveal[i]} style={{opacity:reveal[i],
          transform:reduce?'none':'translateY('+(reveal[i]-1)*16+'px)'}}>
          <ArrowDown/><small>Expand and collect</small>
          <MathText value={tex(forms[i])}/>
        </div>
      </div>)}
    </div>}
    {p>.25&&<div className="ring-result effect-state" aria-hidden={!compare} style={{opacity:compare}}>
      <span>Both sides simplify to the same polynomial.</span>
      <Outcome step={step}/>
    </div>}
  </div>
}

function Introduce(props:Props) {
  const {step,p,reduce}=props
  const added=introduced(step.before[0],step.after[0])
  const progress=motion(p,0,.52)
  const result=motion(p,.52,.96)
  return <div className="transition effect-intro">
    <div className="anim-before"><small>Before</small><div><FormulaView f={step.before[0].target}/></div></div>
    <Rule {...props}/>
    <div className="intro-results">
      <div className="anim-after" aria-hidden={p===0} style={{opacity:progress,transform:reduce?'none':'translate('+((1-progress)*45)+'px, '+((progress-1)*79)+'px)'}}>
        <small>{contextLabel(added)}</small>
        {added.map((h,i)=><div className="into-context" key={i}><Plus/><code>{h.name}</code> : <FormulaView f={h.type}/></div>)}
      </div>
      <div className="anim-after" aria-hidden={p<=.52} style={{opacity:result,transform:reduce?'none':'translateY('+((result-1)*30)+'px)'}}>
        <small>Now prove</small><Outcome step={step}/>
      </div>
    </div>
  </div>
}

function StateChange(props:Props) {
  const {step,p,reduce}=props
  const action=motion(p,0,.52),result=motion(p,.52,.98)
  return <div className="transition effect-state">
    <div className="anim-before"><small>Before{step.beforeCount>step.before.length&&' · first '+step.before.length+' of '+step.beforeCount}</small>
      {step.before.map(g=><div key={g.id}><FormulaView f={g.target}/></div>)}
    </div>
    <div className="anim-rule" inert={p===0} style={{opacity:action,transform:reduce?'none':'translateY('+((action-1)*20)+'px)'}}>
      <Rule {...props}/><ArrowDown/>
    </div>
    <div className="anim-after" aria-hidden={p<=.52} style={{opacity:result,transform:reduce?'none':'translateY('+((result-1)*24)+'px)'}}>
      <small>After</small><Outcome step={step}/>
    </div>
  </div>
}

function HaveScene({step,p,reduce}:Props) {
  const fact=step.have!
  const result=p>=.7
  const reveal=result?motion(p,.7,1):motion(p,0,.5)*(1-motion(p,.52,.7))
  const sweep=Math.sin(Math.PI*motion(p,0,.52))
  return <div className="have-scene">
    <div className="have-main"><small>Main goal</small><FormulaView f={step.before[0].target}/></div>
    <div className="have-wand" aria-hidden="true" style={{transform:reduce?'none':'rotate('+(-28*sweep)+'deg) scale('+(1+.16*sweep)+')'}}><WandSparkles/></div>
    {p===0?<p>Pause here to establish a fact that will help with this goal.</p>:
    <div className={'have-fact '+(result?'have-'+fact.status:'have-pending')} style={{opacity:reveal,transform:reduce?'none':'translateY('+((1-reveal)*-12)+'px)'}}>
      <small>{!result?(fact.kind==='term'?'Fact supplied by the proof term':'Auxiliary goal to prove'):
        fact.status==='proved'?'Proved · added to the local context':
        fact.status==='admitted'?'Admitted · proof still needed':
        fact.status==='failed'?'Lean rejected the auxiliary proof':'Auxiliary goal still open at this step'}</small>
      <div>{result&&fact.status==='proved'&&fact.name&&<code>{fact.name} · </code>}<FormulaView f={fact.formula}/></div>
      <p>{!result?(fact.kind==='term'?'Lean checks the supplied term against this fact.':'Prove this fact before relying on it in the main proof.'):
        fact.status==='proved'?'Continue with the same main goal and use this fact as needed.':
        fact.status==='open'?'Continue the proof of this fact in the following Lean steps.':
        'Supply a valid proof before relying on this fact.'}</p>
    </div>}
  </div>
}

type Point = {x:number,y:number}
function UseScene(props:Props) {
  const {step,p,reduce}=props
  const witness=step.witness!
  const root=useRef<HTMLDivElement>(null)
  const original=useRef<HTMLDivElement>(null)
  const value=useRef<HTMLSpanElement>(null)
  const [flight,setFlight]=useState<{from:Point,slots:Point[]}>()
  useLayoutEffect(()=>{
    if(reduce||!root.current||!original.current||!value.current)return
    const frame=root.current,body=original.current,chip=value.current
    const slots=[...body.querySelectorAll<HTMLElement>('.katex-html [data-witness-slot]')].slice(0,12)
    if(!slots.length)return
    const measure=()=>{
      const bounds=frame.getBoundingClientRect(),clip=body.getBoundingClientRect()
      const center=(rect:DOMRect)=>({x:rect.left+rect.width/2-bounds.left,y:rect.top+rect.height/2-bounds.top})
      const visible=slots.map(s=>s.getBoundingClientRect()).filter(r=>r.width>0&&r.left>=clip.left-1&&r.right<=clip.right+1)
      setFlight({from:center(chip.getBoundingClientRect()),slots:visible.map(center)})
    }
    measure()
    const observer=new ResizeObserver(measure)
    for(const element of [frame,body,chip,...slots])observer.observe(element)
    body.parentElement?.addEventListener('scroll',measure)
    return ()=>{observer.disconnect();body.parentElement?.removeEventListener('scroll',measure)}
  },[reduce,witness])
  const choose=fade(p,0,.22)
  const move=motion(p,.24,.48)
  const flying=!reduce&&Boolean(flight?.slots.length)
  const inserted=flying?motion(p,.46,.56):motion(p,.36,.54)
  const flightOpacity=fade(p,.24,.06)*(1-fade(p,.48,.08))
  const remove=motion(p,.56,.83)
  const result=fade(p,.83,.17)
  const binder=tex({kind:'atom',name:witness.binder})
  const [focus,...siblings]=step.before
  const branchClosed=!step.links.some(([from])=>from===focus.id)&&
    step.after.every(goal=>siblings.some(previous=>previous.id===goal.id))
  return <div ref={root} className="witness-scene">
    <Rule {...props}/>
    <div className="witness-equation" role="math"
      aria-label={p<.56?step.before[0].target.lean:witness.instance.lean}>
      <div className="witness-quantifier" aria-hidden="true" style={{
        '--quantifier':1-remove,gridTemplateColumns:'minmax(0,'+(1-remove)+'fr)',
        opacity:1-remove,transform:reduce?'none':'translateX('+(-12*remove)+'px)'
      } as CSSProperties}>
        <div><MathText value={'\\exists '+binder+' : '+tex(witness.domain.tree)+',\\; '}/></div>
      </div>
      <div className="witness-predicate">
        <div ref={original} className="witness-original" aria-hidden="true" style={{
          opacity:1-inserted,transform:reduce||flying?'none':'translateY('+(-12*inserted)+'px)',
          '--slot-opacity':flying?1-fade(p,.42,.06):1
        } as CSSProperties}><FormulaView f={witness.body} witnessSlots/></div>
        <div className="witness-instance" aria-hidden="true" style={{
          opacity:inserted,transform:reduce||flying?'none':'translateY('+((1-inserted)*14)+'px)'
        }}><FormulaView f={witness.instance}/></div>
      </div>
    </div>
    <div className="witness-action" aria-hidden={p===0||p>=.83}
      style={{opacity:choose*(1-fade(p,.57,.2))}}>
      <span><MathText value={binder}/></span>
      <ArrowRight aria-hidden="true"/>
      <span ref={value} className="witness-value"><FormulaView f={witness.value}/></span>
    </div>
    {flying&&flight&&flightOpacity>0&&flight.slots.map(({x,y},i)=>
      <span key={i} className="witness-flight" aria-hidden="true" style={{opacity:flightOpacity,
        left:flight.from.x+(x-flight.from.x)*move,
        top:flight.from.y+(y-flight.from.y)*move-12*Math.sin(Math.PI*move)
      }}><FormulaView f={witness.value}/></span>)}
    <div className="witness-outcome" aria-hidden={p<=.83}
      style={{opacity:result,transform:reduce?'none':'translateY('+((1-result)*8)+'px)'}}>
      {p>.83&&(branchClosed&&step.after.length>0?<><span className="outcome"><Check/>Goal solved</span>
        <small>{step.after.length} other {step.after.length===1?'goal':'goals'} still open</small></>:
        <>{step.after.length>0&&<small>Remaining goal{step.after.length===1?'':'s'}</small>}
          <Outcome step={step}/></>)}
    </div>
  </div>
}

const transitions={exact:Exact,constructor:Fork,apply:ApplyTheorem,intro:Introduce,rw:Rewrite,ring:RingScene,state:StateChange,simp:StateChange,have:HaveScene,use:UseScene}
export default function Transition(props:Props) {
  const Component=transitions[props.effect]
  return <Component {...props}/>
}
