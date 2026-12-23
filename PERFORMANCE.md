# Portfolio validation

Tested 23 December 2026. These are local lab observations. The private preview used the same static output. Production routing, CDN latency, browser extensions, battery saver and other GPUs may change the results.

## Interactive profile

Playwright 1.62.1, headless Chromium 151.0.7922.34, macOS on Apple M1 integrated graphics, ANGLE Metal, 1440 × 900 CSS pixels, device scale 1. The local HTTP server gzipped text. The browser cache was disabled. The slower run used Chrome DevTools Protocol with 4× CPU slowdown, 150 ms latency, 200,000 bytes/s down and 93,750 bytes/s up. The GPU remained the M1.

| Measurement | Local | Slower simulation |
| --- | ---: | ---: |
| First contentful paint | 136 ms | 624 ms |
| Largest contentful paint | 136 ms | 1,924 ms |
| Layout shift score | 0 | 0.00052 |
| Sampled animation intervals | 570 | 568 |
| Median interval | 16.7 ms | 16.7 ms |
| 95th percentile interval | 17.7 ms | 17.5 ms |
| Longest interval | 32.3 ms | 65.7 ms |
| Intervals over 25 ms | 1 | 1 |
| Longest observed keyboard interaction | 56 ms | 40 ms |
| Draws during 500 ms at rest | 0 | 0 |

The test drove two complete keyboard round trips through five stops. It sampled requestAnimationFrame timestamps during the first 610 ms after each navigation start. These measure browser scheduling, not GPU execution time. The median corresponds to about 60 FPS. Isolated stalls occurred, including a 66.7 ms interval in an earlier throttled run. A separate placeholder run recorded 149 intervals with a 16.7 ms median and a 17.5 ms 95th percentile.

The Event Timing observer recorded events with an interaction ID and a 16 ms reporting threshold. This short sample cannot establish field INP. Collect field Web Vitals on the public origin before claiming real-user performance.

After garbage collection at the end of each round trip, both runs retained 1 document, 412 nodes and 47 listeners. Used JS heap increased by 6,300 bytes on the local run and 13,404 bytes on the slower run. This is a short leak check and excludes GPU memory. The test did not reveal accumulating nodes or listeners.

## Network and rendering budgets

Resource Timing reported 315,000 transferred bytes across nine desktop requests, including estimated header overhead. The non-graphics shell scripts used 2,884 bytes for navigation and 629 bytes for phone copying. The deferred renderer used 2,602 bytes. The full background used 236,664 bytes. Both local fonts together used 61,768 bytes. The PDF and social image are outside this load. The mobile WebP is about 52 KiB on disk.

The drawElements probe recorded a single initial draw of eight triangles. The merged mesh uses one draw per rendered frame. The low tier uses four triangles. Observed rendering stayed under the 10-triangle budget. Repeated 37 ms main-thread stalls intentionally drove the renderer from standard to low to still imagery. The contact chapter remained reachable. Normal profiling reached high quality.

## Lighthouse mobile simulation

Lighthouse 13.4.1 on local HTTP, default simulated mobile throttling with 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU slowdown. Results are from one final navigation per route.

| Route | Performance | Accessibility | SEO | FCP | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| / | 100 | 100 | 100 | 0.9 s | 1.8 s | 0 | 0 ms |
| /minimal | 100 | 100 | 100 | 0.8 s | 1.4 s | 0 | 0 ms |

## Coverage and limits

- Desktop checks covered a wheel burst, reverse scrolling, rapid keyboard reversal, all five progress links, direct object selection, contact and return navigation, Back and Next, and the three dashboard buttons. Visual checks included 1440 × 900, 1366 × 768, 1280 × 720, 1024 × 768 and 901 × 570. At short heights the longer chapters scroll internally.
- A delayed graphics module left the HTML and contact link usable. Disabled WebGL, forced context loss and reduced motion preserved navigation. The browser suite finished without console errors or axe-core violations on the tested states. A heading hierarchy issue and a chapter number label mismatch were fixed before the final run.
- JavaScript-disabled checks covered the minimal view and all three research pages at widths 320, 390, 768 and 1366. They made no desk image or renderer requests. Simulated phone touch tested a native swipe, direct chapter tap and dashboard selection. Additional responsive checks covered 360, 375, 430 and 820 pixels. No physical phone, older corporate laptop, Safari, Firefox or manual screen-reader test was available.
- Chromium downloaded a 139,042-byte PDF and a 215-byte vCard. The phone copied correctly. Email, telephone and LinkedIn destinations matched the supplied addresses. No message was sent and no call was placed. LinkedIn returned 999 to an automated request, so the destination profile could not be independently verified. All three canonical GitHub repository URLs returned HTTP 200.
- The build includes Open Graph metadata, a JPEG preview, robots.txt and sitemap.xml. Public social sharing cannot be verified while hosting is owner-only. Set SITE_URL to the approved public origin at release.
