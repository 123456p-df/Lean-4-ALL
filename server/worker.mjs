import { spawn } from 'node:child_process'
import { root, version } from './runtime.mjs'

const maxResult = 4 * 1024 * 1024

export class CheckError extends Error {
  constructor(message, status = 503) { super(message); this.status = status }
}

// Serial requests, a fresh Lean environment per request, one idle worker per site.
// Terminating the worker also invalidates its pending response.
export class Worker {
  #runtime
  #child
  #pending
  #start
  #idle
  #stderr = ''
  #tail = Promise.resolve()
  #waiting = 0
  #closed = false

  constructor(runtime) { this.#runtime = runtime }

  #stop(child, reason) {
    if (!child || child !== this.#child) return
    clearTimeout(this.#idle)
    this.#child = undefined
    this.#start = undefined
    const pending = this.#pending
    this.#pending = null
    if (child.exitCode === null) child.kill('SIGKILL')
    pending?.reject(reason || new CheckError('The Lean session ended. Run the proof again.'))
  }

  #receive(ms, child) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.#stop(child,
        new CheckError('Lean timed out. Shorten the proof or split it into smaller steps.', 504)), ms)
      this.#pending = {
        resolve: data => { clearTimeout(timer); resolve(data) },
        reject: error => { clearTimeout(timer); reject(error) }
      }
    })
  }

  async #launch() {
    const { command, env } = this.#runtime
    this.#stderr = ''
    const child = spawn(command[0], command.slice(1), { env, cwd: root, stdio: 'pipe' })
    this.#child = child
    const ready = this.#receive(45000, child)
    let rest = ''
    child.stderr.setEncoding('utf8').on('data', s => {
      if (this.#child === child) this.#stderr = (this.#stderr + s).slice(-1800)
    })
    const fail = () => {
      if (child !== this.#child) return
      if (this.#start && !this.ready) console.error('Lean startup failed:', this.#stderr)
      this.#stop(child, new CheckError('Lean is unavailable. Check the local worker and retry.'))
    }
    child.on('error', fail).on('close', fail)
    child.stdin.on('error', fail)
    child.stdout.setEncoding('utf8').on('data', chunk => {
      if (child !== this.#child) return
      rest += chunk
      if (rest.length > maxResult) {
        this.#stop(child, new CheckError('The proof state is too large to display. Try a smaller example.', 413))
        return
      }
      if (!rest.includes('\n')) return
      const line = rest.slice(0, -1)
      if (!rest.endsWith('\n') || line.includes('\n') || !this.#pending) {
        this.#stop(child, new CheckError('Unexpected Lean output. Check the lesson syntax.'))
        return
      }
      const pending = this.#pending
      this.#pending = null
      rest = ''
      pending.resolve(line)
    })
    const hello = await ready
    if (hello !== 'READY ' + version) {
      console.error('Lean failed to initialize:', hello.slice(0, 300))
      this.#stop(child)
      throw new CheckError('Lean failed to start. Check the pinned toolchain.')
    }
    this.ready = true
    return child
  }

  async #perform(req, timeout) {
    if (this.#closed) throw new CheckError('Course server closed.')
    clearTimeout(this.#idle)
    if (!this.#start) {
      this.ready = false
      this.#start = this.#launch()
    }
    const child = await this.#start
    if (child !== this.#child) throw new CheckError('Lean restarted. Please run the proof again.')
    try {
      const reply = this.#receive(timeout, child)
      child.stdin.write(JSON.stringify(req) + '\n')
      const result = JSON.parse(await reply)
      if (result.error || !Array.isArray(result.messages)) throw new CheckError(result.error || 'Invalid Lean response.', 422)
      return result
    } catch (err) {
      this.#stop(child)
      throw err
    } finally {
      this.#idle = setTimeout(() => this.#stop(child), 180000)
      this.#idle.unref()
    }
  }

  run({ code, symbol = '', trace = true }, { timeout = 10000, signal } = {}) {
    if (this.#waiting >= 8) return Promise.reject(new CheckError('Lean is busy. Please retry shortly.', 429))
    this.#waiting++
    const task = this.#tail.then(() => {
      if (signal?.aborted) throw new CheckError('Request cancelled.', 499)
      return this.#perform({ code, symbol, trace }, timeout)
    }).finally(() => { this.#waiting-- })
    this.#tail = task.catch(() => {})
    return task
  }

  close() { this.#closed = true; this.#stop(this.#child) }
}
