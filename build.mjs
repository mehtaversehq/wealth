import { mkdir, writeFile, cp } from 'node:fs/promises'
import { person as p, projects, experience, dashboard, chapters, research, skills } from './src/content.mjs'
await mkdir('dist/minimal', { recursive: true })
await cp('assets', 'dist/assets', { recursive: true })
for (const f of ['site.css', 'phone.js', 'desk.js', 'room.js']) await cp('src/' + f, 'dist/' + f)
const paths = {
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  pin: 'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  minimal: 'M3 5h18M3 12h18M3 19h18',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 7v4',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  save: 'M2 20v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 6v6m-3-3h6',
}
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const logo =
  '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 60 44" fill="#eac68a"><path d="M0 3h17v1h-5l10 16 9-16h-5V3h12v1h-4L23 22v13h5v1H11v-1h6V22L5 4H0Z"/><path d="M24 42v-1h4V21l2-4v24h4v1zm8-29 3-5 9 24L54 8h6v1h-2v32h2v1H46v-1h6V17L42 43z"/></svg>'
const cv = `<a class="btn cv" href="${p.cv}" download>${icon('download')}Download CV</a>`
const list = (metrics) =>
  `<dl>${metrics.map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
function bars(series) {
  return series
    .map(
      ([key, value, width]) =>
        `<div class="bar">${key}<strong>${value}</strong><div aria-hidden="true"><i style="width:${width}%"></i></div></div>`,
    )
    .join('')
}
const board = (min) => `<div class="dashboard">
  ${min ? '' : `<div class="tabs" role="group" aria-label="Financial measures">${dashboard.map((d, i) => `<button aria-pressed="${!i}" aria-controls="measure${i}">${d.label}</button>`).join('')}</div>`}
  ${dashboard
    .map(
      (d, i) => `<section id="measure${i}" ${!min && i ? 'hidden' : ''}>
  <h3>${d.period} · ${d.label}</h3>${list(d.metrics)}
  ${bars(d.series)}
  <p>${d.note}</p></section>`,
    )
    .join('')}</div>`
function project(d, min) {
  return `<div class="project ${d.id}">
    ${d.id === 'equity' ? '<div class="masthead">The Investment Brief</div>' : ''}<div class="label">${d.type}</div>
    <h2>${d.title}</h2>
    ${min || d.body ? `<p class="lead">${d.intro}</p>` : ''}
    ${d.body ? `<p>${d.body}</p>${list(d.metrics)}` : board(min)}
    ${d.note ? `<p class="note">${d.note}</p>` : ''}
    ${min ? insight(d) : ''}
    <div class="case-links"><a class="btn primary" href="/research/${research[d.id].slug}">${d.action}</a>${repo(d)}</div>
  </div>`
}
const intro = (min) => `<div class="intro">
  <div class="eyebrow">${min ? 'Professional Portfolio' : 'The Investment Desk'}</div>
  <h1>${p.name}</h1><p class="role">${min ? p.headline : p.role}</p>
  <p class="credential">${p.credential} <span>|</span> ${p.university} Graduate</p>
  ${min ? '' : `<p class="location">${icon('pin')}${p.move}</p>`}
  ${min ? `<p class="intent">${p.intent}</p>` : ''}
  <div class="actions"><a class="btn primary" href="#wealth">Explore My Work</a>${cv}</div>
</div>`
const contact = (min) => `<div class="contact">
  <div class="eyebrow">Contact</div>
  <h2>${p.name}</h2><p class="role">${p.role}</p>
  <p>${p.credential}</p><p class="goals">${p.goals}</p><p>${p.city} — ${p.move}</p>
  <address><a href="mailto:${p.email}">${p.email}</a><a href="tel:${p.phone.replaceAll(' ', '')}">${p.phone}</a><button class="copy" hidden aria-live="polite">Copy Phone Number</button></address>
  <div class="actions"><a class="btn primary" href="mailto:${p.email}">${icon('mail')} Email Me</a>
  <a class="btn" href="${p.linkedin}" target="_blank" rel="noopener">Connect on LinkedIn</a></div>
  <div class="links"><a href="/assets/Yajat-Mehta.vcf" download>${icon('save')}Save Contact</a>${min ? cv : ''}<a href="#desk">Return to Introduction</a></div></div>`
const career = `<section class="career" id="experience"><h2>Experience</h2>${experience.map(([dates, title, company, body]) => `<article><span>${dates}</span><h3>${title}</h3><b>${company} · ${p.city}</b><p>${body}</p></article>`).join('')}
  <h2>Education</h2><article><span>${p.studyPeriod}</span><h3>${p.university}</h3>
  <p>${p.degrees.join('<br>')}<br>GPA ${p.gpa}</p><p>${p.credential} · ${p.exam}</p></article>
  <h2>Skills</h2>${skills.map(([label, items]) => `<article><h3>${label}</h3><p>${items}</p></article>`).join('')}</section>`
const navigation = `<footer>
  <button class="hint">${icon('mouse')}<span>Scroll to explore</span></button>
  <nav aria-label="Portfolio chapters">${chapters.map((c, i) => `<a href="#${c.id}" ${i ? '' : 'aria-current="step"'} aria-label="Chapter 0${i + 1} ${i ? c.chapter : 'Introduction'}"><span>0${i + 1}</span><b>${i ? c.chapter : 'Introduction'}</b></a>`).join('')}</nav>
  <div class="arrows"><div class="count" aria-hidden="true"><b>01</b> / 05</div><button aria-label="Back to previous chapter" title="Previous chapter" disabled>Back</button><button aria-label="Next chapter" title="Next chapter">Next</button></div>
</footer><div class="sr" role="status"></div>`
function repo(d) {
  return `<a class="repo" href="https://github.com/mehtaversehq/${d.link}" target="_blank" rel="noopener">View on GitHub</a>`
}
function insight(d) {
  const r = research[d.id]
  return `<p class="finding">${r.summary}</p>
    ${r.series ? `<figure><figcaption>${r.heading}</figcaption>${bars(r.series)}</figure>` : ''}
    <p class="limitation"><strong>Limitations.</strong> ${r.limit}</p>`
}
const origin = process.env.SITE_URL || 'https://yajat-mehta-investment-desk.giddycarnation64.chatgpt.site'
const temporary = process.env.MINIMAL_ONLY === '1'
function head(min, d) {
  const title = d
    ? d.title + ' | ' + p.name
    : p.name + ' | Wealth Management & Investment Research' + (min ? ' — Minimal View' : '')
  const description = d
    ? research[d.id].summary
    : p.university +
      ' graduate and ' +
      p.credential +
      ' pursuing wealth management, private client, investment research and business development opportunities in Dubai.'
  const base = d ? '/minimal' : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:type" content="${d ? 'article' : 'website'}"><meta property="og:image" content="${origin}/assets/preview.jpg"><meta property="og:image:alt" content="Yajat Mehta’s investment research desk overlooking Dubai">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" href="/assets/dm.woff2" type="font/woff2" crossorigin><link rel="preload" as="font" href="/assets/display.woff2" type="font/woff2" crossorigin><link rel="icon" href="/assets/ym.svg"><link rel="stylesheet" href="/site.css">
${min ? '' : '<script type="module" src="/desk.js"></script>'}
${d ? '' : '<script defer src="/phone.js"></script>'}
</head><body class="${min ? 'minimal' : 'immersive'}">
${min ? '' : `<script>document.body.classList.add('ready')</script>`}
<header><a class="logo" href="${base}#desk" aria-label="Yajat Mehta introduction">${logo}<span>${p.name}</span></a>
<nav aria-label="Main"><a href="${base}#wealth">Research</a><a href="${min && !d ? '' : '/minimal'}#experience">Experience</a><a href="${base}#contact">Contact</a>
${temporary && !d ? '' : `<a class="switch" href="${min && !d ? '/' : '/minimal'}">${icon('minimal')}${min && !d ? 'Desk View' : 'Minimal View'}</a>`}${cv}</nav></header>`
}
function casePage(d) {
  const r = research[d.id]
  return `${head(true, d)}<main class="study"><article class="project ${d.id}">
  <a class="repo" href="/minimal#${d.id}">All research</a>
  <div class="eyebrow">${d.type}</div>
  <h1>${d.title}</h1><p class="lead">${d.intro}</p>
  ${d.metrics ? list(d.metrics) : '<h2>Performance and forecasts</h2>' + board(true)}
  ${d.note ? `<p class="note">${d.note}</p>` : ''}
  ${r.detail.map(([title, text]) => `<h2>${title}</h2><p>${text}</p>`).join('')}
  <h2>Findings and limitations</h2>${insight(d)}
  <div class="case-links">${repo(d)}<a href="/minimal#contact">Contact Yajat</a></div>
  </article></main></body></html>`
}
for (const d of projects) {
  const dir = 'dist/research/' + research[d.id].slug
  await mkdir(dir, { recursive: true })
  await writeFile(dir + '/index.html', casePage(d))
}
const urls = ['/', '/minimal', ...projects.map((d) => '/research/' + research[d.id].slug)]
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
await writeFile(
  'dist/sitemap.xml',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => '<url><loc>' + origin + url + '</loc></url>').join('') +
    '</urlset>',
)
function page(min) {
  const sections = [intro(min), ...projects.map((d) => project(d, min)), contact(min)]
  return `${head(min)}
${min ? '' : '<div class="room" aria-hidden="true"><picture><source media="(max-width:900px)" srcset="/assets/desk-small.webp"><img src="/assets/desk.webp" alt="" fetchpriority="high"></picture><canvas hidden></canvas></div><div class="shade"></div>'}
${
  min
    ? ''
    : `<div role="navigation" aria-label="Desk objects" class="points">${chapters
        .slice(1)
        .map((c) => `<a href="#${c.id}" aria-label="Explore ${c.chapter}"><span>${c.chapter}</span></a>`)
        .join('')}</div>`
}
<main>${sections.map((section, i) => `${min && i === 4 ? career : ''}<section class="scene" aria-label="${chapters[i].chapter}" id="${chapters[i].id}" tabindex="-1">${section}</section>`).join('')}</main>
${min ? '' : navigation}</body></html>`
}
await Promise.all([
  writeFile('dist/index.html', page(temporary)),
  writeFile('dist/minimal/index.html', page(true)),
  writeFile('dist/assets/ym.svg', logo),
  writeFile(
    'dist/assets/Yajat-Mehta.vcf',
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Mehta;Yajat;;;',
      'FN:' + p.name,
      'TEL;TYPE=CELL:' + p.phone.replaceAll(' ', ''),
      'EMAIL:' + p.email,
      'URL:' + p.linkedin,
      'ADR;TYPE=HOME:;;;Delhi;;;India',
      'END:VCARD',
      '',
    ].join('\r\n'),
  ),
])
