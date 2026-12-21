import type { Goal, Step } from './types'

export interface TreeItem {
  goal:Goal
  step:number
  source:number
  next:TreeItem[]
  state:'open'|'changed'|'solved'|'error'|'admitted'
}

// A link requires an assignment in the post-tactic metavariable context.
// Composite tactics with no such evidence use the transition ledger.
export function buildForest(steps:Step[]):TreeItem[] | null {
  const pending = new Map<string,TreeItem>()
  const roots:TreeItem[]=[]
  const create=(goal:Goal,source:number):TreeItem=>{
    const item:TreeItem={goal,step:-1,source,next:[],state:'open'}
    pending.set(goal.id,item)
    return item
  }
  for (const [i,s] of steps.entries()) {
    const [focus,...rest]=s.before
    if (!focus || s.truncated) return null
    let item=pending.get(focus.id)
    if (!item) {
      if(pending.size>0) return null
      item=create(focus,i)
      roots.push(item)
    }
    if (item.goal.target.lean !== focus.target.lean) return null
    item.goal=focus
    item.step=i
    pending.delete(focus.id)
    if (s.failed || s.placeholder) {
      // A term can admit one conjunct and leave another as an open mvar.
      // Keep the complete before/after snapshots instead of a false leaf.
      const unchanged=(g:Goal)=>s.failed && g.id===focus.id && g.target.lean===focus.target.lean
      if (s.after.some(g=>!unchanged(g)&&!rest.some(r=>r.id===g.id)) ||
          rest.some(g=>!s.after.some(r=>r.id===g.id))) return null
      item.state=s.failed?'error':'admitted'
      if (s.failed && i<steps.length-1) return null
      continue
    }
    const left = new Set(s.after.map(g=>g.id))
    if (rest.some(g=>!left.has(g.id))) return null
    const carried = new Set(rest.map(g=>g.id))
    const children = s.after.filter(g=>!carried.has(g.id))
    if(children.some(g=>pending.has(g.id) || !s.links.some(([a,b])=>a===focus.id&&b===g.id))) return null
    item.next=children.map(g=>create(g,i))
    item.state=children.length?'changed':'solved'
  }
  return roots
}

export interface Plot {
  item:TreeItem
  x:number
  y:number
  width:number
  children:Plot[]
  folded:boolean
}
export const stride = 156
export function layout(roots:TreeItem[], collapsed:Set<number>) {
  function arrange(item:TreeItem): Plot {
    const folded = item.next.length>0 && collapsed.has(item.step)
    const sub = folded ? [] : item.next.map(arrange)
    const width = Math.max(180, Math.min(380, item.goal.target.lean.length*11+88),
      ...[sub.reduce((sum,n)=>sum+n.width,0)])
    return {item,x:0,y:0,width,children:sub,folded}
  }
  const nodes:Plot[]=[]
  let height=0
  function locate(row:Plot[],center:number,y:number) {
    let left = center - row.reduce((sum,n)=>sum+n.width,0)/2
    for (const node of row) {
      node.x = left + node.width/2
      node.y = y
      nodes.push(node)
      left+=node.width
      const tail = node.folded || node.item.state==='open' ? 36 : 160
      height=Math.max(height,y+tail)
      locate(node.children, node.x, y+stride)
    }
  }
  const first = roots.map(arrange)
  const width=first.reduce((s,n)=>s+n.width,0)
  locate(first,width/2,34)
  return {nodes,width,height}
}
