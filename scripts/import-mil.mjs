// Rebuild safe text blocks, never execute or inject upstream HTML.
import { parse } from 'parse5'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const input = process.argv[2] || '.local/upstream/mil430/html'
// The pinned repository's generated HTML still says v4.19.0. Check the actual toolchain as well.
assert.equal(readFileSync(join(input, '..', 'lean-toolchain'), 'utf8').trim(), 'leanprover/lean4:v4.30.0')
const output = 'public/book'
mkdirSync(output, {recursive: true})
const children = n => n.childNodes ?? []
const attr = (n, key) => n.attrs?.find(a => a.name === key)?.value
const raw = n => n.value || children(n).map(raw).join('')
function inline(n) {
  if (attr(n, 'class') === 'headerlink') return ''
  if (n.tagName === 'code' || n.tagName === 'cite') return '`' + raw(n) + '`'
  if (n.tagName === 'span' && attr(n, 'class')?.startsWith('math ')) return '$' + raw(n).slice(2,-2) + '$'
  return n.value || children(n).map(inline).join('')
}
const sections = []
let snippets = 0
function scan(n, file) {
  if (n.tagName === 'section' && children(n).some(c => c.tagName === 'h2')) {
    const heading = inline(children(n).find(c => c.tagName === 'h2')).trim()
    const id = heading.match(/^\d+\.\d+/)[0]
    const blocks = []
    function collect(el) {
      if (el.tagName === 'p') {
        const text = inline(el).trim().replace(/\s+/g, ' ')
        if (text) blocks.push({type:'p', text})
      } else if (el.tagName === 'pre') {
        blocks.push({type: 'code', text: raw(el).trimEnd()})
        snippets++
      } else if (el.tagName === 'li' && !children(el).some(c => c.tagName === 'p')) {
        blocks.push({type: 'p', text: '• ' + inline(el).trim().replace(/\s+/g, ' ')})
      } else for (const c of children(el)) collect(c)
    }
    collect(n)
    assert(blocks.length > 0)
    // Exercise 3.6 builds on previous results. Include their proofs as visible,
    // editable context so a complete later excerpt has no implicit assumptions.
    if (id === '3.6') {
      const solution = readFileSync(join(input, '..', 'MIL', 'C03_Logic', 'solutions',
        'Solutions_S06_Sequences_and_Convergence.lean'), 'utf8')
      for (const [i, start, end] of [
        [23, 'exists_abs_le_of_convergesTo', 'aux'], [25, 'convergesTo_const', 'convergesTo_mul {']
      ]) {
        const pre = solution.split('theorem ' + end)[0]
        assert(pre.includes('theorem ' + start) && blocks[i].type === 'code')
        blocks[i].context = pre.slice(pre.indexOf('theorem ' + start)).trim()
      }
    }
    const source = file + '#' + attr(n, 'id')
    writeFileSync(join(output,id + '.json'), JSON.stringify({heading,source,blocks},null,2)+'\n')
    sections.push(id)
    return
  }
  for (const child of children(n)) scan(child, file)
}
for (const file of ['C01_Introduction.html','C02_Basics.html','C03_Logic.html']) {
  const html = readFileSync(join(input, file), 'utf8')
  assert(html.includes('Text licensed under CC BY 4.0') && html.includes('Mathematics in Lean v4.19.0 documentation'))
  scan(parse(html), file)
}
assert.equal(sections.length, 13)
console.log('Imported', sections.length, 'sections with', snippets, 'Lean blocks.')
