import { base, widths } from './preview.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { loadContent } from '../src/content.mjs'
const { projects, experience } = loadContent()
const b = await chromium.launch({ channel: 'chromium' })
try {
  for (const width of widths) {
    const page = await b.newPage({
      viewport: { width, height: 850 },
      hasTouch: width < 800,
      javaScriptEnabled: false,
    })
    const errors = []
    page.on('response', (r) => {
      if (!r.ok() || /(desk|room)\.(js|webp)|desk-small/.test(r.url())) errors.push(r.url())
    })
    for (const route of ['/minimal', ...projects.map((d) => '/research/' + d.slug)]) {
      await page.goto(base + route)
      await page.reload()
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, route)
      assert.equal(await page.locator('h1').count(), 1)
      if (route === '/minimal') {
        const lists = page.locator('#experience article ul')
        assert.equal(await lists.count(), experience.length)
        for (const [index, job] of experience.entries()) {
          assert.deepEqual(await lists.nth(index).locator('li').allTextContents(), job.responsibilities)
        }
      }
      if (route === '/minimal' && [390, 1440].includes(width))
        await page.screenshot({ path: '.test/min' + width + '.png' })
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Static pages passed', width)
  }
} finally {
  await b.close()
}
