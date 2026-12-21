import assert from 'node:assert/strict'
import {levelById} from '../src/course/levels.ts'
import {checkUI} from './nng-ui.mjs'

await checkUI('nng-rewrite-feedback',async open=>{
  for(const width of [1250,320]){
    const {el,btn,exercise,shot,submit,stored,page}=await open(width,848)
    const bounds=()=>el('.info-content').evaluate(info=>{
      const goal=info.querySelector('.goal-line')
      const issue=info.querySelector('.issue')
      return Boolean(goal&&issue&&goal.getBoundingClientRect().bottom<=issue.getBoundingClientRect().top)
    })
    await exercise('0.1/2')
    assert(await bounds(),'Goal should be visible above the unfinished warning')
    await exercise('0.1/3')
    const level=levelById('0.1/3')
    const rewrite=tactic=>level.starter.replace('sorry',tactic)
    const first='rw[NNG.two_eq_succ_one]'
    const invalid=await submit(rewrite(first+'\n  rw[NNG.one_eq_succ_zero]'),'error')
    assert.match(invalid.messages.find(m=>m.severity==='error').text,/no goals to be solved/i)
    assert.equal(invalid.steps[0].afterCount,0)
    assert(await bounds(),'Closed goal state should appear above the diagnostic')
    assert.match(await el('.goal-line').innerText(),/No goals left/)
    assert.match(await el('.issue.error').innerText(),/rw.*closed.*rfl/i)
    assert.equal(await stored('level-score/0.1/3'),null)
    await el('details.issue-original summary').click()
    assert.match(await el('.issue-original pre').innerText(),/no goals to be solved/i)
    await btn('Before').click()
    assert.match(await el('.goal-line button').getAttribute('title'),/Translate goal/)
    await btn('After').click()
    assert.match(await el('.goal-line').innerText(),/No goals left/)
    await shot('extra-tactic-'+width)
    await submit(rewrite('rw [← NNG.four_eq_succ_three]'),'error')
    assert(await bounds(),'A rewrite mismatch should keep its actual input Goal above the diagnostic')
    assert.match(await el('.issue.error').innerText(),/no matching expression/i)
    const accepted=await submit(rewrite('rw[← NNG.one_eq_succ_zero]'))
    await btn('View score').waitFor()
    const root=btn('Goal '+accepted.steps[0].before[0].target.lean)
    await root.waitFor()
    assert.match(await root.innerText(),/Nat\.succ/)
    assert(await root.evaluate(e=>Array.from(e.querySelectorAll('.formula,.formula-view')).every(n=>n.scrollWidth<=n.clientWidth+1)),
      'Successor nesting should fit inside the proof node at '+width+'px')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await shot('reverse-'+width)
  }
})
