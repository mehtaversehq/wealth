import { base, widths } from './preview.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { loadContent } from '../src/content.mjs'
const { contact: person, profile, education, chapters, projects } = loadContent()

const b = await chromium.launch({ channel: 'chromium' })
const errors = []
const check = async (page) => {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const issues = await page.evaluate(async () =>
    (await axe.run()).violations.map((v) => [v.id, v.nodes.map((n) => n.target).slice(0, 4)]),
  )
  if (issues.length) console.log(JSON.stringify(issues))
  if (issues.length) errors.push([page.url(), issues])
}
async function open(opts = {}, init) {
  const page = await b.newPage({ viewport: { width: 1366, height: 768 }, ...opts })
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  if (init) await init(page)
  page.on('requestfailed', (request) => errors.push(request.url()))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  await page.goto(base)
  return page
}
async function current(page, n) {
  await page.waitForFunction((id) => document.body.dataset.chapter === id, chapters[n].id, {
    timeout: 2400,
  })
  await page.waitForTimeout(660)
  assert.equal(await page.locator('[aria-current]').getAttribute('href'), '#' + chapters[n].id)
  const rect = await page.locator('#' + chapters[n].id).boundingBox()
  assert.ok(rect.y < page.viewportSize().height * 0.6)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
async function checkContact(page) {
  const card = page.locator('#contact')
  const phone = card.locator('a[href^="tel:"]')
  assert.ok(await phone.isVisible())
  assert.equal(await phone.innerText(), person.phone)
  assert.equal(await phone.getAttribute('href'), 'tel:' + person.dial)
  assert.equal(await card.locator('button').count(), 0)
  assert.deepEqual(await card.locator('p').allTextContents(), [
    profile.headline,
    education.credential,
    profile.location.city + ', ' + profile.location.country,
  ])
  assert.equal(await card.locator('address a').first().getAttribute('href'), 'mailto:' + person.email)
  assert.equal(await card.locator('.actions .primary').getAttribute('href'), 'mailto:' + person.email)
  assert.equal(await card.locator('[href*="linkedin"]').getAttribute('href'), person.linkedin)
  await download(page, '#contact a[download][href$="vcf"]', 'BEGIN:VCARD')
}
async function download(page, selector, signature) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).first().click()])
  const bytes = await readFile(await file.path())
  assert.ok(bytes.toString().startsWith(signature))
  console.log(file.suggestedFilename(), bytes.length)
}
try {
  const page = await open()
  await page.waitForSelector('canvas:visible')
  await check(page)
  await download(page, '.cv', '%PDF')
  const camera = () =>
    page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl')
      const program = gl.getParameter(gl.CURRENT_PROGRAM)
      return [...gl.getUniform(program, gl.getUniformLocation(program, 'camera'))]
    })
  await page.waitForSelector('canvas[data-triangles]')
  const startCamera = await camera()
  await page.mouse.move(90, 115)
  await page.waitForTimeout(240)
  assert.notDeepEqual(await camera(), startCamera)
  assert.equal(await page.locator('body').getAttribute('data-chapter'), 'desk')
  await page.mouse.move(600, 300)
  await page.waitForTimeout(250)
  for (let i = 0; i < 10; i++) await page.mouse.wheel(0, 65)
  await current(page, 1)
  await page.mouse.wheel(0, -65)
  await current(page, 0)
  await page.click('.intro .primary')
  await current(page, 1)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(160)
  await page.keyboard.press('ArrowLeft')
  await current(page, 1)
  for (let n = 1; n <= 4; n++) {
    await page.locator('footer nav a').nth(n).click()
    await current(page, n)
    await check(page)
    if (n === 3) {
      for (let k = 0; k < 3; k++) {
        await page.locator('.tabs button').nth(k).click()
        assert.ok(await page.locator('#measure' + k).isVisible())
        assert.equal(await page.locator('.dashboard section:visible').count(), 1)
      }
    }
  }
  await checkContact(page)
  await page.click('.links a[href="#desk"]')
  await current(page, 0)
  await page.click('.points a[href="#equity"]')
  await current(page, 2)
  await page.evaluate(() =>
    document.querySelector('canvas').getContext('webgl').getExtension('WEBGL_lose_context').loseContext(),
  )
  await page.waitForSelector('[data-quality=fallback]')
  await page.click('.arrows button:last-child')
  await current(page, 3)
  await page.click('.arrows button:first-of-type')
  await current(page, 2)
  await page.goto(base + '/minimal')
  await checkContact(page)
  for (const project of projects)
    assert.equal(await page.locator('#' + project.id + ' a.repo').getAttribute('href'), project.repository)
  await page.click('header a[href="#experience"]')
  assert.equal(new URL(page.url()).hash, '#experience')
  await check(page)
  for (const path of await page
    .locator('.case-links .primary')
    .evaluateAll((els) => els.map((el) => el.href))) {
    await page.goto(path)
    await check(page)
    assert.ok(await page.locator('meta[property="og:image"]').count())
    assert.ok(await page.locator('a[href*="github.com"]').count())
  }
  console.log('Desktop, contact, research and context loss passed')
  await page.close()

  // Direct navigation, refresh and wrapping with both desktop stops and
  // native scrolling layouts. Check individual panels as well as the page.
  for (const width of widths) {
    const view = await open({
      viewport: { width, height: width >= 1024 ? 768 : 844 },
      reducedMotion: 'reduce',
    })
    for (let i = 0; i < chapters.length; i++) {
      await view.locator('footer nav a').nth(i).click()
      await view.waitForTimeout(80)
      const section = view.locator('#' + chapters[i].id)
      assert.ok(
        await section.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        width + ' ' + chapters[i].id,
      )
      assert.equal(await view.locator('body').getAttribute('data-chapter'), chapters[i].id)
    }
    await view.close()
  }
  const mobile = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const cdp = await mobile.context().newCDPSession(mobile)
  const touch = (type, y) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 198, y }] })
  await touch('touchStart', 720)
  for (let y = 700; y >= 130; y -= 30) {
    await touch('touchMove', y)
    await mobile.waitForTimeout(22)
  }
  await mobile.waitForTimeout(170)
  await touch('touchEnd', 0)
  await current(mobile, 1)
  await mobile.locator('footer nav a').nth(3).tap()
  await current(mobile, 3)
  await mobile.locator('.tabs button').last().tap()
  assert.ok(await mobile.locator('#measure2').isVisible())
  await check(mobile)
  for (const width of widths) {
    await mobile.setViewportSize({ width, height: 780 })
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await mobile.close()
  console.log('Touch and responsive layouts passed')
  const reduced = await open({ reducedMotion: 'reduce' })
  for (const project of projects) {
    await reduced.click('.points a[href="#' + project.id + '"]')
    assert.equal(await reduced.locator('body').getAttribute('data-chapter'), project.id)
    await reduced.click('.logo')
  }
  await reduced.click('header a[href="#contact"]')
  await current(reduced, 4)
  assert.equal(await reduced.locator('canvas').isVisible(), false)
  await reduced.close()
  // A short window has overflow inside the chapter. It must be possible
  // to read through the bottom and leave in either direction.
  const short = await open({ viewport: { width: 915, height: 570 }, reducedMotion: 'reduce' })
  await short.click('footer a[href="#bank"]')
  await short.waitForTimeout(100)
  await short.mouse.move(420, 300)
  await short.mouse.wheel(0, 1100)
  await short.waitForTimeout(350)
  assert.equal(await short.locator('body').getAttribute('data-chapter'), 'bank')
  await short.mouse.wheel(0, 90)
  await current(short, 4)
  await short.mouse.wheel(0, -90)
  await current(short, 3)
  await short.close()
  const blocked = await open({}, (p) =>
    p.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null)),
  )
  await blocked.click('.intro .primary')
  await current(blocked, 1)
  assert.equal(await blocked.locator('body').getAttribute('data-quality'), 'fallback')
  await blocked.close()

  const delayed = await open({}, (p) =>
    p.route('**/room.js', async (route) => {
      await new Promise((r) => setTimeout(r, 2200))
      await route.continue()
    }),
  )
  assert.ok(await delayed.locator('h1').isVisible())
  await delayed.click('header a[href="#contact"]')
  await current(delayed, 4)
  assert.equal(await delayed.locator('canvas').isVisible(), false)
  await delayed.waitForSelector('canvas:visible')
  await delayed.close()
  console.log('Reduced motion, disabled WebGL and delayed loading passed')
  const slow = await open()
  await slow.waitForSelector('canvas:visible')
  const tiers = await slow.evaluate(async () => {
    let seen = []
    for (let i = 0; i < 75; i++) {
      if (i % 9 === 0) document.querySelectorAll('footer nav a')[1 + ((i / 9) % 3)].click()
      await new Promise((r) => requestAnimationFrame(r))
      const start = performance.now()
      while (performance.now() - start < 37) {}
      if (seen.at(-1) !== document.body.dataset.quality) seen.push(document.body.dataset.quality)
    }
    return seen
  })
  console.log('Induced frame stalls', tiers)
  assert.deepEqual(tiers, ['standard', 'low', 'fallback'])
  await slow.click('header a[href="#contact"]')
  await current(slow, 4)
  await slow.close()
  console.log('Browser errors or axe findings', JSON.stringify(errors))
  assert.equal(errors.length, 0)
} finally {
  await b.close()
}
