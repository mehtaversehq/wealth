import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFile, mkdir } from 'node:fs/promises'
import { person, chapters } from '../src/content.mjs'
const base = 'http://127.0.0.1:4173'
await mkdir('.test', { recursive: true })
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
async function download(page, selector, signature) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).first().click()])
  const bytes = await readFile(await file.path())
  assert.ok(bytes.toString().startsWith(signature))
  console.log(file.suggestedFilename(), bytes.length)
}
try {
  const page = await open({ permissions: ['clipboard-read', 'clipboard-write'] })
  await page.waitForSelector('canvas:visible')
  await check(page)
  await download(page, '.cv', '%PDF')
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
  await page.click('.copy')
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), person.phone)
  assert.equal(await page.locator('address a').first().getAttribute('href'), 'mailto:' + person.email)
  assert.equal(await page.locator('[href^="tel:"]').getAttribute('href'), 'tel:+919717025792')
  assert.equal(await page.locator('[href*="linkedin"]').getAttribute('href'), person.linkedin)
  await download(page, 'a[download][href$="vcf"]', 'BEGIN:VCARD')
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
  for (const width of [320, 360, 375, 430, 768, 820]) {
    await mobile.setViewportSize({ width, height: 780 })
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await mobile.close()
  console.log('Touch and responsive layouts passed')
  const reduced = await open({ reducedMotion: 'reduce' })
  await reduced.click('header a[href="#contact"]')
  await current(reduced, 4)
  assert.equal(await reduced.locator('canvas').isVisible(), false)
  await reduced.close()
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
