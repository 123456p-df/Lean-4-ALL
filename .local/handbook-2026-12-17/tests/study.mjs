import assert from 'node:assert/strict'
import {browserTest,skipIntro} from './host.mjs'
import {milLessons as lessons} from '../src/course/lessons.ts'

await browserTest(async(browser,url)=>{
  const page=await browser.newPage({viewport:{width:1280,height:756},reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const el=s=>page.locator(s)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const status=name=>el('.check-row.'+name).waitFor({timeout:45000})
  try {
    // An empty browser plus malformed records must still have a usable lesson.
    await page.goto(url+'/api/health')
    await page.evaluate(()=>{
      localStorage.setItem('lean-for-all.v1.location','null')
      localStorage.setItem('lean-for-all.v1.complete','{"bad":1}')
      localStorage.setItem('lean-for-all.v1.3.4/Example/','false')
      localStorage.setItem('lean-for-all.v1.font','-30')
    })
    await page.goto(url)
    await status('proved')
    assert.equal(await el('nav [aria-current="page"] span').first().innerText(),'0.1')
    assert.equal(await el('html').getAttribute('data-motion'),'reduce')
    assert.equal(await el('progress').getAttribute('value'),'0')
    for (const [index,l] of lessons.entries()) {
      const link=el('nav .chapter-items button').filter({hasText:l.id})
      if(!await link.count())await el('nav .chapter-btn').nth(Number(l.id[0])).click()
      await link.click()
      await status('proved')
      await btn('Exercise').click()
      await status('incomplete')
      await skipIntro(page)
      assert.equal(Number(await el('progress').getAttribute('value')),index)
      const placeholder=el('.cm-content').getByText('sorry',{exact:true})
      await placeholder.dblclick()
      const check=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===l.starter+'\n  '+l.solution)
      await page.keyboard.insertText(l.solution)
      // Exercise the debounce path, without pressing Run.
      const res=await check
      const data=await res.json()
      assert.equal(data.status,'proved',JSON.stringify(data.messages))
      await el('.passed').waitFor()
      // The proof renders before the cross-tab award lock is released.
      await btn('View score').waitFor()
      assert.equal(Number(await el('progress').getAttribute('value')),index+1)
      console.log(l.id,'solved in the editor ·',data.elapsed+' ms')
    }
    await page.reload()
    await status('proved')
    assert.equal(await el('progress').getAttribute('value'),'13')
    assert.match(await el('h1').innerText(),/Sequences and Convergence/)
    for(const lesson of lessons){
      const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('lean-for-all.v1.'+id+'/Exercise/')),lesson.id)
      assert.equal(saved,lesson.starter+'\n  '+lesson.solution)
    }
    await page.evaluate(()=>{
      Storage.prototype.setItem=function(){throw new DOMException('Storage disabled','QuotaExceededError')}
    })
    await btn('Example').click()
    await el('.save-error').waitFor()
    await status('proved')
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText('example : True := by trivial')
    await btn('Run').click()
    await status('proved')
    await btn('Exercise').click()
    await status('proved')
    await btn('Example').click()
    await status('proved')
    assert.equal(await el('.cm-content').innerText(),'example : True := by trivial')
    assert.deepEqual(errors,[])
    console.log('13 / 13 restored. Blocked storage retained live edits and displayed a warning.')
  } catch(error) {
    console.error((await el('main').innerText()).slice(0,800),errors)
    await page.screenshot({path:'.local/study-error-'+Date.now()+'.png'})
    throw error
  }
})
