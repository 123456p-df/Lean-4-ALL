import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { root, version } from './runtime.mjs'
import { CheckError } from './worker.mjs'
import { normalize } from './normalize.mjs'

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
}

function send(res, status, data, type = types['.json']) {
  if (res.destroyed) return
  res.writeHead(status, {
    'Content-Type': type, 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:"
  })
  res.end(Buffer.isBuffer(data) ? data : JSON.stringify(data))
}

async function readCheck(req) {
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new CheckError('Only JSON documents are supported.', 415)
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    if ((size += chunk.length) > 65536) throw new CheckError('Request too large.', 413)
    chunks.push(chunk)
  }
  let data
  try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw new CheckError('Invalid JSON.', 400) }
  if (!data || typeof data.code !== 'string' || data.code.includes('\0') ||
      (data.symbol !== undefined && (typeof data.symbol !== 'string' || data.symbol.length > 160)) ||
      (data.trace !== undefined && typeof data.trace !== 'boolean')) {
    throw new CheckError('Expected Lean source and an optional declaration name.', 400)
  }
  if (Buffer.byteLength(data.code) > 16384) throw new CheckError('Please use a lesson of at most 16 KiB.', 413)
  return {code: data.code, symbol: data.symbol, trace: data.trace}
}

export function serve(worker, { port = 0, directory = resolve(root, 'dist'), timeout } = {}) {
  const server = http.createServer({ requestTimeout: 15000, headersTimeout: 8000 }, async (req, res) => {
    try {
      const { host, origin } = req.headers
      const local = ['127.0.0.1', 'localhost'].map(h => h + ':' + server.address().port)
      if (!local.includes(host) || (origin && origin !== 'http://' + host) ||
          req.headers['sec-fetch-site'] === 'cross-site') {
        throw new CheckError('Only same-origin requests on this computer are allowed.', 403)
      }
      const path = new URL(req.url, 'http://' + host).pathname
      if (path === '/api/check' && req.method === 'POST') {
        const data = await readCheck(req)
        const cancel = new AbortController()
        res.on('close', () => cancel.abort())
        const start = performance.now()
        const result = normalize(data.code, await worker.run(data, {signal: cancel.signal, timeout}))
        return send(res, 200, { ...result, version, elapsed: Math.round(performance.now() - start) })
      }
      if (req.method !== 'GET') throw new CheckError('Unsupported method.', 405)
      if (path === '/api/health') return send(res, 200, {version})
      const file = resolve(directory, path === '/' ? 'index.html' : path.slice(1))
      if (!file.startsWith(directory + sep) || !types[extname(file)] || !/^\/[\w./-]*$/.test(path)) {
        throw new CheckError('Not found.', 404)
      }
      const content = await readFile(file).catch(() => {throw new CheckError('Not found.', 404)})
      send(res, 200, content, types[extname(file)])
    } catch (err) {
      if (err instanceof CheckError) send(res, err.status, { error: err.message })
      else send(res, 500, { error: 'The course server could not process this request. Retry or check your code.' })
    }
  })
  server.on('close', () => worker.close())
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve({
      url: 'http://127.0.0.1:' + server.address().port,
      close: () => new Promise(done => { worker.close(); server.close(done); server.closeAllConnections() })
    }))
  })
}
