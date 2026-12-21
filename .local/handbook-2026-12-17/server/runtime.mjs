import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, realpathSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, join, delimiter } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))
const at = (...args) => resolve(root, ...args)
const text = path => readFileSync(path, 'utf8').trim()
const run = (bin, args, env = process.env) => execFileSync(bin, args,
  { encoding: 'utf8', cwd: root, timeout: 60000, env }).trim()
export const version = text(at('lean-toolchain')).split(':v')[1]
const manifest = JSON.parse(text(at('lake-manifest.json')))

function libraries() {
  const saved = at('.local/packages')
  const base = process.env.LFA_PACKAGES || (existsSync(saved) && text(saved)) || at('.lake/packages')
  const mathlib = join(base, 'mathlib')
  if (!existsSync(join(mathlib, 'lean-toolchain'))) {
    throw Error('Mathlib missing. See README for lake update and lake exe cache get.')
  }
  if (text(join(mathlib, 'lean-toolchain')) !== text(at('lean-toolchain'))) throw Error('Lean version mismatch')
  const rev = run('git', ['-C', mathlib, 'rev-parse', 'HEAD'])
  if (rev !== manifest.packages.find(p => p.name === 'mathlib').rev) throw Error('Mathlib revision mismatch')
  return manifest.packages.map(p => join(base, p.name, '.lake/build/lib/lean'))
    .filter(existsSync).map(p => realpathSync(p))
}

// Only trusted source is compiled outside the worker. The cache key includes Lean and source.
export function prepare() {
  const sysroot = realpathSync(run('lean', ['--print-prefix']))
  const lean = join(sysroot, 'bin/lean')
  if (!run(lean, ['--version']).startsWith('Lean (version ' + version + ',')) throw Error('Unexpected Lean version')
  const source = at('lean/MathView.lean')
  const compat = at('lean/NngCompat.lean')
  const packagePaths = libraries()
  const key = createHash('sha256').update(version + text(source) + text(compat)).digest('hex').slice(0, 16)
  const compiled = at('.local/objects', key)
  const lib = join(compiled, 'MathView.olean')
  const compatLib = join(compiled, 'NngCompat.olean')
  const tmp = at('.local/tmp')
  mkdirSync(tmp, { recursive: true })
  mkdirSync(compiled, { recursive: true })
  const compileEnv = { PATH: join(sysroot, 'bin'), TMPDIR: tmp, LEAN_SYSROOT: sysroot,
    LEAN_PATH: [compiled, ...packagePaths].join(delimiter) }
  if (!existsSync(compatLib)) run(lean, ['-R', at('lean'), '-o', compatLib, compat], compileEnv)
  if (!existsSync(lib)) run(lean, ['-R', at('lean'), '-o', lib, source], compileEnv)
  const paths = [compiled, ...packagePaths]
  const env = {
    LANG: 'en_US.UTF-8', PATH: join(sysroot, 'bin'), LEAN_SYSROOT: sysroot,
    LEAN_PATH: paths.join(delimiter), LEAN_NUM_THREADS: '2'
  }
  const main = at('lean/Bridge.lean')
  const inputs = [sysroot, at('lean'), ...paths]
  const command = [lean, '-j2', '-M6144', '--run', main]
  if (process.platform === 'darwin') {
    // A deny-by-default profile. No writes, network, process creation or home directory access.
    const reads = inputs.map(p => '(subpath ' + JSON.stringify(p) + ')').join('\n')
    const profile = `(version 1)
      (deny default)
      (allow process-exec (literal ${JSON.stringify(lean)}))
      (allow sysctl-read)
      (allow file-read-metadata)
      (allow file-read* (literal "/"))
      (allow file-read* file-map-executable (subpath "/usr/lib") (subpath "/System/Library")
        (subpath "/private/var/db/dyld") (literal "/dev/null") (literal "/dev/urandom")
        (literal "/dev/random") ${reads})`
    return { env, command: ['/usr/bin/sandbox-exec', '-p', profile, ...command] }
  }
  if (process.platform === 'linux') {
    const readOnly = ['/usr', '/lib', '/lib64', ...inputs].filter(existsSync)
      .flatMap(p => ['--ro-bind', p, p])
    const commandLine = ['/usr/bin/bwrap', '--unshare-all', '--die-with-parent', '--new-session',
      '--cap-drop', 'ALL', ...readOnly, '--dev', '/dev', '--proc', '/proc',
      '--chdir', at('lean'), '--', ...command]
    return { env, command: commandLine }
  }
  throw Error('No supported worker isolation. Use macOS or Linux with bubblewrap.')
}
