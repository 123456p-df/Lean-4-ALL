import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {snippet} from '../src/course/context.ts'

const worker = new Worker(prepare())
const checks=[]
try {
  for(const file of readdirSync('public/book')) {
    const {blocks}=JSON.parse(readFileSync('public/book/'+file))
    const id=file.slice(0,-5)
    for (const [i,b] of blocks.entries()) {
      if (b.type !== 'code')continue
      const code=snippet(id,i,blocks)
      if (code===null) {
        checks.push({id,i,status:'transcript'})
        continue
      }
      const start=performance.now()
      let r
      try {r=normalize(code,await worker.run({code}))}
      catch (e) { r={status:'error',messages:[{severity:'error',text:e.message,line:0}]} }
      const errors=r.messages.filter(m=>m.severity==='error')
      checks.push({id,i,status:r.status,ms:Math.round(performance.now()-start),errors:errors.map(e=>[e.line,e.text.slice(0,380)])})
      if(r.status==='error') console.log(id,i,errors.length,errors[0].text.split('\n')[0].slice(0,125))
    }
  }
} finally {worker.close()}
const counts=Object.groupBy(checks,r=>r.status)
console.log(Object.fromEntries(Object.entries(counts).map(([k,items])=>[k,items.length])))
writeFileSync('.local/book-checks-'+Date.now()+'.json', JSON.stringify(checks,null,2))
if(counts.error || checks.length!==182)process.exitCode=1
