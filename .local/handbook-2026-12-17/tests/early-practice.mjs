import assert from 'node:assert/strict'
import {browserTest,skipIntro} from './host.mjs'
import {levelById} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'

await browserTest(async (browser,url)=>{
  const page=await browser.newPage({viewport:{width:1440,height:940},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  const el=s=>page.locator(s)
  const button=name=>page.getByRole('button',{name,exact:true})
  const status=s=>el('.check-row.'+s).waitFor({timeout:45000})
  const get=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('lean-for-all.v1.'+k)),key)
  const exercise=proofsFor(levelById('2.1'))[0]
  await page.addInitScript(()=>{if(!localStorage.getItem('lean-for-all.v1.location'))localStorage.setItem('lean-for-all.v1.location',JSON.stringify({id:'2.1',mode:'Exercise'}))})
  await page.goto(url)
  await status('incomplete')
  await skipIntro(page)
  const enter=async(code,run=true)=>{
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(code)
    if(run)await page.keyboard.press('ControlOrMeta+Enter')
  }
  const alt=t=>exercise.starter.replace('sorry',t)
  await enter(alt('simp'))
  await page.locator('.check-row:not(:has-text("Checking"))').waitFor()
  assert.equal(await el('[data-restricted="simp"]').count(),1,'a valid automatic shortcut must carry an explicit practice warning')
  assert.equal(await el('.passed').count(),0)
  assert.equal(await get('level-score/2.1'),null)
  await button('Show hint').click()
  assert.doesNotMatch(await el('.answer-code').innerText(),/simp|ring/)
  for(const n of ['one_mul','mul_zero','add_zero'])assert((await el('.answer-code').innerText()).includes(n))
  await button('Close').click()
  for(const tactic of ['ring','exact (by simp)','first | simp | ring','simp only [one_mul, mul_zero, add_zero]']){
    await enter(alt(tactic))
    await el('[data-restricted]').waitFor({timeout:6000})
    assert.equal(await get('level-score/2.1'),null,tactic)
  }
  await enter(alt('simp -- leaving immediately'),false)
  await button('Example').click()
  await status('proved')
  assert.equal(await el('[data-restricted]').count(),0)
  assert.equal(await get('level-score/2.1'),null)
  await button('Exercise').click()
  await el('[data-restricted]').waitFor()
  await enter(exercise.answer+'\n  /- simp /- ring -/ linarith -/ -- aesop')
  await button('View score').waitFor()
  assert.equal(await el('[data-restricted]').count(),0)
  const credit=await get('level-score/2.1')
  assert.equal(typeof credit,'number')
  await enter(alt('simp'))
  await el('[data-restricted]').waitFor()
  await page.reload()
  await el('[data-restricted]').waitFor()
  assert.equal(await get('level-score/2.1'),credit)
  assert.deepEqual(errors,[])
  console.log('2.1 · no shortcut credit in place or on exit. Checked manual hint, nested comments, unrestricted example and saved award.')
})
