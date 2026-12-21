import {callArguments,syntaxForms,examplesFor,noteFor,topicNamed,type HandbookItem} from '../course/handbook'
import {Rich} from './Common'
import {nngSyntax} from '../course/nngResources'

export function Examples({name}:{name:string}) {
  return examplesFor(name).map(({explanation,code})=><div className="usage-example" key={code}>
    <p>{explanation}</p><pre className="source">{code}</pre>
  </div>)
}

export function ArgumentGuide({item,compact=false,scoped=false}:{item:HandbookItem,compact?:boolean,scoped?:boolean}){
  const explicit=callArguments(item)
  const hidden=item.binders.filter(p=>p.implicit)
  const note=scoped?undefined:noteFor(item)
  const examples=!scoped&&!item.local&&examplesFor(item.name).length>0
  return <div className="argument-guide">
    {compact&&note&&<p>{note.meaning}</p>}
    <h3>{explicit.length} explicit argument{explicit.length===1?'':'s'}</h3>
    <code className="call-form">{[item.name,...explicit.map(b=>b.slot)].join(' ')}</code>
    {explicit.length?<ol className="argument-list">
      {explicit.map((b,i)=><li key={i}>
        <span>{i+1}</span><div><small>{b.proof?b.slot+' · Proof of':'Value'}</small>
        <code>{b.proof?b.type:b.slot+' : '+b.type}</code></div>
      </li>)}
    </ol>:<p>Use the name on its own.{hidden.length>0?' Lean infers the remaining inputs from context.':''}</p>}
    <div className="argument-result"><small>Gives</small><code>{item.conclusion}</code></div>
    {compact&&hidden.length>0&&<details className="implicit-args"><summary>Inferred by Lean ({hidden.length})</summary>
      <p>Lean usually fills these in from the arguments, the goal and available instances.</p>
      {hidden.map((b,i)=><code key={i}>{b.name} : {b.type}</code>)}
    </details>}
    {compact&&examples&&<Examples name={item.name}/>}
    {compact&&note?.use&&!examples&&<pre className="source">{note.use}</pre>}
  </div>
}

export function SyntaxEntry({name,scoped=false}:{name:string,scoped?:boolean}) {
  const topic=topicNamed(name)
  if(!topic)return null
  const adapted=scoped&&topic.id!=='constructor'&&Object.hasOwn(nngSyntax,topic.id)?nngSyntax[topic.id]:undefined
  const forms=scoped?adapted?.forms:syntaxForms[topic.id]
  return <div className="syntax-entry">
    <div className="view-heading"><h2>{topic.label}</h2><span>syntax</span></div>
    <p>{topic.summary}</p>
    {forms&&<dl className="syntax-forms">{forms.map(([label,form])=>
      <div key={form}><dt>{label}</dt><dd><code>{form}</code></dd></div>)}</dl>}
    <pre className="source">{adapted?.code??topic.code}</pre>
    <p><Rich text={adapted?.explanation??topic.explanation}/></p>
    {!scoped&&<Examples name={topic.id}/>}
    {!scoped&&topic.id==='nlinarith'&&<Examples name="sq_nonneg"/>}
  </div>
}
