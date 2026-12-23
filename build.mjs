// Production and local development share one static build. Never edit dist/.
// Run from the repository root with npm run build (also used by Vercel).
import { mkdir, readFile, copyFile, writeFile, rename, rm, mkdtemp } from 'node:fs/promises'
import { loadContent, forHtml } from './src/content.mjs'
import { page } from './src/templates/pages.mjs'
import { logo } from './src/templates/icons.mjs'

function siteOrigin() {
  const { SITE_URL, VERCEL_URL, PORT } = process.env
  const fallback = VERCEL_URL ? 'https://' + VERCEL_URL : 'http://localhost:' + (PORT || 4173)
  const url = new URL(SITE_URL || fallback)
  if (
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    !(
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))
    )
  )
    throw new Error('SITE_URL must be an HTTPS origin without a path, query, credentials or fragment')
  return url.origin
}

function vcard({ profile, contact }) {
  // vCard text escaping differs from HTML. Keep line breaks inside fields.
  const field = (text) => text.replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n')
  const parts = profile.name.trim().split(/\s+/)
  const family = parts.length > 1 ? parts.pop() : ''
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:' + field(family) + ';' + field(parts.join(' ')) + ';;;',
    'FN:' + field(profile.name),
    'TEL;TYPE=CELL:' + contact.dial,
    'EMAIL:' + contact.email,
    'URL:' + field(contact.linkedin),
    'ADR;TYPE=HOME:;;;' + field(profile.location.city) + ';;;' + field(profile.location.country),
    'END:VCARD',
    '',
  ].join('\r\n')
}

const origin = siteOrigin()
const temporary = process.env.MINIMAL_ONLY === '1'
const raw = loadContent()
const content = forHtml(raw)
const routes = [
  { path: '/', mode: temporary ? 'minimal' : 'desk' },
  { path: '/minimal', mode: 'minimal' },
  ...content.projects.map((project) => ({ path: '/research/' + project.slug, mode: 'article', project })),
]

// Only copy assets the portfolio actually uses. An extra file dropped in
// assets/ should never silently become part of the deployed website.
const assets = [
  'desk.webp',
  'desk-small.webp',
  'display.woff2',
  'display-LICENSE.txt',
  'dm.woff2',
  'dm-LICENSE.txt',
  raw.contact.cvFile,
  raw.metadata.socialImage,
]
const styles = ['base', 'layout', 'chapters', 'mobile']
const css = await Promise.all(styles.map((file) => readFile('src/styles/' + file + '.css', 'utf8')))

// Build into a new directory. A bad content edit leaves the last good
// preview available. Replacing the output removes obsolete public files.
const output = await mkdtemp('.build-')
try {
  await mkdir(output + '/assets')
  await mkdir(output + '/research')
  for (const name of assets) await copyFile('assets/' + name, output + '/assets/' + name)
  for (const name of ['phone.js', 'desk.js', 'room.js']) await copyFile('src/' + name, output + '/' + name)
  await writeFile(output + '/site.css', css.join('\n'))
  await writeFile(output + '/assets/ym.svg', logo)
  await writeFile(output + '/assets/' + raw.contact.vcardFile, vcard(raw))
  for (const route of [...routes, { path: '/404', mode: 'missing' }]) {
    const filename = route.path === '/' ? '/index' : route.path
    const html = page(content, { ...route, origin, temporary })
    if (/\bundefined\b/.test(html))
      throw new Error('Missing content on ' + route.path + ' — check the JSON fields')
    await writeFile(output + filename + '.html', html)
  }
  const links = routes.map(({ path }) => `<url><loc>${origin}${path}</loc></url>`).join('')
  await writeFile(
    output + '/sitemap.xml',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + links + '</urlset>',
  )
  await writeFile(output + '/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
  await rm('dist', { recursive: true, force: true })
  await rename(output, 'dist')
  console.log('Built ' + routes.length + ' routes and 404.html in dist/ for ' + origin)
} finally {
  await rm(output, { recursive: true, force: true })
}
