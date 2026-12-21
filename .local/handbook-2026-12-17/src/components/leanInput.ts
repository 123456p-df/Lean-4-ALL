import {StateField,StateEffect,type EditorState} from '@codemirror/state'
import {EditorView,keymap,showTooltip,tooltips} from '@codemirror/view'
import {isolateHistory} from '@codemirror/commands'
import {syntaxTree} from '@codemirror/language'
import {library,statement,topics,type HandbookItem} from '../course/handbook'
import {restrictedWord} from '../course/practiceRules'
import {nngTopics,type NngResources} from '../course/nngResources'
import type {Practice} from '../course/practice'
import type {Hypothesis} from '../types'

type Entry={name:string,detail:string,kind:string}
type Menu={from:number,to:number,rows:Entry[],index:number}
type Options={completion:boolean,locals?:Hypothesis[],items:HandbookItem[],nng?:NngResources,proof?:Practice,tutorialInput?:boolean}
const trigger=StateEffect.define<'open'|'close'|number>()
const words='example theorem lemma def variable namespace end by fun show from let if then else with where obtain refine assumption trivial intros induction cases simp_all exact_mod_cast positivity ext split rewrite only using at'.split(' ')

function candidates({proof,items,nng}:Options,qualified:boolean){
  const names=new Map<string,Entry>()
  function add(name:string,detail:string,kind:string){
    if(!names.has(name)&&!restrictedWord(proof,name))names.set(name,{name,detail,kind})
  }
  for(const d of items)add(d.name,statement(d),'This proof')
  for(const topic of nng?nngTopics:topics){
    const name=topic.label.split(' ')[0]
    if(!/^[a-zA-Z][\w.]*$/.test(name))continue
    const noCredit=proof?.kind==='nng'&&['simp_add','tauto'].includes(name)&&restrictedWord(proof,name)
    if(noCredit&&!names.has(name))names.set(name,{name,detail:topic.summary,kind:'No credit'})
    else add(name,topic.summary,'Syntax')
  }
  for(const name of words)if(!nng||!['simp_all','exact_mod_cast','positivity','ext'].includes(name))add(name,'Lean keyword or tactic','Syntax')
  if(nng){
    for(const d of nng.items){
      for(const name of nng.names(d))if(qualified||!name.includes('.')||name===d.name){
        const earned=nng.earned.includes(d)
        add(name,statement(d),earned?'Proved in NNG':'Given rule')
      }
    }
  }else for(const d of library(items))add(d.name,statement(d),'Theorem')
  return [...names.values()]
}

// Square brackets also work with suggestions disabled, including when a
// selection is wrapped or an input method inserts the opening character.
function pair(view:EditorView,character:string){
  const {from,to,empty}=view.state.selection.main
  if(view.composing||view.state.readOnly||view.state.selection.ranges.length!==1)return false
  if(character==='['){
    view.dispatch({changes:{from,to,insert:'['+view.state.sliceDoc(from,to)+']'},
      selection:{anchor:from+1,head:to+1},userEvent:'input.type',annotations:isolateHistory.of('full')})
  }else if(empty&&view.state.sliceDoc(from,from+1)===']'){
    if(character===']')view.dispatch({selection:{anchor:from+1},userEvent:'select.keyboard'})
    else if(from&&view.state.sliceDoc(from-1,from)==='[')view.dispatch({
      changes:{from:from-1,to:from+1},selection:{anchor:from-1},userEvent:'delete.backward',annotations:isolateHistory.of('full')})
    else return false
  }else return false
  return true
}

let sequence=0
export function leanInput(get:()=>Options,parent:HTMLElement) {
  const id='lean-options-'+(++sequence)
  let cached:{options:Options,qualified:boolean,rows:Entry[]}|undefined
  function suggest(state:EditorState,manual:boolean):Menu|null{
    const {head,empty}=state.selection.main
    const now=get()
    const {completion,locals,nng,items,proof}=now
    // A beginner typing "intro e" must be able to press Enter without
    // inserting "exact". Tutorials offer explicit completion on Ctrl+Space.
    if(!completion||!empty||(!manual&&now.tutorialInput))return null
    const token=syntaxTree(state).resolveInner(head,-1)
    if(/comment|string/i.test(token.name))return null
    const before=state.sliceDoc(state.doc.lineAt(head).from,head)
    const prefix=before.match(/[\p{L}_][\p{L}\p{N}\p{M}._'!?]*$/u)?.[0]??''
    const from=head-prefix.length
    if(from&&state.sliceDoc(from-1,from)==='\\'||(!manual&&!prefix))return null
    const to=head+(state.sliceDoc(head).match(/^[\p{L}\p{N}\p{M}_'!?]+/u)?.[0].length??0)
    const local=(locals??[]).map(h=>({name:h.name,detail:h.type.lean,kind:h.isProp?'Hypothesis':'Variable'}))
    const qualified=prefix.includes('.')
    if(!cached||cached.qualified!==qualified||cached.options.items!==items||cached.options.nng!==nng||cached.options.proof!==proof)
      cached={options:now,qualified,rows:candidates(now,qualified)}
    const options=[...local,...cached.rows].filter(o=>o.name.toLowerCase().startsWith(prefix.toLowerCase()))
    if(!manual&&(to!==head||options.some(o=>o.name===prefix)))return null
    const rows=options.filter((o,i)=>options.findIndex(x=>x.name===o.name)===i).slice(0,16)
    return rows.length?{from,to,rows,index:0}:null
  }
  const field=StateField.define<Menu|null>({
    create:()=>null,
    update(old,tr){
      const event=tr.effects.find(e=>e.is(trigger))?.value
      if(event==='close')return null
      if(event==='open')return suggest(tr.state,true)
      if(typeof event==='number'&&old)return {...old,index:(old.index+event+old.rows.length)%old.rows.length}
      if(tr.docChanged){
        if(tr.isUserEvent('input.type')&&!tr.isUserEvent('input.type.compose')||
          (old&&tr.isUserEvent('delete.backward')))return suggest(tr.state,false)
        return null
      }
      return tr.selection?null:old
    }
  })
  function accept(view:EditorView,index?:number){
    const menu=view.state.field(field)
    if(!menu||view.composing)return false
    const {from,to}=menu,insert=menu.rows[index??menu.index].name
    view.dispatch({changes:{from,to,insert},selection:{anchor:from+insert.length},
      effects:trigger.of('close'),annotations:isolateHistory.of('full'),userEvent:'input.complete',scrollIntoView:true})
    return true
  }
  function change(action:'open'|'close'|number) {
    return (view:EditorView)=>{
      if(view.composing||!get().completion||action!=='open'&&!view.state.field(field))return false
      view.dispatch({effects:trigger.of(action)})
      return true
    }
  }
  return [
    field,tooltips({parent,tooltipSpace:get().tutorialInput?()=>parent.getBoundingClientRect():undefined}),
    EditorView.inputHandler.of((view,from,to,text)=>{
      const range=view.state.selection.main
      return (text==='['||text===']')&&range.from===from&&range.to===to&&pair(view,text)
    }),
    EditorView.focusChangeEffect.of((_,focused)=>focused?null:trigger.of('close')),
    EditorView.contentAttributes.compute([field],(state):Record<string,string>=>{
      const menu=state.field(field)
      return menu?{'aria-autocomplete':'list','aria-controls':id,'aria-activedescendant':id+'-'+menu.index}:{}
    }),
    showTooltip.from(field,menu=>menu&&{
      pos:menu.from,above:get().tutorialInput,create(view){
        const dom=document.createElement('div')
        dom.className='lean-suggestions'
        dom.id=id
        dom.setAttribute('role','listbox')
        dom.setAttribute('aria-label','Lean completions')
        for(const [i,item] of menu.rows.entries()){
          const row=document.createElement('div')
          row.id=id+'-'+i
          row.dataset.completion=item.name
          row.setAttribute('role','option')
          row.setAttribute('aria-selected',String(i===menu.index))
          const label=document.createElement('code'),kind=document.createElement('small'),detail=document.createElement('span')
          label.textContent=item.name
          kind.textContent=item.kind
          detail.textContent=item.detail
          row.title=item.detail
          row.append(label,kind,detail)
          row.onmousedown=e=>e.preventDefault()
          row.onclick=()=>accept(view,i)
          dom.append(row)
        }
        return {dom,mount(){
          const current=dom.children[menu.index] as HTMLElement
          dom.scrollTop=Math.max(0,current.offsetTop+current.offsetHeight-dom.clientHeight)
        }}
      }
    }),
    keymap.of([
      {key:'Ctrl-Space',run:change('open')},
      {key:'ArrowDown',run:change(1)},{key:'ArrowUp',run:change(-1)},
      {key:'Escape',run:change('close'),stopPropagation:true},
      {key:'Tab',run:accept},{key:'Enter',run:accept},
      {key:'[',run:v=>pair(v,'[')},{key:']',run:v=>pair(v,']')},{key:'Backspace',run:v=>pair(v,'Backspace')}
    ])
  ]
}
