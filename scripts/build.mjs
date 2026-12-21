import { build, context } from 'esbuild'
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const watch = process.argv.includes('--watch')
mkdirSync('dist', { recursive: true })
cpSync('public', 'dist', {recursive:true})
const lock=JSON.parse(readFileSync('package-lock.json','utf8'))
const credits=Object.entries(lock.packages).filter(([path,pkg])=>path&&!pkg.dev)
  .map(([path,pkg])=>[
    path.replace('node_modules/','')+' '+pkg.version+' · '+pkg.license,
    readFileSync(path+'/LICENSE','utf8').trim()
  ].join('\n\n'))
writeFileSync('dist/licenses/third-party.txt',credits.join('\n\n============================\n\n')+'\n')
const options = {
  entryPoints: ['src/main.tsx'], bundle: true, format: 'esm', target: 'es2022',
  minify: !watch, outdir: 'dist', assetNames: 'assets/[name]-[hash]',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: {'.woff2':'file', '.woff':'file', '.ttf':'file'},
  legalComments: 'eof', logLevel: 'info'
}
if (watch) {
  const ctx = await context(options)
  await ctx.rebuild()
  await ctx.watch()
  await import('../server/index.mjs')
} else await build(options)
