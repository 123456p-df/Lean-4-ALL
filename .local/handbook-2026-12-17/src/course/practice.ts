import {excerptMarker,levels,type Level} from './levels.ts'

export type Practice = Level & {key:string, index:number, body:string}

// The pinned MIL importer emits one top-level command per unindented block.
// Only split these checked documents, never a learner's code.
const commands=(code:string)=>code.split(excerptMarker)[1]
  .split(/^(?=example\b|theorem\b|lemma\b|def\b|noncomputable\b|section\b|namespace\b|end\b|open\b|variable\b|#|\/-)/mu)
const proofCommand=/^(?:theorem|example)\b/u
const uncomment=(s:string)=>s.replace(/--[^\n]*/gu,'').trimEnd()
const keyFor=(level:Level,index:number)=>level.id+'/proof/'+(index+1)

function split(level:Level):Practice[] {
  if(level.kind==='nng')return [{...level,index:0,key:keyFor(level,0),body:'by\n  '+level.solution}]
  if(level.kind==='guided')return [{...level,index:0,key:keyFor(level,0),body:level.answer.slice(level.answer.lastIndexOf(':=')+2).trim()}]
  const start=commands(level.starter), solved=commands(level.answer)
  const targets:Practice[]=[]
  let statement=0
  for(const [i,text] of start.entries()){
    if(!proofCommand.test(text))continue
    const expected=level.statements[statement++]
    const holes=uncomment(text).match(/\bsorry\b/gu)?.length??0
    if(!holes)continue
    const index=targets.length
    const body=uncomment(solved[i].slice(solved[i].indexOf(':=')+2)).trim()
    const target={...level,holes,statements:[expected],index,body,key:keyFor(level,index)}
    if(level.statements.length===1&&i===0) {
      targets.push(target)
      continue
    }
    // Include only the named helpers that the target actually uses, along
    // with their transitive dependencies. Anonymous examples cannot be cited.
    let required=solved[i]
    const earlier:string[]=[]
    for(let j=i-1;j>=0;j--){
      const prev=solved[j]
      if(proofCommand.test(prev)){
        const name=prev.match(/^theorem\s+(\S+)/u)?.[1]
        if(!name||!required.split(/[^\p{L}\p{N}_'.]+/u).includes(name))continue
        required+='\n'+prev
      }
      earlier.unshift(prev.trimEnd())
    }
    const context=level.starter.split(excerptMarker)[0]+(earlier.length?earlier.join('\n\n')+'\n\n':'')
    const tail=start.slice(i+1).filter(cmd=>/^end\b/u.test(cmd)).join('')
    const document=(cmd:string)=>context+excerptMarker+cmd.trimEnd()+(tail?'\n\n'+tail:'')
    targets.push({...target,starter:document(text),answer:document(solved[i])})
  }
  return targets
}
const catalogue=new Map(levels.map(level=>[level.id,split(level)]))
export const proofsFor=(level:Level)=>catalogue.get(level.id)!
