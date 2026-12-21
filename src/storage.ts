import {useState} from 'react'
import {lessons} from './course/lessons'
const key = 'lean-for-all.v1.'
const isLesson=(id:unknown)=>lessons.some(l=>l.id===id)
function valid(name:string, value:unknown, fallback:unknown) {
  if(value===null||typeof value!==typeof fallback)return false
  if(name==='font')return [13,14,15,16,18,20].some(n=>value===n)
  if(name==='complete')return Array.isArray(value)&&value.every(isLesson)&&new Set(value).size===value.length
  if(name==='location') {
    const loc=value as Record<string,unknown>
    return isLesson(loc.id)&&(loc.mode==='Example'||loc.mode==='Exercise'||
      (loc.mode==='Textbook'&&Number.isInteger(loc.snippet)&&typeof loc.excerpt==='string'))
  }
  return true
}
export function load<T>(name: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key + name)
    if(raw===null)return fallback
    const value:unknown=JSON.parse(raw)
    return valid(name,value,fallback)?value as T:fallback
  } catch { return fallback }
}

const live = new Map<string,unknown>()
export function save(name: string, value: unknown) {
  live.set(name,value)
  try { localStorage.setItem(key + name, JSON.stringify(value)) }
  catch { window.dispatchEvent(new Event('draft-storage-error')) }
}
export const draft = (id: string, original: string) => live.get(id) as string ?? load(id,original)
export function useSetting<T>(name: string, fallback: T): [T, (next:T)=>void] {
  const [value,setValue] = useState(() => load(name, fallback))
  return [value, next => { save(name, next); setValue(next) }]
}
