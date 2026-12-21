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

export function normalize(code, raw) {
  const range = toEditorOffsets(code)
  const messages = raw.messages.map(range)
  const errors = messages.filter(m => m.severity === 'error')
  const proofs = raw.proofs.map(range)
  const steps = []
  for (const step of raw.steps.map(range)) {
    if (step.to <= step.from) continue
    // Nested macro calls share a source region with their enclosing tactic.
    if (steps.some(s => s.from <= step.from && s.to >= step.to)) continue
    const tactic = code.slice(step.from, step.to)
    const failed = errors.some(m => m.from >= step.from && m.from < step.to)
    const sourceTraces = messages.filter(m => m.trace && m.from === step.from)
    const rewrites = !failed && step.kind === 'Lean.Parser.Tactic.simp' && sourceTraces.length === 1
      ? readTrace(sourceTraces[0]) : []
    steps.push({ ...step, tactic, failed, rewrites })
  }
  const incomplete = raw.incomplete || steps.some(s => s.placeholder) ||
    messages.some(m => m.severity === 'warning' && m.text.includes("uses `sorry`"))
  const status = errors.length ? 'error' : incomplete ? 'incomplete' : raw.proofCount ? 'proved' : 'checked'
  return {
    status, messages: messages.filter(m => !m.trace), steps, proofs, statements:raw.statements.map(range),
    terms: raw.terms.map(range), limited: raw.limited, detail: raw.detail
  }
}
