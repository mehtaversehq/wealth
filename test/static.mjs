import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { research } from '../src/content.mjs'
const b = await chromium.launch({ channel: 'chromium' })
try {
  for (const width of [320, 390, 768, 1366]) {
    const page = await b.newPage({
      viewport: { width, height: 850 },
      hasTouch: width < 800,
      javaScriptEnabled: false,
    })
    const errors = []
    page.on('response', (r) => {
      if (!r.ok() || /(desk|room)\.(js|webp)|desk-small/.test(r.url())) errors.push(r.url())
    })
    for (const route of ['/minimal', ...Object.values(research).map((d) => '/research/' + d.slug)]) {
      await page.goto('http://127.0.0.1:4173' + route)
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, route)
      assert.equal(await page.locator('h1').count(), 1)
      if (route === '/minimal' && [390, 1366].includes(width))
        await page.screenshot({ path: '.test/min' + width + '.png' })
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Static pages passed', width)
  }
} finally {
  await b.close()
}
