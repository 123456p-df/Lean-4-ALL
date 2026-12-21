import assert from 'node:assert/strict'
import {levelById} from '../src/course/levels.ts'
import {skipIntro} from './host.mjs'
import {checkUI} from './nng-ui.mjs'

await checkUI('first-proofs',async open=>{
  const {page,el,btn,status,exercise,shot,stored,submit}=await open()
  await exercise('0.1/1')
  await exercise('0.1/2','incomplete',false)
  assert.equal(await el('dialog.syntax-preview').getAttribute('data-card'),'rw')
  await skipIntro(page)
  assert.equal(await stored('syntax/rw'),'seen')
  for(let i=0;i<2;i++){
    const intro=await el('.nng-intro').innerText()
    assert.match(intro,/rw \[h\]/)
    assert.match(intro,/y = x \+ 7.*left to right/)
    assert.equal(await el('dialog[open]').count(),0)
    if(!i){await page.reload();await status('incomplete')}
  }
  await shot('rewrite-hypothesis')
  for(const n of [2,3,4,7,8]){
    if(n!==2)await exercise('0.1/'+n)
    const level=levelById('0.1/'+n)
    await btn('Show hint').click()
    assert(!(await el('.answer-code').isVisible()))
    await el('.answer-disclosure summary').click()
    assert(await el('.answer-code').isVisible())
    const answer=await el('.answer-code').textContent()
    assert.equal(answer,level.answer)
    assert.doesNotMatch(answer,/\bchange\b/)
    if(n===3)assert.match(await el('.answer-lead').innerText(),/rfl/)
    if(n===4){
      assert.match(await el('.answer-lead').innerText(),/right to left/)
      assert.match(answer,/rw \[← one_eq_succ_zero\]/)
      await shot('reverse-hint')
    }
    await btn('Close').click()
    await submit(answer)
    await btn('View score').waitFor()
  }
  assert.deepEqual(await stored('complete'),['0.1/2','0.1/3','0.1/4','0.1/7','0.1/8'])
  const narrow=await open(320,640,'no-preference')
  await narrow.exercise('0.1/2')
  assert.equal(await narrow.stored('syntax/rw'),'skipped')
  assert.match(await narrow.el('.nng-intro').innerText(),/rw \[h\]/)
  await narrow.page.reload()
  await narrow.status('incomplete')
  assert.equal(await narrow.el('.syntax-preview').count(),0)
  assert.match(await narrow.el('.nng-intro').innerText(),/rw \[h\]/)
  await narrow.shot('skipped-320')
  assert(await narrow.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
})
