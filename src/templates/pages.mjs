import { fill } from '../content.mjs'
import { icon, logo } from './icons.mjs'
import { projectContent } from './research.mjs'

// content is already escaped for HTML. Only insert markup written here.
function cvLink({ contact, navigation }) {
  return `<a class="btn cv" href="/assets/${contact.cvFile}" download>${icon('download')}${navigation.download}</a>`
}

function introduction(content, minimal) {
  const { profile, education, navigation: nav } = content
  const about = [profile.relocation, profile.targetRoles, profile.about, profile.careerObjective].join(' ')
  return `<div class="intro">
    <div class="eyebrow">${minimal ? nav.minimalLabel : nav.introLabel}</div>
    <h1>${profile.name}</h1><p class="role">${profile.headline}</p>
    <p class="credential">${education.credential} <span>|</span> ${education.graduate}</p>
    ${minimal ? `<p class="intent">${about}</p>` : `<p class="location">${icon('pin')}${profile.introduction}</p>`}
    <div class="actions"><a class="btn primary" href="#${content.projects[0].id}">${nav.exploreWork}</a>${cvLink(content)}</div>
  </div>`
}

function businessCard(content, minimal) {
  const { profile, contact, education, navigation: nav } = content
  return `<div class="contact">
    <div class="eyebrow">${nav.contact}</div>
    <h2>${profile.name}</h2><p class="role">${profile.headline}</p>
    <p>${education.credential}</p><p class="goals">${profile.businessCard}</p>
    <p>${profile.location.city}, ${profile.location.country} — ${profile.introduction}</p>
    <address>
      <a href="mailto:${contact.email}">${contact.email}</a>
      <a href="tel:${contact.dial}">${contact.phone}</a>
      <button class="copy" hidden aria-live="polite" data-success="${contact.copied}" data-manual="${contact.manualCopy}">${contact.copyPhone}</button>
    </address>
    <div class="actions">
      <a class="btn primary" href="mailto:${contact.email}">${icon('mail')} ${contact.emailLabel}</a>
      <a class="btn" href="${contact.linkedin}" target="_blank" rel="noopener">${contact.linkedinLabel}</a>
    </div>
    <div class="links">
      <a href="/assets/${contact.vcardFile}" download>${icon('save')}${contact.save}</a>
      ${minimal ? cvLink(content) : ''}<a href="#desk">${nav.returnHome}</a>
    </div></div>`
}

function career({ navigation: nav, experience, education, skills }) {
  const jobs = experience.map(
    (job) => `<article><span>${job.dates}</span><h3>${job.title}</h3>
      <b>${job.company} · ${job.location}</b><p>${job.description}</p></article>`,
  )
  const skillsList = skills.map(
    (skill) => `<article><h3>${skill.title}</h3><p>${skill.description}</p></article>`,
  )
  return `<section class="career" id="experience">
    <h2>${nav.experience}</h2>${jobs.join('')}
    <h2>${nav.education}</h2><article><span>${education.studyPeriod}</span><h3>${education.university}</h3>
    <p>${education.degrees.join('<br>')}<br>${nav.gpa} ${education.gpa}</p>
    <p>${education.credential} · ${education.exam}</p></article>
    <h2>${nav.skills}</h2>${skillsList.join('')}</section>`
}

function sceneNavigation({ navigation: nav, chapters }) {
  const footer = nav.footer
  const links = chapters.map(({ id, chapter }, index) => {
    const number = String(index + 1).padStart(2, '0')
    return `<a href="#${id}" ${index ? '' : 'aria-current="step"'} aria-label="${footer.chapter} ${number} ${chapter}"><span>${number}</span><b>${chapter}</b></a>`
  })
  return `<footer>
    <button class="hint">${icon('mouse')}<span>${footer.instruction}</span></button>
    <nav aria-label="${footer.label}">${links.join('')}</nav>
    <div class="arrows"><div class="count" aria-hidden="true"><b>01</b> / ${String(chapters.length).padStart(2, '0')}</div>
      <button aria-label="${footer.previousLabel}" disabled>${footer.back}</button>
      <button aria-label="${footer.nextLabel}">${footer.next}</button></div>
    </footer><div class="sr" role="status"></div>`
}

function deskBackground({ navigation: nav, chapters }) {
  const points = chapters
    .slice(1)
    .map(
      ({ id, chapter }) =>
        `<a href="#${id}" aria-label="${nav.explore} ${chapter}"><span>${chapter}</span></a>`,
    )
  return `<div class="room" aria-hidden="true"><picture>
    <source media="(max-width:900px), (pointer:coarse), (max-height:569px)" srcset="/assets/desk-small.webp">
    <img src="/assets/desk.webp" alt="" fetchpriority="high"></picture><canvas hidden></canvas></div>
    <div class="shade"></div><div role="navigation" aria-label="${nav.objects}" class="points">${points.join('')}</div>`
}

function header(content, mode, temporary) {
  const { navigation: nav, profile, projects } = content
  const minimal = mode === 'minimal'
  const base = mode === 'desk' || minimal ? '' : '/minimal'
  const switchLink = `<a class="switch" href="${minimal ? '/' : '/minimal'}">${icon('minimal')}${minimal ? nav.deskView : nav.minimalView}</a>`
  return `<header><a class="logo" href="${base}#desk" aria-label="${nav.home}">${logo}<span>${profile.name}</span></a>
    <nav aria-label="${nav.main}">
      <a href="${base}#${projects[0].id}">${nav.research}</a>
      <a href="${minimal ? '' : '/minimal'}#experience">${nav.experience}</a>
      <a href="${base}#contact">${nav.contact}</a>
      ${temporary && minimal ? '' : switchLink}${cvLink(content)}
    </nav></header>`
}

// Only the immersive page includes the navigation module and image.
// /minimal and all research pages have their full text in the first response.
export function page(content, { mode, origin, path, project, temporary }) {
  const { metadata, navigation, chapters, projects } = content
  const desk = mode === 'desk'
  const missing = mode === 'missing'
  const minimal = mode === 'minimal'
  const titles = {
    desk: metadata.homeTitle,
    minimal: metadata.minimalTitle,
    missing: metadata.notFoundTitle,
  }
  const title = project ? fill(metadata.researchTitle, { projectTitle: project.title }) : titles[mode]
  const description = project?.summary ?? metadata.description
  const url = origin + path
  let main
  if (missing) {
    main = `<main class="study"><h1>${navigation.notFound.title}</h1>
      <p>${navigation.notFound.message}</p><a class="repo" href="/">${navigation.returnHome}</a></main>`
  } else if (project) {
    main = `<main class="study"><article>${projectContent(project, content, mode)}</article></main>`
  } else {
    const sections = [
      introduction(content, minimal),
      ...projects.map((p) => projectContent(p, content, mode)),
      businessCard(content, minimal),
    ]
    main =
      '<main>' +
      chapters
        .map(
          ({ id, chapter }, index) =>
            `${minimal && id === 'contact' ? career(content) : ''}<section class="scene" aria-label="${chapter}" id="${id}" tabindex="-1">${sections[index]}</section>`,
        )
        .join('') +
      '</main>'
  }
  return `<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title><meta name="description" content="${description}">
    ${missing ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">`}
    <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
    <meta property="og:type" content="${project ? 'article' : 'website'}">
    <meta property="og:image" content="${origin}/assets/${metadata.socialImage}">
    <meta property="og:image:alt" content="${metadata.socialImageAlt}">
    <meta name="twitter:card" content="${metadata.twitterCard}">
    <link rel="preload" as="font" href="/assets/dm.woff2" type="font/woff2" crossorigin>
    <link rel="preload" as="font" href="/assets/display.woff2" type="font/woff2" crossorigin>
    <link rel="icon" href="/assets/ym.svg"><link rel="stylesheet" href="/site.css">
    ${desk ? '<script type="module" src="/desk.js"></script>' : ''}
    ${minimal || desk ? '<script defer src="/phone.js"></script>' : ''}
    </head><body class="${desk ? 'immersive' : 'minimal'}">
    ${desk ? "<script>document.body.classList.add('ready')</script>" : ''}
    ${header(content, mode, temporary)}${desk ? deskBackground(content) : ''}
    ${main}${desk ? sceneNavigation(content) : ''}</body></html>`
}
