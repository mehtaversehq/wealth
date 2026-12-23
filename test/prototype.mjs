import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chromium' })
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', console.log)
  await page.goto('http://127.0.0.1:4173')
  await page.waitForTimeout(600)
  const current = () => page.locator('body').getAttribute('data-chapter')
  console.log(await page.locator('body').evaluate((e) => [e.className, e.dataset.quality]))
  await page.evaluate(() => {
    window.ts = []
    function sample(t) {
      ts.push(t)
      if (ts.length < 150) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  for (let i = 0; i < 9; i++) await page.mouse.wheel(0, 80)
  assert.equal(await current(), 'wealth')
  await page.mouse.wheel(0, -40)
  await page.waitForTimeout(80)
  assert.equal(await current(), 'desk')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(200)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(750)
  assert.equal(await current(), 'desk')
  for (const id of ['wealth', 'equity', 'bank', 'contact']) {
    await page.locator('.arrows button').last().click()
    assert.equal(await current(), id)
    await page.waitForTimeout(350)
  }
  console.log(
    await page.evaluate(() => {
      let dt = ts
        .slice(1)
        .map((t, i) => t - ts[i])
        .sort((a, b) => a - b)
      return [dt.length, dt[Math.floor(dt.length * 0.5)], dt[Math.floor(dt.length * 0.95)], dt.at(-1)]
    }),
  )
} finally {
  await b.close()
}
