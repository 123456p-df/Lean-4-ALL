import type {SyntaxId} from './syntax.ts'

// Recognize only the syntax of the pinned reference bodies. A learner's own
// drafts, surrounding declarations and the titles of cards have no effect.
const formsByToken=new Map<string,SyntaxId>([
  ['←','reverse'],['·','bullet'],['<;>','all'],[';','sequence'],['@','implicit'],
  ['.1','project'],['.2','project'],['.mp','iff'],['.mpr','iff'],['.symm','symm'],
  ['Or.inl','orIntro'],['Or.inr','orIntro']
])
const keywords:SyntaxId[]=[
  'by','exact','rw','at','simp','only','simpa','dsimp','apply','intro','constructor','use',
  'have','this','let','fun','calc','rfl','symm','trans','repeat','ring','ac_rfl','abel',
  'norm_num','linarith','nlinarith','rcases','rintro','left','right','by_contra','by_cases',
  'induction','generalizing','cases','decide','tauto','simp_add','classical','push_neg','congr','change','convert'
]
for(const word of keywords)formsByToken.set(word,word)
const tokens=/<;>|Or\.in[lr]\b|\.(?:mpr?|symm|[12])\b|[\p{L}\p{M}_][\p{L}\p{M}\p{N}_'!?]*|[;←·@⟨|]/gu

// Lean permits nested block comments. The contents of a comment or
// string cannot demonstrate a requested notation or argument.
export function visibleLean(body:string){
  const parts:string[]=[]
  let depth=0,start=0
  for(let i=0;i<body.length;i++){
    if(body.startsWith('/-',i)){
      if(!depth)parts.push(body.slice(start,i),' ')
      depth++;i++
    }else if(depth){
      if(body.startsWith('-/',i)){depth--;i++;start=i+1}
      else if(body[i]==='\n')parts.push('\n')
    }else if(body.startsWith('--',i)){
      parts.push(body.slice(start,i))
      const end=body.indexOf('\n',i)
      if(end<0)return parts.join('')
      i=start=end
    }else if(body[i]==='"'){
      parts.push(body.slice(start,i),' ')
      while(++i<body.length&&body[i]!=='"')if(body[i]==='\\')i++
      start=i+1
    }
  }
  if(!depth)parts.push(body.slice(start))
  return parts.join('')
}

export function formsIn(body:string):SyntaxId[] {
  const forms=new Set<SyntaxId>()
  const code=visibleLean(body)
  for(const line of code.split('\n')){
    // Case patterns in these solutions are on one line. An absolute value
    // before "with" and a following tactic after ";" are outside the pattern.
    let rcases=false, pattern=false
    const continuation=line.match(/^\s*_(?=\s*[=<>≤≥])/u)?.[0].length
    for(const match of line.matchAll(tokens)){
      const word=match[0]
      // Nat.le.intro is a theorem name. Field notation such as h.symm
      // already has its leading period in the token.
      if(line[match.index-1]==='.')continue
      if(word===';'||word==='<;>')rcases=pattern=false
      if(word==='rcases')rcases=true
      if(word==='rintro'||(rcases&&word==='with'))pattern=true
      const id=formsByToken.get(word)
      if(pattern&&word==='|')forms.add('alternatives')
      else if(pattern&&word==='rfl')forms.add('subst')
      else if(!pattern&&word==='⟨')forms.add('pair')
      else if(word==='_'&&match.index+1!==continuation)forms.add('infer')
      else if(id)forms.add(id)
    }
  }
  return [...forms]
}
