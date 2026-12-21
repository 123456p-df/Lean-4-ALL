import {useState} from 'react'
import {ArrowUpRight, ChevronDown, ChevronRight, Info} from 'lucide-react'
import {expansions, hasRaw, formulaLines} from '../math'
import type {Choice, Result, Step, MathNode, Formula} from '../types'
import {FormulaNotes,FormulaView,MathText} from './Common'
import Meaning from './Meaning'

interface Props {
  data:Result, step?:Step, choice?:Choice, select:(c:Choice)=>void, explore:(name:string)=>void
}
function asChoice(title:string,f:Formula):Choice {
  return {title,formula:f,symbol:f.tree.kind==='call'||f.tree.kind==='op'?f.tree.name:undefined}
}

type DefinitionUse={formula:Formula,origins:Set<string>,key:string}
function definitionUses(options:Choice[]){
  const found=new Map<string,DefinitionUse>()
  function visit(node:MathNode,origin:string,whole?:string){
    const lean=node.application??whole
    if(node.expanded&&lean){
      const key=JSON.stringify([node.name,lean,node.expanded.lean])
      const item=found.get(key)??{key,formula:{lean,tree:node},origins:new Set<string>()}
      item.origins.add(origin)
      found.set(key,item)
    }
    // Definitions inside an expansion belong to that occurrence's inspector.
    // Only walk expressions present before the learner expands anything.
    node.args?.forEach(arg=>visit(arg,origin))
  }
  for(const option of options)visit(option.formula.tree,option.title,option.formula.lean)
  return [...found.values()].map(item=>{
    const labels=[...item.origins]
    const precise=labels.filter(t=>/^(Goal|Conclusion|Hypothesis |Parameter )/.test(t))
    return {...item,origin:precise.length?precise.join(' · '):labels.filter(l=>l!=='Expression').join(' · ')||'Proof expression'}
  })
}

function definitionName(node:MathNode){
  if(node.name==='Not')return 'Not (negation)'
  if(node.name==='Ne')return 'Ne (inequality)'
  if(node.name==='abs')return 'abs (absolute value)'
  return node.name
}

export default function Translation({data,step,choice,select,explore}:Props) {
  const [selectedUse,refreshUse]=useState(0)
  const proof=data.proofs.find(p=>step&&p.from<=step.from&&p.to>=step.to)??data.proofs[0]
  const goal=step?.before[0]??proof?.goal
  const options:Choice[]=[]
  if(goal)options.push(asChoice('Goal',goal.target))
  if(proof)options.push(asChoice('Full statement',proof.statement))
  if(!step) {
    for(const [i,d] of data.statements.entries()){
      const suffix=data.statements.length>1?' '+(i+1):''
      options.push({...asChoice('Full statement'+suffix,d.statement),span:d})
      options.push({...asChoice('Conclusion'+suffix,d.result),span:d})
      for(const h of d.locals)options.push(asChoice((h.isProp?'Hypothesis ':'Parameter ')+h.name+suffix,h.type))
    }
  }
  for(const h of goal?.locals??[]) options.push(asChoice((h.isProp?'Hypothesis ':'Parameter ')+h.name,h.type))
  for(const t of data.terms){
    if(t.proposition&&t.formula.tree.expanded&&!options.some(o=>o.formula.lean===t.formula.lean)) {
      options.push({title:'Expression',formula:t.formula,symbol:t.symbol,span:t})
    }
  }
  if(!options.length && data.terms[0])options.push(asChoice('Expression',data.terms[0].formula))
  const definitions=definitionUses(options)
  if(choice&&!options.some(o=>o.title===choice.title&&o.formula.lean===choice.formula.lean))options.unshift(choice)
  const current=choice??options[0]
  if(!current)return <div className="empty">Select a mathematical expression in the editor to inspect it.</div>
  const chosen=options.findIndex(o=>o.title===current.title&&o.formula.lean===current.formula.lean)
  return <div className="scroll-view translation" key={current.title+current.formula.lean+selectedUse}>
    <label className="picker">Translate
      <select aria-label="Expression to translate" value={chosen} onChange={e=>select(options[Number(e.target.value)])}>
        {options.map((o,i)=><option key={i} value={i}>{o.title} · {o.formula.lean.slice(0,90)}</option>)}
      </select>
    </label>
    <Inspector current={current} explore={explore}/>
    <div className="term-list">
      {definitions.length>0&&<h3>Choose an expression to unfold</h3>}
      {definitions.map(({key,origin,formula})=>
        <button key={key} data-definition={formula.tree.name} onClick={()=>{
          refreshUse(n=>n+1)
          select({...asChoice(origin,formula),unfold:true})
        }}>
          <span className="definition-use"><strong>{definitionName(formula.tree)}</strong>
            <code>{formula.lean}</code><small>{origin}</small></span><ChevronRight/>
        </button>)}
    </div>
  </div>
}

function Inspector({current,explore}:{current:Choice,explore:(n:string)=>void}) {
  const [open,setOpen]=useState(()=>new Set<string>(current.unfold?['0']:[]))
  const {tree,lean}=current.formula
  const all=expansions(tree)
  const visible:{node:MathNode,key:string}[]=[]
  function visit(n:MathNode,key:string){
    if(n.expanded) {
      visible.push({node:n,key})
      if(open.has(key)) {visit(n.expanded.tree,key+'.e');return}
    }
    n.args?.forEach((a,i)=>visit(a,key+'.'+i))
  }
  visit(tree,'0')
  const symbol=current.symbol??(tree.kind==='call'||tree.kind==='op'?tree.name:undefined)
  const expanded=visible.filter(item=>open.has(item.key))
  function toggle(key:string) {
    const next=new Set(open)
    if(next.has(key)){for(const k of next)if(k===key||k.startsWith(key+'.e'))next.delete(k)}
    else next.add(key)
    setOpen(next)
  }
  return <>
    <div className="translation-reading">
    <Meaning tree={tree}/>
    <section className="translation-formal" aria-label="Formal statement">
    <div className="view-heading"><h3>Lean expression</h3>
      {symbol && symbol!=='implies'&&symbol!=='arrow'&&<button className="link" onClick={()=>explore(symbol)}>Explore {symbol}<ArrowUpRight/></button>}
    </div>
    <pre className="source">{lean}</pre>
    <h3>Mathematical notation</h3>
    <div className="math-display">
      {tree.expanded ? <button title="Toggle definition" aria-expanded={open.has('0')} onClick={()=>toggle('0')}>
        <FormulaView f={current.formula}/></button>:
        <FormulaView f={current.formula} concept={toggle}/>}
    </div>
    </section>
    </div>
    {(hasRaw(tree)||expanded.some(item=>hasRaw(item.node.expanded!.tree)))&&<p className="proof-note">Some notation is unavailable. Lean text is preserved for those parts.</p>}
    {all.length?<><div className="view-heading"><h3>{expanded.length?'Expanded formula':'Definitions'}</h3>
      <div className="bulk">
        <button disabled={!visible.some(v=>!open.has(v.key))} className="link" onClick={()=>setOpen(new Set(all.map(x=>x.key)))}>Expand all</button>
        <button disabled={!expanded.length} className="link" onClick={()=>setOpen(new Set())}>Collapse all</button>
      </div>
    </div>
    {expanded.length>0&&<>
      <div className="math-display expanded" aria-live="polite">
        {formulaLines(tree,open).map((line,i)=><MathText key={i} value={line} concept={toggle} fallback={lean}/>)}
        <FormulaNotes tree={tree} open={open}/>
      </div>
      <p className="proof-note"><Info/>Arguments come from this expression. No additional arithmetic simplification is applied.</p>
    </>}
    {visible.map(({node,key},index)=><div className="unfold" key={key}>
      <div className="unfold-row">
        <button aria-expanded={open.has(key)} onClick={()=>toggle(key)}>
          {open.has(key)?<ChevronDown/>:<ChevronRight/>}<span>{open.has(key)?'Fold':'Unfold'} <code>{node.name}</code></span>
        </button>
        <button className="link" onClick={()=>explore(node.name)}>Explore<ArrowUpRight/></button>
      </div>
      <div className="definition-input">
        <small>{key.includes('.e')?'Inside the expansion':current.title}
          {visible.some((v,i)=>i!==index&&v.node.name===node.name&&v.node.application===node.application)&&
            <> · Occurrence {visible.slice(0,index+1).filter(v=>v.node.name===node.name&&v.node.application===node.application).length}</>}
        </small>
        <code className="definition-application">{node.application??(key==='0'?lean:node.name)}</code>
      </div>
      {open.has(key)&&<pre aria-label={'Unfolded Lean for '+node.name}>{node.expanded?.lean}</pre>}
    </div>)}
    </>:<p className="proof-note"><Info/>No further course-level definition is available here. Select a definition or a hypothesis to see its structure.</p>}
  </>
}
