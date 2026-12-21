import type {MathNode} from './types'

const atoms: Record<string, string> = {
  'ℕ': '\\mathbb{N}', 'ℝ': '\\mathbb{R}', 'ℤ':'\\mathbb{Z}', 'ℚ':'\\mathbb{Q}',
  'Prop':'\\mathrm{Prop}', 'False':'\\bot', 'True':'\\top', '∅':'\\varnothing',
  'ε':'\\varepsilon', 'α':'\\alpha', 'β':'\\beta', 'γ':'\\gamma', 'δ':'\\delta',
  'θ':'\\theta', 'φ':'\\varphi', 'π':'\\pi', 'λ':'\\lambda', 'σ':'\\sigma',
}
const ops: Record<string, [string,number]> = {
  implies:['\\implies', 2], arrow:['\\to',2], Iff:['\\iff',1], Or:['\\lor',3], And:['\\land',4],
  Eq:['=',5], Ne:['\\ne',5], 'LT.lt':['<',5], 'GT.gt':['>',5], 'GE.ge':['\\ge',5], 'LE.le':['\\le',5],
  'Dvd.dvd':['\\mid',5], 'Membership.mem':['\\in',5], 'HasSubset.Subset':['\\subseteq',5],
  'Set.Subset':['\\subseteq',5], 'Union.union':['\\cup',6], 'Inter.inter':['\\cap',6],
  'SDiff.sdiff':['\\setminus',6], 'HAdd.hAdd':['+',6], 'HSub.hSub':['-',6],
  'HMul.hMul':['\\cdot',7], 'HMod.hMod':['\\bmod',7], 'Function.comp':['\\circ',7],
}
function safe(s:string) {
  return s.replace(/[\\{}$&#%_^~]/g, c => ({'\\':'\\textbackslash{}','^':'\\textasciicircum{}','~':'\\textasciitilde{}'}[c] ?? '\\'+c))
}
function nameTex(s:string): string {
  if (Object.hasOwn(atoms,s)) return atoms[s]
  const generated = /^(.+?)✝([₀-₉]*)$/.exec(s)
  if (generated) return '{'+nameTex(generated[1]+generated[2])+'}^{\\dagger}'
  if (/^([a-zA-Z]|[0-9]+)'*$/.test(s)) return s
  const sub = /^(.+?)([₀-₉]+)$/.exec(s)
  if (sub) return nameTex(sub[1]) + '_{' + Array.from(sub[2]).map(c=>c.charCodeAt(0)-8320).join('') + '}'
  return '\\mathrm{\\text{' + safe(s) + '}}'
}

// Shorthand is a rendering of this specific epsilon–N shape. A same-named
// definition with a different relation keeps its generic application.
function isLimit(n:MathNode) {
  if (!n.name.endsWith('ConvergesTo') || n.args?.length !== 2) return false
  const epsilon = n.expanded?.tree
  const pos = epsilon?.args?.[1]
  const N = pos?.args?.[1]
  const idx = N?.args?.[1]
  const bound = idx?.args?.[1]
  const final = bound?.args?.[1]
  const delta = final?.args?.[0]?.args?.[0]
  return epsilon?.kind === 'forall' && epsilon.args?.[0].name === 'ℝ' &&
    pos?.name === 'implies' && pos.args?.[0].name === 'GT.gt' &&
    pos.args[0].args?.[0].name === epsilon.name && pos.args[0].args?.[1].name === '0' &&
    N?.kind === 'exists' && N.args?.[0].name === 'ℕ' &&
    idx?.kind === 'forall' && idx.args?.[0].name === 'ℕ' &&
    bound?.name === 'implies' && bound.args?.[0].name === 'GE.ge' &&
    bound.args[0].args?.[0].name === idx.name && bound.args[0].args?.[1].name === N.name &&
    final?.name === 'LT.lt' && final.args?.[1].name === epsilon.name &&
    final.args?.[0].name === 'abs' && delta?.name === 'HSub.hSub' &&
    JSON.stringify(delta.args?.[1]) === JSON.stringify(n.args[1]) &&
    ((n.args[0].kind === 'atom' && delta.args?.[0].kind === 'sequence' &&
      delta.args[0].name === n.args[0].name && delta.args[0].args?.[0].name === idx.name) ||
      (n.args[0].kind === 'lambda' && n.args[0].name === idx.name &&
        JSON.stringify(n.args[0].args?.[1]) === JSON.stringify(delta.args?.[0])))
}
const parens = (x:string) => '\\left(' + x + '\\right)'
function binder(n:MathNode,domain:string) {
  const rel = ['ℕ','ℝ','ℤ','ℚ'].includes(n.args![0].name) ? ' \\in ' : ' : '
  return (n.kind === 'forall' ? '\\forall ' : '\\exists ')+nameTex(n.name)+rel+domain+',\\; '
}

export function tex(n:MathNode, open = new Set<string>(), key = '0', parent = 0, interactive=false): string {
  if (open.has(key) && n.expanded) return tex(n.expanded.tree,open,key + '.e',parent,interactive)
  // Keys are generated from operand positions, never from Lean text.
  if (interactive && n.expanded) return '\\htmlData{concept='+key+'}{'+tex(n,open,key,parent)+'}'
  const args = n.args ?? []
  const arg = (i:number, p=0) => tex(args[i],open,key+'.'+i,p,interactive)
  const wrap = (s:string, prec:number) => parent > prec ? parens(s) : s
  if (n.kind === 'raw') return '\\texttt{' + safe(n.name) + '}'
  if (n.kind === 'atom') return nameTex(n.name)
  if (n.kind === 'sequence') return nameTex(n.name)+'_{'+arg(0)+'}'
  if (n.kind === 'forall' || n.kind === 'exists') {
    return wrap(binder(n,arg(0))+arg(1),0)
  }
  if (n.kind === 'lambda') return wrap(nameTex(n.name)+' \\mapsto '+arg(1),0)
  if (n.kind === 'op') {
    const entry = Object.hasOwn(ops,n.name) ? ops[n.name] : undefined
    if (entry) {
      const [op,p] = entry
      const right = n.name === 'implies' || n.name === 'arrow'
      return wrap(arg(0,p+Number(right || p===5))+' '+op+' '+arg(1,p+Number(!right)),p)
    }
    switch (n.name) {
      case 'HDiv.hDiv': return '\\frac{'+arg(0)+'}{'+arg(1)+'}'
      case 'HPow.hPow': return wrap('{'+arg(0,10)+'}^{'+arg(1)+'}',9)
      case 'Neg.neg': return wrap('-'+arg(0,8),8)
      case 'Inv.inv': return wrap('{'+arg(0,10)+'}^{-1}',9)
      case 'Not': return wrap('\\neg '+arg(0,8),8)
      case 'abs': return '\\left|'+arg(0)+'\\right|'
      case 'Set': return '\\mathcal{P}'+parens(arg(0))
      case 'Real.sqrt': return '\\sqrt{'+arg(0)+'}'
      case 'Real.exp': return 'e^{'+arg(0)+'}'
      case 'Real.log': return '\\log '+parens(arg(0))
      case 'Max.max': return '\\max'+parens(arg(0)+','+arg(1))
      case 'Min.min': return '\\min'+parens(arg(0)+','+arg(1))
      case 'Prod.mk': return parens(arg(0)+','+arg(1))
    }
  }
  if (isLimit(n)) {
    const seq = args[0].kind === 'lambda' ? tex(args[0].args![1],open,key+'.0.1') : arg(0)+'_{n}'
    return wrap(seq+' \\to '+arg(1),2)
  }
  if (n.kind==='call' && n.name==='setOf' && args.length===1 && args[0].kind==='lambda'){
    const [domain,condition]=args[0].args!
    return '\\left\\{'+nameTex(args[0].name)+' \\in '+tex(domain,open,key+'.0.0',0,interactive)+
      ' \\mid '+tex(condition,open,key+'.0.1',0,interactive)+'\\right\\}'
  }
  if (n.kind==='call' && n.name==='Set.image' && args.length===2)return arg(0,10)+parens(arg(1))
  if (n.kind==='call' && n.name==='Set.preimage' && args.length===2)return '{'+arg(0,10)+'}^{-1}'+parens(arg(1))
  if (n.kind==='call' && n.name==='Set.range' && args.length===1)return '\\operatorname{range}'+parens(arg(0))
  return nameTex(n.name) + (args.length ? parens(args.map((_,i)=>arg(i)).join(', ')) : '')
}

export function expansions(n:MathNode, key = '0'): {key:string,node:MathNode}[] {
  const current = n.expanded ? [{key,node:n},...expansions(n.expanded.tree,key+'.e')] : []
  return current.concat((n.args ?? []).flatMap((a,i)=>expansions(a,key+'.'+i)))
}
export function hasRaw(node:MathNode):boolean {
  return node.kind === 'raw' || Boolean(node.args?.some(hasRaw))
}

// Only split the outer spine of a proposition. Never split a nested operand
// or omit a domain, premise or quantifier to fit the window.
export function formulaLines(tree:MathNode, open:Set<string>):string[] {
  const lines:string[]=[]
  let n=tree, key='0', prefix=''
  while(true) {
    if(n.expanded && open.has(key)) {
      n=n.expanded.tree
      key+='.e'
      continue
    }
    if(!n.args || n.expanded)break
    if(n.kind==='forall'||n.kind==='exists'){
      prefix+=binder(n,tex(n.args[0],open,key+'.0',0,true))
      if(prefix.length>68){lines.push(prefix);prefix=''}
    } else if(n.kind==='op'&&n.name==='implies'){
      lines.push(prefix+tex(n.args[0],open,key+'.0',3,true)+' \\implies')
      prefix=''
    } else break
    key+='.1'
    n=n.args[1]
  }
  lines.push(prefix+tex(n,open,key,!prefix&&lines.at(-1)?.endsWith('\\implies')?2:0,true))
  return lines
}
