import assert from 'node:assert/strict'
import {mkdtemp, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {levelById} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'

// Only this isolated profile uses the previous client for its first visit.
// Both visits use the same real 4191 service and the same browser storage.
const origin='http://127.0.0.1:4191'
const previous=fileURLToPath(new URL('../../feedback-2026-12-17/dist/',import.meta.url))
const local=await mkdtemp(fileURLToPath(new URL('../.local/upgrade-',import.meta.url)))
process.env.TMPDIR=local
const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless:true,env:{HOME:local,TMPDIR:local,PATH:'/usr/bin:/bin',LANG:'en_US.UTF-8'},
  args:['--disable-background-networking','--disable-component-update','--disable-breakpad']
})
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText))
  const el=s=>page.locator(s)
  const button=name=>page.getByRole('button',{name,exact:true})
  const status=value=>el('.check-row.'+value).waitFor({timeout:58000})
  const skip=async()=>{
    await status('incomplete')
    if(await button('Skip preview').isVisible())await button('Skip preview').click()
  }
  const submit=async(code,expected)=>{
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(code)
    const response=page.waitForResponse(r=>r.url()===origin+'/api/check'&&r.request().postDataJSON().code===code)
    await button('Run').click()
    assert.equal((await (await response).json()).status,expected)
    await status(expected)
  }
  const saved=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)
    .filter(([key])=>key.startsWith('lean-for-all.v1.')&&!key.includes('level-time/'))))
  const count=()=>el('progress').getAttribute('value')
  const editorText=async()=>(await el('.cm-line').allTextContents()).join('\n')
  for(const file of ['index.html','main.js','main.css']){
    await page.route(origin+'/'+(file==='index.html'?'':file),route=>route.fulfill({path:join(previous,file)}))
  }
  await page.goto(origin+'/')
  await status('proved')
  assert.equal(await el('.reference-bar').count(),0)
  await button('Dark mode').click()
  await el('nav .chapter-btn').nth(1).click()
  await el('nav [data-section="2.1"]').click()
  await el('nav [data-level="2.1"]').click()
  await skip()
  const oldAnswer=levelById('2.1').starter.replace('sorry','simp')
  await submit(oldAnswer,'proved')
  await button('View score').waitFor()
  assert.equal(await count(),'1')
  const total=await el('.score-btn strong').innerText()
  const parts=proofsFor(levelById('2.1/10'))
  await el('nav [data-level="2.1/10"]').click()
  await skip()
  await submit(parts[0].answer,'proved')
  await button('Continue proof 2').click()
  await skip()
  const unfinished=parts[1].starter+'\n-- resume my calculation here'
  await submit(unfinished,'incomplete')
  const before=await saved()
  assert(Object.keys(before).some(key=>key.includes('syntax/')))
  assert(Object.keys(before).some(key=>key.includes('level-score/2.1')))
  assert(Object.keys(before).some(key=>key.includes('proof-complete/2.1/10/')))
  await page.unrouteAll()
  await page.reload()
  await status('incomplete')
  await button('Open handbook').waitFor()
  assert.equal(await el('html').getAttribute('data-theme'),'dark')
  assert.equal(await el('dialog.syntax-preview').count(),0)
  assert.equal(await el('[data-proof][aria-current="step"]').getAttribute('data-proof'),'2')
  assert.equal(await editorText(),unfinished)
  assert.equal(await count(),'1')
  await page.getByText('1 of 2 complete',{exact:true}).waitFor()
  const after=await saved()
  for(const [key,value] of Object.entries(before))assert.equal(after[key],value,key)
  await el('nav [data-level="2.1"]').click()
  await el('[data-restricted="simp"]').waitFor()
  assert.equal(await editorText(),oldAnswer)
  assert.equal(await count(),'1')
  assert.equal(await el('.score-btn strong').innerText(),total)
  await el('nav [data-level="2.1/10"]').click()
  await status('incomplete')
  assert.equal(await editorText(),unfinished)
  await submit(parts[1].answer,'proved')
  await button('View score').waitFor()
  await page.reload()
  await button('View score').waitFor()
  assert.equal(await count(),'2')
  assert.deepEqual(errors,[])
  const evidence={origin,previousClient:'feedback-2026-12-17',preservedKeys:Object.keys(before).length,
    dark:true,initialAwards:1,partialProgress:'1 of 2',oldSimpAwardPreserved:true,finalAwards:2,errors}
  await writeFile(join(local,'result.json'),JSON.stringify(evidence,null,2)+'\n')
  console.log('Upgrade verified',evidence,local)
}finally{await browser.close()}
