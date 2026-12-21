import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { normalize } from '../server/normalize.mjs'
import { prepare } from '../server/runtime.mjs'
import { Worker } from '../server/worker.mjs'

// Optional real-clock check. The age case takes about 15 minutes.
const selected = process.argv.slice(2)
const cases = ['count', 'idle', 'age']
assert(selected.every(name => cases.includes(name)), 'Usage: node scripts/check-worker-lifetime.mjs [count] [idle] [age]')
const runtime = prepare()
const code = 'example : True := by trivial'

function workerHarness() {
  let starts = 0
  let birth = 0
  const worker = new Worker({
    env: runtime.env,
    get command() {
      starts++
      birth = performance.now()
      return runtime.command
    }
  })
  return {
    worker,
    get starts() { return starts },
    get age() { return performance.now() - birth },
    async prove() {
      const result = normalize(code, await worker.run({ code, trace: false }))
      assert.equal(result.status, 'proved', JSON.stringify(result.messages))
    }
  }
}

async function run(name) {
  const harness = workerHarness()
  const { worker } = harness
  try {
    if (name === 'count') {
      for (let n = 1; n <= 257; n++) {
        await harness.prove()
        assert.equal(worker.ready, n !== 256, 'state after check ' + n)
        assert.equal(harness.starts, n <= 256 ? 1 : 2, 'launches after check ' + n)
      }
      console.log('Count: worker recycled after 256 checks. Check 257 proved on its replacement.')
      return
    }

    const limit = (name === 'idle' ? 3 : 15) * 60_000
    await harness.prove()
    const start = name === 'idle' ? performance.now() : performance.now() - harness.age
    const elapsed = () => performance.now() - start
    assert.equal(harness.starts, 1)
    assert.equal(worker.ready, true)
    if (name === 'age') {
      while (elapsed() + 90_000 < limit - 60_000) {
        await delay(90_000)
        assert.equal(worker.ready, true, 'worker should still be alive before age limit')
        await harness.prove()
        assert.equal(harness.starts, 1, 'keepalive check should use the first worker')
        console.log('Age: first worker still served checks at ' + Math.round(elapsed() / 1000) + ' s.')
      }
    }

    await delay(Math.max(0, limit - elapsed() - 5000))
    assert.equal(worker.ready, true, name + ' worker retired early')
    await delay(10_000)
    assert.equal(worker.ready, false, name + ' worker survived its limit')
    const observed = Math.round(elapsed() / 1000)
    await harness.prove()
    assert.equal(harness.starts, 2)
    console.log(name + ': worker retired by ' + observed + ' s. The replacement proved the next check.')
  } finally {
    worker.close()
  }
}

await Promise.all((selected.length ? selected : cases).map(run))
