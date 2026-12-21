import {flushSync} from 'react-dom'

let pending:ViewTransition|undefined
let requested:boolean|undefined

// Snapshot both palettes together. A rapid second press may arrive before
// the first snapshot has even run its update callback.
export function revealTheme(button:HTMLButtonElement,dark:boolean,reduce:boolean,setDark:(dark:boolean)=>void) {
  const root=document.documentElement
  const next=!(requested??dark)
  pending?.skipTransition()
  pending=undefined
  requested=undefined
  const change=()=>flushSync(()=>setDark(next))
  if(!document.startViewTransition||reduce||matchMedia('(prefers-reduced-motion: reduce)').matches){
    root.removeAttribute('data-theme-switch')
    change()
    return
  }
  const rect=button.getBoundingClientRect()
  const x=rect.left+rect.width/2, y=rect.top+rect.height/2
  const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))
  root.style.setProperty('--theme-center',x+'px '+y+'px')
  root.style.setProperty('--theme-radius',radius+'px')
  root.dataset.themeSwitch='active'
  requested=next
  const transition=document.startViewTransition(()=>{if(pending===transition)change()})
  pending=transition
  void transition.ready.catch(()=>{}) // Superseded transitions skip their animation.
  const finish=()=>{
    if(pending!==transition)return
    pending=undefined
    requested=undefined
    root.removeAttribute('data-theme-switch')
    root.style.removeProperty('--theme-center')
    root.style.removeProperty('--theme-radius')
  }
  void transition.finished.then(finish,finish)
}
