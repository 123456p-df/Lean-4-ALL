import assert from 'node:assert/strict'
import {checkUI} from './nng-ui.mjs'
import {skipIntro} from './host.mjs'

const prefix='lean-for-all.v1.'
const records=values=>Object.fromEntries(Object.entries(values).map(([k,v])=>[prefix+k,JSON.stringify(v)]))
const settings={...records({dark:true,reduce:true,font:16,completion:false,editorHeight:280,editorShare:52,handbook:false,handbookWidth:340}),
  'lean-for-all.archive.20261221':'prior archive',other:'unrelated'}
const progress=records({
  location:{id:'3.4',mode:'Example'},complete:['0.1/1','1.1'],'level-score/0.1/1':12345,
  'level-time/1.1':3200,'proof-complete/2.5/2/proof/1':true,'proof-time/2.5/2/proof/1':2400,
  '0.1/Example/':'-- old example','0.1/1/proof/1':'-- old exercise','3.4/Exercise/.previous':'-- backup',
  'tutorial/calc':'-- calc','tutorial/nng/0.1/1/done':true,'tutorial/nng/0.1/1/draft/1':'-- old tutorial','syntax/by':'seen'
})
const before={...settings,...progress}
const snapshot=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
await checkUI('reset-progress',async open=>{
  const {page,btn,el,shot,status,submit}=await open()
  await page.evaluate(data=>{for(const [k,v] of Object.entries(data))localStorage.setItem(k,v)},before)
  await page.reload()
  await status('proved')
  assert.match(await el('h1').innerText(),/3\.4/)
  assert.ok(Number(await el('.score-btn strong').innerText())>0)
  const start=async()=>{
    await btn('Settings').click()
    assert.equal(await btn('Reset progress').count(),1,'Settings needs a Reset progress button')
    await btn('Reset progress').click()
    await page.getByRole('dialog',{name:'Reset all progress?'}).waitFor()
  }
  await start()
  await btn('Cancel').click()
  assert.deepEqual(await snapshot(page),before)
  await btn('Reset progress').click()
  await page.keyboard.press('Escape')
  await btn('Reset progress').waitFor()
  assert.deepEqual(await snapshot(page),before)
  await btn('Reset progress').click()
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(k.startsWith('lean-for-all.archive.'))throw new DOMException('full','QuotaExceededError')
      write.call(this,k,v)
    }
  })
  await btn('Reset all progress').click()
  await el('dialog [role=alert]').waitFor()
  assert.deepEqual(await snapshot(page),before)
  await page.reload()
  await status('proved')
  const popup=page.waitForEvent('popup')
  await page.evaluate(()=>{window.open(location.href,'_blank')})
  const peer=await popup
  const errors=[]
  peer.on('pageerror',e=>errors.push(e.message))
  peer.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  peer.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  await peer.locator('.check-row.proved').waitFor()
  await start()
  await shot('confirm')
  await btn('Reset all progress').click()
  for(const tab of [page,peer]){
    await tab.locator('h1').filter({hasText:'First proofs'}).waitFor()
    await tab.locator('.check-row.proved').waitFor()
    assert.equal(await tab.locator('.score-btn strong').innerText(),'0')
  }
  await page.reload()
  await status('proved')
  await btn('Score').click()
  assert.deepEqual(await el('.score-totals dd').allInnerTexts(),['0','0 / 156','0 s'])
  await btn('Close').click()
  const after=await snapshot(page)
  for(const [k,v] of Object.entries(settings))assert.equal(after[k],v,k)
  for(const k of Object.keys(progress))assert.equal(after[k],'null',k)
  const backup=Object.keys(after).find(k=>k.startsWith('lean-for-all.archive.')&&!(k in before))
  assert.deepEqual(JSON.parse(after[backup]),progress)
  await btn('Try the exercise').click()
  await status('incomplete')
  assert.equal(await el('dialog.syntax-preview').getAttribute('data-card'),'by')
  await skipIntro(page)
  const starter=await el('.cm-content').innerText()
  assert.match(starter,/sorry/)
  await submit(starter.replace('sorry','rfl'))
  await btn('View score').waitFor()
  await page.reload()
  await status('proved')
  assert.ok(Number(await el('.score-btn strong').innerText())>0)
  await start()
  await btn('Reset all progress').click()
  await el('h1').filter({hasText:'First proofs'}).waitFor()
  await el('.score-btn strong').filter({hasText:/^0$/}).waitFor()
  await status('proved')
  const again=await snapshot(page)
  assert.equal(again[backup],after[backup])
  assert.equal(again[prefix+'level-time/0.1/1'],'null')
  // Force a clock write just before the older tab handles the reset notice.
  await peer.addInitScript(()=>window.addEventListener('storage',e=>{
    if(e.key==='lean-for-all.last-reset'){
      sessionStorage.setItem('clock-race','hit')
      window.dispatchEvent(new Event('pagehide'))
    }
  }))
  await peer.reload()
  await peer.getByRole('button',{name:'Try the exercise'}).click()
  await peer.locator('.check-row.incomplete').waitFor()
  await skipIntro(peer)
  await peer.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  assert.notEqual((await snapshot(peer))[prefix+'level-time/0.1/1'],'null')
  await start()
  await btn('Reset all progress').click()
  await peer.getByRole('button',{name:'Try the exercise'}).waitFor({timeout:5000})
  assert.equal(await peer.evaluate(()=>sessionStorage.getItem('clock-race')),'hit')
  assert.equal((await snapshot(peer))[prefix+'level-time/0.1/1'],'null')
  const mobile=await open(320,568,'reduce',{hasTouch:true,isMobile:true})
  await mobile.btn('Settings').tap()
  const reset=mobile.btn('Reset progress')
  await reset.scrollIntoViewIfNeeded()
  await mobile.shot('settings-mobile')
  await reset.tap()
  await mobile.shot('confirm-mobile')
  const confirm=mobile.btn('Reset all progress')
  const box=await confirm.boundingBox()
  assert.ok(box.x>=0&&box.x+box.width<=320&&box.y+box.height<=568)
  await Promise.all([mobile.page.waitForEvent('domcontentloaded'),confirm.tap()])
  assert.equal(await mobile.el('dialog').count(),0)
  await mobile.status('proved')
  assert.deepEqual(errors,[])
})
