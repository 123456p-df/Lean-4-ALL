import assert from 'node:assert/strict'
import {browserTest} from './host.mjs'
import {byId} from '../src/course/lessons.ts'

await browserTest(async(browser,url)=>{
  const page=await browser.newPage({viewport:{width:1420,height:900},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
  page.setDefaultTimeout(8500)
  const el=s=>page.locator(s)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const uses=name=>el('.term-list [data-definition="'+name+'"]')
  const code=async()=>(await el('.cm-line').allTextContents()).join('\n')
  const load=async(text,status='proved')=>{
    await el('.cm-content').focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(text)
    const request=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===text,{timeout:58000})
    await btn('Run').click()
    const data=await (await request).json()
    assert.equal(data.status,status,JSON.stringify(data.messages))
    await el('.check-row.'+status).waitFor()
    await btn('Translation').click()
    await el('.translation').waitFor()
    return data
  }
  await page.goto(url)
  await el('.check-row.proved').waitFor({timeout:58000})
  const neg='example (P : Prop) (hn : ¬ P) : ¬ P := by\n  exact hn'
  await load(neg)
  assert.equal(await uses('Not').count(),1,'one negation, with its origins grouped')
  assert.match(await uses('Not').innerText(),/¬\s*P/)
  assert.match(await uses('Not').innerText(),/Goal/)
  assert.match(await uses('Not').innerText(),/Hypothesis hn/)
  await uses('Not').click()
  assert.match(await el('.unfold pre').first().innerText(),/P → False/)
  assert.match(await el('.unfold').first().innerText(),/¬\s*P/)
  assert.equal(await code(),neg)
  await btn('Fold Not').click()
  assert.equal(await el('.unfold pre').count(),0)

  const compare='example (f g : ℕ → ℕ) (hf : Monotone f) (hf2 : Monotone f) (hg : Monotone g) : Monotone f ∧ Monotone g := by\n  exact ⟨hf, hg⟩'
  await load(compare)
  assert.equal(await uses('Monotone').count(),2)
  const f=uses('Monotone').filter({hasText:'Monotone f'})
  assert.match(await f.innerText(),/Hypothesis hf\b[\s\S]*Hypothesis hf2/)
  assert.match(await f.innerText(),/Goal/)
  const g=uses('Monotone').filter({hasText:'Monotone g'})
  await g.click()
  assert.match(await el('.unfold pre').first().innerText(),/g .*≤ g /)
  assert.doesNotMatch(await el('.unfold pre').first().innerText(),/f .*≤ f /)
  assert.equal(await code(),compare)
  await f.click()
  assert.match(await el('.unfold pre').first().innerText(),/f .*≤ f /)
  await el('.term-list').scrollIntoViewIfNeeded()
  await el('.translation').screenshot({path:'.local/definitions-desktop.png'})

  const nested='example (P Q : Prop) (h : ¬ P ∧ ¬ Q) : ¬ P ∧ ¬ Q := by\n  exact h'
  await load(nested)
  assert.equal(await uses('Not').count(),2)
  const applications=await el('.unfold .definition-application').allTextContents()
  assert.equal(applications.length,2)
  assert.match(applications[0],/¬\s*P/)
  assert.match(applications[1],/¬\s*Q/)
  await btn('Unfold Not').last().click()
  assert.match(await el('.unfold pre').innerText(),/Q → False/)
  assert.equal(await code(),nested)

  const limit=byId('3.6').example.split('  intro ε')[0]+'  sorry'
  for(const op of ['<','≤']){
    const source=limit.replace('< ε',op+' ε')
    await load(source,'incomplete')
    assert.equal(await uses('ConvergesTo').count(),3)
    const entry=uses('ConvergesTo').filter({hasText:'ConvergesTo t 0'})
    assert.match(await entry.innerText(),/Hypothesis ct/)
    await entry.click()
    assert((await el('.unfold pre').first().innerText()).includes('t n - 0| '+op+' ε'))
    assert.match(await el('.unfold .definition-application').last().innerText(),/\|t n - 0\|/)
    await btn('Unfold abs').click()
    assert.match(await el('.unfold pre').last().innerText(),/max/)
    assert.equal(await code(),source)
    await page.setViewportSize({width:320,height:760})
    if(await btn('Close outline').isVisible())await btn('Toggle course outline').click()
    assert(await el('.translation').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'translation fits the panel')
    await el('.term-list').scrollIntoViewIfNeeded()
    await entry.click({trial:true})
    await el('.translation').screenshot({path:'.local/definitions-phone.png'})
    await page.setViewportSize({width:1420,height:900})
  }
  assert.deepEqual(errors,[])
  console.log('Definitions · real applications and origins, Not, Monotone, repeated and nested inputs, edited ConvergesTo, abs, preserved source and 320 px')
})
