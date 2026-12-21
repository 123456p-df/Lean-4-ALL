import {Ruler} from 'lucide-react'
import {convergenceReading, logicalReading} from '../meaning'
import type {MathNode} from '../types'
import {tex} from '../math'
import {FormulaView} from './Common'

const inline = (n:MathNode) => <FormulaView f={{lean:tex(n),tree:n}}/>
const variable = (name:string) => inline({kind:'atom',name})

export default function Meaning({tree}:{tree:MathNode}) {
  const limit = convergenceReading(tree)
  if (!limit) {
    const parts=logicalReading(tree)
    return parts.length ? <section className="meaning" aria-label="In plain English">
      <h3>In plain English</h3>
      <ol className="meaning-steps">{parts.map(({title,formula})=><li key={title}>
        <strong>{title}</strong><span className="meaning-math">{inline(formula)}</span>
      </li>)}</ol>
    </section> : null
  }
  const {tolerance,toleranceCondition,threshold,index,start,inequality,difference,limit:target,inclusive}=limit
  return <section className="meaning convergence-meaning" aria-label="In plain English">
    <h3>In plain English</h3>
    {toleranceCondition&&<p className="meaning-summary">However small the tolerance, eventually every term stays in its band around the limit.</p>}
    <ol className="meaning-steps">
      <li><strong>{toleranceCondition?'Take any positive tolerance':'Use the tolerance already given'}</strong>
        <p>{inline(tolerance)} is how far a term may be from {inline(target)}.</p>
      </li>
      <li><strong>Find a starting index</strong>
        <p>Choose {variable(threshold)}. The choice can depend on {inline(tolerance)}.</p>
      </li>
      <li><strong>Keep every later term in the band</strong>
        <p>For every {inline(start)}, the distance from {inline(difference)} to {inline(target)} is {inclusive?'at most':'strictly less than'} {inline(tolerance)}.</p>
        <span className="meaning-math">{inline(inequality)}</span>
      </li>
    </ol>
    <figure className="limit-figure">
      <svg viewBox="0 0 300 100" role="img" aria-label={`Schematic tolerance band around the limit. All marked terms from ${threshold} stay ${inclusive?'within or on':'strictly inside'} the band.`}>
        <rect x="23" y="25" width="252" height="41" className="limit-band"/>
        <path d="M23 25h252m-252 41h252" className={inclusive?'limit-edge inclusive':'limit-edge'}/>
        <path d="M23 45.5h252" className="limit-center"/>
        <path d="M23 10v72h255m-5-4 5 4-5 4" className="limit-axis"/>
        <path d="M112 11v71" className="limit-cutoff"/>
        <path d="M285 25v20.5m-3-20.5h6m-6 20.5h6" className="limit-edge inclusive"/>
        <g className="limit-earlier"><circle cx="41" cy="16" r="3.4"/><circle cx="64" cy="72" r="3.4"/><circle cx="87" cy="33" r="3.4"/></g>
        <g className="limit-later">{[[112,34],[135,56],[158,41],[181,54],[204,43],[227,49],[250,44],[273,46]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.4"/>)}</g>
        <text x="112" y="97" textAnchor="middle">{threshold}</text><text x="279" y="97" textAnchor="end">{index}</text>
      </svg>
      <figcaption><Ruler aria-hidden="true"/><span>Schematic · The band extends {inline(tolerance)} on each side of {inline(target)}.{inclusive?' The edges count.':' The edges do not count.'}</span></figcaption>
    </figure>
  </section>
}
