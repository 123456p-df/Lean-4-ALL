import assert from 'node:assert/strict'
import {checkUI} from './nng-ui.mjs'
import {nngLevels} from '../src/course/nng.ts'
import {tutorialFor,tutorials} from '../src/course/nngTutorials.ts'

await checkUI('tutorial-course',async open=>{
  const {page,el,btn,shot,stored,exercise}=await open(1152,760)
  const dialog=page.getByRole('dialog',{name:'NNG tutorials'})
  const click=async name=>dialog.getByRole('button',{name,exact:true}).click()
  const code=dialog.locator('.cm-content')
  const status=dialog.getByRole('status')
  const tidy=text=>text.replaceAll('~','').replace(/\s+/g,' ').trim()
  const keys=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>
    k.startsWith('lean-for-all.v1.')&&!k.startsWith('lean-for-all.v1.tutorial/nng/'))))
  const before=await keys()
  const shots=new Set(['0.1/6','0.2/1','0.3/4','0.4/3','0.5/1','0.6/7','0.7/7','0.8/8','0.9/10'])
  await btn('Start tutorial').click()
  let total=0,incorrect=0
  for(const [j,t] of tutorials.entries()){
    const ordinal=nngLevels.findIndex(n=>n.id===t.before)+1
    assert.equal(await dialog.locator('h3').innerText(),t.title)
    assert.equal(tidy(await dialog.locator('.tutorial-tip').innerText()),tidy(t.tip),t.before+' · explain before asking')
    assert.equal(await dialog.locator('legend').innerText(),t.question)
    assert.equal(await dialog.locator('.predict button').count(),t.choices.length)
    assert.match(await dialog.locator('.tutorial-position').innerText(),new RegExp('NNG '+ordinal+'\\b'))
    for(const opt of t.choices.filter(c=>!c.correct)){
      await click(opt.answer)
      assert(tidy(await status.innerText()).includes(tidy(opt.reason)),t.before+' wrong choice')
      assert.equal(await btn('Try in Lean').count(),0)
      incorrect++
    }
    const right=t.choices.find(c=>c.correct)
    await click(right.answer)
    assert(tidy(await status.innerText()).includes(tidy(right.reason)),t.before)
    await click('Try in Lean')
    for(const [i,d] of t.drills.entries()){
      const name=t.before+' #'+(i+1)
      assert.equal((await code.locator('.cm-line').allTextContents()).join('\n'),d.starter,name)
      const recap=dialog.locator('.tutorial-recap')
      assert.equal(await recap.getAttribute('open'),null)
      await recap.locator('summary').click()
      assert.equal(await recap.locator('pre').innerText(),t.sample)
      assert(tidy(await recap.innerText()).includes(tidy(t.tip)),name)
      await recap.locator('summary').click()
      assert.equal((await code.locator('.cm-line').allTextContents()).join('\n'),d.starter,name)
      assert.equal(await dialog.locator('[aria-label="Tutorial solution"]').count(),0)
      await click('Give me a clue')
      assert(tidy(await dialog.locator('.tutorial-help').innerText()).includes(tidy(d.clue)),name)
      assert.equal(await dialog.locator('[aria-label="Tutorial solution"]').count(),0)
      await click('Show tutorial solution')
      assert.equal(await dialog.locator('[aria-label="Tutorial solution"]').textContent(),d.solution,name)
      await code.focus()
      await page.keyboard.press('ControlOrMeta+a')
      await page.keyboard.insertText(d.solution)
      const [response]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith('/api/check')&&r.request().postDataJSON().code===d.solution,{timeout:58000}),
        click('Run')
      ])
      assert.equal((await response.json()).status,'proved',name)
      await dialog.locator('[data-outcome=complete]').waitFor()
      assert(tidy(await status.innerText()).includes(tidy(d.takeaway)),name)
      total++
      if(i<t.drills.length-1){
        assert.equal(await stored('tutorial/nng/'+t.before+'/done'),null,name)
        await click('Next step')
      }
    }
    assert.equal(await stored('tutorial/nng/'+t.before+'/done'),true,t.before)
    assert(await btn('Practice NNG '+ordinal).isVisible())
    assert.equal(await stored('complete'),null)
    if(shots.has(t.before))await shot('checked-'+ordinal)
    if(j<tutorials.length-1)await click('Next tutorial')
    if((j+1)%10===0)console.log(j+1,'tutorials',total,'proofs',incorrect,'corrections')
  }
  await click('All tutorials')
  assert.equal(await dialog.locator('[data-done=true]').count(),tutorials.length)
  assert.deepEqual(await keys(),before,'Only tutorial state may change')
  await shot('complete-index')
  await click('Close')
  for(const [i,l] of nngLevels.entries()){
    await exercise(l.id)
    const t=tutorialFor(l.id)
    assert((await el('.tutorial-entry').innerText()).includes(t.title),l.id+' '+t.title)
    await btn('Review tutorial').click()
    assert.equal(await dialog.locator('h3').innerText(),t.title)
    assert.match(await dialog.locator('.tutorial-position').innerText(),new RegExp('NNG '+(i+1)+'\\b'))
    await click('Close')
    assert.equal(await stored(l.id+'/proof/1'),null)
    assert.equal(await stored('complete'),null)
  }
  console.log(tutorials.length,'tutorials',total,'proofs',incorrect,'wrong choices and feedback',nngLevels.length,'practice links')
})
