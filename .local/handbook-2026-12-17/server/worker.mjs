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
  #queue = []
  #active = false
  #birth = 0
  #uses = 0
  #maxUses
  #closed = false

  constructor(runtime, {maxUses = 256} = {}) {
    this.#runtime = runtime
    this.#maxUses = maxUses
  }

  #stop(child, reason) {
    if (!child || child !== this.#child) return
    clearTimeout(this.#idle)
    this.ready = false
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
    this.#uses = 0
    this.#birth = performance.now()
    const ready = this.#receive(45000, child)
    let rest = ''
    let received = 0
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
      received += Buffer.byteLength(chunk)
      if (received > maxResult) {
        this.#stop(child, new CheckError('The proof state is too large to display. Try a smaller example.', 413))
        return
      }
      rest += chunk
      if (!chunk.includes('\n')) return
      const line = rest.slice(0, -1)
      if (!rest.endsWith('\n') || line.includes('\n') || !this.#pending) {
        this.#stop(child, new CheckError('Unexpected Lean output. Check the lesson syntax.'))
        return
      }
      const pending = this.#pending
      this.#pending = null
      rest = ''
      received = 0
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

  async #perform(req, timeout, signal) {
    if (this.#closed) throw new CheckError('Course server closed.')
    clearTimeout(this.#idle)
    if (!this.#start) {
      this.ready = false
      this.#start = this.#launch()
    }
    const child = await this.#start
    if (child !== this.#child) throw new CheckError('Lean restarted. Please run the proof again.')
    try {
      if (signal?.aborted) throw new CheckError('Request cancelled.', 499)
      this.#uses++
      const reply = this.#receive(timeout, child)
      child.stdin.write(JSON.stringify(req) + '\n')
      const result = JSON.parse(await reply)
      if (result.error || !Array.isArray(result.messages)) throw new CheckError(result.error || 'Invalid Lean response.', 422)
      return result
    } catch (err) {
      if (err.status !== 499) this.#stop(child)
      throw err
    } finally {
      // Recycle only between checks. A long editing session cannot retain the
      // process forever, and a valid proof in flight keeps its own deadline.
      const remaining = 900000 - (performance.now() - this.#birth)
      if (this.#uses >= this.#maxUses || remaining <= 0) this.#stop(child)
      else if (child === this.#child) {
        this.#idle = setTimeout(() => this.#stop(child), Math.min(180000, remaining))
        this.#idle.unref()
      }
    }
  }

  async #drain() {
    if (this.#active) return
    this.#active = true
    while (this.#queue.length) {
      const item = this.#queue.shift()
      item.signal?.removeEventListener('abort', item.cancel)
      try {
        const result = await this.#perform(item.req, item.timeout, item.signal)
        if (item.signal?.aborted) throw new CheckError('Request cancelled.', 499)
        item.resolve(result)
      } catch (error) { item.reject(error) }
    }
    this.#active = false
  }

  run({ code, symbol = '', trace = true }, { timeout = 10000, signal } = {}) {
    if (this.#closed) return Promise.reject(new CheckError('Course server closed.'))
    if (signal?.aborted) return Promise.reject(new CheckError('Request cancelled.', 499))
    if (this.#queue.length + Number(this.#active) >= 8) {
      return Promise.reject(new CheckError('Lean is busy. Please retry shortly.', 429))
    }
    return new Promise((resolve, reject) => {
      const item = { req: { code, symbol, trace }, timeout, signal, resolve, reject }
      item.cancel = () => {
        const i = this.#queue.indexOf(item)
        if (i !== -1) this.#queue.splice(i, 1)
        reject(new CheckError('Request cancelled.', 499))
      }
      signal?.addEventListener('abort', item.cancel, {once:true})
      this.#queue.push(item)
      this.#drain()
    })
  }

  close() { this.#closed = true; this.#stop(this.#child) }
}
