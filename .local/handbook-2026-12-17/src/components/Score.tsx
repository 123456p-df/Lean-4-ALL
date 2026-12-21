import {ArrowUpRight,Check,Clock3,Trophy} from 'lucide-react'
import {byId} from '../course/lessons'
import {levelById,levels,type Level} from '../course/levels'
import {basePoints,maxBonus,points,scoreTime,timeBonus,totalPoints,type ScoreBook} from '../score'

export default function Score({book,open}:{book:ScoreBook,open:(level:Level)=>void}) {
  const entries=Object.entries(book).reverse()
  const minutes=entries.reduce((sum,[,entry])=>sum+(entry.activeMs??0),0)
  return <div className="course-score">
    <dl className="score-totals">
      <div><dt><Trophy/>Total points</dt><dd data-total-points>{totalPoints(book)}</dd></div>
      <div><dt><Check/>Levels cleared</dt><dd>{entries.length}<small> / {levels.length}</small></dd></div>
      <div><dt><Clock3/>Recorded time</dt><dd>{scoreTime(minutes)}</dd></div>
    </dl>
    <p className="score-rule">{basePoints} points per verified level and up to {maxBonus} time bonus points.
      Finish every proof in a level to earn its points once. The bonus decreases by one point every six seconds of visible practice time across those proofs. Syntax previews pause the timer.</p>
    <h3>Completed levels</h3>
    {entries.length===0?<p className="score-empty">No levels cleared yet.</p>:
      <ul className="score-levels">{entries.map(([id,entry])=>{
        const level=levelById(id)
        if(!level)return null
        return <li key={id} data-score-level={id}><button onClick={()=>open(level)}>
          <span className="score-level-title"><b>{level.kind==='guided'?byId(level.section).title:level.title}</b>
            <small>{level.section} · {entry.activeMs===null?'Time unavailable':scoreTime(entry.activeMs)}</small></span>
          <span className="score-points"><strong>{points(entry.activeMs)} pts</strong>
            {entry.activeMs!==null&&<small>{basePoints} + {timeBonus(entry.activeMs)} bonus</small>}</span>
          <ArrowUpRight aria-hidden="true"/>
        </button></li>
      })}</ul>}
  </div>
}
