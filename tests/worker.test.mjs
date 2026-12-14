import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Worker} from '../server/worker.mjs'
import {version} from '../server/runtime.mjs'

// This fixture tests the child protocol in isolation. It never verifies Lean
// statements, supplies app responses, or appears in the built website.
function protocolFixture(options) {
  const script=`
    const readline=require('node:readline')
    console.log('READY ${version}')
    readline.createInterface({input:process.stdin}).on('line',line=>{
      const {code}=JSON.parse(line)
      const payload = code==='large'?'数'.repeat(1500000):code
      setTimeout(()=>console.log(JSON.stringify({messages:[],payload,pid:process.pid})),code==='hold'?175:0)
    })`
  return new Worker({command:[process.execPath,'-e',script],env:{}},options)
}
test('cancelled queue entries free capacity immediately',async()=>{
  const w=protocolFixture()
  try{
    const hold=w.run({code:'hold'})
    const ctl=new AbortController()
    const pending=Array.from({length:7},(_,i)=>assert.rejects(w.run({code:String(i)},{signal:ctl.signal}),{status:499}))
    const overflow=assert.rejects(w.run({code:'overflow'}),{status:429})
    ctl.abort()
    const latest=w.run({code:'last'})
    await Promise.all([hold,overflow,...pending])
    assert.equal((await latest).payload,'last')
    await assert.rejects(w.run({code:'stale'},{signal:ctl.signal}),{status:499})
  } finally { w.close() }
})
test('limit responses in bytes and recover afterwards',async()=>{
  const w=protocolFixture()
  try{
    await assert.rejects(w.run({code:'large'}),{status:413})
    assert.equal((await w.run({code:'normal'})).payload,'normal')
  } finally { w.close() }
})
test('recycle a busy worker between requests at its configured lifetime',async()=>{
  const w=protocolFixture({maxUses:2})
  try{
    const [a,b,c]=await Promise.all(['a','b','c'].map(code=>w.run({code})))
    assert.equal(a.pid,b.pid)
    assert.notEqual(c.pid,b.pid)
  } finally {w.close()}
  await assert.rejects(w.run({code:'closed'}),{status:503})
})
