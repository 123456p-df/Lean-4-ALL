import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { access, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const here = fileURLToPath(new URL('.', import.meta.url))
const root = fileURLToPath(new URL('../../../', import.meta.url))
const script = join(root, 'Start Lean for All - Practice.command')
const html = await readFile(join(here, '../dist/index.html'))
const javascript = await readFile(join(here, '../dist/main.js'))
const temp = await mkdtemp(join(here, '../.local/conflict-'))
const opened = join(temp, 'opened')
await writeFile(join(temp, 'open'), '#!/bin/sh\nprintf "%s\\n" "$@" >> "$TEST_OPENED"\n', {mode: 0o700})

let mismatch = 'main.js'
const server = http.createServer((req, res) => {
  if (req.url === '/api/health') res.end('{"version":"4.30.0"}')
  else if (req.url === '/') res.end(html)
  else if (req.url === '/main.js' && mismatch === 'main.css') res.end(javascript)
  else if (req.url === '/main.css') res.end('Different stylesheet')
  else res.end('Different JavaScript bundle')
})

try {
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(4191, '127.0.0.1', resolve)
  })
  const env = {...process.env, PATH: `${temp}:${process.env.PATH}`, TEST_OPENED: opened}
  for (const [file, content] of [['main.js', 'Different JavaScript bundle'], ['main.css', 'Different stylesheet']]) {
    mismatch = file
    await assert.rejects(run(script, {cwd: here, env, timeout: 12000}), error => {
      assert.equal(error.code, 1)
      assert.match(error.stderr, /Port 4191 is occupied by another service/)
      return true
    })
    assert.equal(server.listening, true)
    const response = await fetch('http://127.0.0.1:4191/' + file)
    assert.equal(await response.text(), content)
    await assert.rejects(access(opened), {code: 'ENOENT'})
    console.log('PASS', file, 'mismatch retained the existing listener and did not open a browser')
  }
} finally {
  if (server.listening) await new Promise(resolve => server.close(resolve))
}
