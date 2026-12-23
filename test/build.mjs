// Exercise real edits in a disposable copy. Never modify the user's JSON.
import assert from 'node:assert/strict'
import { cpSync, writeFileSync, readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadContent } from '../src/content.mjs'
import { base } from './preview.mjs'

const { projects, contact, metadata } = loadContent()
const routes = ['/', '/minimal', ...projects.map((p) => '/research/' + p.slug)]
const sandbox = mkdtempSync(join(tmpdir(), 'wealth-test-'))
const file = (path) => join(sandbox, path)
const read = (path) => readFileSync(file(path), 'utf8')
const build = () =>
  spawnSync(process.execPath, ['build.mjs'], {
    cwd: sandbox,
    encoding: 'utf8',
    env: { ...process.env, SITE_URL: 'https://example.org/', MINIMAL_ONLY: '0' },
  })
try {
  for (const entry of ['src', 'assets', 'content', 'build.mjs'])
    cpSync(entry, file(entry), { recursive: true })
  const profile = JSON.parse(read('content/profile.json'))
  profile.headline = 'A & B <strong>"Desk"</strong>'
  writeFileSync(file('content/profile.json'), JSON.stringify(profile))
  const project = JSON.parse(read('content/projects/private-wealth.json'))
  project.description = 'New description & question'
  writeFileSync(file('content/projects/private-wealth.json'), JSON.stringify(project))
  const first = build()
  assert.equal(first.status, 0, first.stderr)
  for (const page of ['index', 'minimal', 'research/private-wealth']) {
    const html = read('dist/' + page + '.html')
    if (!page.startsWith('research'))
      assert.ok(html.includes('A &amp; B &lt;strong&gt;&quot;Desk&quot;&lt;/strong&gt;'))
    assert.ok(html.includes('New description &amp; question'))
    assert.ok(html.includes('https://example.org/'))
  }
  const before = read('dist/index.html')
  writeFileSync(file('content/contact.json'), '{')
  assert.match(build().stderr, /content\/contact.json/)
  assert.equal(read('dist/index.html'), before)
  writeFileSync(
    file('content/contact.json'),
    JSON.stringify({ ...contact, linkedin: 'javascript:void(0)' }),
  )
  assert.notEqual(build().status, 0)
} finally {
  rmSync(sandbox, { recursive: true, force: true })
}

async function get(path, type, status = 200) {
  const res = await fetch(base + path, { redirect: 'manual' })
  assert.equal(res.status, status, path)
  assert.ok(res.headers.get('content-type')?.startsWith(type), path + ' type')
  return res
}
const sitemap = await (await get('/sitemap.xml', 'application/xml')).text()
const robots = await (await get('/robots.txt', 'text/plain')).text()
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]))
assert.deepEqual(
  urls.map((url) => url.pathname),
  routes,
)
const origin = urls[0].origin
assert.ok(robots.includes(origin + '/sitemap.xml'))
const pages = new Map()
for (const route of routes) {
  const html = await (await get(route, 'text/html')).text()
  pages.set(route, html)
  assert.ok(html.includes('rel="canonical" href="' + origin + route + '"'))
  assert.ok(html.includes('property="og:url" content="' + origin + route + '"'))
  assert.ok(
    html.includes('property="og:image" content="' + origin + '/assets/' + metadata.socialImage + '"'),
  )
  assert.doesNotMatch(html, /lorem ipsum|\bundefined\b|\{\w+\}|NaN%/i)
}
for (const [route, html] of pages) {
  for (const [, link] of html.matchAll(/href="([/#][^"]*)"/g)) {
    const [path, anchor] = link.split('#')
    if (path.startsWith('/assets/') || path==='/site.css') continue
    assert.ok(pages.has(path || route), link)
    if (anchor) assert.ok(pages.get(path || route).includes('id="' + anchor + '"'), link)
  }
}
for (const [path, mime] of Object.entries({
  '/phone.js': 'text/javascript',
  '/desk.js': 'text/javascript',
  '/room.js': 'text/javascript',
  '/site.css': 'text/css',
  '/assets/desk.webp': 'image/webp',
  '/assets/desk-small.webp': 'image/webp',
  '/assets/dm.woff2': 'font/woff2',
  '/assets/display.woff2': 'font/woff2',
  '/assets/ym.svg': 'image/svg+xml',
  ['/assets/' + metadata.socialImage]: 'image/jpeg',
  ['/assets/' + contact.cvFile]: 'application/pdf',
})) {
  const bytes = await (await get(path, mime)).arrayBuffer()
  assert.ok(bytes.byteLength > 0)
  if (mime === 'application/pdf') assert.equal(Buffer.from(bytes).subarray(0, 4).toString(), '%PDF')
}
const card = await (await get('/assets/' + contact.vcardFile, 'text/vcard')).text()
for (const value of [contact.email, contact.dial, contact.linkedin]) assert.ok(card.includes(value))
for (const path of ['/missing', '/research/missing', '/assets/missing.pdf']) {
  const html = await (await get(path, 'text/html', 404)).text()
  assert.ok(html.includes('noindex'))
}
console.log(
  'Content editing, escaping, validation, production routes, internal links, metadata, assets and 404s passed',
)
