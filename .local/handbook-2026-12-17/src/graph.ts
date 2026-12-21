import type { Goal, Hypothesis, Step } from './types'
import {quantified} from './math.ts'
import {introduced} from './rules.ts'

export interface TreeItem {
  goal:Goal
  step:number
  source:number
  next:TreeItem[]
  introduced:Hypothesis[]
  state:'open'|'changed'|'solved'|'error'|'admitted'
}

// A link requires an assignment in the post-tactic metavariable context.
// Composite tactics with no such evidence use the transition ledger.
export function buildForest(steps:Step[]):TreeItem[] | null {
  const pending = new Map<string,TreeItem>()
  const roots:TreeItem[]=[]
  const create=(goal:Goal,source:number,introduced:Hypothesis[]=[]):TreeItem=>{
    const item:TreeItem={goal,step:-1,source,next:[],introduced,state:'open'}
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
      if (s.failed && i<steps.length-1 && (!s.branch||steps[i+1].before.some(g=>g.id===focus.id))) return null
      continue
    }
    const left = new Set(s.after.map(g=>g.id))
    if (rest.some(g=>!left.has(g.id))) return null
    const carried = new Set(rest.map(g=>g.id))
    const children = s.after.filter(g=>!carried.has(g.id))
    if(children.some(g=>pending.has(g.id) || !s.links.some(([a,b])=>a===focus.id&&b===g.id))) return null
    const kind=s.kind.split('.').at(-1)
    item.next=children.map(g=>create(g,i,kind==='intro'?introduced(focus,g):[]))
    item.state=children.length?'changed':'solved'
  }
  return roots
}

export function proofFrame(steps:Step[],applied:number):TreeItem[] | null {
  if(applied>0)return buildForest(steps.slice(0,applied))
  const goal=steps[0]?.before[0]
  return goal?[{goal,step:-1,source:0,next:[],introduced:[],state:'open'}]:null
}

export interface Plot {
  item:TreeItem
  x:number
  y:number
  width:number
  height:number
  edgeY:number
  terminalY:number
  childOffset:number
  children:Plot[]
  folded:boolean
}
export const stride = 156
export type MeasuredNode={height:number,edge:number}
export function layout(roots:TreeItem[],collapsed:Set<number>,measured=new Map<string,MeasuredNode>()) {
  function arrange(item:TreeItem): Plot {
    const folded = item.next.length>0 && collapsed.has(item.step)
    const sub = folded ? [] : item.next.map(arrange)
    const key=item.goal.id
    const metrics=measured.get(key)
    const height=metrics?.height??52, edge=metrics?.edge??30
    const wide=quantified(item.goal.target.tree)||item.introduced.length>0||edge>36
    const width=Math.max(wide?324:180,Math.min(380,item.goal.target.lean.length*11+88),
      sub.reduce((sum,n)=>sum+n.width,0))
    const edgeY=height/2+Math.max(41,edge/2+21)
    const childHeight=Math.max(52,...sub.map(n=>n.height))
    const terminalY=edgeY+edge/2+56
    const childOffset=Math.max(stride,edgeY+edge/2+34+childHeight/2)
    return {item,x:0,y:0,width,height,edgeY,terminalY,childOffset,children:sub,folded}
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
      const tail=node.folded||node.item.state==='open'?node.height/2+14:node.terminalY+25
      height=Math.max(height,y+tail)
      locate(node.children, node.x, y+node.childOffset)
    }
  }
  const first = roots.map(arrange)
  const width=first.reduce((s,n)=>s+n.width,0)
  locate(first,width/2,Math.max(34,...first.map(n=>n.height/2+8)))
  return {nodes,width,height}
}
