import { resolve } from 'node:path'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { Worker } from '../server/worker.mjs'
import { prepare, root } from '../server/runtime.mjs'
import { serve } from '../server/app.mjs'

export async function browserTest(fn, directory) {
  const local = resolve(root, '.local/browser-' + Date.now())
  mkdirSync(local, {recursive: true})
  const service = await serve(new Worker(prepare()), { directory })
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
    await fn(browser, service.url)
  } finally {
    await browser?.close()
    await service.close()
  }
}
