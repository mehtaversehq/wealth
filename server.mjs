import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { extname, resolve, sep } from 'node:path'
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
  '.vcf': 'text/vcard',
  '.woff2': 'font/woff2',
}
const root = resolve('dist')
createServer(async (req, res) => {
  let path = new URL(req.url, 'http://localhost').pathname
  if (!extname(path) && !path.endsWith('/')) path += '/'
  if (path.endsWith('/')) path += 'index.html'
  const file = resolve(root, '.' + path)
  try {
    if (!file.startsWith(root + sep)) throw Error()
    let body = await readFile(file)
    const type = types[extname(file)] || 'application/octet-stream'
    if (type.startsWith('text/') && req.headers['accept-encoding']?.includes('gzip')) {
      body = gzipSync(body)
      res.setHeader('Content-Encoding', 'gzip')
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length }).end(body)
  } catch {
    res.writeHead(404).end()
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
  console.log('Listening on port ' + (process.env.PORT || 4173)),
)
