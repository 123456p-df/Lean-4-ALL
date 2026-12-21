import type {HandbookItem} from './handbook'
import type {Practice} from './practice'
import {excerptMarker} from './levels.ts'

// Keep offsets so a cursor or first remaining hole selects the right part
// of a multi-step exercise. Ignore examples in comments, strings and #check.
function visibleCode(text:string) {
  let depth=0
  return text.replace(/\/-|-\/|--[^\n]*|#[^\n]*|"(?:[^"\\\n]|\\.)*"?|[^\/"#\n-]+|./g,part=>{
    if(part==='/-')depth++
    else if(depth&&part==='-/')depth--
    else if(!depth&&!/^(--|#|")/.test(part))return part
    return ' '.repeat(part.length)
  })
}
const tokens=/\bhave[ \t]+(?:[\p{L}\p{N}_'ε]+|:)|[\p{L}_][\p{L}\p{M}\p{N}_'.!?]*/gu
const landmarks=new Set(['calc','rcases','by_cases','by_contra','use','intro','rintro','constructor'])

// Goal matching is deliberately conservative. Compare the printed shape
// only for distinctive expressions, never a generic a = b or a ≤ b.
function shape(text:string) {
  return text.replace(/\b[a-z]\b|[α-ω][₀-₉]*/gu,'_').replace(/\s/g,'')
}

export function rankReferences(items:HandbookItem[],proof:Practice|undefined,code:string,position?:number,target?:string){
  if(!proof||items.length<2)return items
  const start=proof.kind==='textbook'?code.indexOf(excerptMarker)+excerptMarker.length:code.lastIndexOf('example ')
  if(start<0||proof.kind==='textbook'&&start<excerptMarker.length)return items
  const source=visibleCode(code.slice(start))
  const body=source.indexOf(':=')
  if(body<0)return items
  const hole=source.search(/\b(?:sorry|admit)\b/u)
  const end=position===undefined?(hole<0?source.length:hole):position-start
  if(end<body+2)return items
  const written=source.slice(body+2,end)
  const names=new Map(items.flatMap(d=>[[d.name,d],[d.canonical,d]] as const))
  const path=(s:string)=>{
    const steps:(HandbookItem|string)[]=[]
    for(const [word] of s.matchAll(tokens)){
      const ref=names.get(word)??names.get(word.replace(/\.(?:mpr?|symm)$/u,''))
      if(ref)steps.push(ref)
      else if(landmarks.has(word)||word.startsWith('have '))steps.push(word)
    }
    return steps
  }
  // Follow the checked solution up to the last recognizable step. Repeated
  // uses have distinct positions. Other approaches can skip or add steps.
  const plan=path(visibleCode(proof.body))
  let next=0
  for(const step of path(written)){
    const i=plan.indexOf(step,next)
    if(i>=0)next=i+1
  }
  const upcoming=plan.slice(next).filter((x):x is HandbookItem=>typeof x!=='string')
  const preferred=new Set<HandbookItem>()
  const prefix=written.match(/[\p{L}_][\p{L}\p{N}\p{M}_'.!?]+$/u)?.[0]
  const order=[...new Set([...upcoming,...items])]
  if(prefix){
    if(names.has(prefix))preferred.add(names.get(prefix)!)
    for(const d of order)if(d.name.startsWith(prefix)||d.canonical.startsWith(prefix))preferred.add(d)
  }
  if(target&&/[+*/^|⊓⊔∧∨]|\b(min|max|dist)\b/u.test(target)){
    const goal=shape(target)
    for(const d of order)if(shape(d.conclusion)===goal)preferred.add(d)
  }
  return [...new Set([...preferred,...order])]
}
