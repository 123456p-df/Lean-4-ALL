import assert from 'node:assert/strict'
import {browserTest,skipIntro} from './host.mjs'

await browserTest(async(browser,url,controls)=>{
  const errors=[]
  let page
  const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true})
  const scene=()=>page.locator('.animation .scene')
  const frame=selector=>page.locator('.animation .scene'+selector)
  const play=()=>button('Play animation')
  const done=()=>frame('[data-progress="1"][data-moving="false"]').waitFor({timeout:4200})
  async function fresh(id,reducedMotion,mode='Example',snippet,proof,topic){
    await page?.close()
    page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion})
    page.setDefaultTimeout(9000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
    await page.addInitScript(where=>{
      localStorage.setItem('lean-for-all.v1.location',JSON.stringify(where))
      localStorage.setItem('lean-for-all.v1.reduce',matchMedia('(prefers-reduced-motion: reduce)').matches)
    },{id,mode,snippet,proof})
    await page.goto(url)
    await page.locator('.check-row.'+(mode==='Example'?'proved':'incomplete')).waitFor({timeout:58000})
    if(!topic)return skipIntro(page)
    const preview=page.getByRole('dialog',{name:'New syntax',exact:true})
    await preview.waitFor()
    while(await preview.getAttribute('data-card')!==topic)await button('Next',preview).click()
    return preview
  }
  async function animation(id,reduce){
    await fresh(id,reduce?'reduce':'no-preference')
    await button('Animation').click()
    assert.equal(await scene().getAttribute('data-progress'),'0')
  }
  // Record the whole run, so a test can require both transient visual evidence
  // and the absence of a manual stop without pausing to inspect that evidence.
  const observe=selector=>page.evaluate(s=>new Promise((resolve,reject)=>{
    const root=document.querySelector(s)
    const started=performance.now(),frames=[]
    function sample(){
      const p=Number(root.dataset.progress)
      if(p>0&&p<1)frames.push({p,frame:root.dataset.frame??null,moving:root.dataset.moving??root.dataset.playing,
        bomb:root.querySelector('.simp-mark text')?.textContent??null,
        particles:[...root.querySelectorAll('.particles i')].some(n=>Number(n.style.opacity)>.25&&Number(n.style.opacity)<1),
        normals:[...root.querySelectorAll('.ring-normal')].map(n=>n.getAttribute('aria-hidden'))})
      if(p===1){resolve(frames);return}
      if(performance.now()-started>4300){reject(Error('The quick animation never reached its result. Last progress '+p));return}
      requestAnimationFrame(sample)
    }
    sample()
  }),selector)
  const evidence=(frames,tactic)=>{
    assert(frames.length>20,'sample real motion')
    assert(frames.every(f=>f.moving==='true'),'no intermediate pause')
    assert.equal(new Set(frames.map(f=>f.frame)).size,1,'one visual advance')
    assert(frames.some(f=>f.bomb===tactic)&&frames.some(f=>f.particles),'actual impact and particles')
    if(tactic==='ring'){
      const left=frames.findIndex(f=>f.normals.join(',')==='false,true')
      const both=frames.findIndex(f=>f.normals.join(',')==='false,false')
      assert(left>=0&&both>left,'left normal form precedes right')
    }
  }
  for(const [id,tactic] of [['2.1','simp'],['2.2','ring']]){
    await animation(id,false)
    const [samples]=await Promise.all([observe('.animation .scene'),button('Next animation step').click()])
    await done()
    evidence(samples,tactic)
    assert(await button('Next animation step').isDisabled())
    assert.match(await scene().innerText(),/Goal solved/)
    await button('Replay animation').click()
    await done()
    await play().waitFor()
    assert.match(await scene().innerText(),/Goal solved/)
    if(tactic==='simp'){
      await button('Detailed').click()
      const rules=[]
      for(let i=0;i<6;i++){
        await button('Next animation step').click()
        await page.locator('.trace>button').waitFor()
        rules.push(await page.locator('.trace>button').innerText())
      }
      assert.deepEqual(rules,['mul_one','zero_add','zero_mul','add_zero','add_zero','eq_self'])
      await button('Next animation step').click()
      assert.match(await page.locator('.trace').innerText(),/Goal solved/)
      controls.trace=false
      await button('Run').click()
      await page.getByText('No trace · states only',{exact:true}).waitFor()
      assert(await button('Detailed').isDisabled())
      await button('Next animation step').click()
      await done()
      assert.match(await scene().innerText(),/Goal solved/)
      controls.trace=undefined
    }
    await animation(id,true)
    await button('Next animation step').click()
    await done()
    assert.equal(await scene().locator('.simp-mark, .particles').count(),0)
    assert.match(await scene().innerText(),/Goal solved/)
  }

  for(const [id,mode,snippet,proof,tactic] of [['2.2','Exercise',undefined,undefined,'ring'],['3.4','Textbook level',34,1,'simp']]){
    const preview=await fresh(id,'no-preference',mode,snippet,proof,tactic)
    evidence(await observe('.syntax-scene'),tactic)
    await preview.locator('.syntax-note p').waitFor()
    assert.match(await preview.locator('.syntax-scene').innerText(),/Goal solved/)
    const reduced=await fresh(id,'reduce',mode,snippet,proof,tactic)
    assert.equal(await reduced.locator('.syntax-scene').getAttribute('data-progress'),'1')
    assert.equal(await reduced.locator('.simp-mark, .particles').count(),0)
    await button('Show before',reduced).click()
    assert.equal(await reduced.locator('.syntax-scene').getAttribute('data-progress'),'0')
    await button('Show after',reduced).click()
    assert.equal(await reduced.locator('.syntax-scene').getAttribute('data-progress'),'1')
  }
  assert.deepEqual(errors,[])
  console.log('Quick simp and ring · one Next, uninterrupted motion, impact, both forms, replay, trace, reduced motion and syntax cards')
})
