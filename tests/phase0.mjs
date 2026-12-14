import { browserTest } from './host.mjs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

// An actual browser context, the production HTTP handler and the isolated Lean process.
await browserTest(async (browser, url) => {
  const page = await browser.newPage()
  await page.goto(url + '/api/health')
  for (const [proof, expected] of [['exact hp', 'proved'], ['exact 3', 'error'], ['sorry', 'incomplete']]) {
    const result = await page.evaluate(async code => {
      const r = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }) })
      return await r.json()
    }, '-- 𝛼\nexample (P : Prop) (hp : P) : P := by\n  ' + proof)
    assert.equal(result.status, expected, result.error)
    assert.equal(result.steps[0].tactic, proof)
    console.log(result.version, expected, result.elapsed + 'ms', result.messages[0]?.text ?? 'No errors')
  }
}, fileURLToPath(new URL('../dist', import.meta.url)))
