// Lean records a grouped induction in two places: the outer tactic records
// its final result, and the smaller checkpoints record the branch entry goals.
// Use those observations only when their ranges and goal ancestry agree.
const induction='Lean.Parser.Tactic.induction'
const caseTactic='Lean.Parser.Tactic.case'
const covers=(a,b)=>a.from<=b.from&&a.to>=b.to
const inside=(a,b)=>covers(a,b)&&(a.from<b.from||a.to>b.to)
const natTags=new Set(['zero','succ'])
const unique=rows=>new Set(rows).size===rows.length
const natGoal=g=>natTags.has(g?.tag)
const usable=s=>s&&!s.truncated&&s.beforeCount===s.before.length&&s.afterCount===s.after.length

function nestedSteps(steps){
  const roots=[],stack=[]
  for(const step of steps){
    if(step.to<=step.from)continue
    while(stack.length&&!covers(stack.at(-1).step,step))stack.pop()
    const parent=stack.at(-1)
    if(parent&&!inside(parent.step,step))continue
    const node={step,children:[]}
    ;(parent?.children??roots).push(node)
    stack.push(node)
  }
  return roots
}

function withSiblings(step,siblings,branch,inductionOf){
  const ids=new Set(siblings.map(g=>g.id))
  if(step.truncated||[...step.before,...step.after].some(g=>ids.has(g.id))||
    step.beforeCount+siblings.length>16||step.afterCount+siblings.length>16)return
  const tag=g=>g.tag==='[anonymous]'?{...g,tag:branch}:g
  return {...step,
    before:[...step.before.map(tag),...siblings],beforeCount:step.beforeCount+siblings.length,
    after:[...step.after.map(tag),...siblings],afterCount:step.afterCount+siblings.length,
    branch:step.branch??branch,inductionOf:step.inductionOf??inductionOf}
}

function leaves(branch,body,first,others,walk,inductionOf){
  const steps=walk(body)
  if(!steps.length||steps[0].before[0]?.id!==first.id)return
  const rows=steps.map(s=>withSiblings(s,others,branch,inductionOf))
  if(rows.every(Boolean))return rows
}

export function stepsWithInductions(observed,checkpoints,decorate){
  const marked=new Map()
  const lookup=(step,label)=>checkpoints.filter(c=>c.checkpoint===label&&inside(step,c)&&usable(c))
  const asSplit=(step,after,to=step.to)=>decorate({
    ...step,to,after,afterCount:after.length,induction:true,
    links:after.map(g=>[step.before[0].id,g.id]),placeholder:false
  },true)

  function grouped({step,children}){
    if(!usable(step)||step.beforeCount!==1||step.afterCount!==0)return
    const headers=lookup(step,'induction').filter(c=>c.from===step.from&&c.before[0]?.id===step.before[0].id)
    if(headers.length!==1)return
    const header=headers[0]
    const alternatives=lookup(step,'alternative').filter(c=>
      c.from>=header.to&&c.beforeCount===1&&natGoal(c.before[0])&&c.origins?.includes(step.before[0].id)&&
      !children.some(n=>n.step.from<=c.from&&n.step.to>=c.to))
    if(!alternatives.length||alternatives.length+header.afterCount!==2||
      header.after.some(g=>!natGoal(g)||!header.links.some(([a,b])=>a===step.before[0].id&&b===g.id)))return
    const cases=[...alternatives.map(c=>c.before[0]),...header.after]
    if(!unique(cases.map(g=>g.tag))||!unique(cases.map(g=>g.id)))return
    const order=[...cases].sort((a,b)=>a.tag==='zero'?-1:b.tag==='zero'?1:0)
    if(children.some(({step:s})=>s.from<alternatives[0].to))return
    let remaining=order
    const rows=[asSplit(step,order,header.to)]
    for(const [i,alt] of alternatives.entries()){
      const first=alt.before[0], end=alternatives[i+1]?.from??step.to
      const body=children.filter(({step:s})=>s.from>=alt.to&&s.to<=end)
      const others=remaining.filter(g=>g.id!==first.id)
      const branch=leaves(first.tag,body,first,others,walk,step.before[0].id)
      if(!branch)return
      rows.push(...branch)
      remaining=branch.at(-1).after
    }
    return rows
  }

  function explicit({step,children}){
    if(!usable(step)||step.kind!==caseTactic||!children.length)return
    const candidate=lookup(step,'case').filter(c=>c.from===step.from&&c.beforeCount===1)
    if(candidate.length!==1)return
    const cp=candidate[0]
    const first=cp.before[0]
    const source=step.before.find(g=>marked.has(g.id)&&(first.id===g.id||cp.origins?.includes(g.id)))
    if(!source)return
    const {tag,inductionOf}=marked.get(source.id)
    const others=step.before.filter(g=>g.id!==source.id)
    const branch=leaves(tag,children,first,others,walk,inductionOf)
    if(!branch)return
    if(first.id===source.id&&first.target.lean===source.target.lean)return branch
    if(first.id===source.id)return
    const stage=decorate({...step,to:cp.to,branch:tag,inductionOf,before:[source,...others],after:[{...first,tag},...others],
      beforeCount:step.beforeCount,afterCount:step.beforeCount,links:[[source.id,first.id]],placeholder:false},true)
    return [stage,...branch]
  }

  function walk(nodes){
    const rows=[]
    for(const node of nodes){
      const {step}=node
      if(step.kind===induction){
        const compound=grouped(node)
        if(compound){rows.push(...compound);continue}
        if(usable(step)&&step.beforeCount===1&&step.afterCount===2&&step.after.every(g=>natGoal(g)&&
          step.links.some(([a,b])=>a===step.before[0].id&&b===g.id))&&unique(step.after.map(g=>g.tag))){
          for(const g of step.after)marked.set(g.id,{tag:g.tag,inductionOf:step.before[0].id})
          rows.push(decorate({...step,induction:true}));continue
        }
      }
      const branch=explicit(node)
      if(branch){rows.push(...branch);continue}
      rows.push(decorate(step))
    }
    return rows
  }
  return walk(nestedSteps(observed))
}
