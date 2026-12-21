import {useCallback,useEffect,useRef,useState} from 'react'
import {levels} from './course/levels'
import {proofsFor,type Practice} from './course/practice'
import {load,save} from './storage'
import type {ScoreBook} from './score'

const scoreKey=(id:string)=>'level-score/'+id
const storagePrefix='lean-for-all.v1.'
function storedScore():ScoreBook {
  const book:ScoreBook=Object.fromEntries(load<string[]>('complete',[]).map(id=>[id,{activeMs:null}]))
  for(const {id} of levels){
    const activeMs=load(scoreKey(id),-1)
    if(activeMs>=0)book[id]={activeMs}
  }
  return book
}

const partKey=(p:Practice)=>'proof-complete/'+p.key
const partTimeKey=(p:Practice)=>'proof-time/'+p.key
const multiple=levels.filter(l=>proofsFor(l).length>1).flatMap(proofsFor)
const storedParts=()=>new Set(multiple.filter(p=>load(partKey(p),false)).map(p=>p.key))

export function useCourseScore() {
  const [parts,setParts]=useState(storedParts)
  const progress=useRef(parts)
  const syncParts=useCallback((verified?:Practice)=>{
    const combined=new Set([...progress.current,...storedParts()])
    if(verified)combined.add(verified.key)
    progress.current=combined
    setParts(combined)
    return combined
  },[])
  const [book,setBook]=useState(storedScore)
  const current=useRef(book)
  const sync=useCallback(()=>{
    const saved=storedScore()
    const next={...saved,...current.current}
    for(const [id,score] of Object.entries(saved)){
      if(score.activeMs!==null)next[id]=score
    }
    current.current=next
    setBook(next)
    return next
  },[])
  useEffect(()=>{
    const update=(e:StorageEvent)=>{
      if(e.key?.startsWith(storagePrefix+'proof-complete/'))syncParts()
      if(e.key?.startsWith(storagePrefix+'level-score/')||e.key===storagePrefix+'complete')sync()
    }
    window.addEventListener('storage',update)
    return ()=>window.removeEventListener('storage',update)
  },[sync,syncParts])
  const award=useCallback((proof:Practice,activeMs:number)=>{
    const {id}=proof
    const required=proofsFor(proof)
    const record=()=>{
      const next=sync()
      if(Object.hasOwn(next,id))return
      let time=Math.max(0,Math.floor(activeMs))
      if(required.length>1){
        // Responses can arrive out of order. Each proof records the shared
        // level clock at submission, once. A recheck must not add time.
        if(!load(partKey(proof),false)){
          save(partTimeKey(proof),time)
          save(partKey(proof),true)
        }
        const finished=syncParts(proof)
        if(!required.every(p=>finished.has(p.key)))return
        time=Math.max(...required.map(p=>load(partTimeKey(p),p===proof?time:0)))
      }
      current.current={...next,[id]:{activeMs:time}}
      // Separate keys preserve completed levels even if tabs write concurrently.
      save(scoreKey(id),time)
      save('complete',Object.keys(sync()))
    }
    if(navigator.locks) void navigator.locks.request('lean-for-all.level-credit',record).catch(record)
    else record()
  },[sync,syncParts])
  const completed=(proof:Practice)=>Object.hasOwn(book,proof.id)||parts.has(proof.key)
  return {book,award,completed}
}

export function useLevelClock(id:string|undefined,paused:boolean) {
  const key=id?'level-time/'+id:''
  const [initial]=useState(()=>key?load(key,0):0)
  const counted=useRef(initial)
  const started=useRef<number|undefined>(undefined)
  const read=useCallback(()=>key?Math.max(load(key,0),Math.floor(counted.current+
    (started.current===undefined?0:Math.max(0,performance.now()-started.current)))):0,[key])
  useEffect(()=>{
    if(!key||paused)return
    const stop=()=>{
      counted.current=read()
      started.current=undefined
      save(key,counted.current)
    }
    const visible=()=>{
      if(document.visibilityState==='visible'){
        if(started.current===undefined){
          counted.current=Math.max(counted.current,load(key,0))
          started.current=performance.now()
        }
      }
      else stop()
    }
    visible()
    const period=window.setInterval(()=>{if(started.current!==undefined)save(key,read())},5000)
    document.addEventListener('visibilitychange',visible)
    window.addEventListener('pagehide',stop)
    window.addEventListener('pageshow',visible)
    return ()=>{
      stop()
      clearInterval(period)
      document.removeEventListener('visibilitychange',visible)
      window.removeEventListener('pagehide',stop)
      window.removeEventListener('pageshow',visible)
    }
  },[key,paused,read])
  return read
}
