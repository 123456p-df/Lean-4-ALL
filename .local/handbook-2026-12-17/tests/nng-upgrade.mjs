import assert from 'node:assert/strict'
import {join,resolve} from 'node:path'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {browserTest,skipIntro} from './host.mjs'
import {levelById} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'

// Serve only the old client assets from the backup, keeping a real origin,
// real Lean requests and the same isolated browser profile for both visits.
const previous=resolve(process.env.PREVIOUS_DIST||'.local/before/dist')
const evidence=mkdtempSync('.local/nng-upgrade-')
console.log(evidence)
await browserTest(async(browser,service)=>{
  const url=process.argv.includes('--live')?'http://127.0.0.1:4191':service
  const page=await browser.newPage({viewport:{width:1440,height:930},reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText))
  const el=s=>page.locator(s)
  const button=name=>page.getByRole('button',{name,exact:true})
  const check=async status=>{
    await el('.check-row.'+status).waitFor({timeout:58000})
    await skipIntro(page)
  }
  const submit=async(code,status)=>{
    const reply=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===code)
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(code)
    await page.keyboard.press('ControlOrMeta+Enter')
    assert.equal((await (await reply).json()).status,status)
    await check(status)
  }
  const keys=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('lean-for-all.v1.'))))
  const editor=async()=>(await el('.cm-line').allTextContents()).join('\n')
  try{
    for(const file of ['index.html','main.js','main.css']){
      await page.route(url+'/'+(file==='index.html'?'':file),r=>r.fulfill({path:join(previous,file)}))
    }
    await page.goto(url)
    await check('proved')
    assert.match(await el('h1').innerText(),/3\.4/)
    assert.equal(await el('progress').getAttribute('max'),'77')
    assert.equal(await el('.reference-bar').count(),1)
    await button('Settings').click()
    await page.getByLabel('Code completion',{exact:true}).uncheck()
    await page.getByLabel('Editor text size').selectOption('18')
    await button('Close').click()
    await button('Dark mode').click()
    await el('nav .chapter-btn').nth(1).click()
    await el('nav [data-section="2.1"]').click()
    await el('nav [data-level="2.1"]').click()
    await check('incomplete')
    await submit(levelById('2.1').answer,'proved')
    await button('View score').waitFor()
    const points=await el('.score-btn strong').innerText()
    assert.equal(await el('progress').getAttribute('value'),'1')
    const [one,two]=proofsFor(levelById('2.1/10'))
    await el('nav [data-level="2.1/10"]').click()
    await check('incomplete')
    await submit(one.answer,'proved')
    await button('Continue proof 2').click()
    await check('incomplete')
    const draft=two.starter+'\n-- my second proof is still in progress'
    await submit(draft,'incomplete')
    await page.screenshot({path:join(evidence,'old.png')})
    const before=await keys()
    for(const k of ['completion','font','dark','level-score/2.1','proof-complete/'+one.key,one.key,two.key,'location','syntax/rw'])
      assert(Object.hasOwn(before,'lean-for-all.v1.'+k),k)
    await page.unrouteAll()
    await page.reload()
    await el('.check-row.incomplete').waitFor({timeout:58000})
    assert.equal(await el('progress').getAttribute('max'),'156')
    assert.equal(await el('progress').getAttribute('value'),'1')
    assert.match(await el('.course-parts').innerText(),/NNG 0 \/ 79[\s\S]*MIL 1 \/ 77/)
    assert.equal(await el('.score-btn strong').innerText(),points)
    assert.equal(await el('html').getAttribute('data-theme'),'dark')
    assert.equal(await el('dialog.syntax-preview').count(),0)
    assert.equal(await el('[data-proof][aria-current="step"]').getAttribute('data-proof'),'2')
    await page.getByText('1 of 2 complete',{exact:true}).waitFor()
    assert.equal(await editor(),draft)
    const restored=await keys()
    for(const [k,v] of Object.entries(before)){
      if(k.includes('level-time/'))assert(Number(restored[k])>=Number(v),k)
      else assert.equal(restored[k],v,k)
    }
    await page.screenshot({path:join(evidence,'new.png')})
    await button('Settings').click()
    assert.equal(await page.getByLabel('Editor text size').inputValue(),'18')
    assert.equal(await page.getByLabel('Code completion',{exact:true}).isChecked(),false)
    await button('Close').click()
    await el('nav [data-chapter="0"]').click()
    await el('nav [data-section="0.1"]').click()
    await el('nav [data-level="0.1/1"]').click()
    await check('incomplete')
    await submit(levelById('0.1/1').answer,'proved')
    await button('View score').waitFor()
    await el('nav [data-section="2.1"]').click()
    await el('nav [data-level="2.1/10"]').click()
    await check('incomplete')
    assert.equal(await editor(),draft)
    await submit(two.answer,'proved')
    await button('View score').waitFor()
    await page.reload()
    await button('View score').waitFor()
    assert.equal(await el('progress').getAttribute('value'),'3')
    assert.match(await el('.course-parts').innerText(),/NNG 1 \/ 79[\s\S]*MIL 2 \/ 77/)
    const after=await keys()
    assert.equal(after['lean-for-all.v1.level-score/2.1'],before['lean-for-all.v1.level-score/2.1'])
    assert.deepEqual(JSON.parse(after['lean-for-all.v1.complete']).sort(),['0.1/1','2.1','2.1/10'])
    assert.deepEqual(errors,[])
    const result={url,restored:Object.keys(before).length,theme:'dark',completion:false,font:18,partial:'1 of 2',finalAwards:3,errors}
    writeFileSync(join(evidence,'result.json'),JSON.stringify(result,null,2)+'\n')
    console.log('Previous Practice client and Chapter 0 on the same origin',result)
  }catch(e){
    await page.screenshot({path:join(evidence,'error.png')})
    console.error(errors)
    throw e
  }
})
