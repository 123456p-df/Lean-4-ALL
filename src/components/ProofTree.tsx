import {useEffect,useLayoutEffect,useState,useRef,useMemo} from 'react'
import {Check, CircleAlert, CircleDashed, ChevronDown, ChevronRight, Minus, Plus, Scan, Maximize2, Minimize2, ListTree, Workflow} from 'lucide-react'
import {buildForest,layout,stride, type Plot} from '../graph'
import type {Step} from '../types'
import {FormulaView,IconButton} from './Common'

function Lines({node}:{node:Plot}) {
  if(node.folded || node.item.state==='open') return null
  const {x,y,children}=node
  const outY=y+stride-28
  const branchY=y+74
  return <g>
    <path d={`M${x} ${y+26} V${branchY}`}/>
    {children.length ? children.map((c,i)=>
      <path key={i} d={`M${x} ${branchY} C${x} ${branchY+39} ${c.x} ${outY-42} ${c.x} ${outY}`} markerEnd="url(#tip)"/>)
      :<path d={`M${x} ${branchY} V${y+stride-43}`} markerEnd="url(#tip)"/>}
  </g>
}
interface Props {
  steps:Step[], active:number, select:(i:number)=>void,
  full:boolean, toggleFull:()=>void, cursor:number|null
}
export default function ProofTree({steps,active,select,full,toggleFull,cursor}:Props) {
  const [zoom,setZoom]=useState(1)
  const [pan,setPan]=useState({x:0,y:0})
  const [folded,setFolded]=useState(new Set<number>())
  const [list,setList]=useState(false)
  const [size,setSize]=useState({w:450,h:450})
  const stage=useRef<HTMLDivElement>(null)
  const drag=useRef<{x:number,y:number}|null>(null)
  const roots=useMemo(()=>buildForest(steps),[steps])
  const {nodes,width,height}=useMemo(()=>layout(roots??[],folded),[roots,folded])
  const fit=Math.max(.001,Math.min(1.2,(size.w-38)/width,(size.h-84)/height))
  // Start a long proof at a readable scale and let Fit show the full outline.
  const normal=Math.max(.86,fit)
  const factor=normal*zoom
  const isLarge=height*factor>size.h-56
  const yOffset=(isLarge?28:(size.h-height*factor-28)/2)+pan.y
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
    if(cursor!==null){setFolded(new Set());return}
    const next=new Set(folded)
    function contains(item:NonNullable<typeof roots>[number]):boolean {
      if(item.step===active)return true
      if(!item.next.some(contains))return false
      next.delete(item.step)
      return true
    }
    if(roots.some(contains)&&next.size!==folded.size)setFolded(next)
  },[active,cursor,roots])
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
    const n=nodes.find(n=>n.item.step===active)
    if (!n || !stage.current) return
    const center=xOffset+n.x*factor
    const half=Math.min(n.width/2,174)*factor
    const offX=center-half<0||center+half>size.w
    const offY=n.y*factor+yOffset<26 || (n.y+146)*factor+yOffset>size.h-36
    if(offX||offY)setPan(p=>({
      x:offX?(width/2-n.x)*factor:p.x,
      y:offY?(isLarge?Math.min(0,size.h/2-(n.y+50)*factor-28):0):p.y
    }))
  },[active,list,nodes,size,zoom])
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
      {steps.map((s,i)=><button key={i} aria-current={active===i?'step':undefined} onClick={()=>select(i)}>
        <small>Step {i+1}</small><code>{s.tactic}</code>
        <span>Before{s.beforeCount>s.before.length&&` · first ${s.before.length} of ${s.beforeCount}`}</span>
        {s.before.map(g=><code key={g.id}>{g.target.lean}</code>)}
        <span>After{s.afterCount>s.after.length&&` · first ${s.after.length} of ${s.afterCount}`}</span>
        {s.failed?'Tactic failed':s.placeholder?'Contains a placeholder':null}
        {s.after.length?s.after.map(g=><code key={g.id}>{g.target.lean}</code>):!s.failed&&!s.placeholder?'No goals in focus':null}
      </button>)}
    </div> : <>
    <div className="tree-plane" style={{width,height,transform:`translate(${xOffset}px,${yOffset}px) scale(${factor})`}}>
      <svg width={width} height={height} className="connectors" aria-hidden="true">
        <defs><marker id="tip" markerWidth="7" markerHeight="7" refX="4" refY="3.5" orient="auto"><path d="M0,0 L5,3.5 L0,7" fill="none" stroke="var(--wire)" strokeWidth="1.1"/></marker></defs>
        {nodes.map((node,i)=><g key={i} style={{opacity:cursor!=null&&node.item.step>=cursor?.13:1}}><Lines node={node}/></g>)}
      </svg>
      {nodes.map(({x,y,item,folded:closed,width},i)=>{
        const chosen=active===item.step
        const index=item.step===-1?item.source:item.step
        const step=steps[item.step]
        const off=cursor!==null && item.source>=cursor && item.step!==0
        const future=cursor!==null&&item.step>=cursor
        return <div key={i} style={{left:x,top:y}} className={'branch'+(off?' future':'')+(chosen?' selected':'')}>
          <div className="goal-shape">
            <button className="tree-node" aria-label={'Goal '+item.goal.target.lean} onClick={()=>select(index)}
              title={item.goal.target.lean} style={{maxWidth:Math.min(width-24,350)}}>
              <FormulaView f={item.goal.target}/>
            </button>
            {item.next.length>0 && <IconButton className="fold" label={closed?'Expand branch':'Collapse branch'} onClick={()=>{
              const v=new Set(folded)
              if(closed)v.delete(item.step);else v.add(item.step)
              setFolded(v)
            }}>{closed?<ChevronRight/>:<ChevronDown/>}</IconButton>}
          </div>
          {!closed&&step&&<button className={'edge-label'+(future?' future':'')} title={step.tactic}
            aria-current={chosen?'step':undefined} onClick={()=>select(item.step)}><code>{step.tactic}</code></button>}
          {!closed&&step&&item.state!=='changed'&&<button onClick={()=>select(index)}
            className={'terminal '+item.state+(future?' future':'')} style={{top:stride-18}}>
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
