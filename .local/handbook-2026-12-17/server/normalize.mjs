import {stepsWithInductions} from './induction.mjs'

// Lean ranges count UTF-8 bytes. Editor offsets count UTF-16 code units.
function toEditorOffsets(source) {
  const indices = new Map([[0, 0]])
  let bytes = 0, chars = 0
  for (const c of source) {
    bytes += Buffer.byteLength(c)
    chars += c.length
    indices.set(bytes, chars)
  }
  return ({from, to, ...item}) => ({
    ...item, from: indices.get(from) ?? source.length, to: indices.get(to) ?? source.length
  })
}

const tracePrefix = '[Meta.Tactic.simp.rewrite] '
// Parse *only* the successful trace format from Lean 4.30 Rewrite.lean.
// Partial, rejected and unrecognized traces must not become teaching steps.
export function readTrace(message) {
  if (!message.trace || !message.text.startsWith(tracePrefix) || message.text.length >= 12000) return []
  const rows = []
  for (const part of message.text.split(tracePrefix).slice(1)) {
    const m = /^([^\s:,]+):\d+:\s*\n\s*([\s\S]+?)\n\s*==>\s*\n\s*([\s\S]+?)\s*$/u.exec(part)
    if (!m || m[3].includes('==>') || part.includes('[Meta.')) return []
    rows.push({rule: m[1], before: m[2].trim(), after: m[3].trim()})
  }
  return rows
}

function haveEvidence(step, tactic, all, code, failed, proofs) {
  if (!/^have\b/u.test(tactic) || !step.before[0] || step.truncated) return
  const focus = step.before[0]
  const linked = step.after.filter(g => step.links.some(([a, b]) => a === focus.id && b === g.id))
  const continuation = linked.find(g => g.target.lean === focus.target.lean &&
    g.locals.some(h => h.isProp && !focus.locals.some(old => old.name === h.name && old.type.lean === h.type.lean)))
  const added = continuation?.locals.find(h => h.isProp &&
    !focus.locals.some(old => old.name === h.name && old.type.lean === h.type.lean))
  const inline = all.find(s => step.from < s.from && s.to <= step.to && s.before[0] &&
    /:=\s*by\s*(?:[·{]\s*)?$/u.test(code.slice(step.from, s.from)))?.before[0]
    ?? proofs.find(p => step.from < p.from && p.to <= step.to &&
      /:=\s*$/u.test(code.slice(step.from, p.from)))?.goal
  const separate = added && linked.find(g => g.id !== continuation.id && g.target.lean === added.type.lean)
  const formula = inline?.target ?? separate?.target ?? added?.type
  if (!formula) return
  return { formula, name: added?.name, kind: inline ? 'inline' : separate ? 'separate' : 'term',
    status: failed ? 'failed' : step.placeholder ? 'admitted' : separate ? 'open' : added ? 'proved' : 'open' }
}

function rewriteStates(step,checkpoints,code){
  const rows=checkpoints.filter(c=>c.checkpoint==='rewrite'&&step.from<c.from&&c.to<step.to&&
    !c.truncated&&c.beforeCount===1&&c.afterCount===1)
  if(!rows.length||rows[0].before[0].id!==step.before[0]?.id)return
  const records=[]
  for(const [i,c] of rows.entries()){
    const [before]=c.before, [after]=c.after
    if(i&&(rows[i-1].to>c.from||rows[i-1].after[0].id!==before.id))return
    if(!c.links.some(([a,b])=>a===before.id&&b===after.id))return
    const rule=code.slice(c.from,c.to).trimEnd().replace(/,$/u,'').trimEnd()
    if(!rule)return
    records.push({rule,before,after})
  }
  if(step.afterCount===1&&step.after[0]?.id!==rows.at(-1).after[0].id)return
  return records
}

export function normalize(code, raw) {
  const range = toEditorOffsets(code)
  const messages = raw.messages.map(range)
  const errors = messages.filter(m => m.severity === 'error')
  const proofs = raw.proofs.map(range)
  const observed = raw.steps.map(range)
  const checkpoints = (raw.checkpoints??[]).map(range)
  const steps=stepsWithInductions(observed,checkpoints,(step,entry=false)=>{
    const tactic = code.slice(step.from, step.to)
    const failed = !entry && errors.some(m => m.from >= step.from && m.from < step.to)
    const sourceTraces = messages.filter(m => m.trace && m.from === step.from)
    const rewrites = !failed && step.kind === 'Lean.Parser.Tactic.simp' && sourceTraces.length === 1
      ? readTrace(sourceTraces[0]) : []
    const have = haveEvidence(step, tactic, observed, code, failed, proofs)
    const states = !failed && step.kind === 'Lean.Parser.Tactic.rwSeq' && rewriteStates(step,checkpoints,code)
    return { ...step, tactic, failed, rewrites, ...(states && {rewriteStates:states}), ...(have && {have}) }
  })
  const incomplete = raw.incomplete || steps.some(s => s.placeholder) ||
    messages.some(m => m.severity === 'warning' && m.text.includes("uses `sorry`"))
  const status = errors.length ? 'error' : incomplete ? 'incomplete' : raw.proofCount ? 'proved' : 'checked'
  return {
    status, messages: messages.filter(m => !m.trace), steps, proofs, statements:raw.statements.map(range),
    terms: raw.terms.map(range), limited: raw.limited, detail: raw.detail,
    keywords: (raw.keywords ?? []).map(range)
  }
}
