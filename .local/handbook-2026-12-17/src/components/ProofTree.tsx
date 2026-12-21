import {useEffect,useLayoutEffect,useState,useRef,useMemo} from 'react'
import {Check, CircleAlert, CircleDashed, ChevronDown, ChevronRight, Minus, Plus, Scan, Maximize2, Minimize2, ListTree, Workflow, WandSparkles} from 'lucide-react'
import {proofFrame,layout,type MeasuredNode,type Plot} from '../graph'
import type {MathNode,Step,Term} from '../types'
import {FormulaView,IconButton} from './Common'
import {contextLabel,ruleInfo} from '../rules'
import {quantified} from '../math'
import {branchName,hypothesisFor,isBranch} from '../induction'

const successor=(node:MathNode):boolean=>node.name==='Nat.succ'||Boolean(node.args?.some(successor))

function Lines({node}:{node:Plot}) {
  if(node.folded || node.item.state==='open') return null
  const {x,y,children,height}=node
  const startY=y+height/2
  const branchY=startY+18
  const ends=children.length?children.map(c=>({x:c.x,y:c.y-c.height/2+2,id:c.item.goal.id})):
    [{x,y:y+node.terminalY-24,id:'end'}]
  return <g>
    <path className="tree-edge tree-stem" pathLength={1} d={`M${x} ${startY} V${branchY}`}/>
    {ends.map(c=><g key={c.id}>
      <path className="tree-edge tree-fork" pathLength={1} d={`M${x} ${branchY} C${x} ${branchY+34} ${c.x} ${c.y-23} ${c.x} ${c.y}`}/>
      <path className="tree-tip" d={`M${c.x-5} ${c.y-6} L${c.x} ${c.y} L${c.x+5} ${c.y-6}`}/>
    </g>)}
  </g>
}
interface Props {
  steps:Step[], terms:Term[], active:number, applied:number, origin:number, select:(i:number)=>void,
  full:boolean, toggleFull:()=>void, animate:(i:number)=>void
}
export default function ProofTree({steps,terms,active,applied,origin,select,full,toggleFull,animate}:Props) {
  const [zoom,setZoom]=useState(1)
  const [pan,setPan]=useState({x:0,y:0})
  const [folded,setFolded]=useState(new Set<number>())
  const [list,setList]=useState(false)
  const [size,setSize]=useState({w:450,h:450})
  const stage=useRef<HTMLDivElement>(null)
  const drag=useRef<{x:number,y:number}|null>(null)
  const section=useMemo(()=>steps.slice(origin),[steps,origin])
  const localActive=active-origin
  const roots=useMemo(()=>proofFrame(section,applied),[section,applied])
  const indexFor=(item:Plot['item'])=>item.step>=0?item.step:section.findIndex((s,i)=>i>=item.source&&s.before[0]?.id===item.goal.id)
  const rules=useMemo(()=>section.map(s=>['apply','rwSeq'].includes(s.kind.split('.').at(-1)!)&&!s.failed&&!s.placeholder?ruleInfo(s,terms):null),[section,terms])
  const [measured,setMeasured]=useState(new Map<string,MeasuredNode>())
  const {nodes,width,height}=useMemo(()=>layout(roots??[],folded,measured),[roots,folded,measured])
  // CSS transforms scale the whole plot. Measure the unscaled content so
  // line breaks, new hypotheses and theorem labels never cover an edge.
  useLayoutEffect(()=>{
    if(list||!roots||!stage.current)return
    const branches=[...stage.current.querySelectorAll<HTMLElement>('.branch')]
    const measure=()=>{
      const next=new Map<string,MeasuredNode>()
      for(const branch of branches){
        const height=branch.querySelector<HTMLElement>('.tree-node')!.offsetHeight
        const edge=branch.querySelector<HTMLElement>('.edge-label')?.offsetHeight??0
        next.set(branch.dataset.goal!,{height,edge})
      }
      setMeasured(old=>next.size===old.size&&[...next].every(([id,m])=>
        old.get(id)?.height===m.height&&old.get(id)?.edge===m.edge)?old:next)
    }
    measure()
    const observer=new ResizeObserver(measure)
    for(const branch of branches)branch.querySelectorAll('.tree-node,.edge-label').forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[roots,folded,list])
  const fit=Math.max(.001,Math.min(1.2,(size.w-38)/width,(size.h-84)/height))
  // The initial context takes some of the plot's height. Keep short proofs
  // together above the zoom bar, and leave long proofs readable and pannable.
  const normal=Math.max(.86,Math.min(1.12,(size.w-38)/360,(size.h-56)/Math.max(1,height)))
  const factor=normal*zoom
  const isLarge=height*factor>size.h-56
  const topInset=Math.max(8,Math.min(28,size.h-height*factor-48))
  const yOffset=topInset+pan.y
  const xOffset=(size.w-width*factor)/2+pan.x
  const capZoom=(n:number)=>setZoom(Math.min(2.5,Math.max(Math.min(.5,fit/normal),n)))
  function reset(value=1){setPan({x:0,y:0});setZoom(value)}
  useEffect(()=>{
    const box=stage.current
    if(!box) return
    const ob=new ResizeObserver(([e])=>setSize({w:e.contentRect.width,h:e.contentRect.height}))
    ob.observe(box)
    return ()=>ob.disconnect()
  },[])
  useLayoutEffect(()=>{reset();setFolded(new Set())},[steps])
  useLayoutEffect(()=>{
    if(!folded.size||!roots)return
    const next=new Set(folded)
    function contains(item:NonNullable<typeof roots>[number]):boolean {
      if(item.step===localActive)return true
      if(!item.next.some(contains))return false
      next.delete(item.step)
      return true
    }
    if(roots.some(contains)&&next.size!==folded.size)setFolded(next)
  },[localActive,roots])
  useLayoutEffect(()=>{
    if (list||!roots) {
      const selected=stage.current?.querySelector<HTMLElement>('[aria-current="step"]')
      const container=selected?.parentElement
      if(selected&&container) {
        const top=selected.getBoundingClientRect().top-container.getBoundingClientRect().top
        if(top<0||top+selected.offsetHeight>container.clientHeight)container.scrollTop+=top-12
      }
      return
    }
    const n=nodes.find(n=>indexFor(n.item)===localActive)
    if (!n || !stage.current) return
    const center=xOffset+n.x*factor
    const half=Math.min(n.width/2,174)*factor
    const offX=center-half<0||center+half>size.w
    const offY=(n.y-n.height/2)*factor+yOffset<8 || (n.y+Math.max(146,n.terminalY))*factor+yOffset>size.h-36
    if(offX||offY)setPan(p=>({
      x:offX?(width/2-n.x)*factor:p.x,
      y:offY?(isLarge?Math.min(0,size.h/2-(n.y+50)*factor-topInset):0):p.y
    }))
  },[localActive,list,nodes,size,zoom])
  const ledger=list||!roots
  return <div className={'tree-stage'+(ledger?' ledger':'')} ref={stage}
    onPointerDown={e=>{
      if(ledger || (e.target as Element).closest('button') || e.button!==0)return
      drag.current={x:e.clientX-pan.x,y:e.clientY-pan.y}
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{if(drag.current)setPan({x:e.clientX-drag.current.x,y:e.clientY-drag.current.y})}}
    onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}
    onWheel={e=>{if(ledger)return
      if(e.ctrlKey || e.metaKey)capZoom(zoom*(e.deltaY>0?.92:1.08))
      else if(isLarge || width*factor>size.w || zoom>1)setPan(p=>({x:p.x-e.deltaX,y:Math.min(25,Math.max(size.h-height*factor-80,p.y-e.deltaY))}))
    }}>
    <div className="plot-tools">
      {roots&& <IconButton label={list?'Show tree':'Show steps as a list'} onClick={()=>setList(!list)}>{list?<Workflow/>:<ListTree/>}</IconButton>}
      <IconButton label={full?'Exit wide view':'Expand proof view'} onClick={toggleFull}>{full?<Minimize2/>:<Maximize2/>}</IconButton>
    </div>
    {ledger ? <div className="step-list">
      <h3>State transitions</h3>
      {!roots&&<p>Showing tactic snapshots because the branch relationships are ambiguous.</p>}
      {(list?section:section.slice(0,applied)).map((s,i)=><button key={i} aria-current={localActive===i?'step':undefined} onClick={()=>select(i+origin)}>
        <small>Step {i+1}</small><code>{s.tactic}</code>
        <span>Before{s.beforeCount>s.before.length&&` · first ${s.before.length} of ${s.beforeCount}`}</span>
        {s.before.map(g=><code key={g.id}>{g.target.lean}</code>)}
        {s.have&&<><span className="have-ledger"><WandSparkles/>Fact</span><code>{s.have.formula.lean}</code></>}
        <span>After{s.afterCount>s.after.length&&` · first ${s.after.length} of ${s.afterCount}`}</span>
        {s.failed?'Tactic failed':s.placeholder?'Contains a placeholder':null}
        {s.after.length?s.after.map(g=><code key={g.id}>{g.target.lean}</code>):!s.failed&&!s.placeholder?'No goals in focus':null}
      </button>)}
    </div> : <>
    <div className="tree-plane" style={{width,height,transform:`translate(${xOffset}px,${yOffset}px) scale(${factor})`}}>
      <svg width={width} height={height} className="connectors" aria-hidden="true">
        {nodes.map(node=><Lines key={node.item.goal.id} node={node}/>)}
      </svg>
      {nodes.map(({x,y,item,folded:closed,width,edgeY,terminalY})=>{
        const found=indexFor(item)
        const chosen=localActive===found
        const index=origin+(found<0?item.source:found)
        const step=section[item.step]
        const rule=rules[item.step]
        const typed=rule?.statement&&!rule.multiple
        const limit=Math.max(186,Math.min(350,(size.w-58)/normal))
        const split=section[item.source]
        const tag=split?.induction&&split.after.some(g=>g.id===item.goal.id)&&isBranch(item.goal.tag)?item.goal.tag:undefined
        const hypotheses=tag==='succ'&&split.before[0]?hypothesisFor(item.goal,split.before[0]):[]
        return <div key={item.goal.id} data-goal={item.goal.id} style={{left:x,top:y}} className={'branch'+(chosen?' selected':'')}>
          <div className="goal-shape">
            <button className="tree-node" aria-label={'Goal '+item.goal.target.lean} onClick={()=>select(index)}
              title={item.goal.target.lean} data-quantified={quantified(item.goal.target.tree)||undefined}
              data-successor={successor(item.goal.target.tree)||undefined}
              style={{maxWidth:Math.min(width-24,limit)}}>
              {item.introduced.length>0&&<span className="tree-context">
                <small>{contextLabel(item.introduced)}</small>
                {item.introduced.map(h=><span key={h.name}><code>{h.name}</code> : <FormulaView f={h.type}/></span>)}
              </span>}
              {item.introduced.length>0&&<small className="prove-label">Now prove</small>}
              {tag&&<small className="tree-case">{branchName(tag)}</small>}
              <FormulaView f={item.goal.target}/>
              {!!hypotheses.length&&<span className="tree-context">
                <small>Induction hypothesis</small>
                {hypotheses.map(h=><span key={h.name}><code>{h.name}</code> : <FormulaView f={h.type}/></span>)}
              </span>}
            </button>
            {item.next.length>0 && <IconButton className="fold" label={closed?'Expand branch':'Collapse branch'} onClick={()=>{
              const v=new Set(folded)
              if(closed)v.delete(item.step);else v.add(item.step)
              setFolded(v)
            }}>{closed?<ChevronRight/>:<ChevronDown/>}</IconButton>}
          </div>
          {!closed&&step&&<button className={'edge-label'+(typed?' with-rule':'')} title={rule?.signature??step.tactic}
            style={{top:edgeY,maxWidth:typed?Math.min(limit,300):undefined}} aria-current={chosen?'step':undefined} onClick={()=>select(index)}>
            <code>{step.tactic}</code>
            {typed&&<span>{rule.local&&<code>{rule.name} : </code>}<FormulaView f={{lean:rule.signature!,tree:rule.statement!}}/></span>}
          </button>}
          {!closed&&step?.have&&<IconButton className="have-tree" label={'Animate have step '+(origin+item.step+1)}
            style={{top:edgeY+24}} onClick={()=>animate(index)}><WandSparkles/></IconButton>}
          {!closed&&step&&item.state!=='changed'&&<button onClick={()=>select(index)}
            className={'terminal '+item.state} style={{top:terminalY}}>
            {item.state==='solved'?<><Check/>Solved</>:item.state==='error'?<><CircleAlert/>Failed</>:<><CircleDashed/>Admitted</>}
          </button>}
        </div>
      })}
    </div>
    <div className="zoom-tools">
      <IconButton label="Zoom out" onClick={()=>capZoom(zoom-.15)}><Minus/></IconButton>
      <button title="Reset zoom" onClick={()=>reset()}>{Math.round(zoom*100)}%</button>
      <IconButton label="Zoom in" onClick={()=>capZoom(zoom+.15)}><Plus/></IconButton>
      <IconButton label="Fit to view" onClick={()=>reset(fit/normal)}><Scan/></IconButton>
    </div></>}
  </div>
}
