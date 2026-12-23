// The same project supplies the desk chapter, the minimal summary and
// the standalone article. All copy arrives escaped by forHtml().
function metrics(items) {
  return (
    '<dl>' +
    items.map(({ label, value }) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('') +
    '</dl>'
  )
}

function bars(series) {
  return series
    .map(
      ({ label, value, width }) =>
        `<div class="bar">${label}<strong>${value}</strong>
      <div aria-hidden="true"><i style="width:${width}%"></i></div></div>`,
    )
    .join('')
}

// The desk shows one panel when JS is available. Static pages always
// expose all measures and values as text, including the forecasting limits.
function dashboard(project, interactive) {
  const controls = project.dashboard
    .map(
      ({ label }, index) =>
        `<button aria-pressed="${index === 0}" aria-controls="measure${index}">${label}</button>`,
    )
    .join('')
  const panels = project.dashboard
    .map(
      (panel, index) =>
        `<section id="measure${index}">
      <h3>${panel.period} · ${panel.label}</h3>${metrics(panel.metrics)}
      ${bars(panel.series)}<p>${panel.note}</p>
    </section>`,
    )
    .join('')
  return `<div class="dashboard">
    ${interactive ? `<div class="tabs" role="group" aria-label="${project.dashboardLabel}">${controls}</div>` : ''}
    ${panels}</div>`
}

function findings(project, nav) {
  const chart = project.chart
  return `<p class="finding">${project.summary}</p>
    ${chart ? `<figure><figcaption>${chart.heading}</figcaption>${bars(chart.series)}</figure>` : ''}
    <p class="limitation"><strong>${nav.limitations}</strong> ${project.limitations}</p>`
}

export function projectContent(project, content, mode) {
  const { navigation: nav, contact } = content
  const article = mode === 'article'
  const desk = mode === 'desk'
  const titleTag = article ? 'h1' : 'h2'
  const repository = `<a class="repo" href="${project.repository}" target="_blank" rel="noopener">${nav.github}</a>`
  const studyLink = `<a class="btn primary" href="/research/${project.slug}">${project.action}</a>`
  const sections = article
    ? project.sections.map(({ heading, text }) => `<h2>${heading}</h2><p>${text}</p>`).join('')
    : ''
  return `<div class="project ${project.id}">
    ${article ? `<a class="repo" href="/minimal#${project.id}">${nav.allResearch}</a>` : ''}
    ${project.masthead ? `<div class="masthead">${project.masthead}</div>` : ''}
    <div class="${article ? 'eyebrow' : 'label'}">${project.disclosure}</div>
    <${titleTag}>${project.title}</${titleTag}>
    <p class="lead">${project.description}</p>
    ${project.methodology ? `<p>${project.methodology}</p>` : ''}
    ${article && project.dashboard ? `<h2>${project.dashboardHeading}</h2>` : ''}
    ${project.dashboard ? dashboard(project, desk) : metrics(project.metrics)}
    ${project.disclaimer ? `<p class="note">${project.disclaimer}</p>` : ''}
    ${sections}
    ${article ? `<h2>${nav.findings}</h2>` : ''}
    ${desk ? '' : findings(project, nav)}
    <div class="case-links">${article ? '' : studyLink}${repository}
      ${article ? `<a href="/minimal#contact">${contact.contactLink}</a>` : ''}</div>
  </div>`
}
