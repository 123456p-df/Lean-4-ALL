import type {Goal,MathNode} from './types'

type Factor={key:string,node:MathNode,power:number}
type Term={factors:Factor[],coefficient:number}
type Polynomial=Map<string,Term>
const LIMIT=128
const numeric=(n:MathNode)=>n.kind==='atom'&&/^-?\d+$/.test(n.name)?Number(n.name):null
const zero=()=>new Map<string,Term>()
const termKey=(factors:Factor[])=>factors.map(f=>f.key+'^'+f.power).join('*')
const makeTerm=(factors:Factor[],coefficient:number):Term=>({
  factors:factors.filter(f=>f.power>0).sort((a,b)=>a.key.localeCompare(b.key)),
  coefficient
})
const put=(out:Polynomial,term:Term)=>{
  if(!Number.isSafeInteger(term.coefficient)||Math.abs(term.coefficient)>1e12)return false
  const canonical=makeTerm(term.factors,term.coefficient)
  const key=termKey(canonical.factors)
  const prior=out.get(key)
  const coefficient=(prior?.coefficient??0)+canonical.coefficient
  if(!Number.isSafeInteger(coefficient)||Math.abs(coefficient)>1e12)return false
  if(coefficient===0)out.delete(key)
  else out.set(key,{factors:canonical.factors,coefficient})
  return out.size<=LIMIT
}
const constant=(n:number):Polynomial=>{
  const p=zero()
  if(n!==0)put(p,{factors:[],coefficient:n})
  return p
}
function atom(n:MathNode):Polynomial {
  const key=n.kind==='sequence'?n.name+'['+n.args![0].name+']':n.name
  const factors=[{key,node:n,power:1}]
  return new Map([[termKey(factors),{factors,coefficient:1}]])
}
function add(left:Polynomial,right:Polynomial,sign=1):Polynomial|null {
  const out=new Map<string,Term>()
  for(const term of left.values())if(!put(out,term))return null
  for(const term of right.values())if(!put(out,{...term,coefficient:term.coefficient*sign}))return null
  return out
}
function multiply(left:Polynomial,right:Polynomial):Polynomial|null {
  if(left.size*right.size>LIMIT)return null
  const out=zero()
  for(const a of left.values())for(const b of right.values()){
    const factors=new Map<string,Factor>()
    for(const f of [...a.factors,...b.factors]){
      const old=factors.get(f.key)
      const power=(old?.power??0)+f.power
      if(power>12)return null
      factors.set(f.key,{...f,power})
    }
    if(!put(out,{factors:[...factors.values()],coefficient:a.coefficient*b.coefficient}))return null
  }
  return out
}
function power(base:Polynomial,exponent:number):Polynomial|null {
  if(exponent<0||exponent>8)return null
  let out=constant(1)
  for(let i=0;i<exponent;i++){
    const next=multiply(out,base)
    if(!next)return null
    out=next
  }
  return out
}
function parse(n:MathNode,depth=0):Polynomial|null {
  if(depth>64||n.kind==='raw')return null
  const number=numeric(n)
  if(number!==null)return Number.isSafeInteger(number)&&Math.abs(number)<=1e12?constant(number):null
  // A sequence entry can act as one indeterminate, indexed by its argument.
  if(n.kind==='sequence'&&n.args?.length===1&&n.args[0].kind==='atom')return atom(n)
  if(n.kind==='op'&&n.args){
    const [a,b]=n.args
    switch(n.name){
      case 'HAdd.hAdd': {
        const x=parse(a,depth+1),y=parse(b,depth+1)
        return x&&y?add(x,y):null
      }
      case 'HSub.hSub': {
        const x=parse(a,depth+1),y=parse(b,depth+1)
        return x&&y?add(x,y,-1):null
      }
      case 'HMul.hMul': {
        const x=parse(a,depth+1),y=parse(b,depth+1)
        return x&&y?multiply(x,y):null
      }
      case 'Neg.neg': {
        const x=parse(a,depth+1)
        return x?add(zero(),x,-1):null
      }
      case 'HPow.hPow': {
        const exponent=numeric(b)
        const x=parse(a,depth+1)
        return x&&exponent!==null?power(x,exponent):null
      }
    }
  }
  return n.kind==='atom'&&/^[\p{L}_][\p{L}\p{M}\p{N}_'✝]*$/u.test(n.name)?atom(n):null
}
const numNode=(n:number):MathNode=>({kind:'atom',name:String(n)})
const op=(name:string,a:MathNode,b:MathNode):MathNode=>({kind:'op',name,args:[a,b]})
const unary=(name:string,a:MathNode):MathNode=>({kind:'op',name,args:[a]})
const totalDegree=(term:Term)=>term.factors.reduce((sum,f)=>sum+f.power,0)
function compareTerms(a:Term,b:Term) {
  const degree=totalDegree(b)-totalDegree(a)
  if(degree)return degree
  const count=Math.min(a.factors.length,b.factors.length)
  for(let i=0;i<count;i++){
    const name=a.factors[i].key.localeCompare(b.factors[i].key)
    if(name)return name
    const exponent=b.factors[i].power-a.factors[i].power
    if(exponent)return exponent
  }
  return a.factors.length-b.factors.length
}
function toNode(poly:Polynomial):MathNode {
  const terms=[...poly.values()].sort(compareTerms)
  if(!terms.length)return numNode(0)
  let result:MathNode|undefined
  for(const term of terms){
    const factors=term.factors.map(f=>f.power===1?f.node:
      op('HPow.hPow',f.node,numNode(f.power)))
    const coefficient=Math.abs(term.coefficient)
    if(!factors.length||coefficient!==1)factors.unshift(numNode(coefficient))
    const body=factors.reduce((acc,next)=>op('HMul.hMul',acc,next))
    if(!result)result=term.coefficient<0?unary('Neg.neg',body):body
    else result=term.coefficient<0?op('HSub.hSub',result,body):op('HAdd.hAdd',result,body)
  }
  return result??numNode(0)
}

// Illustrate only identities that normalize on both sides within these bounds.
// In particular, subtraction over Nat is truncated, so it cannot be treated
// as addition of a negative coefficient. Lean alone decides proof success.
function signed(n:MathNode):boolean{
  return ['HSub.hSub','Neg.neg'].includes(n.name)||!!n.args?.some(signed)
}
function supportedDifference(goal:Goal){
  const variables=goal.locals.filter(h=>!h.isProp)
  const ring=new Set(['ℝ','ℚ','ℤ'])
  for(const h of variables){
    const m=h.type.lean.match(/^(?:CommRing|Field|LinearOrderedField) (.+)$/)
    if(m)ring.add(m[1])
  }
  let found=false
  const check=(n:MathNode):boolean=>{
    if(n.kind==='sequence'){
      const result=variables.find(h=>h.name===n.name)?.type.lean.match(/^ℕ → (.+)$/)?.[1]
      if(!result||!ring.has(result))return false
      found=true
      return true
    }
    if(n.kind==='atom'&&numeric(n)===null){
      const variable=variables.find(h=>h.name===n.name)
      if(!variable||!ring.has(variable.type.lean))return false
      found=true
    }
    return (n.args??[]).every(check)
  }
  return check(goal.target.tree)&&found
}
export function equalityNormalForms(goal:Goal):[MathNode,MathNode]|null {
  const node=goal.target.tree
  if(node.kind!=='op'||node.name!=='Eq'||node.args?.length!==2)return null
  if(signed(node)&&!supportedDifference(goal))return null
  const left=parse(node.args[0]),right=parse(node.args[1])
  if(!left||!right||left.size!==right.size)return null
  for(const [key,term] of left)if(right.get(key)?.coefficient!==term.coefficient)return null
  return [toNode(left),toNode(right)]
}
