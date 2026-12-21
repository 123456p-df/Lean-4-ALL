import type {MathNode} from './types'

const atom = (n:MathNode|undefined, name?:string) =>
  Boolean(n?.kind==='atom' && (name===undefined || n.name===name))
const pair = (n:MathNode|undefined, kind:MathNode['kind'], name?:string) =>
  n?.kind===kind && (name===undefined || n.name===name) && n.args?.length===2 ? n.args : undefined

export function convergenceReading(tree:MathNode) {
  const root = tree.kind==='call' && tree.name.split('.').at(-1)==='ConvergesTo'
    ? tree.expanded?.tree : tree
  if (!root) return
  let thresholdNode = root
  let toleranceName:string|undefined
  let toleranceCondition:MathNode|undefined
  const universal = pair(root,'forall')
  if (universal && atom(universal[0],'ℝ')) {
    const positive = pair(universal[1],'op','implies')
    const condition = pair(positive?.[0],'op','GT.gt') ?? pair(positive?.[0],'op','LT.lt')?.slice().reverse()
    if (!positive || !condition || !atom(condition[0],root.name) || !atom(condition[1],'0')) return
    toleranceName = root.name
    toleranceCondition = positive[0]
    thresholdNode = positive[1]
  }
  const threshold = pair(thresholdNode,'exists')
  if (!threshold || !atom(threshold[0],'ℕ')) return
  const indexNode = threshold[1]
  const index = pair(indexNode,'forall')
  if (!index || !atom(index[0],'ℕ') || indexNode.name===thresholdNode.name ||
      indexNode.name===toleranceName || thresholdNode.name===toleranceName) return
  const guarded = pair(index[1],'op','implies')
  const lower = pair(guarded?.[0],'op','GE.ge') ?? pair(guarded?.[0],'op','LE.le')?.slice().reverse()
  if (!guarded || !lower || !atom(lower[0],indexNode.name) || !atom(lower[1],thresholdNode.name)) return
  const inequality = guarded[1]
  const relation = inequality.name
  if (relation!=='LT.lt' && relation!=='LE.le') return
  const bound = pair(inequality,'op',relation)
  const absolute = bound?.[0]
  const distance = absolute?.kind==='op' && absolute.name==='abs' && absolute.args?.length===1
    ? pair(absolute.args[0],'op','HSub.hSub') : undefined
  if (!bound || !distance || !atom(bound[1],toleranceName) || !/^\p{L}/u.test(bound[1].name) ||
      bound[1].name===thresholdNode.name || bound[1].name===indexNode.name) return
  if ([root, ...distance].some(part=>containsRaw(part)) ||
      distance.some(part=>containsName(part,thresholdNode.name)||containsName(part,bound[1].name)) ||
      containsName(distance[1],indexNode.name)) return
  return {
    tolerance:bound[1], toleranceCondition, threshold:thresholdNode.name, index:indexNode.name,
    start:guarded[0], inequality, difference:distance[0], limit:distance[1],
    inclusive:relation==='LE.le'
  }
}

const containsRaw = (n:MathNode):boolean =>
  n.kind==='raw' || Boolean(n.args?.some(containsRaw))
const containsName = (n:MathNode,name:string):boolean =>
  n.name===name || Boolean(n.args?.some(a=>containsName(a,name)))

const names:Record<string,[string,string]> = {
  implies:['If this is true','Then this follows'],
  And:['First required condition','Second required condition'],
  Or:['One possibility','Another possibility'],
  Iff:['Left-hand statement','Equivalent right-hand statement'],
  Eq:['First expression','Has the same value as'],
  Ne:['First expression','Has a different value from'],
  'LT.lt':['First expression','Is strictly less than'],
  'LE.le':['First expression','Is at most'],
  'GT.gt':['First expression','Is strictly greater than'],
  'GE.ge':['First expression','Is at least'],
}

export function logicalReading(tree:MathNode) {
  const parts = pair(tree,'op')
  const labels = parts && Object.hasOwn(names,tree.name) ? names[tree.name] : undefined
  if (labels && parts) return parts.map((formula,i)=>({title:labels[i],formula}))
  if (tree.kind==='forall' || tree.kind==='exists') {
    const binder = pair(tree,tree.kind)
    if (binder) return [
      {title:tree.kind==='forall'?'Take any '+tree.name+' from':'Find at least one '+tree.name+' in',formula:binder[0]},
      {title:'Show that it satisfies',formula:binder[1]}
    ]
  }
  if (tree.kind==='op' && tree.name==='Not' && tree.args?.length===1)
    return [{title:'Show this cannot hold',formula:tree.args[0]}]
  return []
}
