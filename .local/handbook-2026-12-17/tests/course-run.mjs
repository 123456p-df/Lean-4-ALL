import {hintAnswer} from '../src/course/hintNotes.ts'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {browserTest} from './host.mjs'
import {levels} from '../src/course/levels.ts'
import {proofsFor} from '../src/course/practice.ts'
import {formsIn} from '../src/course/recognize.ts'
import {statement} from '../src/course/handbook.ts'
import {courseReferences,nngResources} from '../src/course/nngResources.ts'
import {explicitPractice} from '../src/course/practiceRules.ts'
import {syntax} from '../src/course/syntax.ts'

// Walk the real UI in a single fresh profile. Do not seed or edit storage.
// The other suites exercise motion and skipping. Here every card is read.
await browserTest(async(browser,url)=>{
  const page=await browser.newPage({viewport:{width:1366,height:860},reducedMotion:'reduce'})
  const errors=[],seen=new Set(),solved=new Set()
  const button=name=>page.getByRole('button',{name,exact:true})
  const count=async()=>Number(await page.locator('progress').getAttribute('value'))
  const status=s=>page.locator('.check-row.'+s).waitFor({timeout:58000})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText))
  page.setDefaultTimeout(10000)
  let current='opening'
  try {
    await page.goto(url)
    await status('proved')
    assert.equal(await page.locator('nav [data-section="0.1"]').count(),1)
    await page.locator('nav [data-level="0.1/1"]').click()
    for(const [index,level] of levels.entries()){
      const parts=proofsFor(level)
      for(const part of parts){
        current=part.key
        await status('incomplete')
        if(level.id==='1.1'){
          assert.equal(await page.locator('nav [data-section="1.1"]').count(),1,'The outline must expose the levels in 1.1')
          assert.equal(await count(),79)
        }
        assert.equal(await page.locator('nav [aria-current="step"]').getAttribute('data-level'),level.id,current)
        const fresh=formsIn(part.body).filter(id=>!seen.has(id))
        for(const [i,id] of fresh.entries()){
          const dialog=page.locator('dialog.syntax-preview[open]')
          assert.equal(await dialog.getAttribute('data-card'),id,current)
          assert.equal(await dialog.locator('.syntax-code').textContent(),syntax[id].code,current)
          assert.equal(await dialog.locator('.syntax-note p').textContent(),syntax[id].explanation.replaceAll('~',''),current)
          await button(i+1===fresh.length?'Start practice':'Next').click()
          seen.add(id)
        }
        assert.equal(await page.locator('dialog[open]').count(),0,current)
        const shown=await page.locator('.reference-bar [data-ref]').evaluateAll(nodes=>
          nodes.map(n=>[n.dataset.ref,n.querySelector('span').textContent,n.title]))
        const scope=part.kind==='nng'?nngResources(part.section,levels.slice(0,index).map(l=>l.id)):undefined
        const references=courseReferences(current,scope)
        assert(references.length>0,current)
        assert.deepEqual(shown.slice().sort(),references.map(d=>[d.name,statement(d),d.name+' : '+d.signature]).sort(),current)
        const overflow=await page.locator('.reference-bar .nearby').evaluate(row=>row.scrollWidth>row.clientWidth+1)
        if(!overflow)assert.deepEqual(shown.map(d=>d[0]),references.map(d=>d.name),current)
        if(current==='3.6/18/proof/1')assert.equal(shown[0][0],'div_pos')
        if(current==='3.6/27/proof/1')assert.equal(shown[0][0],'lt_of_le_of_ne')
        assert.equal(await page.locator('.practice-rule').count(),Number(explicitPractice(part)),current)
        assert.equal(await page.locator('.reference-bar .calc-link').count(),Number(formsIn(part.body).includes('calc')),current)
        assert.equal(await page.locator('.visual-panel .tree-node').count(),1,current+' should start with its own goal')
        if(parts.length>1)assert.equal(await page.locator('[data-proof][aria-current="step"]').getAttribute('data-proof'),String(part.index+1))
        await button('Show hint').click()
        if(part.kind==='nng'){
          assert(await page.locator('.answer-lead').isVisible(),current)
          assert(!(await page.locator('.answer-code').isVisible()),current)
          await page.locator('.answer-disclosure summary').click()
          assert(await page.locator('.answer-code').isVisible(),current)
        }
        const answer=await page.locator('.answer-code').textContent()
        assert.equal(answer,hintAnswer(part),current)
        assert.equal(answer.replace(/^ *-- .*?\n/gm,''),part.answer.replace(/^ *-- .*?\n/gm,''),current)
        await button('Close').click()
        assert.equal(await count(),index,current+' premature credit')
        const checked=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===answer,{timeout:58000})
        await page.locator('.cm-content').focus()
        await page.keyboard.press('ControlOrMeta+a')
        await page.keyboard.insertText(answer)
        await page.keyboard.press('ControlOrMeta+Enter')
        const data=await (await checked).json()
        assert.equal(data.status,'proved',current+' '+JSON.stringify(data.messages))
        await status('proved')
        solved.add(current)
        if(part.index+1<parts.length){
          const next=button('Continue proof '+(part.index+2))
          await next.waitFor()
          assert.equal(await count(),index,current+' must not finish the level')
          await next.click()
        }else{
          await button('View score').waitFor()
          assert.equal(await count(),index+1,current+' must finish the level')
        }
      }
      if(level.section!==levels[index+1]?.section)console.log(level.section,index+1,'levels,',solved.size,'proofs,',seen.size,'forms')
      if(index+1<levels.length)await button('Next level').click()
    }
    assert.equal([...solved].filter(key=>!key.startsWith('0.')).length,114)
    assert.equal(solved.size,193)
    const courseForms=new Set(levels.flatMap(proofsFor).flatMap(part=>formsIn(part.body)))
    const notIntroduced=Object.keys(syntax).filter(id=>!courseForms.has(id)).sort()
    assert.deepEqual(notIntroduced,['simp_add','tauto'])
    assert.deepEqual([...seen].sort(),[...courseForms].sort())
    assert.equal(seen.size,Object.keys(syntax).length-notIntroduced.length)
    assert(await button('Next level').isDisabled())
    const points=await page.locator('.score-btn strong').innerText()
    await page.reload()
    await status('proved')
    await button('View score').click()
    assert.equal(await count(),156)
    const awards=await page.locator('[data-score-level]').evaluateAll(list=>list.map(row=>row.dataset.scoreLevel))
    assert.equal(awards.filter(id=>!id.startsWith('0.')).length,77)
    assert.deepEqual(awards.sort(),levels.map(l=>l.id).sort())
    assert.equal(await page.locator('[data-total-points]').innerText(),points)
    assert.deepEqual(errors,[])
    console.log('Reload restored 156 distinct awards for 193 verified submissions and 54 first-encounter introductions. simp_add and tauto retain their dedicated NNG no-credit checks.')
  } catch(e) {
    console.error(current,errors)
    await page.screenshot({path:'.local/course-error-'+Date.now()+'.png'})
    throw e
  }
},process.env.COURSE_TEST_DIST&&resolve(process.env.COURSE_TEST_DIST))
