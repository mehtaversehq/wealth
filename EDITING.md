# Editing the portfolio

Open the **wealth** folder in VS Code. Edit the files below, save, then refresh the browser. Leave `dist/` alone. Each build replaces it.

| Change | File and field |
| --- | --- |
| Opening line and about me | [profile.json](content/profile.json) · `introduction`, `about`, `targetRoles`, `careerObjective` |
| Name, headline and business card | [profile.json](content/profile.json) · `name`, `headline`, `businessCard` |
| Move to Dubai | [profile.json](content/profile.json) · `location`, `destination`, `relocationDate`, `relocation` |
| Internships | [experience.json](content/experience.json) · one object per role |
| CFA status, exam, degrees and GPA | [education.json](content/education.json) · `credential`, `exam`, `degrees`, `gpa` |
| Skills | [skills.json](content/skills.json) |
| Proposal, Apple article or dashboard | [private wealth](content/projects/private-wealth.json), [Apple](content/projects/apple-equity.json), [bank](content/projects/wealth-performance.json) · `description`, `summary`, `sections`, `limitations`, `repository` |
| Numbers and chart labels | Same project files · `figures`, `metrics`, `chart.series` or `dashboard`. Bar lengths are calculated. Check numbers written into prose as well. |
| Phone, email, LinkedIn and downloads | [contact.json](content/contact.json) · keep the international phone prefix |
| Menu, buttons, footer and search results | [navigation.json](content/navigation.json), [metadata.json](content/metadata.json) and each project's `action` |

**Replace your CV** by saving the approved PDF as [assets/Yajat-Mehta-CV.pdf](assets/Yajat-Mehta-CV.pdf). If you rename it, set `cvFile` in [contact.json](content/contact.json) to the new filename. Download it from the page and check the embedded links.

**Preview** from the VS Code terminal in the project folder. Run `npm install` once, then `npm run dev`. Leave it running. Open [the desk](http://localhost:4173/) or [minimal view](http://localhost:4173/minimal). Save a change, wait for “Built 5 routes”, and refresh. Press Ctrl+C to stop.

Use double quotes in JSON. Keep commas between entries, with no trailing comma. Preserve placeholders such as `{relocationDate}`. If saving fails, read the terminal, fix the named file and save again.

**Check and publish** in a second terminal. Install the browser once with `npx playwright install chromium`. This repository is public. Only stage files you want anyone to download.

```sh
npm test
git status
git diff
git add .
git diff --cached
git commit -m "Update portfolio content"
git push
```

**Redeploy** after Vercel Git integration is configured. Check the current branch with `git branch -vv`. A push to `preview/finance` normally creates a preview. Review it before merging into the configured production branch. A production merge can go live automatically. For first setup, custom domains and rollback, see the [README](README.md#vercel-deployment).
