// All editorial changes belong in content/*.json. The browser never loads
// these files. This module runs at build time and on each local rebuild.
import { readFileSync } from 'node:fs'

// The middle three chapters follow this order. The desk and card bookend
// them. Stable IDs link the DOM, desk hotspots, fallback crops and camera.
const projectFiles = [
  ['wealth', 'private-wealth'],
  ['equity', 'apple-equity'],
  ['bank', 'wealth-performance'],
]

function read(name) {
  const path = 'content/' + name + '.json'
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    throw new Error(path + ' — ' + error.message)
  }
}

// Only substitute named fields. There is no code evaluation or HTML in JSON.
export function fill(text, fields) {
  return text.replace(/\{(\w+)\}/g, (token, name) => {
    if (!Object.hasOwn(fields, name) || fields[name] == null)
      throw new Error('Unknown content placeholder ' + token)
    return fields[name]
  })
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

// Walk only content values. Keep numeric values numeric for chart geometry.
function mapText(value, transform) {
  if (typeof value === 'string') return transform(value)
  if (Array.isArray(value)) return value.map((item) => mapText(item, transform))
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapText(item, transform)]))
  if (Number.isFinite(value)) return value
  throw new Error('Empty or invalid content field')
}

function secureUrl(value) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password || /[\r\n]/.test(value))
    throw new Error('Use an HTTPS address without sign-in details')
  return url.href
}

function formatValue(number, format) {
  const amount = number.toLocaleString('en-US', { maximumFractionDigits: 2 })
  switch (format) {
    case 'usd':
      return '$' + amount
    case 'percentage':
      return amount + '%'
    case 'aedMillions':
      return 'AED ' + amount + 'M'
    case 'aed':
      return 'AED ' + amount
    default:
      throw new Error('Unknown chart format ' + format)
  }
}

function prepareChart(chart, figures) {
  const amounts = chart.series.map(({ figure }) => {
    const value = figures[figure]
    if (!Number.isFinite(value) || value < 0)
      throw new Error('Expected a non-negative number for ' + figure)
    return value
  })
  // Growth bars divide a total. Percentages have a fixed axis. Other
  // comparisons use the largest amount as the full width.
  const maximum =
    chart.format === 'percentage'
      ? 100
      : chart.format === 'aedMillions'
        ? amounts.reduce((sum, value) => sum + value, 0)
        : Math.max(...amounts)
  if (!maximum || amounts.some((n) => n > maximum)) throw new Error('Invalid chart scale')
  chart.series.forEach((row, index) => {
    row.value = formatValue(amounts[index], chart.format)
    row.width = Number(((amounts[index] / maximum) * 100).toFixed(2))
  })
}

function loadProject([id, slug]) {
  const project = read('projects/' + slug)
  project.repository = secureUrl(project.repository)
  const figures = project.figures
  // The proposal rounds its cover figure to thousands. Keep the exact
  // modeled reduction in the article, and calculate the funding gap once.
  if (id === 'wealth') figures.gap = figures.spending - figures.income
  const tokens = { ...figures }
  if (id === 'wealth') {
    tokens.usReduction = formatValue(figures.usReduction, 'usd')
    tokens.roundedReduction = formatValue(Math.round(figures.usReduction / 1000) * 1000, 'usd')
  }
  for (const chart of project.dashboard || [project.chart]) {
    prepareChart(chart, figures)
    for (const row of chart.series) tokens[row.figure] = row.value
  }
  if (id === 'equity') {
    tokens.bearRounded = formatValue(Math.round(figures.bear), 'usd')
    tokens.bullRounded = formatValue(Math.round(figures.bull), 'usd')
  }
  if (id === 'bank') {
    if (!figures.simulatedProfit)
      throw new Error('Simulated profit must be positive to calculate forecast error')
    tokens.marketShare =
      Math.round((100 * figures.appreciation) / (figures.appreciation + figures.inflows)) + '%'
    tokens.profitError = ((figures.baseProfit / figures.simulatedProfit - 1) * 100).toFixed(2) + '%'
  }
  return { ...mapText(project, (text) => fill(text, tokens)), id, slug }
}

export function loadContent() {
  const profile = read('profile')
  const education = read('education')
  const contact = read('contact')
  const navigation = read('navigation')
  const metadata = read('metadata')
  const fields = {
    ...profile,
    ...profile.location,
    ...education,
    firstName: profile.name.split(' ')[0],
    minimalView: navigation.minimalView,
    notFound: navigation.notFound.title,
  }
  for (const [filename, extension] of [
    [contact.cvFile, 'pdf'],
    [contact.vcardFile, 'vcf'],
    [metadata.socialImage, 'jpg'],
  ]) {
    if (!/^[a-zA-Z0-9_-]+\.[a-z]+$/.test(filename) || !filename.endsWith('.' + extension))
      throw new Error('Use a simple .' + extension + ' filename without folders or spaces')
  }
  contact.linkedin = secureUrl(contact.linkedin)
  contact.dial = contact.phone.replace(/[ ()-]/g, '')
  if (!/^\+\d{7,15}$/.test(contact.dial) || !/^[-a-z0-9_.+]+@[-a-z0-9.]+\.[a-z]+$/i.test(contact.email))
    throw new Error('Check the international phone number and email in content/contact.json')
  const shared = mapText({ profile, education, contact, navigation }, (text) => fill(text, fields))
  const projects = projectFiles.map(loadProject)
  const homeTitle = fill(metadata.homeTitle, fields)
  const meta = mapText(metadata, (text) =>
    fill(text, { ...fields, homeTitle, projectTitle: '{projectTitle}' }),
  )
  const chapters = [
    { id: 'desk', chapter: shared.navigation.footer.introduction },
    ...projects.map(({ id, chapter }) => ({ id, chapter })),
    { id: 'contact', chapter: shared.navigation.contact },
  ]
  return {
    ...shared,
    metadata: meta,
    projects,
    chapters,
    skills: read('skills'),
    experience: read('experience'),
  }
}

// Escape exactly once, after expansion and before any HTML template runs.
// Keep the original plain text for the separately escaped vCard.
export const forHtml = (content) => mapText(content, escapeHtml)
