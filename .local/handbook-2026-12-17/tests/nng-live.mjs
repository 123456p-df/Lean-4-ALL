import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin='http://127.0.0.1:4191'
for(const file of ['index.html','main.js','main.css']){
 const response=await fetch(origin+(file==='index.html'?'/':'/'+file));assert.equal(response.status,200)
 const served=Buffer.from(await response.arrayBuffer()),built=await readFile(new URL('../dist/'+file,import.meta.url))
 assert.equal(served.equals(built),true,file+' served bytes differ from this copy')
}
const health=await (await fetch(origin+'/api/health')).json();assert.equal(health.version,'4.30.0')
const checkLean=async code=>{
 const response=await fetch(origin+'/api/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,trace:false})})
 const result=await response.json();assert.equal(response.status,200,JSON.stringify(result));return result
}
const rewrite=await checkLean('example : (2 : ℕ) = NNG.succ (NNG.succ NNG.zero) := by\n  rw [NNG.two_eq_succ_one, NNG.one_eq_succ_zero]')
assert.equal(rewrite.status,'proved',JSON.stringify(rewrite.messages))
const arithmetic=await checkLean('open NNG\nexample (a b c d e f g h : ℕ) : (d + f) + (h + (a + c)) + (g + e + b) = a + b + c + d + e + f + g + h := by\n  simp_add')
assert.equal(arithmetic.status,'proved',JSON.stringify(arithmetic.messages))
const logic=await checkLean('open NNG\nexample (P Q : Prop) (hp : P) (hq : Q) : Q ∧ P := by\n  tauto')
assert.equal(logic.status,'proved',JSON.stringify(logic.messages))
const local=await import('node:fs/promises').then(x=>x.mkdtemp(new URL('../.local/nng-live-',import.meta.url)))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',env:{HOME:local,TMPDIR:local,PATH:'/usr/bin:/bin',LANG:'en_US.UTF-8'},args:['--disable-background-networking','--disable-component-update','--disable-breakpad']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
 await page.goto(origin+'/');await page.locator('.check-row.proved').waitFor({timeout:58000})
 assert.match(await page.locator('h1').innerText(),/First proofs/);assert.equal(await page.locator('nav [data-level^="0.1/"]').count(),8)
 const input=page.getByRole('textbox',{name:'Search',exact:true})
 await page.getByRole('button',{name:'Search lessons and theorems'}).click();await input.fill('NNG 79');await input.press('Enter')
 await page.locator('.nng-intro').waitFor();assert.match(await page.locator('h1').innerText(),/Powers/)
 const preview=page.locator('dialog.syntax-preview')
 await preview.waitFor()
 await preview.getByRole('button',{name:'Skip preview',exact:true}).click()
 await preview.waitFor({state:'detached'})
 await page.locator('.check-row.incomplete').waitFor({timeout:58000})
 const code='example : True := by\n  exact True.intro'
 const pending=page.waitForResponse(r=>r.url()===origin+'/api/check'&&r.request().method()==='POST'&&
   r.request().postDataJSON().code===code,{timeout:58000})
 await page.locator('.cm-content').focus();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.insertText(code);await page.keyboard.press('ControlOrMeta+Enter')
 const reply=await pending
 assert.equal(reply.status(),200)
 const data=await reply.json()
 assert.equal(data.status,'proved',JSON.stringify(data.messages))
 await page.locator('.check-row.proved').waitFor({timeout:58000})
 assert.equal(await page.locator('[data-restricted]').count(),0);assert.equal(await page.locator('.passed').count(),0)
 assert.deepEqual(errors,[]);console.log('4191 release, health, NNG namespace, rewrites, simp_add, tauto, search and browser check passed')
}finally{await browser.close()}
