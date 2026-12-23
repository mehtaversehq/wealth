// Local preview only. Vercel serves the static dist/ files directly.
import { createServer } from 'node:http'
import { watch } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import { extname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = {
  '.jpg': 'image/jpeg',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.vcf': 'text/vcard; charset=utf-8',
  '.woff2': 'font/woff2',
}
const root = resolve('dist')

async function serve(req, res) {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    // Match cleanUrls with trailingSlash disabled. Never return index.html
    // for an unknown path, even when the request looks like a page.
    const clean = path.replace(/\.html$/, '').replace(/\/+$/, '') || '/'
    if (path !== clean && !clean.startsWith('//')) {
      res.writeHead(308, { Location: clean }).end()
      return
    }
    const relative = path === '/' ? '/index.html' : extname(path) ? path : path + '.html'
    const file = resolve(root, '.' + relative)
    if (!file.startsWith(root + sep)) throw Error()
    let body = await readFile(file)
    const type = types[extname(file)] || 'application/octet-stream'
    if (type.startsWith('text/') && req.headers['accept-encoding']?.includes('gzip')) {
      body = gzipSync(body)
      res.setHeader('Content-Encoding', 'gzip')
      res.setHeader('Vary', 'Accept-Encoding')
    }
    res
      .writeHead(200, { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-cache' })
      .end(body)
  } catch {
    const missing = await readFile(root + '/404.html').catch(() => null)
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(missing)
  }
}

// Tests request a free local port so they never exercise a stale dev server.
export function listen(port = 0) {
  const server = createServer(serve)
  server.listen(port, '127.0.0.1')
  return server
}

function watchSource() {
  // A fresh process reloads the templates and JSON. Coalesce editor save
  // bursts, and keep watching after syntax errors so fixing the file is enough.
  const build = () => execFileSync(process.execPath, ['build.mjs'], { stdio: 'inherit' })
  build()
  let timer
  for (const path of ['content', 'src', 'assets', 'build.mjs']) {
    watch(path, { recursive: path !== 'build.mjs' }, () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        try {
          build()
        } catch {
          console.error('Build failed. Correct the file above and save again.')
        }
      }, 120)
    })
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--watch')) watchSource()
  const port = Number(process.env.PORT || 4173)
  listen(port).on('listening', () => console.log('Preview at http://localhost:' + port + '/'))
}
