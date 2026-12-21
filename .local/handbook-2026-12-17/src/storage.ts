import {useState} from 'react'
import {isPrelude} from './course/nng'
import {lessons} from './course/lessons'
import {levelById} from './course/levels'
import {proofsFor} from './course/practice'
import {prefix as key,resetKey,restart} from './resetProgress'
const isLesson=(id:unknown)=>lessons.some(l=>l.id===id)
function valid(name:string, value:unknown, fallback:unknown) {
  if(value===null||typeof value!==typeof fallback)return false
  if(name.startsWith('syntax/'))return value==='seen'||value==='skipped'
  if(name==='font')return [13,14,15,16,18,20].some(n=>value===n)
  if(name==='editorHeight')return Number.isInteger(value)&&(value===0||Number(value)>=130&&Number(value)<=680)
  if(name==='editorShare')return Number.isInteger(value)&&Number(value)>=36&&Number(value)<=64
  if(name==='handbookWidth')return Number.isInteger(value)&&Number(value)>=248&&Number(value)<=480
  if(name==='complete')return Array.isArray(value)&&value.every(id=>levelById(id))&&new Set(value).size===value.length
  if(name.startsWith('level-time/')||name.startsWith('level-score/')||name.startsWith('proof-time/'))
    return Number.isSafeInteger(value)&&Number(value)>=0
  if(name==='location') {
    const loc=value as Record<string,unknown>
    if(typeof loc.id==='string'&&isPrelude(loc.id)){
      const n=loc.snippet??1
      return loc.proof===undefined&&Number.isInteger(n)&&levelById(loc.id+'/'+n)?.kind==='nng'&&
        (loc.mode==='Example'||loc.mode==='Exercise'||loc.mode==='Textbook'&&typeof loc.excerpt==='string')
    }
    if(loc.proof!==undefined){
      const level=levelById(loc.id+'/'+loc.snippet)
      if(loc.mode!=='Textbook level'||!level||!Number.isInteger(loc.proof)||!proofsFor(level)[Number(loc.proof)])return false
    }
    return isLesson(loc.id)&&(loc.mode==='Example'||loc.mode==='Exercise'||
      (loc.mode==='Textbook level'&&Number.isInteger(loc.snippet)&&Boolean(levelById(loc.id+'/'+loc.snippet)))||
      (loc.mode==='Textbook'&&Number.isInteger(loc.snippet)&&typeof loc.excerpt==='string'))
  }
  return true
}
const live = new Map<string,unknown>()
// Pin each open tab to the reset it loaded. A late proof or pagehide
// timer from the old course must not write into the new one.
const generation=(()=>{
  try{return localStorage.getItem(resetKey)}catch{return undefined}
})()
function refreshIfReset(){
  if(live.size)return // Keep unsaved edits on screen for copying.
  try{
    if(generation!==localStorage.getItem(resetKey))window.location.reload()
  }catch{ /* Storage can be disabled. Keep the in-memory session. */ }
}
window.addEventListener('storage',event=>{if(event.key===resetKey)refreshIfReset()})
window.addEventListener('pageshow',refreshIfReset)

export async function resetProgress(){
  const run=()=>{
    if(live.size||generation===undefined)throw Error('Unsaved edits')
    restart(localStorage,generation)
    window.location.reload()
  }
  if(navigator.locks)await navigator.locks.request('lean-for-all.level-credit',run)
  else run()
}

export function load<T>(name: string, fallback: T): T {
  const pending=live.get(name)
  if(pending!==undefined&&valid(name,pending,fallback))return pending as T
  try {
    const raw = localStorage.getItem(key + name)
    if(raw===null)return fallback
    const value:unknown=JSON.parse(raw)
    return valid(name,value,fallback)?value as T:fallback
  } catch { return fallback }
}

export function save(name: string, value: unknown) {
  try {
    if(generation!==localStorage.getItem(resetKey)){
      // Drop obsolete clock and award callbacks. A typed draft, however,
      // must stay available for copying just like a failed disk write.
      if(name==='complete'||/^(?:level-time|level-score|proof-time|proof-complete)\//.test(name))return
      throw Error('Stale course')
    }
    localStorage.setItem(key + name, JSON.stringify(value))
    live.delete(name)
  } catch {
    // Cache only writes that failed. A successful draft may be superseded by another tab.
    live.set(name,value)
    window.dispatchEvent(new Event('draft-storage-error'))
  }
}
export const draft = (id: string, original: string) => load(id,original)
export function useSetting<T>(name: string, fallback: T): [T, (next:T)=>void] {
  const [value,setValue] = useState(() => load(name, fallback))
  return [value, next => { save(name, next); setValue(next) }]
}
