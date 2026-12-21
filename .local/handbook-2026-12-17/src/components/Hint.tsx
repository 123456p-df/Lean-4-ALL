import {Check,ChevronRight,GraduationCap} from 'lucide-react'
import {hintAnswer} from '../course/hintNotes'
import {levelOrdinal,type Level} from '../course/levels'
import {prerequisiteLevels} from '../course/nngTutorials'
import {proofsFor,type Practice} from '../course/practice'
import {Rich} from './Common'
import {Modal} from './Navigation'

type Props={
  proof:Practice,close:()=>void,learn:()=>void,completed:(p:Practice)=>boolean,
  openLevel:(l:Level)=>void,lessonHint:string
}

export default function Hint({proof,close,learn,completed,openLevel,lessonHint}:Props){
  const verified=<div className="answer-status"><Check/>Checked by Lean</div>
  const answer=<pre className="answer-code" tabIndex={0} aria-label="Complete Lean answer">
    {hintAnswer(proof).split(/(^ *-- .*?$)/gm).map((part,i)=>
      i%2?<span className="hint-comment" key={i}>{part}</span>:part)}</pre>
  if(proof.kind!=='nng')return <Modal title="Hint · Complete answer" close={close}>
    {verified}
    {proof.kind==='guided'&&<p className="answer-lead"><Rich text={lessonHint}/></p>}
    {answer}
  </Modal>

  const earlier=prerequisiteLevels(proof.id).filter(l=>!completed(proofsFor(l)[0]))
  return <Modal title={'Hint · NNG '+levelOrdinal(proof).number} className="nng-hint" close={close}>
    <p className="answer-lead"><Rich text={proof.hint}/></p>
    <button className="link" onClick={learn} aria-haspopup="dialog"><GraduationCap/>Try tutorial</button>
    {!!earlier.length&&<div className="earlier-results">
      <strong>Earlier exercises</strong>
      <p>This approach uses results from these exercises. Finish one to add its rule to your Handbook. Your draft stays saved.</p>
      {earlier.map(l=><button key={l.id} onClick={()=>openLevel(l)}>
        <span>NNG {levelOrdinal(l).number}</span>{l.title}<ChevronRight aria-hidden="true"/>
      </button>)}
    </div>}
    <details className="answer-disclosure">
      <summary>Show complete answer</summary>
      {verified}{answer}
    </details>
  </Modal>
}
