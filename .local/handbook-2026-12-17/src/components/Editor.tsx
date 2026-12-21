import {useLayoutEffect, useRef, type RefObject} from 'react'
import {EditorState, StateEffect, StateField, type Range} from '@codemirror/state'
import {Decoration, EditorView, keymap, lineNumbers, type DecorationSet} from '@codemirror/view'
import {defaultKeymap, history, historyKeymap, indentWithTab} from '@codemirror/commands'
import {HighlightStyle, StreamLanguage, syntaxHighlighting} from '@codemirror/language'
import {tags} from '@lezer/highlight'
import type {Diagnostic, EditorApi, Span, Term, Hypothesis} from '../types'
import type {HandbookItem} from '../course/handbook'
import type {NngResources} from '../course/nngResources'
import type {Practice} from '../course/practice'
import {leanInput} from './leanInput'

const keyword = new Set('theorem lemma example def abbrev by have let show from fun variable namespace end open case generalizing if then else do match with at in where suffices'.split(' '))
const tactics = new Set('constructor exact apply intro rintro intros cases rcases induction obtain simp simp_add simpa dsimp simp_all only rfl rw rewrite use ring linarith nlinarith norm_num decide tauto have change assumption trivial ext left right refine calc contradiction split by_cases by_contra push_neg exact_mod_cast positivity'.split(' '))
const lean = StreamLanguage.define({
  startState() { return {depth:0} },
  token(stream, state) {
    if (!state.depth && stream.match('--')) { stream.skipToEnd(); return 'comment' }
    if (state.depth || stream.match('/-',false)) {
      do {
        if (stream.match('/-')) state.depth++
        else if (stream.match('-/')) state.depth--
        else stream.next()
      } while (state.depth && !stream.eol())
      return 'comment'
    }
    if (stream.eatSpace()) return null
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return 'string'
    if (stream.match(/^\d+/)) return 'number'
    const match = stream.match(/^#?[\p{L}_][\p{L}\p{N}\p{M}_'!?]*/u)
    if (match && typeof match !== 'boolean') {
      const word=match[0]
      if (word==='sorry'||word==='admit') return 'invalid'
      if (keyword.has(word) || word.startsWith('#')) return 'keyword'
      if (tactics.has(word)) return 'special'
      if (/^([A-Z]|ℕ|ℝ|ℤ|ℚ)/.test(word)) return 'typeName'
      return 'variableName'
    }
    if (stream.match(/^(?:[:]=|[∀↔∃∧∨→←↦¬≤≥∈×=<>+*^⁻¹])/)) return 'operator'
    stream.next()
    return null
  },
  tokenTable: {special:tags.function(tags.keyword)}
})
const colors = HighlightStyle.define([
  {tag:tags.keyword, color:'var(--syntax-keyword)',fontWeight:'500'},
  {tag:tags.function(tags.keyword),color:'var(--syntax-tactic)',fontWeight:'500'},
  {tag:tags.typeName,color:'var(--syntax-type)'},
  {tag:tags.operator,color:'var(--syntax-keyword)'},
  {tag:[tags.string,tags.number],color:'var(--syntax-number)'},
  {tag:tags.comment,color:'var(--muted)',fontStyle:'italic'},
  {tag:tags.invalid,color:'var(--warn)',textDecoration:'underline dotted'}
])
const replaceMarks = StateEffect.define<DecorationSet>()
const marks = StateField.define<DecorationSet>({
  create:()=> Decoration.none,
  update: (old,tr) => tr.effects.find(e=>e.is(replaceMarks))?.value ?? (tr.docChanged?Decoration.none:old),
  provide:f=>EditorView.decorations.from(f),
})
const shortcuts: Record<string,string> = {
  'and':'∧','/\\':'∧','or':'∨','\\/':'∨','to':'→','r':'→','->':'→','l':'←','<-':'←','mapsto':'↦',
  'iff':'↔','<>':'⟨⟩','langle':'⟨','rangle':'⟩','<':'⟨','>':'⟩','not':'¬','neg':'¬','le':'≤','<=':'≤',
  'ge':'≥','>=':'≥','ne':'≠','!=':'≠','forall':'∀','all':'∀','exists':'∃','ex':'∃',
  'R':'ℝ','N':'ℕ','Z':'ℤ','Q':'ℚ','a':'α','b':'β','eps':'ε','e':'ε','in':'∈','cdot':'·','.':'·',
}
function expand(view:EditorView, space:boolean) {
  const {head,empty} = view.state.selection.main
  if (!empty) return false
  const before = view.state.sliceDoc(Math.max(0,head-12),head)
  const s = Object.keys(shortcuts).find(k => before.endsWith('\\'+k))
  if (!s) return false
  const from = head - s.length - 1
  const insert = shortcuts[s]+(space?' ':'')
  view.dispatch({changes:{from,to:head,insert},selection:{anchor:from+insert.length}})
  return true
}
interface Props {
  completion:boolean, items:HandbookItem[], nng?:NngResources, proof?:Practice, locals?:Hypothesis[], region?:string,
  initial:string, api:RefObject<EditorApi|null>, onEdit:(s:string,anchor:number)=>void, tutorialInput?:boolean,
  onSelect:(pos:number,click:boolean)=>void, onRun:()=>void,
  span?:Span, issues:Diagnostic[], terms?:Term[], name:string, startAt?:number
}
export default function Editor(props:Props) {
  const dom=useRef<HTMLDivElement>(null)
  const editor=useRef<EditorView|null>(null)
  const latest=useRef(props)
  latest.current=props
  useLayoutEffect(()=>{
    let navigating=false
    const view = new EditorView({
      parent:dom.current!,
      state:EditorState.create({doc:props.initial,extensions:[
        lean, syntaxHighlighting(colors), lineNumbers(), history(), marks,
        EditorView.lineWrapping, EditorState.tabSize.of(2),
        EditorView.contentAttributes.of({'aria-label':'Lean code',spellcheck:'false','aria-multiline':'true'}),
        leanInput(()=>latest.current,dom.current!.closest('dialog')??document.body),
        keymap.of([
          {key:'Mod-Enter', run:()=>{latest.current.onRun();return true}},
          {key:'Ctrl-Enter', run:()=>{latest.current.onRun();return true}},
          {key:'Space',run:v=>expand(v,true)},
          {key:'Tab',run:v=>expand(v,false)},
          // In a tutorial Escape dismisses suggestions first, then the
          // dialog even if the placeholder is selected. Tab leaves the editor.
          ...(props.tutorialInput?defaultKeymap.filter(binding=>binding.key!=='Escape'):[indentWithTab,...defaultKeymap]),
          ...historyKeymap,
        ]),
        EditorView.updateListener.of(u=>{
          if(u.docChanged) {
            const replaced=u.startState.selection.main.to-u.startState.selection.main.from===u.startState.doc.length
            const anchor=replaced?0:u.state.selection.main.head
            latest.current.onEdit(u.state.doc.toString(),anchor)
          }
          else if(u.selectionSet && !navigating && u.transactions.some(t=>t.isUserEvent('select.keyboard'))) {
            latest.current.onSelect(u.state.selection.main.head,false)
          }
        }),
        EditorView.domEventHandlers({click:(e, v)=>{
          const pos = v.posAtCoords({x:e.clientX,y:e.clientY})
          if (pos!==null) latest.current.onSelect(pos,true)
          return false
        }})
      ]})
    })
    editor.current = view
    const start=props.startAt
    if(start!==undefined&&start>0) {
      // Reveal the excerpt inside CodeMirror. Scrolling the ancestor page
      // would hide the proof picker and put the statement under the header.
      view.requestMeasure({
        read:v=>v.lineBlockAt(start).top+v.documentPadding.top,
        write:(top,v)=>{v.scrollDOM.scrollTop=Math.max(0,top-12)}
      })
    }
    props.api.current={
      select({from,to}) {
        if (from>view.state.doc.length) return
        navigating=true
        view.dispatch({selection:{anchor:from,head:Math.min(to,view.state.doc.length)},scrollIntoView:true})
        navigating=false
      },
      focus(){view.focus()}
    }
    return ()=>{view.destroy();editor.current=null;props.api.current=null}
  },[props.name])
  useLayoutEffect(()=>{
    const view=editor.current
    if(!view) return
    const ranges: Range<Decoration>[]=[]
    const {doc}=view.state
    const span=props.span
    if(span && span.from<=doc.length) {
      ranges.push(Decoration.line({class:'cm-proof-line'}).range(doc.lineAt(span.from).from))
      if(span.to>span.from && span.to<=doc.length)
        ranges.push(Decoration.mark({class:'cm-proof-token'}).range(span.from,span.to))
    }
    const names=new Set<number>()
    for(const t of props.terms??[]) {
      if(!t.symbol || !t.proof || names.has(t.from) || t.to>doc.length)continue
      const display=doc.sliceString(t.from,t.to)
      // A term may be an entire application. Only mark a name that Lean
      // associated with exactly this range, preserving nested term clicks.
      if(display!==t.symbol&&!t.symbol.endsWith('.'+display))continue
      names.add(t.from)
      ranges.push(Decoration.mark({class:'cm-reference',attributes:{title:'Explore '+t.symbol}}).range(t.from,t.to))
    }
    for (const issue of props.issues) {
      if(issue.severity!=='error'||issue.from>doc.length) continue
      const line = doc.lineAt(issue.from)
      ranges.push(Decoration.line({class:'cm-error-line'}).range(line.from))
      const end = Math.min(doc.length, Math.max(issue.from+1,issue.to))
      if (end>issue.from) ranges.push(Decoration.mark({class:'cm-error-token',attributes:{title:issue.text}}).range(issue.from,end))
    }
    view.dispatch({effects:replaceMarks.of(Decoration.set(ranges,true))})
  },[props.span,props.issues,props.name,props.terms])
  return <div ref={dom} id={props.region??'proof-editor-region'} className="code-host"/>
}
