import {prepare} from '../server/runtime.mjs'
import {Worker} from '../server/worker.mjs'
import {normalize} from '../server/normalize.mjs'
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {snippet} from '../src/course/context.ts'
import assert from 'node:assert/strict'
import katex from 'katex'

const worker = new Worker(prepare())
const checks=[]
let formulaCount=0
try {
  const files=readdirSync('public/book').filter(file=>file.endsWith('.json'))
  assert.equal(files.length,13)
  for(const file of files) {
    const {blocks}=JSON.parse(readFileSync('public/book/'+file))
    const id=file.slice(0,-5)
    for (const [i,b] of blocks.entries()) {
      if (b.type !== 'code') {
        for(const tex of b.text.match(/\$[^$\n]+\$/g)??[]) {
          katex.renderToString(tex.slice(1,-1), {trust:false, strict:'ignore', throwOnError:true, maxSize:10, maxExpand:200})
          formulaCount++
        }
        continue
      }
      const code=snippet(id,i,blocks)
      if (code===null) {
        assert.equal(id,'2.1')
        assert.equal(i,7)
        checks.push({id,i,status:'transcript'})
        continue
      }
      assert.ok(Buffer.byteLength(code)<=16384, id+' block '+i+' exceeds the API limit')
      const start=performance.now()
      let r
      try {r=normalize(code,await worker.run({code}))}
      catch (e) { r={status:'error',messages:[{severity:'error',text:e.message,line:0}]} }
      const errors=r.messages.filter(m=>m.severity==='error')
      checks.push({id,i,status:r.status,ms:Math.round(performance.now()-start),errors:errors.map(e=>[e.line,e.text.slice(0,380)])})
      if(r.status==='error') console.log(id,i,errors.length,errors[0]?.text.split('\n')[0].slice(0,125))
      if (/\bsorry\b/.test(code)) assert.equal(r.status,'incomplete', id+' block '+i+' contains a placeholder')
    }
  }
} finally {worker.close()}
const counts=Object.groupBy(checks,r=>r.status)
const totals=Object.fromEntries(Object.entries(counts).map(([k,items])=>[k,items.length]))
console.log(totals, formulaCount+' inline formulas')
writeFileSync('.local/book-checks-'+Date.now()+'.json', JSON.stringify(checks,null,2))
assert.equal(checks.length,182)
assert.deepEqual(totals,{proved:86,checked:27,incomplete:68,transcript:1})
assert.equal(formulaCount,65)
