import {bookData} from './book-levels.generated.ts'
import {nngLevels,type NngLevel} from './nng.ts'
import {exercise, milLessons} from './lessons.ts'
import type {Result} from '../types'

export const excerptMarker='-- Textbook excerpt\n'
export type TextbookLevel = (typeof bookData)[number] & {kind:'textbook'}
type GuidedLevel = {kind:'guided', id:string, section:string, title:string, holes:1, starter:string, answer:string}
export type Level = TextbookLevel | GuidedLevel | NngLevel

export const textbookLevels:TextbookLevel[]=bookData.map(item=>({...item,kind:'textbook'}))
export const milLevels:Level[]=milLessons.flatMap(l=>[
  {kind:'guided',id:l.id,section:l.id,title:'Guided practice',holes:1,starter:exercise(l),answer:l.starter+'\n  '+l.solution},
  ...textbookLevels.filter(item=>item.section===l.id)
])
export const levels:Level[]=[...nngLevels,...milLevels]
export function levelOrdinal(level:Level) {
  const group=level.kind==='nng'?nngLevels:milLevels
  return {number:group.findIndex(l=>l.id===level.id)+1,total:group.length}
}
export const levelById = (id:unknown) => levels.find(l=>l.id===id)
export const sectionLabel = (id:string) => {
  const [chapter,section]=id.split('.')
  return 'C'+chapter.padStart(2,'0')+' S'+section.padStart(2,'0')
}

export function preservedStatements(level:TextbookLevel,code:string,data?:Result) {
  const end=level.starter.indexOf(excerptMarker)+excerptMarker.length
  if(!code.startsWith(level.starter.slice(0,end)))return false
  if(!data || data.status==='error')return true
  let wanted=0
  for(const statement of data.statements){
    if(statement.from>=end && statement.statement.lean===level.statements[wanted])wanted++
  }
  return wanted===level.statements.length
}
