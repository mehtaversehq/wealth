# Yajat Mehta | Wealth Management & Investment Research

**Editing copy?** Start with [EDITING.md](EDITING.md) or jump to [the file map](#how-to-edit-website-text). You can change every page's copy without editing JavaScript.

## Project overview

This is a recruitment portfolio for roles in private client services, wealth management and investment research. Visitors can download a CV, review independent studies and contact Yajat. The studies distinguish hypothetical allocations, historical valuations and fictional bank data.

| Chapter on [the desk](http://localhost:4173/) | Where to read more |
| --- | --- |
| 1. Investment desk and introduction | [Minimal portfolio](http://localhost:4173/minimal) with internships, education and skills |
| 2. Bound private wealth proposal | [Multi-asset case study](http://localhost:4173/research/private-wealth) |
| 3. The Investment Brief | [Apple equity research](http://localhost:4173/research/apple-equity) |
| 4. Crescent Gulf Bank dashboard | [Performance and forecast evaluation](http://localhost:4173/research/wealth-performance) |
| 5. Business card | [Contact details](http://localhost:4173/minimal#contact) |

Node builds ordinary HTML pages. On capable desktops, a separately loaded WebGL module projects one image onto a shallow mesh. This gives the desk and skyline different apparent depths. All text, links and charts are HTML. Smaller screens use normal scrolling. The minimal view skips the desk image, renderer and navigation script. Its only script adds optional phone copying.

## Requirements

- **Node.js 22 or newer** is the project's declared range. Node 22.19.0 and npm 10.9.3 were tested. Use Node 22.x for the closest match. Use the accompanying npm, which supports the version 3 lockfile. No separately pinned npm version is required.
- Git is needed for cloning and publishing. Git 2.50.1 was tested. No special Git extensions are needed.
- For automated tests, install the development dependencies and Playwright's Chromium browser. Graphics tests and profiling need working WebGL. Browsing the portfolio itself works without WebGL.
- There is no database, account, API key or production JavaScript package dependency.

## Getting started locally

If the folder is already on your computer, open it with **File → Open Folder** in VS Code and choose **Terminal → New Terminal**. The terminal should contain `package.json` when you run `ls`. Skip cloning in this case.

To get the refactored branch on another computer, run

```sh
git clone --branch preview/finance https://github.com/mehtaversehq/wealth.git
cd wealth
```

From that folder, run

```sh
node --version
npm --version
npm install
npm run dev
```

Keep this terminal running. Open [http://localhost:4173/](http://localhost:4173/) or [http://localhost:4173/minimal](http://localhost:4173/minimal). Use **Ctrl+C** in the server terminal to stop it. Start it again with `npm run dev`.

## Available commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the pages, serves them on port 4173 and watches the content, source, assets and build script. Refresh the browser after a save. |
| `npm start` | Serves the existing `dist/` on port 4173. Run the build first. No file watching. |
| `npm run build` | Generates a fresh static site. Replaces the entire output folder after the new files are written. |
| `npm test` | Rebuilds, checks edited content, routes and assets, then runs static, browser, touch and accessibility tests. Uses temporary local ports. |
| `npm run profile` | Rebuilds and measures interactive desktop navigation, throttled loading, memory and mobile transfers using Chromium. Uses a temporary port. |

For a reproducible test installation, `npm ci` installs the exact lockfile versions and replaces the local dependency directory. Run `npx playwright install chromium` after installation. Run tests and profiling separately. Avoid editing during a measurement. See [PERFORMANCE.md](PERFORMANCE.md) for the results.

## How to edit website text

**Start in `content/`.** The files contain plain JSON. Click a file below or press Cmd+P in VS Code, type its path and press Enter. Edit the value on the right of the key.

| What I want to change | File to edit | Fields to look for |
| --- | --- | --- |
| Name and professional headline on both views | [content/profile.json](content/profile.json) | `name`, `headline` |
| Homepage introduction and location | [content/profile.json](content/profile.json) | `introduction`, `location`, `destination`, `relocationDate` |
| About me, roles, move and career goals | [content/profile.json](content/profile.json) | `about`, `targetRoles`, `relocation`, `careerObjective`, `businessCard` |
| Work experience | [content/experience.json](content/experience.json) | `title`, `company`, `dates`, `location`, `description`. Keep the industry accurate. |
| Education and CFA status | [content/education.json](content/education.json) | `degrees`, `university`, `gpa`, `credential`, `exam` |
| Skills and their order | [content/skills.json](content/skills.json) | Move an entire object to reorder a skill group. |
| Proposal | [content/projects/private-wealth.json](content/projects/private-wealth.json) | Description, methodology, metrics, allocation discussion and limitations |
| Apple equity research | [content/projects/apple-equity.json](content/projects/apple-equity.json) | `masthead`, `title`, `sections`, valuation inputs and historical disclaimer |
| Management dashboard | [content/projects/wealth-performance.json](content/projects/wealth-performance.json) | `dashboard`, `figures`, tab labels, reporting periods, notes and article |
| Phone, email, LinkedIn and CV | [content/contact.json](content/contact.json) | `phone`, `email`, `linkedin`, `cvFile`, `vcardFile` and contact actions |
| Page labels and buttons | [content/navigation.json](content/navigation.json) | Menu, section titles, instructions, footer, accessible names and 404 text. Project buttons and chapter names use each project's `action` and `chapter`. |
| Browser titles, SEO and sharing | [content/metadata.json](content/metadata.json) | Page title patterns, description, image, alt text and Twitter card. Research descriptions use each project's `summary`. |

### Example 1 — change the shared headline

Find this line in `content/profile.json`

```text
"headline": "Wealth Management & Investments",
```

Replace only that line with

```text
"headline": "Wealth Management & Investment Research",
```

Check both introductions and the contact card. The SEO title is separately editable because search results may need different wording.

### Example 2 — change the Apple button

In `content/projects/apple-equity.json`, change

```text
"action": "Read Full Research",
```

to

```text
"action": "Read My Apple Analysis",
```

Both project summaries will now use that label. The research URL stays the same. These are individual lines from larger files, so their commas separate them from the next field.

### Save and verify

1. Keep `npm run dev` running. Save the JSON file. Wait for the terminal to print “Built 5 routes”, then refresh both views. The browser does not reload automatically.
2. If you are using `npm start`, run `npm run build` in a second terminal before refreshing. Restart the server after changing `server.mjs` or environment variables.
3. With the watcher, an unsuccessful rebuild keeps the last good preview. Fix the error and save again. If the first build failed, restart `npm run dev`.
4. Keep double quotes around keys and text. Escape a quote inside text as `\"`. Use commas between entries, never after the last item. JSON does not allow comments. Keep the braces, brackets and field names intact.
5. A word in braces such as `{relocationDate}` inserts a shared value. Change the source field to update every reference. Plain text is escaped automatically, so use a literal ampersand and avoid HTML or Markdown tags.

## How to update the CV

1. Save the approved PDF as `assets/Yajat-Mehta-CV.pdf`, replacing the previous file. Use the same capitalization. Review its phone, eligibility statements and embedded URLs. The PDF is independent of the JSON.
2. To change the downloaded filename, rename the file and put its new name, including `.pdf`, in `cvFile` in `content/contact.json`. Use letters, numbers, underscores or hyphens before the extension. Remove the old copy from version control if it is no longer needed. The build copies only the selected CV.
3. Refresh, click **Download CV** on each view and open the downloaded file. Check the name and latest text. With the default name, [the PDF](http://localhost:4173/assets/Yajat-Mehta-CV.pdf) should also open directly. If the old file is cached, try a hard refresh.
4. Save Contact generates a separate vCard from the profile and contact files. Keep the international phone prefix. The last word of the name becomes the family name. Check the imported contact if your name format changes.

## How to update project information

Each project file supplies its desk chapter, minimal summary and dedicated article. `title`, `description`, `disclosure` and `repository` are shared. Update `methodology` for the proposal and Apple study, `sections` for the long article, `summary` for the finding and social description, and `limitations` for the caveats. Use a complete HTTPS repository address. Keep the hypothetical, historical and fictional/synthetic disclosures visible.

| Project | How the numbers work |
| --- | --- |
| Private wealth | `figures.spending` includes fees. Subtracting `income` gives the annual gap. `usReduction` supplies the exact article value and the rounded cover value. `coverage` is display text. |
| Apple | Enter per-share prices as numbers under `figures`. The bear and bull values also supply the rounded scenario range. `growth` includes its percent sign. |
| Wealth performance | Market appreciation and inflows are in AED millions. Cost and margin use percentage points. Forecast and simulated profits use whole AED. The build derives market share and forecast error. Metrics such as AUM and expense errors remain editable under `dashboard`. |

Chart rows use a `figure` key pointing to the matching numeric input under `figures`. Keep it unquoted as a number, for example `214050`. The label can be changed freely. Widths follow the largest comparison, a total or a 100% scale. Display-only values under `metrics` are strings. Review any narrative assumptions, dates, percentages and conclusions against the workbook after a change. The site does not recalculate the financial models.

The decorative proposal, newspaper and laptop are part of `assets/desk.webp` and `assets/desk-small.webp`. Their printed artwork will not change when you edit HTML copy. Replace both images with similarly framed WebPs if necessary. Check all five crops and object positions. Replace `assets/preview.jpg` for the sharing image and update its description in metadata. The existing JPEG is 1200 × 675.

## How to customize the visual design

| File | Controls |
| --- | --- |
| [src/styles/base.css](src/styles/base.css) | Start here for colors and typography. Look for `:root`, `--gold`, `--ink`, `--serif`, `--edge`, header/footer heights and button rules. Font files and their licenses live together under `assets/`. |
| [src/styles/layout.css](src/styles/layout.css) | Header details, minimal portfolio and research article spacing |
| [src/styles/chapters.css](src/styles/chapters.css) | Desktop framing, progress controls, object positions and still-image crops |
| [src/styles/mobile.css](src/styles/mobile.css) | Touch layouts, mobile typography and native scrolling |
| [src/desk.js](src/desk.js) | Advanced. `TRANSITION_MS`, `MIN_TRANSITION_MS`, `PARALLAX_EASING` and `WHEEL_THRESHOLD` control navigation. |
| [src/room.js](src/room.js) | Advanced. `cameras`, `PIXEL_RATIOS`, `MAX_PIXELS`, `SLOW_FRAME_MS`, `SAMPLE_FRAMES` and `qualityMeter` control framing and GPU work. |

The build combines four stylesheets into one request. Preserve the order. After layout changes, check the smallest phone width and short laptop screens. Reprofile after changing motion or graphics.

## Folder structure

```text
wealth/
├── content/                 Editable text and figures
│   ├── profile.json         Name, introduction, roles and relocation
│   ├── experience.json      Internships
│   ├── education.json       Degrees and CFA candidacy
│   ├── skills.json          Skills in display order
│   ├── contact.json         Contact information and file names
│   ├── navigation.json      Navigation, labels and errors
│   ├── metadata.json        Titles and sharing metadata
│   └── projects/            private-wealth, apple-equity, wealth-performance JSON
├── assets/                  Public CV, images, fonts and font licenses
├── src/
│   ├── content.mjs          JSON reader, validation, shared values and escaping
│   ├── templates/           pages.mjs, research.mjs and icons.mjs
│   ├── styles/              base, layout, chapters and mobile CSS
│   ├── desk.js              Navigation and transition state
│   ├── room.js              Optional WebGL renderer
│   └── phone.js             Clipboard enhancement
├── test/                    Build, static, browser, profiling and screenshot checks
├── build.mjs                Produces the static distribution
├── server.mjs               Loopback preview and optional file watcher
├── package.json             Commands and development tools
├── package-lock.json        Exact dependency versions, committed
├── vercel.json              Static host configuration
├── .gitignore               Local and private file exclusions
├── README.md                This guide
├── EDITING.md               Common edits
├── PERFORMANCE.md           Measurements and limitations
├── dist/                    Generated public files, never edit
├── node_modules/            Installed dependencies, never edit
└── .test/                   Local test artifacts, ignored
```

### How the five scenes fit together

To reorder the middle studies, move the corresponding entries in `projectFiles` in `src/content.mjs`. Keep IDs, slugs and filenames paired. The first and last chapters are the introduction and contact. Camera poses and hotspot coordinates use IDs, so they follow the studies. Review sequence-specific browser tests if you change the order.

The desktop controller eases from the last displayed scene weights to the new destination. Reversing replaces the destination. A pause separates wheel gestures, and a change of direction resets the lock. Tall panels scroll before the next chapter. The mouse only changes the camera offset. The renderer sleeps while idle and releases resources on page exit. Slow samples reduce quality, then switch to still images. Reduced motion, context loss and a failed import keep all five stops usable. The dashboard's separate buttons reveal HTML panels. Without scripting all panels are visible.

## Troubleshooting

| Problem | Try this |
| --- | --- |
| Port 4173 is already in use | Stop the other server with Ctrl+C. On macOS you can also run `PORT=4174 npm run dev` and open http://localhost:4174/ instead. |
| Terminal cannot find Node or npm | Install [Node.js](https://nodejs.org/) with npm, reopen VS Code and check `node --version` and `npm --version`. |
| Old page after saving | Check that you edited a source file in the right checkout. Look for a successful rebuild, then hard refresh with Cmd+Shift+R. Restart the watcher if necessary. |
| Invalid JSON or an unknown placeholder | Open the path in the first error. Check the line above for a missing comma, a curly quote or an extra bracket. Restore any misspelled placeholder. Save and rebuild. |
| Missing image | Check the case of the filename in `assets/`. Only files listed in `build.mjs` are copied. Open the asset directly under `/assets/` after building. |
| CV returns a 404 or the wrong PDF | Match `cvFile` to the actual filename in `assets/`, rebuild, then download in a private browser window. |
| No moving desk | Small screens, reduced motion, graphics failures and sustained slow rendering use simpler views. Use chapter links or `/minimal`. WebGL is optional for visitors. |
| Build or tests fail | From the folder with `package.json`, check Node, run `npm ci`, then `npm run build`. Fix the first reported file. For a missing browser run `npx playwright install chromium`. |
| Push rejected | Check the branch and remote below. Sign in to GitHub with write access. For a non-fast-forward error, run `git fetch origin`, inspect the other commits with `git log --oneline --graph --all -12` and reconcile them before retrying. Avoid force pushes. |
| Vercel build or routing fails | Check the selected commit, root, Node version, environment and first failed build log entry. Compare the settings below. Confirm the HTML and assets exist in a clean local build. |

## GitHub workflow

[mehtaversehq/wealth](https://github.com/mehtaversehq/wealth) is **public**. The CV, contact information and every committed file can be downloaded by anyone. Keep credentials, unapproved documents, workbooks and employer material outside the repository. Check new filenames carefully. Git ignores local files listed in `.gitignore` only if they are untracked.

Run these commands one at a time from the project folder. Stop if the remote is different or the branch is unexpected.

```sh
git status
git branch -vv
git remote -v
git diff
npm test
git add .
git diff --cached --stat
git diff --cached
git commit -m "Update portfolio content"
git push
```

- `status` shows changed and untracked files. `branch -vv` shows the active branch and its upstream. Check that `preview/finance` tracks `origin/preview/finance`. The remote should point to `mehtaversehq/wealth`.
- `diff` shows unstaged edits to tracked files. Open new files and PDFs separately. Press **q** to leave Git's long output.
- `add .` stages everything eligible under the current folder. Review the staged list and patch with the two cached diff commands. Use `git restore --staged path/to/file` to leave a file out while keeping your local copy.
- `commit` saves that snapshot locally. `push` publishes the commit to the tracked branch. On the first push from `preview/finance` without an upstream, use `git push -u origin preview/finance`.
- Verify the commit on GitHub against `git rev-parse HEAD`. Keep changes on the preview branch until you are ready to release them. The production branch may automatically deploy.

## Vercel deployment

**Wait for release approval before importing or deploying.** The first deployment can be public. For an existing project, check its connected repository, production branch and domains first. Avoid linking the old analytics project.

1. Test with `npm run build` and `npm start`. Review the five URLs in the overview, download the CV and open an invalid URL to check the 404. Stop with Ctrl+C.
2. In Vercel, use **Add New → Project** and import `mehtaversehq/wealth` when ready. For an existing integration, open the project settings. Choose the branch containing the refactor for preview. Review any project overrides against [vercel.json](vercel.json).
3. Use these [build settings](https://vercel.com/docs/builds/configure-a-build).

| Setting | Value |
| --- | --- |
| Framework preset | Other (`framework: null`) |
| Root directory | Repository root, `.` |
| Node.js | [22.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) to match local testing |
| Install command | `npm ci --omit=dev` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | None required for previews. Set `SITE_URL` in Production when the public origin is approved. Leave `MINIMAL_ONLY` unset for the five-scene home page. |
| Production branch | Verify `main` before publishing. Keep `preview/finance` for review. |

4. Under **Domains**, configure the approved hostname when available. Enter its full HTTPS origin in `SITE_URL` without a page path, query or fragment. Rebuild after changes. The build uses this origin for canonical links, sharing URLs, the sitemap and robots file. Otherwise it uses [VERCEL_URL](https://vercel.com/docs/environment-variables/system-environment-variables) when provided, then localhost. Check that a production build never points at localhost or a temporary preview. Review the embedded Portfolio link in the CV separately.
5. Vercel serves generated files directly. [Clean URLs](https://vercel.com/docs/project-configuration/vercel-json) resolve `/minimal` and the three research routes to HTML. Trailing slashes are disabled. Missing routes use [404.html](https://vercel.com/docs/routing/custom-404-pages). No catch-all rewrite or running Node server is needed. Fonts cache for seven days. vCards use `text/vcard`. Other files use host defaults.
6. With [Git integration](https://vercel.com/docs/git) enabled, a push to a non-production branch normally builds a preview. Open **Deployments**, select the matching commit, then visit its preview URL. Refresh all five routes. Check navigation, phone layout, research links, PDF, vCard, favicon, image and font requests, `/sitemap.xml`, `/robots.txt` and a deliberately missing URL. Inspect page source for canonical and Open Graph URLs.
7. When approved, merge the reviewed changes into the configured production branch to trigger deployment. Verify the assigned domain and repeat the checks. For an urgent rollback, use [Instant Rollback](https://vercel.com/docs/instant-rollback) on the production deployment, select an eligible known-good version and confirm. Verify the domain again. Correct the source in Git and promote a tested deployment when ready to resume automatic domain assignment.
