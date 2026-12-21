import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import type { Result } from './types'

export async function checkCode(code: string, symbol: string, signal: AbortSignal): Promise<Result> {
  let response: Response
  try {
    response = await fetch('/api/check', {method: 'POST', signal: AbortSignal.any([signal, AbortSignal.timeout(57000)]),
      body: JSON.stringify({code, symbol}), headers: {'Content-Type':'application/json'}})
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') throw Error('Lean timed out. Please retry.')
    throw Error('Cannot reach Lean. Check the local server and try again.')
  }
  const data = await response.json()
  if (!response.ok) throw Error(data.error || 'Could not check this proof.')
  return data
}

type Job = {code: string, ticket: number, data?: Result, error?: string}
export function useProof(code:string,ticket:number,instant:boolean,onLeave?:(data:Result)=>void) {
  const [job,setJob]=useState<Job>()
  const leaving=useRef(false)
  useLayoutEffect(()=>{
    leaving.current=false
    return ()=>{leaving.current=true}
  },[])
  useEffect(()=>{
    const controller=new AbortController()
    let started=false
    const check=async()=>{
      started=true
      try {
        const data=await checkCode(code,'',controller.signal)
        if(controller.signal.aborted)return
        if(leaving.current)onLeave?.(data)
        else setJob({code,ticket,data})
      } catch(e) {
        if(!controller.signal.aborted&&!leaving.current)setJob({code,ticket,error:(e as Error).message})
      }
    }
    const timer=setTimeout(check,instant?0:410)
    return ()=>{
      clearTimeout(timer)
      // Flush only the final edited exercise when switching workspaces.
      // Superseded edits in this workspace must still cancel their requests.
      if(leaving.current&&ticket>0&&onLeave){
        if(!started)void check()
      }else controller.abort()
    }
  },[code,ticket,instant])
  return job?.code===code&&job.ticket===ticket?job:undefined
}
