import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {levelById} from '../src/course/levels.ts'
import {browserTest,skipIntro} from './host.mjs'

// The two NNG clients have different Handbooks. Check each in a fresh
// profile, then keep that profile and its physical origin for the upgrade.
const scoped=process.argv.includes('--from-scoped')
const previous=resolve(scoped?'.local/release-backup/dist':process.env.PREVIOUS_NNG_DIST||'.local/prior-nng-dist')
const evidence=mkdtempSync('.local/nng-handbook-upgrade-')
console.log(evidence)
await browserTest(async(browser,service)=>{
  const url=process.argv.includes('--live')?'http://127.0.0.1:4191':service
  const page=await browser.newPage({viewport:{width:1440,height:920},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText))
  page.setDefaultTimeout(10000)
  const el=s=>page.locator(s)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const status=s=>el('.check-row.'+s).waitFor({timeout:58000})
  const keys=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('lean-for-all.v1.'))))
  const editor=async()=>(await el('.cm-line').allTextContents()).join('\n')
  const exercise=async id=>{
    await btn('Search lessons and theorems').click()
    const q=page.getByRole('textbox',{name:'Search',exact:true})
    await q.fill(id)
    await q.press('Enter')
    await el('.nng-intro strong').filter({hasText:levelById(id).title}).waitFor()
    await status('incomplete')
    await skipIntro(page)
  }
  const submit=async(code,state)=>{
    const check=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===code,{timeout:58000})
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(code)
    await page.keyboard.press('ControlOrMeta+Enter')
    assert.equal((await (await check).json()).status,state)
    await status(state)
  }
  try{
    for(const file of ['index.html','main.js','main.css']){
      await page.route(url+'/'+(file==='index.html'?'':file),r=>r.fulfill({path:join(previous,file)}))
    }
    await page.goto(url)
    await status('proved')
    assert.equal(await el('progress').getAttribute('max'),'156')
    await btn('Open handbook').click()
    if(scoped)assert.equal(await el('#handbook h2').first().innerText(),'NNG Handbook')
    else assert.equal(await el('#handbook h2').first().innerText(),'Handbook')
    await btn('Close handbook').click()
    assert.equal(await btn('Start tutorial').count(),0)
    const [done,next]=['0.2/1','0.2/2'].map(levelById)
    await exercise(done.id)
    await submit(done.starter.replace('sorry','exact Nat.zero_add n'),'proved')
    await btn('View score').waitFor()
    const points=await el('.score-btn strong').innerText()
    assert.equal(await el('progress').getAttribute('value'),'1')
    await exercise(next.id)
    const draft=next.starter+'\n  -- preserve my Chapter 0 draft'
    await submit(draft,'incomplete')
    const before=await keys()
    for(const k of ['complete','level-score/'+done.id,done.id+'/proof/1',next.id+'/proof/1','location','syntax/induction']){
      assert(Object.hasOwn(before,'lean-for-all.v1.'+k),k)
    }
    await page.screenshot({path:join(evidence,'previous.png')})
    await page.unrouteAll()
    await page.reload()
    await status('incomplete')
    assert.equal(await editor(),draft)
    assert(await btn('Start tutorial').isVisible())
    assert.equal(await el('progress').getAttribute('value'),'1')
    assert.equal(await el('.score-btn strong').innerText(),points)
    assert.match(await el('.course-parts').innerText(),/NNG 1 \/ 79[\s\S]*MIL 0 \/ 77/)
    const restored=await keys()
    for(const [k,v] of Object.entries(before)){
      if(k.includes('level-time/'))assert(Number(restored[k])>=Number(v),k)
      else assert.equal(restored[k],v,k)
    }
    await btn('Open handbook').click()
    const panel=el('#handbook')
    assert.equal(await panel.locator('h2').first().innerText(),'NNG Handbook')
    const field=panel.getByRole('searchbox')
    await field.fill('NNG.zero_add')
    await field.press('Enter')
    assert.match(await panel.locator('.entry-body').innerText(),/Nat\.zero_add/)
    await field.fill('Nat.succ_add')
    await field.press('Enter')
    assert.equal(await panel.locator('.entry-body').count(),0)
    await btn('Close handbook').click()
    await btn('Start tutorial').click()
    const tutorial=page.getByRole('dialog',{name:'NNG tutorials'})
    assert.match(await tutorial.innerText(),/Choose what to induct on/)
    await tutorial.getByRole('button',{name:'induction q',exact:true}).click()
    await tutorial.getByRole('button',{name:'Try in Lean',exact:true}).click()
    await page.keyboard.type('rw [Nat.add_succ]')
    await tutorial.getByRole('button',{name:'Close',exact:true}).click()
    assert.equal(await editor(),draft)
    assert.equal(await el('.score-btn strong').innerText(),points)
    assert(await btn('Continue tutorial').isVisible())
    await page.screenshot({path:join(evidence,'current.png')})
    await submit(next.answer,'proved')
    await btn('View score').waitFor()
    await page.waitForFunction(()=>document.querySelector('progress')?.value===2)
    const after=await keys()
    assert.equal(after['lean-for-all.v1.level-score/'+done.id],before['lean-for-all.v1.level-score/'+done.id])
    assert.deepEqual(JSON.parse(after['lean-for-all.v1.complete']),[done.id,next.id])
    assert.deepEqual(errors,[])
    const result={url,from:scoped?'scoped Handbook':'original Handbook',restored:Object.keys(before).length,oldAward:done.id,newAward:next.id,draftPreserved:true,earnedDeclaration:'Nat.zero_add',errors}
    writeFileSync(join(evidence,'result.json'),JSON.stringify(result,null,2)+'\n')
    console.log('Previous NNG client to scoped Handbook on the same origin',result)
  }catch(e){
    await page.screenshot({path:join(evidence,'error.png')})
    console.error(errors)
    throw e
  }
})
