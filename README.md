# Yajat Mehta | Wealth Management & Investment Research

An independent static portfolio. The original portfolio repository and Vercel domain are separate. This repository has no runtime package dependencies.

## Run locally

Use Node 22 or later. Run `npm run dev` to build and serve on http://127.0.0.1:4173. After edits run `npm run build` in a second terminal, then refresh. Set PORT to change the port. The static server serves only dist/. The production artifact is the contents of dist/.

## Content and pages

- Edit `src/content.mjs` for profile details, professional experience, skills, the three studies, model assumptions and dashboard results. Bar lengths are percentages relative to the largest value or the indicated total. Update them with the values.
- Replace `assets/Yajat-Mehta-CV.pdf` when the approved CV changes. This is the original December finance PDF. The vCard is generated on build. Review the embedded links in the PDF separately.
- `build.mjs` generates /, /minimal, /research/private-wealth, /research/apple-equity and /research/wealth-performance. Static pages are readable with JavaScript blocked. Only the optional phone copy helper needs JavaScript on /minimal. No client fetches are needed for professional content.
- The role and personal details come from the candidate. Research sources are linked on each case study. Numbers describe hypothetical wealth planning, historical Apple models and synthetic bank results. The desk and laptop graphics are illustrative. There is no live market feed.
- `src/site.css` sets the responsive layouts. Fonts are self-hosted DM Sans and Libre Caslon Display with licenses under assets/. The original generated workspace uses one image per viewport. The JPEG is for social previews only.

## Interaction and rendering

The desktop controller in `src/desk.js` keeps a five-element vector of scene weights. Each navigation request snapshots the current weights and eases to the new stop. An interruption replaces the destination. Text and camera share the same progress. Opposing wheel movement can reverse immediately. A quiet period separates consecutive gestures. Overflowing chapters scroll internally before navigation. Small screens, coarse pointers and short windows use normal vertical scrolling and chapter links.

`src/room.js` loads separately for fine-pointer desktop browsers. The hybrid scene projects a baked skyline and desktop onto a shallow mesh. Camera poses encode aim, forward travel, lens and framing. The proposal and newspaper come forward through camera movement. The scene has no simulated pages or real-time shadows. All essential project data stays in HTML.

The graphics budget is one draw and at most 10 triangles per rendered frame, 2.5 million pixels maximum and a single texture. High, standard and low ratios cap at 1.35, 1 and 0.7. Low uses a 1024-pixel texture, 4 triangles and no pointer tracking. Two consecutive 15-frame windows with at least five intervals over 23 ms each lower the tier. Eight clean windows can upgrade the initial tier. After a downgrade, the ceiling stays lower for that session of the renderer. Further degradation switches to still crops. Context loss, failed imports, unavailable WebGL, reduced motion and data saving preserve navigation. A restored context can reinitialize. Idle and hidden tabs do no continuous rendering.

## Testing

Run `npm ci` and `npx playwright install chromium` once for the development tests. With the server running, run `npm test` for static and interactive tests, then `npm run profile` separately. Avoid competing benchmarks. For viewport captures use `node test/screens.mjs 1440,900 1366,768,bank 390,844`. Outputs go under .test/. See [PERFORMANCE.md](PERFORMANCE.md) for observed results and limitations.

## Preview, release and rollback

The GitHub preview branch is independent of the old site's repository. For hosting, use a separate static project, build with `node build.mjs`, and serve dist/. Vercel settings are in vercel.json. Supply SITE_URL as the deployment origin without a trailing slash to generate absolute sitemap and Open Graph image URLs. The default is the owner-only preview. Its access controls may prevent public link crawlers from fetching the image.

For a temporary minimal homepage run `MINIMAL_ONLY=1 node build.mjs`. To restore the desk, rebuild without that variable. To roll back a release, redeploy the prior verified commit or promote the previous deployment. Keep the existing public alias on the original project until approval. The old repository backup is local and excluded from Git and the deployed files.
