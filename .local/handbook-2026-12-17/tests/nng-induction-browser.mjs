import assert from 'node:assert/strict'
import {checkUI} from './nng-ui.mjs'
import {grouped,separate,partial,failed,missing,bulletRewrite,extraDirect,simultaneous} from './nng-induction-fixtures.mjs'

await checkUI('nng-induction-replay',async open=>{
  const desk=await open(1360,900,'no-preference')
  const {el,btn,page,exercise,submit,shot}=desk
  await exercise('0.2/1')
  await btn('Example').click()
  await desk.status('proved')
  await submit(grouped)
  await btn('Animation').click()
  const scene=el('.scene[data-effect="induction"]')
  const next=btn('Next animation step')
  const move=async action=>{await action();await scene.locator('[data-induction-frame]').waitFor();
    await el('.scene[data-moving="false"]').waitFor({timeout:7000})}
  await scene.waitFor()
  assert.equal(await scene.getAttribute('data-frame'),'0')
  const play=el('.step-player').getByRole('button',{name:/^Play animation/})
  await play.click()
  const moving=el('.scene[data-effect="induction"][data-moving="true"]')
  await moving.waitFor()
  await el('.step-player').getByRole('button',{name:/^Pause animation/}).click()
  await el('.scene[data-moving="false"]').waitFor()
  const paused=await scene.getAttribute('data-progress')
  await page.waitForTimeout(90)
  assert.equal(await scene.getAttribute('data-progress'),paused)
  await move(()=>btn('Previous animation step').click())
  await move(()=>next.click())
  assert.deepEqual(await scene.locator('[data-case]').evaluateAll(els=>els.map(e=>e.getAttribute('data-case'))),['zero','succ'])
  assert.match(await scene.locator('[data-case="succ"]').innerText(),/Induction hypothesis[\s\S]*ih/)
  await shot('cases-desktop')
  const frames=[]
  for(let i=0;i<15&&!await next.isDisabled();i++){
    await move(()=>next.click())
    const frame=scene.locator('[data-induction-frame]')
    frames.push([await frame.getAttribute('data-stage'),await frame.getAttribute('data-branch'),await frame.innerText()])
    if(frames.at(-1)[2].includes('Use ih'))await shot('induction-hypothesis')
  }
  assert.deepEqual(frames.filter(x=>x[0]==='branch').map(x=>x[1]),['zero','succ'])
  assert(frames.some(([stage,branch,t])=>stage==='rewrite'&&branch==='zero'&&t.includes('add_comm')))
  assert(frames.some(([stage,branch,t])=>stage==='rewrite'&&branch==='succ'&&t.includes('Nat.add_succ')))
  assert(frames.some(([stage,branch,t])=>stage==='rewrite'&&branch==='succ'&&t.includes('Use ih')))
  assert.match(frames.at(-1)[2],/Both cases proved/)
  const narrow=await open(320,730)
  const mobileNext=narrow.btn('Next animation step')
  const mobileScene=narrow.el('.scene[data-effect="induction"]')
  await narrow.exercise('0.2/1')
  await narrow.btn('Example').click()
  await narrow.status('proved')
  for(const [code,status,last] of [[separate,'proved','Both cases proved'],
    [partial,'incomplete','The succ case still needs a proof'],
    [failed,'error','Lean rejected a tactic in the succ case'],
    [missing,'error','The succ case is still open'],
    [bulletRewrite,'proved','Both cases proved'],
    [extraDirect,'error','Both cases proved']]){
    await narrow.submit(code,status)
    // Open the induction replay from whichever branch the cursor is in.
    await narrow.btn('Proof tree').click()
    await narrow.btn('Animation').click()
    await mobileScene.waitFor()
    assert.equal(await mobileScene.getAttribute('data-frame'),'0')
    await mobileNext.click()
    await mobileScene.locator('[data-case="succ"]').waitFor()
    if(code===separate){
      assert.equal(await mobileScene.getAttribute('data-moving'),'false')
      assert(await narrow.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      const readout=await narrow.el('.animation .step-readout').boundingBox()
      const previousBox=await narrow.btn('Previous animation step').boundingBox()
      const nextBox=await mobileNext.boundingBox()
      assert(readout&&previousBox&&nextBox)
      assert(readout.y+readout.height<=Math.min(previousBox.y,nextBox.y),'The long step label must fit above the controls')
      await narrow.shot('cases-320')
    }
    let total=0, usedHypothesis=false
    while(!await mobileNext.isDisabled()&&++total<18){
      await mobileNext.click()
      if((await mobileScene.innerText()).includes('Use ih'))usedHypothesis=true
    }
    assert(total<18,'Replay should have a reachable final state')
    assert.match(await mobileScene.innerText(),new RegExp(last))
    if(code===failed)await narrow.shot('failed-320')
    if(code===bulletRewrite){
      assert(usedHypothesis,'The replay should show the newly named hypothesis in use')
      await narrow.shot('bullet-proved-320')
    }
    if(code===extraDirect)assert.match(await mobileScene.innerText(),/The full document still has Lean errors/)
  }
  await narrow.submit(simultaneous)
  await narrow.btn('Proof tree').click()
  await narrow.el('.cm-line').filter({hasText:'induction n'}).click()
  await narrow.btn('Animation').click()
  assert.equal(await mobileScene.count(),0)
  await narrow.el('.scene[data-effect="state"]').waitFor()
})
