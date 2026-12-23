import { base } from './preview.mjs'
import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chromium' })
for (let arg of process.argv.slice(2)) {
  const [w, h, hash = 'desk'] = arg.split(',')
  const page = await b.newPage({ viewport: { width: +w, height: +h } })
  page.on('pageerror', console.log)
  await page.goto(base + '/' + (hash === 'minimal' ? 'minimal' : '#' + hash))
  await page.waitForTimeout(480)
  console.log(
    arg,
    await page.evaluate(() => [
      document.body.dataset.quality,
      ...Array.from(document.querySelectorAll('.scene'), (s) => s.scrollHeight - s.clientHeight),
    ]),
  )
  await page.screenshot({ path: '.test/' + arg + '.png', fullPage: hash === 'minimal' })
  await page.close()
}
await b.close()
