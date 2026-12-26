# Neural Map · Anushka Ghosh

React, TypeScript, Vite, Tailwind, Lucide, Framer Motion Mini and locally hosted Inter and JetBrains Mono. No API keys, analytics, third-party requests or backend are required for the app.

## Start

Use Node 22.13+ and npm. From the extracted project directory run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. In PowerShell use npm.cmd if script execution is restricted. Stop with Ctrl+C.

- `npm test` runs graph and assistant tests in Vitest.
- `npm run build` type-checks the project and builds dist.
- `npm run preview` serves dist.
- `node offline.mjs` generates a standalone Portfolio.html snapshot including fonts and the résumé. Use the regular build for hosting.

## Exploring the network

Use View projects for a quick summary. Search by technology, project or subject. Enter opens the first result, and Escape clears search. Each open panel has a direct URL such as #node-agroscan. Use Back to close it.

Tab to a node and press Enter or Space. In the dialog, Left and Right follow the first incoming or outgoing edge. Up and Down select a related chip. Enter follows it. Escape closes the panel. List view provides a linear alternative. Search matches tools, project text, skill groups and aliases. The rotating artwork is drawn locally from 3D curves. Scroll below the introduction to unfold the sphere and follow the project nodes. Select a glowing project symbol or title to open the case study. Skip to skills moves directly to the network. Skills map plays the zoom transition. Use Back to sphere to return. Reduced motion disables automatic rotation.

## Guestbook

Node 22.13+ is required. Both Vite development and preview servers provide /api/guestbook. Submissions stay in .env.guestbook.sqlite in the project folder until you review them. Keep this file private and back it up. The guestbook does not send email on these servers.

- Run `npm run guestbook` to list notes with their IDs.
- Run `npm run guestbook -- approve 1` to publish note 1, or use `hide 1` to unpublish it. Replace 1 with the actual ID. Refresh the site to see updates.
- Use `npm run guestbook -- delete 1` to permanently remove a note.

The database is local. Static deployments (GitHub Pages, Vercel static output, standalone HTML) fall back to an email draft when the endpoint is absent. For public submissions, run the middleware in server/guestbook.mjs on a Node host with durable storage at the same URL, set GUESTBOOK_DB to a private writable location, and add hosting-level spam controls. Vite preview is for local checks.

The skills map remembers projects opened or viewed for 850 ms in the current browser tab. The reset control clears that trail. Edit the walkthroughs and project colours in src/data/studies.ts.

## Graph and data

- Add a single object to the array in src/data/skills.ts. Supply a unique lowercase id, title and items array. This gives it a node and a profile edge. Link it to existing projects only where relevant.
- Add one Project object to src/data/projects.ts. Copy an existing entry. Use a unique id, the category union, skillIds from skills.ts and optionally an experienceId from experience.ts. Supply keywords for aliases or broader topics. Empty URLs hide the demo and source links. Use null for unknown years.
- src/lib/graph.ts builds profile → skill → project → experience → contact edges, with education linked separately to coursework. Invalid references and duplicate ids throw. The adjacency map supports browsing in either direction. src/lib/layout.ts spaces groups in columns on wide screens and rows on phones. A ResizeObserver recalculates coordinates. SVG paths join node centers using cubic Bézier curves.
- samples/projects.ts is an independent fictional example dataset for buildGraph(examples, sampleSkills, sampleExperience). It is excluded from the portfolio.
- Use the sun menu to select Deep Dark, Light or Matrix-lite. Theme definitions are in src/themes/themes.css and names in src/themes/index.ts. The selection persists under neural-theme in localStorage. Reduced motion disables signals and transitions.

## Local assistant and optional LLM upgrade

src/lib/answerQuestion.ts exports answerQuestion(query). It uses keywords and the same data as the map. ChatWidget awaits a result with text and ids. No chat leaves the browser.

For an optional model-backed version, implement a server endpoint that retrieves relevant portfolio entries by keyword or embedding, passes those records and the question to a model, and returns the same shape. Keep provider secrets on the server. Reject unknown node ids, validate the response, rate-limit requests and use the local matcher on failure. Change the widget label and disclose external processing before sending questions. GitHub Pages would require a separate backend.

## CV checklist

- [x] Name, role, college, email, GitHub, LinkedIn, four projects, skill relationships, course topics and four certificate links populated.
- [x] Original CV in public/resume.pdf. Review the phone number before publishing.
- [ ] Optional additions include competitive programming links, dates, CGPA, project metrics, demo and repository URLs.
- [ ] Verify inferred skill groupings before publication. The experience entries describe project work. No internships, availability, coding duration or hackathon counts are assumed.
- [ ] A photo is optional. The graph uses initials.

## Deploy to Vercel

Push the source and lockfile to your repository. Import the repository in Vercel, select Vite, choose Node 22, and use `npm run build` with output directory `dist`. Deploy, then check the résumé download and List view on the resulting URL.

## Deploy to GitHub Pages

In repository Settings → Pages, select GitHub Actions as the source. Add the following as `.github/workflows/pages.yml` on your default branch. Adjust main if needed. Vite uses a relative base, so assets and the PDF work under /repository-name/ as well as a root domain.

```yaml
name: Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  publish:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

Check the Pages URL from the workflow after it completes. Run Lighthouse on the published site to measure real hosting conditions.
## Project tour

Choose Play tour to visit the four projects automatically. Scroll, touch the page or press a key to resume manual browsing. Select a glowing symbol to open its case study and screenshot. Reduced motion removes autoplay and camera transitions. Instrument Sans is bundled locally under the SIL Open Font License in public/Instrument-Sans-OFL.txt.
