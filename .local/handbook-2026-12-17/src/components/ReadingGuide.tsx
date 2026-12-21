import {useLayoutEffect, useRef} from 'react'

// The gutter provides a clear vertical track. When a sibling is in the way,
// cross above or below its row, turning into the goal in the last gap.
function guidePath(root:HTMLElement, stage:Element, editor:Element) {
  const node=stage.querySelector('.branch.selected:not(.future) .tree-node')
  const token=editor.querySelector('.cm-proof-line .cm-proof-token')?.getClientRects()[0]
  if (!node || !token || !token.height) return ''
  const view=editor.getBoundingClientRect(), plane=stage.getBoundingClientRect()
  const goal=node.getBoundingClientRect()
  if(view.right>=plane.left || token.top<Math.max(0,view.top) ||
     token.bottom>Math.min(innerHeight,view.bottom) || goal.left<plane.left+5 || goal.right>plane.right ||
     goal.top<Math.max(0,plane.top) || goal.bottom>Math.min(innerHeight,plane.bottom))return ''
  const origin=root.getBoundingClientRect()
  const y0=token.top+token.height/2, y1=goal.top+goal.height/2
  const gap=(view.right+plane.left)/2
  const obstacles=[...stage.querySelectorAll('.tree-node,.edge-label,.terminal,.fold,.zoom-tools,.plot-tools')]
    .filter(item=>item!==node).map(item=>item.getBoundingClientRect())
    .filter(r=>r.right>plane.left && r.left<goal.left+4)
  const sameRow=obstacles.filter(r=>r.top<y1+4 && r.bottom>y1-4)
  if(sameRow.some(r=>r.right>=goal.left-12))return ''
  const x=(value:number)=>value-origin.left, y=(value:number)=>value-origin.top
  function bend(left:number,at:number,right:number,from:number,to:number) {
    const radius=Math.min(9,Math.abs(to-from)/2,at-left,right-at)
    const dy=Math.sign(to-from)*radius
    return `H${x(at-radius)} Q${x(at)} ${y(from)} ${x(at)} ${y(from+dy)} V${y(to-dy)} Q${x(at)} ${y(to)} ${x(at+radius)} ${y(to)} H${x(right)}`
  }
  const start=`M${x(view.right)} ${y(y0)}`
  if(!sameRow.length) return start+bend(view.right,gap,goal.left,y0,y1)
  const turn=(Math.max(...sameRow.map(r=>r.right))+goal.left)/2
  const margin=Math.max(6,Math.min(16,goal.height*.26))
  const route=[goal.top-margin,goal.bottom+margin].find(row=>
    row>plane.top+4&&row<plane.bottom-4&&!obstacles.some(r=>
      r.left<turn+4 && r.bottom>row-4 && r.top<row+4))
  if(route===undefined)return ''
  const middle=(gap+turn)/2
  return start+bend(view.right,gap,middle,y0,route)+bend(middle,turn,goal.left,route,y1)
}

export default function ReadingGuide(){
  const path=useRef<SVGPathElement>(null)
  useLayoutEffect(()=>{
    const line=path.current!
    const root=line.closest<HTMLElement>('.workspace')!
    const stage=root.querySelector('.tree-stage'),editor=root.querySelector('.cm-scroller')
    if(!stage||!editor)return
    let frame=0
    const draw=()=>{frame=0;line.setAttribute('d',guidePath(root,stage,editor))}
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)}
    // React moves the plane, CodeMirror virtualizes lines independently.
    const mutations=new MutationObserver(schedule)
    const resize=new ResizeObserver(schedule)
    for(const el of [stage,editor]){
      mutations.observe(el,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']})
      resize.observe(el)
    }
    resize.observe(root)
    editor.addEventListener('scroll',schedule)
    window.addEventListener('scroll',schedule)
    document.fonts.addEventListener('loadingdone',schedule)
    draw()
    return ()=>{
      mutations.disconnect()
      resize.disconnect()
      editor.removeEventListener('scroll',schedule)
      window.removeEventListener('scroll',schedule)
      document.fonts.removeEventListener('loadingdone',schedule)
      cancelAnimationFrame(frame)
    }
  },[])
  return <svg className="reading-guide" aria-hidden="true">
    <defs><marker id="guide-dot" markerWidth="8" markerHeight="8" refX="4" refY="4" markerUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.6" fill="var(--paper)" stroke="var(--purple)" strokeWidth="1.35"/>
    </marker></defs>
    <path ref={path} markerStart="url(#guide-dot)" markerEnd="url(#guide-dot)"/>
  </svg>
}
