# Portfolio validation

Tested 23 December 2026 against the previous report at `70dd1e8`. All new observations are from local static builds. A public URL, CDN cache, extensions, graphics drivers and device power modes can change these results.

## Desktop comparison

Run `npm install`, `npx playwright install chromium`, then `npm run profile` in the repository root. The profiler builds the site and starts its own local HTTP server. Run it separately from tests.

The comparison used Playwright 1.62.1 and headless Chromium 151.0.7922.34 on macOS with Apple M1 integrated graphics and ANGLE Metal. The viewport was 1440 × 900 with device scale 1. Text was gzipped over loopback and the browser cache disabled. The slower simulation used the Chrome DevTools Protocol with 4× CPU slowdown, 150 ms latency, 200,000 bytes/s down and 93,750 bytes/s up. The GPU remained the M1.

| Measurement | Previous local | Current local | Previous slower | Current slower |
| --- | ---: | ---: | ---: | ---: |
| First contentful paint | 136 ms | 156 ms | 624 ms | 672 ms |
| Largest contentful paint | 136 ms | 188 ms | 1,924 ms | 1,704 ms |
| Layout shift score | 0 | 0.00016 | 0.00052 | 0.00052 |
| Sampled animation intervals | 570 | 573 | 568 | 571 |
| Median interval | 16.7 ms | 16.7 ms | 16.7 ms | 16.7 ms |
| 95th percentile interval | 17.7 ms | 17.6 ms | 17.5 ms | 17.5 ms |
| Longest interval | 32.3 ms | 17.7 ms | 65.7 ms | 17.7 ms |
| Intervals over 25 ms | 1 | 0 | 1 | 0 |
| Longest sampled keyboard interaction | 56 ms | 56 ms | 40 ms | 64 ms |
| Draws during 500 ms at rest | 0 | 0 | 0 | 0 |

These are single runs. The profiler drives two keyboard round trips through all five chapters. It samples animation frame timestamps for 610 ms after each navigation starts. The median corresponds to about 60 FPS. These intervals measure browser scheduling. They cannot establish GPU execution time or rule out occasional stalls. Event Timing records interactions above a 16 ms reporting threshold. The slower run's maximum increased by 24 ms. This small keyboard sample cannot establish field INP.

## Repeat loading check

To check whether the single-run differences persisted, I rebuilt `70dd1e8` and served both builds through the same local server code. I alternated the order of the two builds across five pairs per condition. Each load used a new browser context with cache disabled, the desktop settings above and a 450 ms wait after the canvas appeared.

| Median of five cold loads | Previous local | Current local | Previous slower | Current slower |
| --- | ---: | ---: | ---: | ---: |
| First contentful paint | 140 ms | 144 ms | 668 ms | 668 ms |
| Largest contentful paint | 140 ms | 148 ms | 1,964 ms | 1,692 ms |

Local LCP increased by 8 ms with overlapping ranges. Under throttling, every new load finished its largest paint earlier than every previous load. The median improvement was 272 ms. This separate comparison measured page loads only.

## Network and rendering

| Cold page | Requests | Transferred bytes |
| --- | ---: | ---: |
| Desktop desk, previous | 9 | 315,000 |
| Desktop desk, current | 9 | 263,642 |
| Simulated touch viewport, 390 × 844, desk | 8 | 130,301 |
| Same mobile viewport, minimal | 6 | 73,906 |

Resource Timing includes estimated header overhead. The 16.3% desktop reduction came mainly from re-encoding the same 1672 × 941 desk image. Its transfer fell from 236,664 to 183,446 bytes. HTML navigation and short-screen handling cost some extra code. The navigation and phone scripts grew from 3,513 to 4,676 bytes combined, and the deferred renderer grew from 2,602 to 3,053. Fonts used 61,768 bytes combined. The initial page excludes the PDF and social JPEG. The mobile test loaded only the smaller desk image on the home page and skipped WebGL on both routes. The minimal view requested neither desk image.

The WebGL probe recorded one initial draw of eight triangles. Each active frame uses one indexed draw. Low quality uses four triangles. Both normal profiles reached high quality. Repeated 37 ms stalls in a separate browser test drove the renderer from standard to low to still imagery. Contact remained reachable. The high and standard tiers now share the uploaded texture and geometry.

After garbage collection at the end of each round trip, each current run retained one document, 451 nodes and 48 listeners. The prior report recorded 412 nodes and 47 listeners. No nodes or listeners accumulated across the two trips. Used JS heap grew by 6,356 bytes locally and 6,380 bytes under throttling. This short check excludes GPU memory and cannot establish long-session behavior.

## Lighthouse mobile simulation

Lighthouse 13.4.1 ran against the local HTTP server with simulated mobile throttling, 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU slowdown. One final navigation per route produced the same rounded metrics and scores as the previous report. Lighthouse was run separately from the npm scripts.

| Route | Performance | Accessibility | SEO | FCP | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| / | 100 | 100 | 100 | 0.9 s | 1.8 s | 0 | 0 ms |
| /minimal | 100 | 100 | 100 | 0.8 s | 1.4 s | 0 | 0 ms |

## Functional coverage and limits

- A clean production installation with development dependencies omitted generated byte-identical files to the full build. The local server returned the five pages, correct asset types and real 404 responses for invalid paths. Tests also checked canonical links, Open Graph images, the sitemap, robots file and favicon. The Vercel configuration passed schema validation. No production deployment was performed.
- Content tests edited a headline and project description in a temporary copy. They checked HTML escaping, rejected an unsafe link and preserved the previous output on invalid JSON. A separate watcher check recovered when the JSON was fixed and saved.
- `npm test` covered 320, 375, 390, 768, 1024, 1280 and 1440 CSS pixels. Static checks loaded and refreshed the minimal view and three articles with JavaScript disabled. No desktop graphics assets were requested on those routes. Reduced-motion checks selected all five chapters at every width.
- Desktop checks included wheel momentum, reverse scrolling, rapid keyboard reversal, chapter controls, object selection, cursor parallax, all dashboard panels, contact, back and return actions. A 915 × 570 viewport exercised internal scrolling and exit from a tall dashboard. A 390 × 844 emulated phone exercised a native swipe, direct tap and dashboard control.
- Delaying the graphics module by 2.2 seconds left the name and contact navigation available. Blocking WebGL, forcing context loss and requesting reduced motion preserved navigation. No unexpected browser errors, failed page requests or axe-core violations appeared in the tested states.
- Chromium downloaded the 139,042-byte CV and a 215-byte vCard. Contact fields and phone copying matched the editable data. All three project repository links returned HTTP 200. LinkedIn returned 999 to an automated check. Its configured destination was verified without confirming the live profile. No email was sent and no call was placed.
- Physical phones, real trackpad inertia, older corporate GPUs, Safari, Firefox, manual screen-reader use, production delivery headers and public social previews remain untested. Repeat the checks on the approved origin before making field performance claims.
