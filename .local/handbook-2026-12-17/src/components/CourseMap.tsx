import {useEffect, useRef, useState, type CSSProperties} from 'react'
import {ArrowUp, Check, ChevronRight, Circle, CircleCheck, CircleDot, CircleDashed, MapPin} from 'lucide-react'
import {lessons, type Lesson} from '../course/lessons'
import {levels, levelOrdinal, type Level} from '../course/levels'
import {proofsFor} from '../course/practice'
import type {LevelNav} from './Navigation'
import {MathText} from './Common'

type Point = [number,number]
type Route = {positions:Point[], symbols:string[], links:[number,number][]}

// Section ordinals follow the published course. Chapter 0 shows the two
// branches after Addition, their joins, and the Implication → Power link.
// MIL follows the book in reading order. Routes never gate access.
const maps:Route[]=[
  {
    positions:[[48,44],[146,44],[146,143],[48,143],[48,242],[146,242],[244,44],[244,242],[244,143]],
    symbols:['=','+','\\to','n+1','a=b','\\leq','\\times','ab','x^n'],
    links:[[1,2],[2,3],[2,7],[3,4],[4,5],[5,6],[6,8],[7,8],[7,9],[3,9]]
  },
  {positions:[[30,46],[70,46]],symbols:['\\mathbb N','\\#'],links:[[1,2]]},
  {
    positions:[[50,70],[150,70],[250,70],[250,202],[100,202]],
    symbols:['=','x^2','\\vdash','\\to','a+b'],
    links:[[1,2],[2,3],[3,4],[4,5]]
  },
  {
    positions:[[50,70],[150,70],[250,70],[250,202],[150,202],[50,202]],
    symbols:['\\forall','\\exists','\\neg','\\wedge','\\vee','\\lim'],
    links:[[1,2],[2,3],[3,4],[4,5],[5,6]]
  }
]
const number=(level:Level)=>String(levelOrdinal(level).number).padStart(2,'0')
const label=(level:Level)=>(level.kind==='nng'?'NNG ':'MIL ')+number(level)+' · '+level.title

function Routes({route,sections,done,selected}:{route:Route,sections:Lesson[],done:string[],selected:Lesson}){
  const size=route.positions.length===2?100:300
  return <svg className="map-links" viewBox={'0 0 '+size+' '+size} preserveAspectRatio="none" aria-hidden="true">
    {route.links.map(([from,to])=>{
      const source=sections[from-1],target=sections[to-1]
      const [x,y]=route.positions[from-1],[u,v]=route.positions[to-1]
      const id=source.id+'-'+target.id
      const finished=levels.filter(l=>l.section===source.id).every(l=>done.includes(l.id))
      // The long multiplication branch bends around the Powers node.
      const path=source.id==='0.7'&&target.id==='0.8'
        ? 'M244 44 C312 44 312 242 244 242'
        : 'M'+x+' '+y+' L'+u+' '+v
      return <path key={id} data-route={id} data-done={finished} data-selected={target===selected}
        d={path} vectorEffect="non-scaling-stroke"/>
    })}
  </svg>
}

type MapProps=LevelNav & {section:Lesson,select:(l:Lesson)=>void}
export default function CourseMap({lesson,section,select,active,open,done,completed}:MapProps){
  const chapter=Number(section.id[0])
  const route=maps[chapter]
  const sections=lessons.filter(l=>Number(l.id[0])===chapter)
  const unitLevels=levels.filter(l=>l.section===section.id)
  const [preview,setPreview]=useState<Level>()
  const chart=useRef<HTMLDivElement>(null)
  const panel=useRef<HTMLDivElement>(null)
  const rows=useRef<HTMLOListElement>(null)
  useEffect(()=>{
    const list=rows.current
    if(!list)return
    const item=list.querySelector<HTMLElement>('button[aria-current]')
    list.scrollTop=item?Math.max(0,item.offsetTop-list.clientHeight/2+item.clientHeight/2):0
  },[section])
  function choose(l:Lesson, keyboard:boolean){
    select(l)
    if(keyboard)panel.current?.focus({preventScroll:true})
    if(matchMedia('(max-width: 900px)').matches)panel.current?.scrollIntoView({block:'start'})
  }
  return <div className="map-layout">
    <div className="map-overview">
      <div ref={chart} className="map-chart" data-book={chapter} role="group" aria-label="Section routes">
        <Routes route={route} sections={sections} selected={section} done={done}/>
        {sections.map((l,i)=>{
          const entries=levels.filter(level=>level.section===l.id)
          const count=entries.filter(level=>done.includes(level.id)).length
          const [x,y]=route.positions[i]
          const scale=chapter===1?1:3
          const selected=l===section
          return <div className="map-world" key={l.id} data-selected={selected} data-done={count===entries.length}
            style={{left:x/scale+'%',top:y/scale+'%'}}>
            <button className="map-hub" data-map-section={l.id} aria-pressed={selected}
              aria-label={l.id+' '+l.title+', '+count+' of '+entries.length+' complete'}
              aria-current={l===lesson?'location':undefined} aria-controls="map-levels" onClick={e=>choose(l,e.detail===0)}>
              <span className="map-symbol" aria-hidden="true"><MathText value={route.symbols[i]}/></span>
              <span className="map-label">{l===lesson&&<MapPin aria-hidden="true"/>}<b>{l.id}</b> {l.short}</span>
            </button>
            {entries.map((level,j)=>{
              const theta=2*Math.PI*j/entries.length
              const solved=done.includes(level.id)
              const partial=!solved&&proofsFor(level).some(completed)
              const text=label(level)+(solved?', complete':partial?', in progress':'')
              return <span key={level.id} className="map-stop" data-done={solved} data-partial={partial}
                data-active={level===active} data-preview={preview===level}
                style={{'--dx':Math.sin(theta),'--dy':-Math.cos(theta)} as CSSProperties}>
                <span className="map-bead" aria-hidden="true">{solved&&<Check/>}</span>
                <button data-map-dot={level.id} aria-label={text} aria-current={level===active?'step':undefined}
                  tabIndex={-1} title={text} onClick={()=>open(level)}
                  onPointerEnter={()=>setPreview(level)} onPointerLeave={()=>setPreview(undefined)}/>
              </span>
            })}
          </div>
        })}
      </div>
      <div className="map-legend">
        {preview?<strong>{label(preview)}</strong>:<>
          <span><CircleDot/>Current</span><span><CircleCheck/>Complete</span><span><Circle/>Open</span>
        </>}
      </div>
    </div>
    <div ref={panel} id="map-levels" className="map-levels" role="region" tabIndex={-1} aria-labelledby="map-name">
      <div className="map-description">
        <h3 id="map-name"><span>{section.id}</span> {section.short}</h3>
        <small>{unitLevels.filter(l=>done.includes(l.id)).length} of {unitLevels.length} {unitLevels.length===1?'level':'levels'} complete</small>
        <button className="link map-back" onClick={()=>{
          chart.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({preventScroll:true})
          chart.current?.scrollIntoView({block:'start'})
        }}><ArrowUp/>Map</button>
      </div>
      <ol ref={rows} aria-labelledby="map-name">
        {unitLevels.map(level=>{
          const parts=proofsFor(level),solved=done.includes(level.id),partCount=parts.filter(completed).length
          return <li key={level.id}>
            <button data-map-level={level.id} data-done={solved} aria-current={active===level?'step':undefined}
              data-preview={preview===level} onClick={()=>open(level)}
              onPointerEnter={()=>setPreview(level)} onPointerLeave={()=>setPreview(undefined)}
              onFocus={()=>setPreview(level)} onBlur={()=>setPreview(undefined)}>
              <span className="map-number">{number(level)}</span>
              <span>{level.title}{parts.length>1&&<small>{partCount} of {parts.length} proofs complete</small>}</span>
              {solved?<CircleCheck aria-label="Complete"/>:partCount?<CircleDashed aria-label="In progress"/>:<ChevronRight aria-hidden="true"/>}
            </button>
          </li>
        })}
      </ol>
    </div>
  </div>
}
