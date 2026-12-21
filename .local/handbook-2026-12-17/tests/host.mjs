import { resolve } from 'node:path'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { Worker } from '../server/worker.mjs'
import { prepare, root } from '../server/runtime.mjs'
import { serve } from '../server/app.mjs'

export async function browserTest(fn, directory) {
  const local = resolve(root, '.local/browser-' + Date.now())
  mkdirSync(local, {recursive: true})
  const worker = new Worker(prepare())
  // Only alter request settings in failure-path tests. Every response still
  // goes through the real isolated worker and production normalizer.
  const controls = { timeout: undefined, trace: undefined }
  const service = await serve({
    run(data,opts) {
      return worker.run({...data, trace:controls.trace ?? data.trace}, {...opts, timeout:controls.timeout})
    },
    close(){worker.close()}
  }, {directory})
  let browser
  try {
    const systemChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    const executablePath = process.env.CHROME_PATH || (existsSync(systemChrome) ? systemChrome : undefined)
    process.env.TMPDIR = local
    browser = await chromium.launch({
      executablePath, headless: true,
      env: { HOME: local, TMPDIR: local, PATH: '/usr/bin:/bin', LANG: 'en_US.UTF-8' },
      args: ['--disable-background-networking', '--disable-component-update', '--disable-breakpad']
    })
    await fn(browser, service.url, controls)
  } finally {
    await browser?.close()
    await service.close()
  }
}

// Use the learner's dismissal action after the workspace has mounted. The
// dedicated preview suite exercises every control, including full playback.
export async function skipIntro(page) {
  const skip=page.getByRole('button',{name:'Skip preview',exact:true})
  if(await skip.isVisible()){
    await skip.click()
    await page.locator('dialog.syntax-preview').waitFor({state:'detached'})
  }
}

// Several legacy scenarios start by replaying the 3.4 conjunction example.
// Reach it through the product so a fresh profile still tests chapter 0.
export async function openConjunction(page) {
  await page.locator('.check-row.proved').waitFor({timeout:58000})
  await page.getByRole('button',{name:'Search lessons and theorems'}).click()
  const field=page.getByRole('textbox',{name:'Search',exact:true})
  await field.fill('3.4')
  await field.press('Enter')
  await page.locator('h1').filter({hasText:'Conjunction and Iff'}).waitFor()
  await page.locator('.check-row.proved').waitFor({timeout:58000})
}
