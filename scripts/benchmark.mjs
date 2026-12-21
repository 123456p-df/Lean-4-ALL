// A local smoke benchmark on real editable examples. No synthetic Lean results.
import assert from 'node:assert/strict'
import {statSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {prepare,version} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {serve} from '../server/app.mjs'
import {lessons,byId} from '../src/course/lessons.ts'
const started=performance.now()
const site=await serve(new Worker(prepare()))
const setup=Math.round(performance.now()-started)
const rows=[]
async function measure(lesson,pass) {
  const t0=performance.now()
  const res=await fetch(site.url+'/api/check',{method:'POST',body:JSON.stringify({code:lesson.example}),
    headers:{'Content-Type':'application/json'}})
  const payload=Buffer.from(await res.arrayBuffer())
  const ms=Math.round(performance.now()-t0)
  const data=JSON.parse(payload)
  assert.equal(data.status,'proved',JSON.stringify(data.messages??data.error))
  return {id:lesson.id,pass,ms,workerMs:data.elapsed,bytes:payload.length,compressed:gzipSync(payload).length}
}
try{
  const cold=await measure(byId('3.4'),0)
  for(let i=1;i<=3;i++)for(const lesson of lessons)rows.push(await measure(lesson,i))
  const quantile=(a,p)=>a.toSorted((a,b)=>a-b)[Math.ceil(p*a.length)-1]
  const times=rows.map(r=>r.ms)
  const slowest=rows.toSorted((a,b)=>b.ms-a.ms)[0]
  const largest=rows.toSorted((a,b)=>b.bytes-a.bytes)[0]
  const summary={lean:version,node:process.version,system:process.platform+'-'+process.arch,setup,cold,
    samples:rows.length,p50:quantile(times,.5),p95:quantile(times,.95),slowest,largest,
    mainJS:statSync('dist/main.js').size,css:statSync('dist/main.css').size}
  console.log(JSON.stringify(summary,null,2))
  writeFileSync('.local/measurements-'+Date.now()+'.json',JSON.stringify({summary,rows},null,2))
}finally{await site.close()}
