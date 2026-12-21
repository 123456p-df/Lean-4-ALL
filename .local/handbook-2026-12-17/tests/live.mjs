import {openConjunction} from './host.mjs'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { levelById } from '../src/course/levels.ts'
import { proofsFor } from '../src/course/practice.ts'

const here = fileURLToPath(new URL('.', import.meta.url))
const release = join(here, '..')
const origin = 'http://127.0.0.1:4191'
const read = async (path, options = {}) => {
  const res = await fetch(origin + path, {
    signal: AbortSignal.timeout(58000), redirect: 'error', ...options
  })
  assert.equal(res.status, 200, path)
  return res
}
for (const file of ['index.html', 'main.js', 'main.css']) {
  const res = await read(file === 'index.html' ? '/' : '/' + file)
  const body = Buffer.from(await res.arrayBuffer())
  const expected = await readFile(join(release, 'dist', file))
  assert.ok(body.equals(expected), file + ' differs from ' + release)
  console.log('Equal to local release:', file, body.length, 'bytes')
}

const health = await (await read('/api/health')).json()
assert.equal(health.version, '4.30.0')
const declaration = await (await read('/api/check', {
  method: 'POST', headers: {'Content-Type':'application/json'},
  body: JSON.stringify({code:'example (x : ℝ) : 0 ≤ x ^ 2 := by\n  exact sq_nonneg x', symbol:'sq_nonneg'})
})).json()
assert.equal(declaration.status, 'proved')
assert.equal(declaration.detail.shortType, '∀ (a : R), 0 ≤ a ^ 2')
assert.deepEqual(declaration.detail.premises, [])
assert(declaration.keywords.some(k => k.word === 'exact'))
const checks = []
for (const [proof, status] of [['exact hp','proved'], ['exact 3','error'], ['sorry','incomplete']]) {
  const code = 'example (P : Prop) (hp : P) : P := by\n  ' + proof
  const reply = await read('/api/check', {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({code})
  })
  const data = await reply.json()
  assert.equal(data.version, health.version)
  assert.equal(data.status, status)
  assert.equal(data.steps[0].tactic, proof)
  checks.push({proof, status, ms: data.elapsed})
}
console.log('Lean', health.version, checks)

const evidence = await mkdtemp(join(release, '.local/live-'))
process.env.TMPDIR = evidence
const errors = []
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  env: {HOME: evidence, TMPDIR: evidence, PATH: '/usr/bin:/bin', LANG: 'en_US.UTF-8'},
  args: ['--disable-background-networking', '--disable-component-update', '--disable-breakpad']
})
try {
  const page = await browser.newPage({viewport: {width: 1440, height: 900}})
  page.on('pageerror', err => errors.push(err.message))
  page.on('console', msg => {if (msg.type() === 'error') errors.push(msg.text())})
  page.on('response', res => {if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())})
  page.on('requestfailed', req => errors.push(req.url() + ' ' + req.failure()?.errorText))
  await page.goto(origin + '/')
  await page.locator('.check-row.proved').waitFor({timeout: 58000})
  assert.equal(page.url(), origin + '/')
  assert.match(await page.title(),/First proofs/)
  assert.equal(await page.locator('nav [data-level^="0.1/"]').count(),8)
  await page.screenshot({path:join(evidence,'prelude.png'),animations:'disabled'})
  await openConjunction(page)
  const title = await page.title()
  assert.match(title, /Conjunction and Iff/)
  assert.equal(await page.locator('.tree-node').count(), 1)
  assert.match(await page.locator('.initial-context').innerText(), /hp[\s\S]*hq/)
  assert.match(await page.locator('.nearby [data-ref="And.intro"]').innerText(), /a → b → a ∧ b/)
  await page.getByRole('button', {name: 'Next step', exact: true}).click()
  assert.equal(await page.locator('.tree-node').count(), 3)
  await page.getByRole('button', {name: 'Goal Q', exact: true}).click()
  assert.equal(await page.locator('.terminal.solved').count(), 2)
  await page.screenshot({path: join(evidence, 'course.png'), animations: 'disabled'})
  const button = name => page.getByRole('button', {name, exact: true})
  await button('Goal P ∧ Q').click()
  await button('Open handbook').click()
  const search = page.getByRole('searchbox', {name: 'Search the handbook'})
  await search.fill('#check le_trans')
  await search.press('Enter')
  assert.match(await page.locator('#handbook .entry-body').innerText(), /apply le_trans hab/)
  await search.fill('Nat.succ_eq_add_one')
  await search.press('Enter')
  await page.locator('#handbook .entry-body h2').filter({hasText:'Nat.succ_eq_add_one'}).waitFor()
  await page.screenshot({path: join(evidence, 'handbook.png'), animations:'disabled'})
  await button('Close handbook').click()
  await button('Dark mode').click()
  await page.locator('html[data-theme=dark]:not([data-theme-switch])').waitFor()
  await button('Light mode').click()
  await page.locator('html[data-theme=light]:not([data-theme-switch])').waitFor()
  await page.locator('nav .chapter-btn').nth(2).click()
  await page.locator('nav [data-section="2.1"]').click()
  const level = levelById('2.1/10')
  const parts = proofsFor(level)
  await page.locator('nav [data-level="2.1/10"]').click()
  await page.locator('[data-card="by"] .syntax-note p').waitFor()
  await button('Next').click()
  await page.locator('[data-card="rw"] .syntax-note p').waitFor()
  await page.screenshot({path:join(evidence,'new-syntax.png')})
  await button('Start practice').click()
  await page.locator('.check-row.incomplete').waitFor()
  assert.match(await page.locator('.practice-rule').innerText(), /Automatic tactics are off/)
  assert.equal(await page.locator('.nearby [data-ref="mul_comm"]').count(), 1)
  const submit = async (part) => {
    await page.locator('.check-row.incomplete').waitFor()
    await page.locator('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(part.answer)
    await button('Run').click()
    await page.locator('.check-row.proved').waitFor()
  }
  await submit(parts[0])
  await page.getByText('1 of 2 complete',{exact:true}).waitFor()
  assert.equal(await page.locator('progress').getAttribute('value'),'0')
  await page.screenshot({path:join(evidence,'one-of-two.png'),animations:'disabled'})
  await button('Next proof').click()
  await page.locator('[data-card="reverse"] .syntax-note p').waitFor()
  await button('Start practice').click()
  await submit(parts[1])
  await button('View score').waitFor()
  await page.reload()
  await button('View score').waitFor()
  assert.equal(await page.locator('progress').getAttribute('value'),'1')
  assert.equal(await page.locator('progress').getAttribute('max'),'156')
  assert.equal(await page.locator('dialog.syntax-preview').count(),0)
  await button('Score').click()
  assert.equal(await page.locator('.score-levels li').count(),1)
  await page.screenshot({path:join(evidence,'one-level.png'),animations:'disabled'})
  assert.deepEqual(errors, [])
  const result = {origin,title,version:health.version,checks,shortType:declaration.detail.shortType,
    handbook:true,initialContext:true,solved:2,level:level.id,proofs:parts.length,awards:1,errors}
  await writeFile(join(evidence, 'result.json'), JSON.stringify(result, null, 2) + '\n')
  console.log('PASS:', result, evidence)
} finally {
  await browser.close()
}
