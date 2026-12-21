import assert from 'node:assert/strict'
import {checkUI} from './nng-ui.mjs'
import {tutorialFor} from '../src/course/nngTutorials.ts'
import {levelById} from '../src/course/levels.ts'

await checkUI('tutorial-interaction',async open=>{
  const {page,btn,el,stored,shot,exercise}=await open(1366,860,'reduce')
  const dialog=page.getByRole('dialog',{name:'NNG tutorials'})
  const code=dialog.locator('.cm-content')
  const press=key=>page.keyboard.press(key)
  const focused=locator=>locator.evaluate(e=>e===document.activeElement)
  async function activate(locator,max=15){
    await locator.waitFor()
    for(let i=0;i<max&&!await focused(locator);i++)await press('Tab')
    assert(await focused(locator),'Unreachable by Tab · '+await locator.innerText())
    await press('Enter')
  }
  const gap=async()=>{
    await page.evaluate(()=>document.fonts.ready)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    assert(await focused(code))
    const metrics=await code.evaluate(e=>{
      const selection=getSelection(),rect=selection.getRangeAt(0).getBoundingClientRect()
      const host=e.closest('.code-host').getBoundingClientRect()
      const top=e.querySelector('.cm-line').getBoundingClientRect().top
      return {word:selection.toString(),width:rect.width,height:rect.height,header:top>=host.top,
        inEditor:rect.top>=host.top&&rect.bottom<=host.bottom&&rect.left>=host.left&&rect.right<=host.right,
        onTop:e.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))}
    })
    assert.equal(metrics.word,'sorry')
    assert(metrics.width>10&&metrics.height>10&&metrics.header&&metrics.inEditor&&metrics.onTop,JSON.stringify(metrics))
  }

  // Enter the first tutorial without a pointer. The existing lesson remains
  // visible behind it, but cannot receive Tab or run its proof.
  await activate(btn('Dark mode'),40)
  assert.equal(await el('html').getAttribute('data-theme'),'dark')
  assert.equal(await el('html').getAttribute('data-motion'),'reduce')
  await activate(btn('Start tutorial'),60)
  await activate(dialog.getByRole('button',{name:'n : ℕ',exact:true}))
  assert.match(await dialog.getByRole('status').innerText(),/Try again/)
  await activate(btn('n + 2 = n + 2'))
  await activate(btn('Try in Lean'))
  await gap()
  await shot('keyboard-dark')
  await press('Tab')
  assert(await focused(dialog.getByRole('button',{name:'Run',exact:true})))
  await press('Shift+Tab')
  assert(await focused(code))
  await press('Escape')
  await dialog.waitFor({state:'detached'})
  assert(await focused(btn('Continue tutorial')),'Escape should return to the trigger')
  await press('Enter')
  await code.waitFor()
  await gap()
  await page.keyboard.type('rfl')
  await press('ControlOrMeta+Enter')
  await dialog.locator('[data-outcome=complete]').waitFor({timeout:58000})
  await activate(btn('Practice NNG 1'))
  await el('.check-row.incomplete').waitFor()
  assert.equal(await el('.cm-content').innerText(),levelById('0.1/1').starter)
  assert.equal(await stored('complete'),null)
  console.log('Keyboard and dark reduced motion · visible selected gap, Tab, Escape, typing, Run and transfer')

  const id='0.1/2',t=tutorialFor(id),d=t.drills[0]
  await exercise(id)
  const timer='level-time/'+id
  await btn('Start tutorial').click()
  await btn(t.choices.find(c=>c.correct).answer).click()
  await btn('Try in Lean').click()
  await gap()
  const paused=await stored(timer)
  assert.equal(typeof paused,'number')
  // Hold the parsed response only after the genuine Lean request has
  // completed. Both stale answers below must really have proved the goal.
  const delay=async()=>{
    await page.evaluate(()=>{
      const parse=Response.prototype.json
      Response.prototype.json=async function(){
        if(!this.url.endsWith('/api/check'))return parse.call(this)
        Response.prototype.json=parse
        const data=await parse.call(this)
        await new Promise(resolve=>{window.held={status:data.status,release:resolve}})
        return data
      }
    })
    await press('ControlOrMeta+Enter')
    await page.waitForFunction(()=>window.held,undefined,{timeout:58000})
    assert.equal(await page.evaluate(()=>window.held.status),'proved')
    assert.match(await dialog.getByRole('status').innerText(),/Checking/)
  }
  const release=async()=>{
    await page.evaluate(()=>{
      window.held.release()
      window.held=null
    })
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }
  await page.keyboard.type('rw [same]')
  await delay()
  await press('ControlOrMeta+a')
  await page.keyboard.insertText(d.starter)
  await press('ControlOrMeta+Enter')
  await dialog.locator('[data-outcome=incomplete]').waitFor()
  await release()
  assert(await dialog.locator('[data-outcome=incomplete]').isVisible())
  assert.equal(await stored('tutorial/nng/'+id+'/done'),null)
  await page.waitForTimeout(5250)
  assert.equal(await stored(timer),paused,'Timer must stay paused across a complete save interval')
  await code.focus()
  await press('ControlOrMeta+a')
  await page.keyboard.insertText(d.solution)
  await delay()
  await press('Escape')
  await dialog.waitFor({state:'detached'})
  await release()
  assert.equal(await stored('tutorial/nng/'+id+'/done'),null)
  assert.equal(await stored('tutorial/nng/'+id+'/draft/1'),d.solution)
  assert.equal(await stored('complete'),null)
  assert.equal(await stored('level-score/'+id),null)
  assert.equal(await el('.cm-content').innerText(),levelById(id).starter)
  await btn('Continue tutorial').click()
  assert((await stored(timer))>paused,'Leaving a tutorial must restart the exercise timer')
  await press('ControlOrMeta+Enter')
  await dialog.locator('[data-outcome=complete]').waitFor()
  assert.equal(await stored('tutorial/nng/'+id+'/done'),true)
  await shot('checked-after-retry')
  console.log('Genuine delayed successes ignored across an edit, a later submission and dismissal. Clock paused for more than five seconds and resumed.')
})
