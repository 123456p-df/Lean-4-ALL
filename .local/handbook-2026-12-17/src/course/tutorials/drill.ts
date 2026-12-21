import type {Hypothesis,Result,Step} from '../../types'
import {visibleLean} from '../recognize.ts'

// Tutorials use their own examples and drafts. The anchor is the first
// exercise that needs this idea, never a new level in the score book.
export type Prediction={answer:string, reason:string, correct:boolean}
export type Drill={
  header:string, starter:string, solution:string, prompt:string, clue:string, takeaway:string
  demonstrate?:(result:Result)=>boolean
}
export type Tutorial={
  before:string, title:string, tip:string, idea:string, sample:string, question:string,
  choices:Prediction[], drills:Drill[], independent?:string
}

export const yes=(answer:string,reason:string):Prediction=>({answer,reason,correct:true})
export const no=(answer:string,reason:string):Prediction=>({answer,reason,correct:false})

export function drill(goal:string,prompt:string,fill:string,clue:string,takeaway:string,body='sorry',demonstrate?:Drill['demonstrate']):Drill {
  const header=(fill.includes('_eq_succ_')?'open NNG\n':'')+'example '+goal+' := by\n'
  const program=(proof:string)=>header+'  '+proof.replaceAll('\n','\n  ')
  return {header,prompt,clue,takeaway,starter:program(body),solution:program(body.replace('sorry',fill)),demonstrate}
}

export const rewrites=(data:Result)=>data.steps.flatMap(step=>step.rewriteStates??[])
// Lean can report both an application and its head at the same offset.
// Count that source occurrence only once and ignore the statement.
export const uses=(symbol:string,count=1)=>(data:Result)=>{
  const sites=data.terms.filter(t=>t.symbol===symbol&&data.steps.some(s=>s.from<=t.from&&t.to<=s.to))
  return new Set(sites.map(t=>t.from)).size>=count
}

// In these single-goal drills, omitting the hidden argument lets Lean
// create a second goal and infer it from the next tactic instead.
export const appliesWith=(argument:'m'|'k')=>(data:Result)=>
  data.steps.some(s=>s.kind==='Lean.Parser.Tactic.apply'&&s.beforeCount===1&&s.afterCount===1&&
    new RegExp('\\(\\s*'+argument+'\\s*:=').test(visibleLean(s.tactic)))

// Check the name Lean actually bound, including names the learner chose.
// Count a reference in the closing step only if Lean elaborated that term.
export function usesHelper(data:Result,check:(fact:Hypothesis,step:Step)=>boolean){
  const finish=data.steps.at(-1)
  if(!finish||finish.afterCount!==0)return false
  return data.steps.some(step=>{
    if(!step.have?.name||step.have.status!=='proved'||step.to>finish.from)return false
    const fact=step.after[0]?.locals.find(h=>h.name===step.have?.name&&h.isProp)
    return !!fact&&check(fact,step)&&data.terms.some(term=>term.symbol===null&&
      term.from>=finish.from&&term.to<=finish.to&&
      finish.tactic.slice(term.from-finish.from,term.to-finish.from)===fact.name)
  })
}

export const ruleInputs=(rule:string)=>visibleLean(rule).replace(/[()]/g,' ').trim().split(/\s+/)

export function rewritesWithInductionHypothesis(data:Result){
  const split=data.steps.find(s=>s.induction&&s.afterCount===2)
  if(!split)return false
  const prior=new Set(split.before[0]?.locals.map(h=>h.name))
  return data.steps.some(s=>s.inductionOf&&s.branch==='succ'&&s.rewriteStates?.some(r=>
    r.before.locals.some(h=>h.isProp&&!prior.has(h.name)&&h.name===ruleInputs(r.rule)[0])))
}
