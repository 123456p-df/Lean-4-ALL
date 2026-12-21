import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {browserTest,skipIntro} from './host.mjs'
import {levels,levelById} from '../src/course/levels.ts'
import {lessons} from '../src/course/lessons.ts'
import {proofsFor} from '../src/course/practice.ts'

const folder=mkdtempSync('.local/course-map-')
console.log(folder)
await browserTest(async(browser,service)=>{
  const url=process.argv.includes('--live')?'http://127.0.0.1:4191':service
  const errors=[]
  const page=await browser.newPage({viewport:{width:1440,height:930},reducedMotion:'reduce'})
  page.setDefaultTimeout(9000)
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
  const openMap=async()=>{
    if(!await el('#outline').isVisible())await button('Toggle course outline').click()
    assert.equal(await button('Open course map').count(),1,'Course outline needs a map entry')
    await button('Open course map').click()
    await page.getByRole('dialog',{name:'Course map',exact:true}).waitFor()
  }
  const group=id=>el('[data-map-section="'+id+'"]')
  const row=id=>el('[data-map-level="'+id+'"]')
  const dot=id=>el('[data-map-dot="'+id+'"]')
  const chapter=n=>el('dialog .level-filter button').nth(n)
  const shot=async name=>{
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:join(folder,name+'.png'),animations:'disabled'})
  }
  async function geometry(){
    const problems=await page.evaluate(()=>{
      const issues=[]
      for(const el of document.querySelectorAll('dialog,.map-chart,.map-levels,.map-label,.map-legend,dialog .level-filter')){
        if(el.scrollWidth>el.clientWidth+1)issues.push(el.className+' clips horizontally')
      }
      const chart=document.querySelector('.map-chart').getBoundingClientRect()
      for(const el of document.querySelectorAll('.map-symbol .katex-html')){
        const r=el.getBoundingClientRect(),hub=el.closest('button').getBoundingClientRect()
        if(r.width>hub.width-2||r.height>hub.height-2)issues.push('overflowing math '+el.textContent)
      }
      const boxes=Array.from(document.querySelectorAll('.map-label'),node=>node.getBoundingClientRect())
      for(const [i,rect] of boxes.entries()){
        if(rect.left<chart.left-1||rect.right>chart.right+1||rect.bottom>chart.bottom+1)issues.push('out of bounds '+i)
        if(boxes.slice(i+1).some(r=>rect.right>r.left&&rect.left<r.right&&rect.top<r.bottom&&rect.bottom>r.top))issues.push('overlap '+i)
      }
      for(const node of document.querySelectorAll('[data-map-dot],[data-map-section]')){
        const r=node.getBoundingClientRect()
        if(!r.width||!r.height)continue
        const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2
        if(x<0||y<0||y>=innerHeight)continue
        if(!node.contains(document.elementFromPoint(x,y)))issues.push('obscured '+node.getAttribute('aria-label'))
      }
      return issues
    })
    assert.deepEqual(problems,[])
  }
  try{
    await page.goto(url)
    await check('proved')
    await shot('outline')
    await openMap()
    await shot('nng')
    const seen=[]
    for(let i=0;i<4;i++){
      await chapter(i).click()
      const sections=lessons.filter(l=>l.id.startsWith(i+'.'))
      assert.equal(await el('[data-map-section]').count(),sections.length)
      const dots=await el('[data-map-dot]').evaluateAll(nodes=>nodes.map(n=>n.dataset.mapDot))
      assert.deepEqual(dots,levels.filter(l=>l.section.startsWith(i+'.')).map(l=>l.id))
      await geometry()
      if(i===0){
        for(const edge of ['0.1-0.2','0.2-0.7','0.2-0.3','0.7-0.9','0.3-0.9','0.7-0.8','0.6-0.8']){
          assert.equal(await el('[data-route="'+edge+'"]').count(),1,edge)
        }
      }
      for(const l of sections){
        await group(l.id).click()
        assert.equal(await group(l.id).getAttribute('aria-pressed'),'true')
        const ids=await el('[data-map-level]').evaluateAll(nodes=>nodes.map(n=>n.dataset.mapLevel))
        assert.deepEqual(ids,levels.filter(x=>x.section===l.id).map(l=>l.id))
        seen.push(...ids)
      }
      await shot('chapter-'+i)
    }
    assert.deepEqual(seen,levels.map(l=>l.id))
    await button('List').click()
    assert.equal(await el('.level-picker .level-list li').count(),levels.filter(l=>l.section.startsWith('3.')).length)
    await button('Map').click()
    assert.equal(await group('3.6').getAttribute('aria-pressed'),'true')
    await page.keyboard.press('Escape')
    await el('dialog').waitFor({state:'detached'})
    assert.equal(await el('nav [data-section="0.1"]').getAttribute('aria-expanded'),'true')
    await el('nav [data-section="0.1"]').press('Enter')
    assert.equal(await el('nav [data-level="0.1/1"]').count(),0)
    await button('Levels').click()
    await button('Map').click()
    await dot('0.1/1').click()
    await check('incomplete')
    assert.equal(await el('nav [aria-current="step"]').getAttribute('data-level'),'0.1/1')
    const submit=async code=>{
      await el('.cm-content').focus()
      await page.keyboard.press('ControlOrMeta+a')
      await page.keyboard.insertText(code)
      await button('Run').click()
      await check('proved')
    }
    await submit(levelById('0.1/1').answer)
    await button('View score').waitFor()
    await openMap()
    assert.equal(await dot('0.1/1').getAttribute('aria-current'),'step')
    assert.equal(await row('0.1/1').getAttribute('data-done'),'true')
    await dot('0.9/4').hover()
    await shot('progress')
    await group('0.9').press('Enter')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'map-levels')
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.mapLevel),'0.9/1')
    await row('0.9/4').press('Enter')
    await check('incomplete')
    assert.match(await el('.nng-intro').innerText(),/Powers of one.*[\s\S]*NNG 73 of 79/)
    await openMap()
    await chapter(2).click()
    await row('2.1/10').click()
    await check('incomplete')
    const [a,b]=proofsFor(levelById('2.1/10'))
    await submit(a.answer)
    await page.getByText('1 of 2 complete',{exact:true}).waitFor()
    await openMap()
    assert.match(await row('2.1/10').innerText(),/1 of 2/)
    await shot('partial')
    await row('2.1/14').click()
    await check('incomplete')
    await openMap()
    await dot('2.1/10').click()
    await check('incomplete')
    assert.equal((await el('.cm-line').allTextContents()).join('\n'),b.starter)
    await button('Dark mode').click()
    await openMap()
    await chapter(0).click()
    await shot('dark')
    await button('Close').click()
    await page.reload()
    await check('incomplete')
    for(const [width,height] of [[1280,720],[1024,768],[800,900],[390,844],[320,640]]){
      await page.setViewportSize({width,height})
      await openMap()
      for(const i of [0,1,2,3]){
        await chapter(i).click()
        await geometry()
        if(i===0||i===3)await shot('width-'+width+'-'+i)
      }
      await chapter(0).click()
      await group('0.9').click()
      await shot('powers-'+width)
      if(width!==320)await button('Close').click()
    }
    await row('0.9/10').click()
    await check('incomplete')
    assert.match(await el('.nng-intro').innerText(),/Fermat/)
    assert.equal(await el('#outline').count(),0)
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
    assert.deepEqual(errors,[])
    console.log('Map and tree · 156 levels · four chapters · desktop, phone, dark, keyboard, progress, partial proofs · no browser errors')
  }catch(e){await shot('failure');throw e}
})
