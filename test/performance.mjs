import { base } from './preview.mjs'
import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chromium' })

const percentile = (values, p) => values.slice().sort((a, b) => a - b)[Math.floor(values.length * p)]
try {
  console.log('Chromium', b.version())
  // Repeat the original two desktop runs. The extra phone-sized run below
  // measures transfers only, without loading the WebGL module.
  for (const cpu of [1, 4]) {
    const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    if (cpu > 1) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        downloadThroughput: 200000,
        uploadThroughput: 93750,
        latency: 150,
      })
    }
    await page.addInitScript(() => {
      window.m = { cls: 0, lcp: 0, input: [], draws: 0, triangles: 0 }
      for (const type of ['layout-shift', 'largest-contentful-paint', 'event']) {
        new PerformanceObserver((list) => {
          for (let e of list.getEntries()) {
            if (type === 'layout-shift' && !e.hadRecentInput) m.cls += e.value
            if (type === 'largest-contentful-paint') m.lcp = e.startTime
            if (type === 'event' && e.interactionId) m.input.push(e.duration)
          }
        }).observe({ type, buffered: true, durationThreshold: 16 })
      }
      const draw = WebGLRenderingContext.prototype.drawElements
      WebGLRenderingContext.prototype.drawElements = function (...args) {
        m.draws++
        m.triangles = Math.max(m.triangles, args[1] / 3)
        return draw.apply(this, args)
      }
    })
    await page.goto(base)
    await page.waitForSelector('canvas:visible')
    await page.waitForTimeout(450)
    console.log(
      'CPU',
      cpu,
      await page.evaluate(() => {
        const gl = document.querySelector('canvas').getContext('webgl')
        return {
          renderer: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
          fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime,
          ...m,
          totalBytes:
            performance.getEntriesByType('navigation')[0].transferSize +
            performance.getEntriesByType('resource').reduce((total, r) => total + r.transferSize, 0),
          bytes: Object.fromEntries(
            [
              ...performance.getEntriesByType('navigation'),
              ...performance.getEntriesByType('resource'),
            ].map((r) => [r.name.split('/').pop() || 'html', r.transferSize]),
          ),
        }
      }),
    )
    const stats = () =>
      Promise.all(['Memory.getDOMCounters', 'Runtime.getHeapUsage'].map(async (method) => cdp.send(method)))
    const collect = () => cdp.send('HeapProfiler.collectGarbage')
    const navigate = async () => {
      for (const key of ['Right', 'Right', 'Right', 'Right', 'Left', 'Left', 'Left', 'Left']) {
        await page.evaluate(() => {
          window.end = performance.now() + 610
          window.last = 0
        })
        await page.keyboard.press('Arrow' + key)
        await page.waitForTimeout(690)
      }
    }
    await page.evaluate(() => {
      window.intervals = []
      function record(t) {
        if (t < window.end) {
          if (window.last) intervals.push(t - window.last)
          window.last = t
        }
        requestAnimationFrame(record)
      }
      requestAnimationFrame(record)
    })
    await navigate()
    await collect()
    const before = await stats()
    await navigate()
    await collect()
    const after = await stats()
    const data = await page.evaluate(() => ({
      ...m,
      dt: intervals,
      quality: document.body.dataset.quality,
    }))
    await page.waitForTimeout(500)
    console.log({
      samples: data.dt.length,
      median: percentile(data.dt, 0.5),
      p95: percentile(data.dt, 0.95),
      max: Math.max(...data.dt),
      over25: data.dt.filter((t) => t > 25).length,
      quality: data.quality,
      draws: data.draws,
      idleDraws: (await page.evaluate(() => m.draws)) - data.draws,
      maxObservedInput: Math.max(0, ...data.input),
      before,
      after,
    })
    await page.close()
  }
  for (const route of ['/', '/minimal']) {
    const phone = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    await phone.goto(base + route)
    await phone.evaluate(() => document.fonts.ready)
    await phone.waitForTimeout(400)
    console.log(
      'Mobile',
      route,
      await phone.evaluate(() => {
        const resources = [
          ...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource'),
        ]
        return {
          bytes: resources.reduce((total, r) => total + r.transferSize, 0),
          requests: resources.map((r) => new URL(r.name).pathname),
        }
      }),
    )
    await phone.close()
  }
} finally {
  await b.close()
}
