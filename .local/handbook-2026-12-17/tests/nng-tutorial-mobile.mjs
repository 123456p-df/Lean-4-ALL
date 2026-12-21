import assert from 'node:assert/strict'
import {checkUI} from './nng-ui.mjs'
import {tutorialFor} from '../src/course/nngTutorials.ts'
import {levelById} from '../src/course/levels.ts'

await checkUI('tutorial-mobile',async open=>{
  const {page,el,btn,exercise,submit,stored,status,shot}=await open(320,568,'no-preference',{
    isMobile:true,hasTouch:true,deviceScaleFactor:2
  })
  const dialog=page.getByRole('dialog',{name:'NNG tutorials'})
  const tap=async locator=>locator.tap()
  const noOverflow=async label=>assert(await page.evaluate(()=>
    document.documentElement.scrollWidth<=innerWidth+1),label+' must not scroll horizontally')
  const click=async name=>tap(dialog.getByRole('button',{name,exact:true}))
  const code=dialog.locator('.cm-content')
  const text=async()=>(await code.locator('.cm-line').allTextContents()).join('\n')
  const replace=async value=>{
    await code.focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(value)
  }
  const id='0.1/2',tutorial=tutorialFor(id),drill=tutorial.drills[0]
  const exerciseDraft=levelById(id).starter+'\n  -- saved on the phone'
  await exercise(id)
  await noOverflow('Exercise intro')
  await submit(exerciseDraft,'incomplete')
  await tap(btn('Start tutorial'))
  await dialog.waitFor()
  await noOverflow('Tutorial prediction')
  await click(tutorial.choices.find(c=>!c.correct).answer)
  assert.match(await dialog.getByRole('status').innerText(),/Try again/)
  await click(tutorial.choices.find(c=>c.correct).answer)
  await click('Try in Lean')
  await code.waitFor()
  await noOverflow('Tutorial editor')
  const bodyMetrics=await dialog.locator('.dialog-body').evaluate(e=>({
    clientHeight:e.clientHeight,scrollHeight:e.scrollHeight
  }))
  assert(bodyMetrics.scrollHeight>bodyMetrics.clientHeight,'Long lessons should scroll inside the mobile dialog')
  assert.equal(await text(),drill.starter)
  const partial=drill.starter.replace('sorry','rw [missing]')
  await replace(partial)
  await click('Run')
  await dialog.locator('[data-outcome=error]').waitFor({timeout:58000})
  assert.equal(await stored('tutorial/nng/'+id+'/draft/1'),partial)
  await shot('touch-error')
  await click('Close')
  assert.equal(await el('.cm-content').innerText(),exerciseDraft)
  assert(await btn('Continue tutorial').isVisible())

  await page.reload()
  await status('incomplete')
  assert.equal(await el('.cm-content').innerText(),exerciseDraft)
  await tap(btn('Continue tutorial'))
  assert.equal(await text(),partial)
  assert(await code.evaluate(e=>document.activeElement===e),'Resume should focus the mobile editor')
  await noOverflow('Resumed tutorial')
  await replace(drill.solution)
  await click('Run')
  await dialog.locator('[data-outcome=complete]').waitFor({timeout:58000})
  assert.equal(await stored('tutorial/nng/'+id+'/done'),true)
  await shot('touch-complete')
  await click('Practice NNG 2')
  assert.equal(await el('.cm-content').innerText(),exerciseDraft)
  assert.equal(await stored('level-score/'+id),null)
  assert.equal(await stored('complete'),null)
  await noOverflow('Returned exercise')
  console.log('320 px touch · predict, edit, run, interrupt, reload, resume, complete and return to the preserved exercise')
})
