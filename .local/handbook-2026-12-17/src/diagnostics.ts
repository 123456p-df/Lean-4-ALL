import type {Diagnostic,Step} from './types'

export type Explanation = {
  title:string, description:string, action?:string, facts?:{label:string,value:string}[]
}

const compact=(text:string)=>text.trim().slice(0,420)
const typePair=/\n\s*has type\s*\n([\s\S]+?)\n\s*(?:of sort `[^`]+` )?but (?:is )?expected to have type\s*\n([\s\S]+?)(?:\n\s*of sort `[^`]+`)?\s*$/iu

function matchingHypothesis(step?:Step){
  const goal=step?.before[0]
  return goal?.locals.find(h=>h.isProp&&h.type.lean===goal.target.lean&&
    JSON.stringify(h.type.tree)===JSON.stringify(goal.target.tree)&&/^[\p{L}_][\p{L}\p{N}_'₀-₉]*$/u.test(h.name))
}

export function closedBefore(diagnostic:Diagnostic,steps:Step[],code:string){
  if(diagnostic.severity!=='error'||!/^no goals to be solved\b/iu.test(diagnostic.text.trim()))return
  // Lean may point inside the extra tactic's argument rather than at its start.
  const lineStart=code.lastIndexOf('\n',diagnostic.from-1)+1
  const index=steps.findLastIndex(s=>s.to<=lineStart)
  const step=steps[index]
  if(step&&!step.failed&&!step.placeholder&&!step.truncated&&step.beforeCount>0&&step.afterCount===0&&
     /^\s*$/u.test(code.slice(step.to,lineStart)))return index
}

export function explainDiagnostic(diagnostic:Diagnostic,steps:Step[]=[],code=''):Explanation {
  const raw=diagnostic.text.trim()
  const step=steps.find(s=>s.from<=diagnostic.from&&diagnostic.from<s.to)
  if(/\buses? [`'‘]?(?:sorry|admit)\b/iu.test(raw)&&diagnostic.severity==='warning'){
    return {title:'Proof left unfinished',description:'Lean accepted a placeholder here. The claim still needs a proof.',
      action:'Replace the placeholder with tactics that close the remaining goals.'}
  }
  if(diagnostic.severity==='info')return {title:'Lean output',description:raw}
  if(/^(?:application )?type mismatch\b/iu.test(raw)){
    const parts=typePair.exec(raw)
    const expected=parts?.[2]?.trim()
    const goal=step?.before[0]
    const use=goal?.target.tree.kind==='exists'&&/^use!?\s/.test(step?.tactic??'')
    const exact=expected&&goal?.target.lean===expected&&/^exact\s+[\p{L}\p{N}_'₀-₉]+$/u.test(step?.tactic??'')
    const match=exact?matchingHypothesis(step):undefined
    const term=exact?step?.tactic.slice(5).trim():undefined
    if(use&&parts)return {title:'Type mismatch in the witness',
      description:'The value after use must belong to the type of the variable you want to replace.',
      action:'Pick a value of the expected type, then check whether it makes the condition true.',
      facts:[{label:'Your witness has type',value:compact(parts[1])},{label:'Lean expected',value:compact(parts[2])}]}
    return {title:'Type mismatch',
      description:term&&parts&&expected&&expected.length<90&&parts[1].trim().length<90?
        `${term} proves ${parts[1].trim()}. This goal asks you to prove ${expected}.`:
        'The proof term or argument on this line has a different type from the one Lean expects.',
      action:match?`Use exact ${match.name}. The hypothesis ${match.name} has the type this goal needs.`:
        'Compare the two types. Use a hypothesis or theorem that proves the expected claim, or rewrite the goal until it matches.',
      facts:parts?[{label:'You supplied a term of type',value:compact(parts[1])},
        {label:'Lean expected',value:compact(parts[2])}]:undefined}
  }
  if(/^unsolved goals?\b/iu.test(raw)){
    const facts=raw.split('⊢ ').slice(1,3).map(block=>({label:'Still to prove',value:compact(block.split('\n')[0])}))
    const candidate=steps.find(s=>s.from>=diagnostic.from&&s.witness&&!s.failed&&s.after[0]?.target.lean===facts[0]?.value&&
      s.witness.instance.lean===facts[0]?.value&&s.links.some(([a,b])=>a===s.before[0]?.id&&b===s.after[0]?.id))
    if(candidate?.witness&&candidate.witness.value.lean.length<60)return {
      title:'Proof has goals left',description:`Substituting ${candidate.witness.value.lean} for ${candidate.witness.binder} leaves a condition to prove.`,
      action:'Check whether your witness makes the condition true. If it does, add a tactic to prove it on the next line.',facts}
    return {title:'Proof has goals left',description:'Lean reached the end of this proof with a goal still open.',
      action:'Read the remaining goal and add the next tactic inside the indented proof.',facts}
  }
  if(/^unknown tactic\b/iu.test(raw)){
    return {title:'Unknown tactic',description:'Lean does not recognize the tactic at this location.',
      action:'Check the tactic’s name. If you are supplying a theorem or hypothesis as a proof, write it after a tactic such as exact.'}
  }
  if(/^unknown (?:identifier|constant|namespace)\b/iu.test(raw)){
    const name=/`([^`]+)`/u.exec(raw)?.[1]
    const similar=name&&step?.before[0]?.locals.find(h=>h.name.toLowerCase()===name.toLowerCase())
    return {title:'Name is unavailable here',description:name?`Lean could not find ${compact(name)} here.`:'Lean could not find this name in the current context.',
      action:similar?`Check the capitalization. Your local context contains ${similar.name}.`:
        'Check the spelling and capitalization. Look under Hypotheses for a local name or search for a theorem.'}
  }
  if(/^(?:unexpected (?:token|identifier|end of input)|expected (?:term|tactic|token|identifier))\b/iu.test(raw)){
    const expected=/\bexpected ([^\n]+)/i.exec(raw)?.[1]
    return {title:'Syntax is incomplete or out of place',
      description:'Lean could not read the code at this point. A missing symbol can make Lean report the error on the following line.',
      action:'Check the marked token and the line above it. Look for a missing bracket, argument, or indentation after by.',
      facts:expected?[{label:'Lean was looking for',value:compact(expected)}]:undefined}
  }
  if(/^(?:tactic `(?:rw|rewrite)` failed: )?did not find an occurrence\b/iu.test(raw)){
    const pair=/of the pattern\s*\n\s*([^\n]+)\n\s*in the target expression\s*\n\s*([^\n]+)/iu.exec(raw)
    return {title:'Rewrite found no matching expression',description:'Lean could not apply the rewrite described in its message.',
      action:'With rw [rule], Lean looks for the left side of the equality. With rw [← rule], it looks for the right side. Compare the pattern below with your goal or hypothesis.',
      facts:pair?[{label:'Pattern Lean looked for',value:compact(pair[1])},{label:'Expression to rewrite',value:compact(pair[2])}]:undefined}
  }
  if(/^tactic `rfl` failed: the left-hand side/iu.test(raw)){
    const sides=/left-hand side\s*\n\s*([^\n]+)\nis not definitionally equal to the right-hand side\s*\n\s*([^\n]+)/iu.exec(raw)
    return {title:'The two sides need another proof step',description:'Lean tried to reduce both sides using definitions. They still differ, so rfl cannot close this goal.',
      action:'Look for an identity connecting the two sides. Try rewriting with that identity or simplifying the expression.',
      facts:sides?[{label:'Left side',value:compact(sides[1])},{label:'Right side',value:compact(sides[2])}]:undefined}
  }
  if(/^`simp` made no progress/iu.test(raw)){
    return {title:'Simplification found no change',description:'The available simplification rules left this expression unchanged.',
      action:'Check the goal for a definition to unfold or a fact to use. You can supply a specific lemma or hypothesis inside simp [h].'}
  }
  if(/^tactic `assumption` failed/iu.test(raw)){
    return {title:'No hypothesis matches this goal',description:'Lean looked through the local context for a direct proof of this goal.',
      action:'Compare the goal with your hypotheses. A fact about one part of the goal may need a rewrite or another tactic first.'}
  }
  if(/^tactic `introN?` failed: there are no additional binders/iu.test(raw)){
    return {title:'There is nothing left to introduce',description:'The current goal has no leading argument or assumption for intro to move into the context.',
      action:'Read the goal above. Check whether you can use an existing hypothesis or split the goal into parts.'}
  }
  if(/^tactic `constructor` failed: target is not an inductive datatype/iu.test(raw)){
    return {title:'This goal has no constructor to use',description:'Lean cannot split this target into constructor arguments.',
      action:'Check the shape of the goal. For a single proposition, look for a matching proof in Hypotheses.'}
  }
  if(/^numerals are data in Lean, but the expected type is a proposition/iu.test(raw)){
    return {title:'This goal needs a proof',description:'A numeral supplies a value. Lean is asking for evidence that a statement is true.',
      action:'For an existential goal, try use with the value. For a proposition, look for a proof with the required type.'}
  }
  if(/^(?:tactic `(?:rw|rewrite)` failed|rewrite failed)\b/iu.test(raw)){
    return {title:'Lean could not apply this rewrite',description:'Lean needs a rewrite rule that applies to a part of this expression.',
      action:'Check that your rule proves an equality or equivalence. See Lean’s message for the exact reason.'}
  }
  if(/^tactic `apply` failed\b/iu.test(raw)){
    return {title:'The conclusion does not fit the goal',description:'Lean could not apply this theorem in the current goal.',
      action:'Compare the theorem’s conclusion with the goal. If the goal differs, choose another theorem or first rewrite the goal.'}
  }
  if(/^no goals to be solved\b/iu.test(raw)){
    const prior=closedBefore(diagnostic,steps,code)
    const rewrite=prior!==undefined&&steps[prior].kind==='Lean.Parser.Tactic.rwSeq'
    return {title:'This tactic has no goal',
      description:rewrite?'The previous rw closed the goal. After applying the listed rules, rw tries rfl. It succeeds when both sides reduce to the same expression.':
        'Lean has already closed the goals in this branch.',
      action:rewrite?'Remove this extra tactic. If you want to demonstrate several rewrites before Lean tries rfl, put the rules in one list.':
        'Remove the extra tactic or move it into the branch it is meant to prove.'}
  }
  if(/^(?:failed to synthesize|typeclass instance problem)\b/iu.test(raw)){
    return {title:'Lean needs more information about a type',
      description:'Lean could not find a required instance, such as an operation for an operand’s type.',
      action:'Read the instance in the details. Check the types of the operands and consider adding a type annotation.'}
  }
  if(/^this command is unavailable in the course sandbox\b/iu.test(raw)){
    return {title:'Command unavailable in this course',description:'This local checker supports a subset of Lean commands.',
      action:'Use an example, theorem, definition, variable declaration, or #check. The course already loads its imports.'}
  }
  return {title:diagnostic.severity==='warning'?'Lean warning':'Lean could not check this line',
    description:'Read Lean’s message below and compare the marked code with the current goal and hypotheses.'}
}
