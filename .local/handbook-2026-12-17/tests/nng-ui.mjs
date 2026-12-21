import assert from 'node:assert/strict'
import {join} from 'node:path'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {levelById} from '../src/course/levels.ts'
import {browserTest,skipIntro} from './host.mjs'

export async function checkUI(label,scenario){
  const dir=mkdtempSync('.local/'+label+'-')
  console.log(dir)
  await browserTest(async(browser,service)=>{
    const url=process.argv.includes('--live')?'http://127.0.0.1:4191':service
    const errors=[]
    const open=async(width=1250,height=848,reducedMotion='reduce',contextOptions={})=>{
      const page=await browser.newPage({viewport:{width,height},reducedMotion,...contextOptions})
      page.setDefaultTimeout(10000)
      page.on('pageerror',e=>errors.push(e.message))
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
      page.on('requestfailed',r=>{
        const reason=r.failure()?.errorText
        // Editing a proof deliberately aborts its now-obsolete Lean request.
        // The current request is awaited by submit(), so only that exact
        // supersession signal is expected here.
        if(r.url().endsWith('/api/check')&&reason==='net::ERR_ABORTED')return
        errors.push(r.url()+' '+reason)
      })
      page.on('request',r=>{if(new URL(r.url()).origin!==url)errors.push('external request '+r.url())})
      const el=s=>page.locator(s)
      const btn=name=>page.getByRole('button',{name,exact:true})
      const status=s=>el('.check-row.'+s).waitFor({timeout:58000})
      const shot=async name=>{
        await page.evaluate(()=>document.fonts.ready)
        await page.screenshot({path:join(dir,name+'.png'),animations:'disabled',fullPage:true})
      }
      const submit=async(code,state='proved',display=state)=>{
        const pending=page.waitForResponse(r=>r.url()===url+'/api/check'&&r.request().postDataJSON().code===code,{timeout:58000})
        await el('.cm-content').focus()
        await page.keyboard.press('ControlOrMeta+a')
        await page.keyboard.insertText(code)
        await page.keyboard.press('ControlOrMeta+Enter')
        const data=await(await pending).json()
        assert.equal(data.status,state,code+' '+JSON.stringify(data.messages))
        await status(display)
        return data
      }
      async function search(q){
        await btn('Search lessons and theorems').click()
        const field=page.getByRole('textbox',{name:'Search',exact:true})
        await field.fill(q)
        await field.press('Enter')
      }
      async function exercise(id,state='incomplete',skip=true){
        await search(id)
        await el('.nng-intro strong').filter({hasText:levelById(id).title}).waitFor()
        await status(state)
        if(skip)await skipIntro(page)
      }
      const stored=k=>page.evaluate(key=>JSON.parse(localStorage.getItem('lean-for-all.v1.'+key)),k)
      await page.goto(url)
      await status('proved')
      return {page,el,btn,status,shot,submit,search,exercise,stored}
    }
    try{
      await scenario(open)
      assert.deepEqual(errors,[])
      writeFileSync(join(dir,'result.json'),JSON.stringify({label,url,errors},null,2)+'\n')
      console.log(label,'· no console, page or network errors')
    }catch(e){
      let n=0
      for(const ctx of browser.contexts())for(const page of ctx.pages()){
        await page.screenshot({path:join(dir,'error-'+ ++n+'.png'),animations:'disabled',fullPage:true}).catch(()=>{})
      }
      console.error(errors)
      throw e
    }
  })
}
