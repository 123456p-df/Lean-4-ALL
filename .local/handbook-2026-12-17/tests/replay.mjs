import {openConjunction} from './host.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {browserTest,skipIntro} from './host.mjs'
import {byId} from '../src/course/lessons.ts'

await browserTest(async (browser,url)=>{
  const page=await browser.newPage({viewport:{width:1440,height:940}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10000)
  const el=s=>page.locator(s)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const status=name=>el('.check-row.'+name).waitFor({timeout:60000})
  const numbers=()=>Promise.all(['.tree-node','.terminal.solved'].map(s=>el(s).count()))
  const next=()=>btn('Next step').click()
  const manual=()=>btn('Next animation step').click()
  const scene=el('.scene')
  const click=name=>btn(name).click()
  const lessonLink=id=>el('nav .chapter-items button').filter({hasText:id})
  const settled=frame=>page.waitForFunction(i=>{
    const data=document.querySelector('.scene')?.dataset
    return data?.frame===String(i)&&data.moving==='false'
  },frame)
  const code=el('.cm-content')
  const store=name=>page.evaluate(k=>JSON.parse(localStorage.getItem('lean-for-all.v1.'+k)),name)
  const expected=ms=>100+Math.max(0,50-Math.floor(ms/6000))
  const solution=id=>byId(id).starter+'\n  '+byId(id).solution
  const assertScore=async(points,count)=>{
    await click('Score')
    assert.equal(await el('[data-total-points]').textContent(),String(points))
    assert.equal(await el('.score-levels li').count(),count)
    await click('Close')
  }
  const patchCode=async(text,expected)=>{
    const reply=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===text,{timeout:60000})
    await code.focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(text)
    await click('Run')
    const result=await (await reply).json()
    assert.equal(result.status,expected,JSON.stringify(result.messages))
    await status(expected)
    return result
  }
  const run=Date.now()
  try{
    await page.goto(url)
    await openConjunction(page)
    await status('proved')
    assert.deepEqual(await numbers(),[1,0],'Only the original goal is visible at the start')
    assert.equal(await el('.edge-label').count(),0)
    await next()
    assert.deepEqual(await numbers(),[3,0])
    await page.waitForFunction(()=>[...document.querySelectorAll('.connectors .tree-edge')].some(path=>{
      const v=parseFloat(getComputedStyle(path).strokeDashoffset)
      return v>0.08&&v<0.9
    }))
    await next()
    assert.deepEqual(await numbers(),[3,1])
    assert.equal(await el('.branch').filter({has:btn('Goal P')}).locator('.terminal.solved').count(),1)
    await next()
    assert.deepEqual(await numbers(),[3,2])
    await page.waitForFunction(()=>[...document.querySelectorAll('.terminal.solved')].every(el=>getComputedStyle(el).opacity==='1'))
    await el('.visual-panel').screenshot({path:'.local/proof-replay-'+run+'.png'})
    await btn('Previous step').click()
    assert.deepEqual(await numbers(),[3,1])
    await btn('Replay proof').click()
    assert.deepEqual(await numbers(),[1,0])
    await btn('Pause proof').click()

    if(process.env.TREE_ONLY==='1')return
    await btn('Animation').click()
    await manual()
    await page.waitForFunction(()=>{
      const p=Number(document.querySelector('.scene')?.getAttribute('data-progress'))
      return p>0.04&&p<0.45
    })
    await page.waitForFunction(()=>document.querySelector('.scene')?.getAttribute('data-moving')==='false')
    assert.equal(await el('.scene').getAttribute('data-frame'),'1')
    assert.equal(await el('.effect-constructor .anim-after').evaluate(n=>getComputedStyle(n).opacity),'0')
    await manual()
    await page.waitForFunction(()=>{
      const result=document.querySelector('.effect-constructor .anim-after')
      const alpha=result&&Number(getComputedStyle(result).opacity)
      return alpha>.15&&alpha<.8
    })
    await settled(2)
    assert.equal(await el('.effect-constructor .anim-after').evaluate(n=>getComputedStyle(n).opacity),'1')
    await click('Previous animation step')
    await settled(1)
    assert.equal(await el('.effect-constructor .anim-after').evaluate(n=>getComputedStyle(n).opacity),'0')
    console.log('Tree starts at the root, draws real branches, closes one goal at a time and rewinds. Manual Animation Next has intermediate frames.')

    await lessonLink('3.2').click()
    await status('proved')
    await click('Animation')
    assert.equal(await scene.getAttribute('data-effect'),'use')
    assert.equal(await el('.witness-equation').getAttribute('aria-label'),'∃ n, n + 1 = 4')
    assert.equal(await el('.witness-outcome .outcome').count(),0)
    const originalSlot=el('.witness-original .katex-html [data-witness-slot]')
    assert.equal(await originalSlot.innerText(),'n')
    assert.equal(await el('.witness-flight').count(),0)
    await manual()
    await settled(1)
    assert.match(await el('.witness-value .katex-html').innerText(),/^3$/)
    await manual()
    await page.waitForFunction(()=>{
      const position=Number(document.querySelector('.scene')?.getAttribute('data-progress'))
      const flight=document.querySelector('.witness-flight')?.getBoundingClientRect()
      const source=document.querySelector('.witness-value')?.getBoundingClientRect()
      const target=document.querySelector('.witness-original .katex-html [data-witness-slot]')?.getBoundingClientRect()
      const center=rect=>rect.top+rect.height/2
      return position>.29&&position<.41&&flight&&source&&target&&center(flight)<center(source)-5&&center(flight)>center(target)+5
    })
    await click('Pause animation')
    const frozen=await scene.getAttribute('data-progress')
    await page.waitForTimeout(350)
    assert.equal(await scene.getAttribute('data-progress'),frozen,'Pause must freeze in-flight substitution')
    assert.equal(await el('.witness-flight .katex-html').innerText(),'3')
    await el('.visual-panel').screenshot({path:'.local/witness-motion-'+run+'.png'})
    await click('Play animation')
    await page.waitForFunction(()=>{
      const flight=document.querySelector('.witness-flight')?.getBoundingClientRect()
      const slot=document.querySelector('.witness-original .katex-html [data-witness-slot]')?.getBoundingClientRect()
      const center=r=>[r.left+r.width/2,r.top+r.height/2]
      if(!flight||!slot)return false
      const [x,y]=center(flight),[sx,sy]=center(slot)
      return Math.hypot(x-sx,y-sy)<6
    })
    await settled(2)
    assert.equal(await el('.witness-equation').getAttribute('aria-label'),'3 + 1 = 4')
    assert.equal(await el('.witness-quantifier').evaluate(n=>getComputedStyle(n).opacity),'1')
    await el('.visual-panel').screenshot({path:'.local/witness-substitution-'+run+'.png'})
    await manual()
    await settled(3)
    assert.equal(await el('.witness-quantifier').evaluate(n=>getComputedStyle(n).opacity),'0')
    assert.equal(await el('.witness-outcome .outcome').count(),0)
    await manual()
    await settled(4)
    assert.match(await el('.witness-outcome .outcome').innerText(),/Goal solved/)
    await click('Previous animation step')
    await settled(3)
    assert.equal(await el('.witness-outcome .outcome').count(),0)
    await click('Previous animation step')
    await settled(2)
    assert.equal(await el('.witness-quantifier').evaluate(n=>getComputedStyle(n).opacity),'1')
    await click('Previous animation step')
    await settled(1)
    assert.equal(await el('.witness-equation').getAttribute('aria-label'),'∃ n, n + 1 = 4')
    const open=await patchCode('example : ∃ n : ℕ, n < 4 := by\n  use (discharger := skip) 3\n  decide','proved')
    assert.equal(open.steps[0].witness.instance.lean,'3 < 4')
    assert.equal(open.steps[0].after[0].target.lean,'3 < 4')
    if(await scene.getAttribute('data-effect')!=='use')await click('Previous tactic')
    for(let i=1;i<=4;i++){await manual();await settled(i)}
    assert.match(await el('.witness-outcome').innerText(),/Remaining goal/)
    assert.equal(await el('.witness-outcome .outcome').count(),0)
    const shadowed=await patchCode('example : ∃ n : ℕ, n = n ∧ (∀ n : ℕ, n = n) := by\n  use (discharger := skip) 3\n  exact ⟨rfl, fun _ => rfl⟩','proved')
    const [left,right]=shadowed.steps[0].witness.body.tree.args
    assert(left.args.every(n=>n.witnessBinder))
    assert(right.args[1].args.every(n=>!n.witnessBinder),'A shadowing binder is a different Lean variable')
    const branch=await patchCode('example : (∃ n : ℕ, n + 1 = 4) ∧ True := by\n  constructor\n  use 3\n  trivial','proved')
    const use=branch.steps.find(s=>s.witness)
    assert.deepEqual(use.after.map(g=>g.target.lean),['True'])
    for(let i=0;i<branch.steps.length&&await btn('Previous tactic').isEnabled();i++)await click('Previous tactic')
    for(let i=0;i<branch.steps.indexOf(use);i++)await click('Next tactic')
    assert.equal(await scene.getAttribute('data-effect'),'use')
    await click('Play animation')
    await settled(1)
    await settled(4)
    assert.match(await el('.witness-outcome').innerText(),/Goal solved\s+1 other goal still open/)
    await el('.visual-panel').screenshot({path:'.local/witness-branch-'+run+'.png'})
    const rejected=await patchCode('example : ∃ n : ℕ, n + 1 = 4 := by\n  use True.intro','error')
    assert(!rejected.steps.some(s=>s.witness&&!s.failed))
    assert.notEqual(await scene.getAttribute('data-effect'),'use')
    assert.match(await el('.issue.error').first().innerText(),/Type mismatch in the witness[\s\S]*Your witness has type\s+True\s+Lean expected\s+ℕ/)
    await patchCode('example : ∃ n : ℕ, n + 1 = 4 := by\n  use 2','error')
    assert.match(await el('.issue.error').first().innerText(),/Substituting 2 for n[\s\S]*2 \+ 1 = 4/)
    console.log('Witness selection, paused substitution, binder removal, a solved result, an open goal and a rejected witness all matched Lean.')

    await lessonLink('3.4').click()
    await status('proved')
    const and=byId('3.4').example
    await patchCode(and.replace('exact hq','exact hp'),'error')
    const mismatch=el('.issue.error').first()
    assert.match(await mismatch.innerText(),/Type mismatch[\s\S]*Try this/)
    assert.match(await mismatch.innerText(),/hp proves P\. This goal asks you to prove Q\.[\s\S]*Use exact hq\./)
    assert.match(await mismatch.locator('.issue-facts').innerText(),/You supplied a term of type\s+P\s+Lean expected\s+Q/)
    assert.equal(await mismatch.locator('pre').isVisible(),false)
    await mismatch.locator('summary').click()
    assert.match(await mismatch.locator('pre').innerText(),/has type[\s\S]*P[\s\S]*expected to have type[\s\S]*Q/)
    await mismatch.getByRole('button',{name:/Go to line/}).click()
    await page.waitForFunction(()=>document.activeElement===document.querySelector('.cm-content'))
    const selectedLine=await page.evaluate(()=>document.getSelection()?.anchorNode?.parentElement?.closest('.cm-line')?.textContent)
    assert.match(selectedLine??'',/exact hp/)
    await el('.info-panel').screenshot({path:'.local/friendly-error-'+run+'.png'})
    for(const [text,explanation] of [
      ['example (P : Prop) (hp : P) : P := by\n  exact hP',/could not find hP[\s\S]*contains hp/],
      ['example (x : ℕ) : x + 0 = x := by\n  rw [zero_add]',/Pattern Lean looked for\s+0 \+ \?a\s+Expression to rewrite\s+x \+ 0 = x/],
      ['example (n : ℕ) : 0 + n = n := by\n  rfl',/Left side\s+0 \+ n\s+Right side\s+n/],
      ['example (P Q : Prop) (h : P) : Q := by\n  assumption',/No hypothesis matches this goal/],
      ['example (P : Prop) : P := by\n  simp',/Simplification found no change/],
      ['example (P : Prop) : P := by\n  exact 3',/This goal needs a proof/],
      ['example (P : Prop) : P := by\n  intro h',/There is nothing left to introduce/],
      ['example (P : Prop) : P := by\n  constructor',/This goal has no constructor to use/]
    ]){
      await patchCode(text,'error')
      assert.match(await el('.issue.error').first().innerText(),explanation)
    }
    await patchCode('example : ( := by','error')
    assert.match(await el('.issue.error').first().innerText(),/Syntax is incomplete or out of place/)
    await patchCode('example (P Q : Prop) (hp : P) : P ∧ Q := by\n  constructor\n  exact hp','error')
    assert.match(await el('.issue.error').first().innerText(),/Proof has goals left[\s\S]*Still to prove\s+Q/)
    await patchCode('example : True := by\n  sorry','incomplete')
    assert.match(await el('.issue.warning').first().innerText(),/Proof left unfinished/)
    const unclassified=await patchCode('example : False := by\n  contradiction','error')
    const fallback=el('.issue.error').first()
    assert.match(await fallback.innerText(),/Lean could not check this line/)
    assert(await fallback.locator('pre').isVisible())
    assert.equal((await fallback.locator('pre').innerText()).trim(),unclassified.messages.find(m=>m.severity==='error').text.trim())
    await assertScore(0,0)
    console.log('Type mismatch, syntax, unsolved goals and admission have actionable explanations. The original error and source jump remain available.')

    await click('Exercise')
    await status('incomplete')
    await skipIntro(page)
    await patchCode('example : True := by trivial','proved')
    assert(await el('.hint.warn').isVisible())
    await assertScore(0,0)
    await patchCode(solution('3.4'),'proved')
    await btn('View score').waitFor()
    const first=await store('level-score/3.4')
    assert(Number.isInteger(first))
    await assertScore(expected(first),1)
    await click('Run')
    await status('proved')
    assert.equal(await store('level-score/3.4'),first)
    await lessonLink('3.2').click()
    await click('Exercise')
    await status('incomplete')
    await skipIntro(page)
    await page.waitForTimeout(6200)
    await patchCode(solution('3.2'),'proved')
    await btn('View score').waitFor()
    const second=await store('level-score/3.2')
    assert(second>=6000)
    assert(expected(second)<150)
    const total=expected(first)+expected(second)
    await assertScore(total,2)
    await page.reload()
    await status('proved')
    await assertScore(total,2)
    assert.deepEqual(await Promise.all([store('level-score/3.4'),store('level-score/3.2')]),[first,second])
    assert.deepEqual((await store('complete')).sort(),['3.2','3.4'])
    await click('Score')
    assert.match(await el('[data-score-level="3.2"]').innerText(),/The Existential Quantifier[\s\S]*pts/)
    await page.getByRole('dialog',{name:'Score'}).screenshot({path:'.local/course-score-'+run+'.png'})
    await click('Close')
    assert.deepEqual(errors,[])
    console.log('Two levels award cumulative time-based points, refresh and reruns preserve them, and altered statements and examples grant no points.')
  }catch(error){
    await page.screenshot({path:'.local/replay-error-'+Date.now()+'.png',fullPage:true})
    throw error
  }
  const tabs=await browser.newContext({viewport:{width:1440,height:940}})
  try {
    const a=await tabs.newPage(),b=await tabs.newPage()
    // Headless Chrome can expose both tabs as visible. Drive the browser event
    // explicitly while keeping the pages, shared storage and Lean checks real.
    for(const [tab,visibility] of [[a,'visible'],[b,'hidden']]) {
      await tab.addInitScript(state=>{
        const prefix='lean-for-all.v1.'
        if(!localStorage.getItem(prefix+'complete'))localStorage.setItem(prefix+'complete','["3.1"]')
        if(!localStorage.getItem(prefix+'location'))localStorage.setItem(prefix+'location','{"id":"3.4","mode":"Exercise"}')
        let current=state
        Object.defineProperty(document,'visibilityState',{get:()=>current})
        document.addEventListener('test-visibility',event=>{
          current=event.detail
          document.dispatchEvent(new Event('visibilitychange'))
        })
      },visibility)
    }
    const loadFrom=(tab,name)=>tab.evaluate(k=>JSON.parse(localStorage.getItem('lean-for-all.v1.'+k)),name)
    const visible=(tab,detail)=>tab.evaluate(detail=>document.dispatchEvent(new CustomEvent('test-visibility',{detail})),detail)
    const tabBtn=(tab,name)=>tab.getByRole('button',{name,exact:true})
    const ready=async tab=>{await tab.locator('.check-row.incomplete').waitFor({timeout:60000});await skipIntro(tab)}
    const enter=async(tab,id)=>{
      await tab.locator('nav .chapter-items button').filter({hasText:id}).click()
      await tabBtn(tab,'Exercise').click()
      await ready(tab)
    }
    const clearLevel=async(tab,id)=>{
      const text=solution(id)
      const reply=tab.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===text,{timeout:60000})
      await tab.locator('.cm-content').focus()
      await tab.keyboard.press('ControlOrMeta+a')
      await tab.keyboard.insertText(text)
      await tabBtn(tab,'Run').click()
      assert.equal((await (await reply).json()).status,'proved')
      await tabBtn(tab,'View score').waitFor({timeout:60000})
    }
    await a.goto(url)
    await ready(a)
    await b.goto(url)
    await ready(b)
    await tabBtn(b,'Score').click()
    assert.equal(await b.locator('[data-total-points]').textContent(),'100')
    assert.match(await b.locator('[data-score-level="3.1"]').innerText(),/100 pts/)
    await tabBtn(b,'Close').click()
    // The periodic write proves a was timing while b was already open.
    await a.waitForFunction(()=>Number(localStorage.getItem('lean-for-all.v1.level-time/3.4'))>=5000)
    await a.waitForTimeout(1200)
    await visible(a,'hidden')
    const handedOff=await loadFrom(b,'level-time/3.4')
    assert(handedOff>=6000)
    await visible(b,'visible')
    await clearLevel(b,'3.4')
    const credited=await loadFrom(a,'level-score/3.4')
    assert(credited>=handedOff)
    await Promise.all([enter(a,'3.2'),enter(b,'3.3')])
    await Promise.all([clearLevel(a,'3.2'),clearLevel(b,'3.3')])
    const extra=await Promise.all(['3.2','3.3'].map(id=>loadFrom(a,'level-score/'+id)))
    assert(extra.every(Number.isSafeInteger))
    await tabBtn(a,'Score').click()
    const allPoints=100+[credited,...extra].reduce((sum,elapsed)=>sum+expected(elapsed),0)
    await a.waitForFunction(points=>document.querySelector('[data-total-points]')?.textContent===String(points),allPoints)
    assert.equal(await a.locator('.score-levels li').count(),4)
    assert.deepEqual((await loadFrom(a,'complete')).sort(),['3.1','3.2','3.3','3.4'])
    console.log('Existing credit receives base points, tabs carry visible time forward, and concurrent level awards remain in the same score.')
  }finally{await tabs.close()}
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'})
  await mobile.goto(url)
  await openConjunction(mobile)
  await mobile.locator('.check-row.proved').waitFor({timeout:60000})
  assert.equal(await mobile.locator('.tree-node').count(),1)
  const mobileClick=name=>mobile.getByRole('button',{name,exact:true}).click()
  await mobileClick('Next step')
  assert.equal(await mobile.locator('.tree-node').count(),3)
  assert.equal(await mobile.locator('.tree-edge').first().evaluate(n=>getComputedStyle(n).animationName),'none')
  await mobileClick('Toggle course outline')
  await mobile.locator('nav .chapter-items button').filter({hasText:'3.2'}).click()
  await mobile.locator('.check-row.proved').waitFor({timeout:60000})
  await mobileClick('Animation')
  for(let i=1;i<=4;i++){
    await mobileClick('Next animation step')
    assert.equal(await mobile.locator('.scene').getAttribute('data-frame'),String(i))
    assert.equal(await mobile.locator('.scene').getAttribute('data-moving'),'false')
  }
  assert.match(await mobile.locator('.witness-outcome').innerText(),/Goal solved/)
  await mobile.locator('.visual-panel').screenshot({path:'.local/witness-mobile-'+run+'.png'})
  await mobileClick('Score')
  assert(await mobile.getByRole('dialog',{name:'Score'}).isVisible())
  assert(await mobile.evaluate(()=>document.body.scrollWidth<=innerWidth))
  console.log('Reduced-motion stages remain available immediately on mobile, and Score fits the viewport.')
},process.env.REPLAY_TEST_DIST&&resolve(process.env.REPLAY_TEST_DIST))
