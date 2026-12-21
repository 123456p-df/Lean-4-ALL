import {levelById} from '../src/course/levels.ts'
import {forProof} from '../src/course/handbook.ts'
import assert from 'node:assert/strict'
import {browserTest,openConjunction,skipIntro} from './host.mjs'

await browserTest(async(browser,url)=>{
  const page=await browser.newPage({viewport:{width:1440,height:920},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  page.setDefaultTimeout(8000)
  const el=s=>page.locator(s)
  const btn=name=>page.getByRole('button',{name,exact:true})
  await page.goto(url)
  // The full MIL syntax forms and unrestricted live lookup belong to the MIL course.
  await openConjunction(page)
  await btn('Open handbook').click()
  assert.equal(await el('#handbook').getAttribute('data-scope'),'mil')
  const find=async name=>{
    const search=el('#handbook input[type=search]')
    await search.fill(name)
    await search.press('Enter')
    await el('#handbook .entry-body').waitFor()
  }
  await find('rcases')
  const detail=el('#handbook .entry-body')
  assert.match(await detail.innerText(),/rcases h with ⟨ha, hb, hc⟩/)
  assert.match(await detail.innerText(),/rcases h with ⟨x, y, hxy⟩/)
  assert.match(await detail.locator('.syntax-forms').innerText(),/rcases h₁, h₂, h₃ with/)
  for(const width of [1440,320]){
    await page.setViewportSize({width,height:850})
    assert(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
    assert(await detail.locator('.syntax-forms').evaluate(e=>e.getBoundingClientRect().bottom<innerHeight))
    await el('#handbook').screenshot({path:'.local/rcases-'+width+'.png'})
  }
  await page.setViewportSize({width:1440,height:920})
  for(const [name,pattern,count] of [['le_trans','le_trans hab hbc',2],['mul_assoc','mul_assoc a b c',3],
      ['mul_le_mul','mul_le_mul h₁ h₂ c0 b0',4],['add_le_add_right','add_le_add_right bc a',2],['abs_pos','abs_pos',0],
      ['Nat.succ','Nat.succ n',1]]){
    await find(name)
    assert.equal(await detail.locator('.call-form').innerText(),pattern)
    assert.equal(await detail.locator('.argument-list li').count(),count)
  }
  await find('Nat.le_trans')
  assert.match(await detail.locator('.call-form').innerText(),/^Nat\.le_trans /)
  assert.equal(await detail.locator('.argument-list li').count(),2)
  await find('le_trans')
  await el('#handbook').screenshot({path:'.local/le-trans.png'})
  await btn('Close handbook').click()
  const load=async snippet=>{
    await page.evaluate(snippet=>localStorage.setItem('lean-for-all.v1.location',JSON.stringify({id:'3.6',mode:'Textbook level',snippet,proof:0})),snippet)
    await page.reload()
    await el('.check-row.incomplete').waitFor({timeout:57000})
    await skipIntro(page)
  }
  await load(18)
  assert.equal(await btn('Review syntax').count(),0)
  const draft=await el('.cm-content').innerText()
  await btn('Show hint').click()
  const hint=el('.answer-code')
  assert.match(await hint.innerText(),/-- .*ε \/ \|c\|/)
  assert.equal(await hint.locator('.hint-comment').count(),9)
  await hint.locator('.hint-comment').nth(5).scrollIntoViewIfNeeded()
  await el('dialog').screenshot({path:'.local/hint-74.png'})
  await btn('Close').click()
  assert.equal(await el('.cm-content').innerText(),draft)
  assert.equal(await el('progress').getAttribute('value'),'0')
  const bar=el('.nearby')
  const first=async name=>{
    const chip=bar.locator('button').first()
    assert.equal(await chip.getAttribute('data-ref'),name)
    assert(await chip.evaluate(e=>{
      const b=e.getBoundingClientRect(),r=e.parentElement.getBoundingClientRect()
      return b.left>=r.left-1&&b.right<=r.right+1
    }),name+' must be visible')
  }
  const id='3.6/18'
  const start=levelById(id).starter
  const replace=async text=>{
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(start.replace('sorry',text))
  }
  await first('div_pos')
  await bar.screenshot({path:'.local/check-start.png'})
  assert(await bar.evaluate(e=>e.scrollWidth>e.clientWidth))
  await bar.evaluate(e=>e.scrollLeft=e.scrollWidth)
  const partial='intro ε εpos\n  dsimp\n  have εcpos : 0 < ε / |c| := by apply div_pos εpos acpos\n  '
  await replace(partial+'sorry')
  await first('abs_mul')
  await el('.check-row.incomplete').waitFor()
  await first('abs_mul')
  assert.equal(await bar.evaluate(e=>e.scrollLeft),0)
  await bar.screenshot({path:'.local/check-after.png'})
  await replace(partial+'apply ')
  await page.keyboard.type('mul_div')
  await first('mul_div_cancel₀')
  await page.waitForTimeout(650)
  await first('mul_div_cancel₀')
  assert.equal(await el('.cm-content').evaluate(e=>document.activeElement===e),true)
  await page.keyboard.press('Escape')
  assert.deepEqual((await bar.locator('button').evaluateAll(es=>es.map(e=>e.dataset.ref))).sort(),
    forProof(id+'/proof/1').map(d=>d.name).sort())
  await bar.locator('button').first().click()
  await el('#handbook .call-form').waitFor()
  assert.match(await el('#handbook .call-form').innerText(),/^mul_div_cancel₀ a hb/)
  await btn('Close handbook').click()
  await replace('sorry')
  await first('div_pos')
  for(const width of [360,320]){
    await page.setViewportSize({width,height:800})
    await page.keyboard.press('Escape')
    await el('.side-backdrop').waitFor({state:'hidden'})
    await replace(partial+'sorry')
    await first('abs_mul')
    await replace('sorry')
    await first('div_pos')
    await replace(partial+'apply mul_lt_mul_of_pos_l')
    await first('mul_lt_mul_of_pos_left')
    await el('.reference-bar').screenshot({path:'.local/check-'+width+'.png'})
    assert(await bar.locator('button code').first().evaluate(e=>e.scrollWidth<=e.clientWidth+1),'long name readable without scrolling at '+width)
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  await page.setViewportSize({width:1410,height:910})
  await load(27)
  await first('lt_of_le_of_ne')
  const hole=el('.cm-line').filter({hasText:'have absa'})
  await hole.click()
  await page.keyboard.press('End')
  await first('le_max_left')
  const tail=el('.cm-line').filter({hasText:'have : |a - b| <'})
  await tail.click()
  await page.keyboard.press('End')
  await first('abs_add_le')
  await hole.click()
  await page.keyboard.press('End')
  await first('le_max_left')
  assert.deepEqual(errors,[])
  console.log('Handbook patterns and ordered calls, live lookup, annotated Hint, #check priority, rollback and cursor navigation at levels 74 and 77, phone and desktop')
})
