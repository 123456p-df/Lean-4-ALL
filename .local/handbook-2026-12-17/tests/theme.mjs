import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {browserTest} from './host.mjs'

const evidence='.local/theme-'+Date.now()
mkdirSync(evidence,{recursive:true})
console.log(evidence)

await browserTest(async(browser,url)=>{
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const btn=name=>page.getByRole('button',{name,exact:true})
  const theme=()=>page.locator('html').getAttribute('data-theme')
  const settled=()=>page.waitForFunction(()=>!document.querySelector('[data-theme-switch]')&&!document.getAnimations().some(a=>a.animationName==='theme-reveal'))
  const save=async name=>page.screenshot({path:evidence+'/'+name+'.png'})
  const samples=async image=>page.evaluate(async bytes=>{
    const src=await createImageBitmap(new Blob([Uint8Array.from(bytes)],{type:'image/png'}))
    const canvas=document.createElement('canvas')
    canvas.width=src.width
    canvas.height=src.height
    const context=canvas.getContext('2d')
    context.drawImage(src,0,0)
    // Bare header pixels at the near and far ends of the same row.
    return [src.width-18, 10].map(x=>context.getImageData(x,9,1,1).data[0])
  },[...image])
  await page.goto(url)
  await page.locator('.check-row.proved').waitFor({timeout:58000})
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await theme(),'light')
  for(const [label,expected] of [['Dark mode','dark'],['Light mode','light']]){
    const icon=btn(label)
    const {x,y,width,height}=await icon.boundingBox()
    const before=await samples(await save(expected+'-start'))
    await icon.click()
    const ready=await page.waitForFunction(()=>{
      const a=document.getAnimations().find(a=>a.animationName==='theme-reveal')
      if(!a)return false
      a.pause()
      a.currentTime=a.effect.getTiming().duration*.24
      return a.effect.getKeyframes().map(k=>k.clipPath)
    },null,{timeout:2200})
    const clips=await ready.jsonValue()
    const [cx,cy]=[x+width/2,y+height/2]
    for(const value of clips) {
      const coords=value.match(/at ([\d.]+)px ([\d.]+)px/)
      assert.ok(coords,value)
      assert.ok(Math.abs(+coords[1]-cx)<1&&Math.abs(+coords[2]-cy)<1,value)
    }
    const radius=Number(clips.at(-1).match(/circle\(([\d.]+)px/)[1])
    assert.ok(radius>=Math.hypot(Math.max(cx,1280-cx),Math.max(cy,800-cy)))
    const middle=await samples(await save(expected+'-middle'))
    await page.evaluate(()=>document.getAnimations().find(a=>a.animationName==='theme-reveal').play())
    await settled()
    const after=await samples(await save(expected+'-end'))
    assert.equal(await theme(),expected)
    assert.ok(Math.abs(middle[0]-after[0])<4 && Math.abs(middle[1]-before[1])<4,'The near corner should change first.')
    assert.ok(Math.abs(before[1]-after[1])>120)
    console.log(expected,{cx,cy,radius,before,middle,after})
    await page.reload()
    await btn(expected==='dark'?'Light mode':'Dark mode').waitFor()
    assert.equal(await theme(),expected)
  }
  await page.evaluate(()=>{
    const toggle=document.querySelector('button[aria-label="Dark mode"]')
    toggle.click()
    toggle.click()
    toggle.click()
    toggle.click()
  })
  await settled()
  assert.equal(await theme(),'light')
  await page.emulateMedia({reducedMotion:'reduce'})
  await btn('Dark mode').click()
  assert.equal(await theme(),'dark')
  assert.equal(await page.locator('[data-theme-switch]').count(),0)
  await save('reduced-dark')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.evaluate(()=>{Object.defineProperty(document,'startViewTransition',{value:undefined})})
  await btn('Light mode').click()
  assert.equal(await theme(),'light')
  assert.deepEqual(errors,[])
  console.log('Theme reveal, reverse, reload, rapid switches, reduced motion and fallback passed.')
})
