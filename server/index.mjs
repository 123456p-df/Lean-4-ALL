import { prepare, version, root } from './runtime.mjs'
import { serve } from './app.mjs'
import { Worker } from './worker.mjs'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

if (!existsSync(resolve(root, 'dist/index.html'))) throw Error('Build the website first with npm run build.')
const worker = new Worker(prepare())
const service = await serve(worker, {port: Number(process.env.PORT ?? 4173)})
console.log(`Lean for All · Lean ${version} · ${service.url}`)
worker.run({code: '#check True'}).catch(e => console.error(e.message))
for (const event of ['SIGINT', 'SIGTERM']) process.once(event, () => service.close())
