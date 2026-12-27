# Dilution Watch

**Which small-caps dilute you next?**

Dilution Watch is a weekly review queue for retail holders of small-cap stocks. It flags the top 10% of small-cap company-years most likely to issue shares that thin existing holders next year, and it states the false-alarm cost up front:

> **70 vs 96 false alarms — 27% fewer than the best simple rule**, among **320 flags** from **3,204 company-years** (FY2018–FY2019).

We also tested adding AI reading of filings. Text-only produced 92 false alarms and numbers + filing text produced 79, both worse than numbers-only's 70 (adding text hurt by 12.9% on the false-alarm comparison used in the test). The pre-named numbers-text model missed its pre-registered 20% bar (76.8 or fewer). So that feature was cut, and the product shows the cut.

This repository (public: <https://github.com/aquatichan/dilution-watch>) contains the complete app, tests, capture/QA scripts, and the judge packet in [`packet/`](packet/).

---

## Views

| Route | Job | What a judge can do |
| --- | --- | --- |
| `/` | Cold-open proof and decision | See the claim, baseline, denominator, and CTA above the fold; move the ownership-slice slider (100 of 1,000 shares, 0–1,000 new shares) to watch the stake fall from 10.0% to 6.7% at +500 (5.0% at +1,000). |
| `/queue` | The decision screen | Work a ranked list of 24 **illustrative** flags (ILL-01…ILL-24); open a row for why it was flagged, its five illustrative drivers, what would weaken/strengthen it, and what to check next; mark **Reviewed** or **Deprioritized** (session-only, progress counts update); filter by year, tier, status, and top driver; sort; clear filters; export the shown rows to CSV with illustrative labels intact. Deep links: `/queue?flag=ILL-03`, `/queue?year=2018&tier=high`, etc. |
| `/test` | The evidence | False alarms by method, ours first, on a 0–100 axis (70, 79, 92, 96), with the 76.8 pre-registered target line. Toggle **Combined FY2018–19 / 2018 / 2019**: headline, bars, callout, notes, and data table update together (2018: 42 vs 59; 2019: near-tied 36 vs 38). Deep links: `/test?year=2018`. |
| `/cut` | Negative ablation as a product story | The decision ledger (70 KEPT, 79 CUT, 92 CUT), what the test showed, and a spec inspector toggling numbers-only vs numbers + filing text. |
| `/method` | Definitions, labels, responsible use, credits | Plain-language glossary, evidence labels (verified result vs illustrative records vs illustrative arithmetic), responsible-use rules, and sources/licenses. |
| anything else | 404 | "This page is not in the ledger." with routes back. |

---

## Real vs. illustrative: read this first

- **Verified result (real, held-out evaluation, FY2018–FY2019):** 3,204 company-years; top 10% = 320 flags per method; false alarms: numbers-only 70, pre-named numbers+text 79, text-only 92, best simple rule 96; year split 2018: 42 vs 59, 2019: 36 vs 38. These come from the locked fact card in [`packet/fact-card.md`](packet/fact-card.md) and live in one module, [`src/data/facts.ts`](src/data/facts.ts). Every percentage or difference shown is computed in [`src/lib/results.ts`](src/lib/results.ts) and asserted in tests.
- **Illustrative records (demo only):** the 24 queue records ILL-01…ILL-24 are made up to demonstrate the workflow. They are **not** real companies, filings, tickers, or model output. Each row, detail panel, CSV file name, and CSV row says so. No real company names or tickers appear anywhere.
- **Illustrative arithmetic (demo only):** the ownership-slice card is 100 ÷ (1,000 + new shares), labeled "Illustrative arithmetic / Not a prediction."
- **No model runs in this app.** It presents verified results and demonstrates the workflow. The AI filing-text layer from the experiment was cut; nothing in the shipped product reads filings. No live data, no prices, no brokerage connection, no API keys.
- **Year split does not add up to the combined totals** (42 + 36 = 78 ≠ 70; 59 + 38 = 97 ≠ 96). Per the fact card, year figures are shown exactly as reported and are **not** added to combined totals; combined and year views are separate toggled views. This is flagged for Aaron/Muse in [`packet/qa-log.md`](packet/qa-log.md) and [`packet/claim-audit.md`](packet/claim-audit.md).

---

## Quick start

Requirements: Node **20.19+ or 22.12+** (built and verified with Node 26.3.0, npm 11.16.0). No environment variables are needed. There are no API keys, accounts, or external services.

```bash
npm install        # install dependencies
npm run dev        # dev server at http://127.0.0.1:5173
npm test           # 74 automated tests (Vitest + Testing Library + jsdom)
npm run build      # type-check (tsc -b) and production build into dist/
npm run preview    # serve the production build at http://127.0.0.1:4173
```

The preview server must be running for the browser QA and capture scripts below (they target `http://127.0.0.1:4173` by default; override with `QA_BASE_URL`).

| Script | What it does | Needs |
| --- | --- | --- |
| `npm run qa:check` | 249 real-browser checks: every route at 1440×900, 375×812, and 320×640, plus tablet 820×1180 on the four core routes (console/network errors, horizontal overflow, off-screen elements, clipped text, fonts, whole-shell tap-target sweep); keyboard flow (skip link, slider, Enter/Esc on rows, focus return, CTA focus); review marks + reload persistence; CSV downloads (default, filtered, BOM, labels); empty state and flag/filter conflict; year toggle + bar proportions + 76.8 target line + deep links; cut spec toggle; mobile sheet with dialog semantics, scroll lock, focus trap, inert background, Escape focus return; reduced motion. Writes `qa/qa-report.json`; exits non-zero on failure. | preview running; a Chromium binary |
| `npm run qa:shots` | Captures the 16 screenshots in `packet/screenshots/` (desktop 1440×900 and mobile 375×812 at 2× DPR). | preview running; Chromium |
| `npm run qa:gifs` | Captures and encodes the 2 GIFs in `packet/gifs/` (injects a caption bar and cursor overlay at capture time only). | preview running; Chromium; `ffmpeg` on PATH |
| `npm run qa:thumbnail` | Renders `design/thumbnail.html` to `packet/thumbnail-1536x1024.png` and checks dimensions, loaded fonts, safe margins, and that visible text exactly equals the allowed thumbnail words. | Chromium (serves the project files itself) |

Browser resolution (`scripts/lib/browser.mjs`): `CHROME_PATH` if set → Playwright headless shell found in `~/Library/Caches/ms-playwright` or `~/.cache/ms-playwright` → system Google Chrome. `playwright-core` is already in `devDependencies`; no `playwright install` is required if one of these exists.

---

## Tests and QA status

- **Automated tests: 74 passing** in 3 files — `src/test/app.test.tsx` (23 integration tests across all routes and states), `src/lib/results.test.ts` (16 tests on derived numbers and test views), `src/lib/queue.test.ts` (35 tests on filtering, sorting, tiers, statuses, URL parsing, CSV, and driver explanations).
- **Production build: passing** (`tsc -b && vite build`; JS entry 280.74 kB / 88.62 kB gzip, CSS 55.56 kB / 10.77 kB gzip, lazy-loaded page chunks).
- **Browser QA: 249/249 checks passing** (`qa/qa-report.json`).
- **Assets:** 16 screenshots, 2 GIFs, 1 thumbnail (1536×1024).
- Full pass-by-pass record, findings, fixes, and unresolved issues: [`packet/qa-log.md`](packet/qa-log.md).

---

## Where the numbers live

- [`packet/fact-card.md`](packet/fact-card.md) — locked verified facts and claim boundaries (source contract for this build).
- [`src/data/facts.ts`](src/data/facts.ts) — the same facts as one typed module (`FACT`, `METHOD_ORDER`). UI, tables, chart, CSV note, and footer read from it.
- [`src/lib/results.ts`](src/lib/results.ts) — arithmetic restatements only: 27.1% (headline 27%), 17.7%, 4.2%, 12.9%, 76.8, 26/17/4 fewer, 28.8% and 5.3% for the years. No component hard-codes these percentages.
- [`src/data/illustrativeFlags.ts`](src/data/illustrativeFlags.ts) — the 24 illustrative demo records.
- [`src/lib/queue.ts`](src/lib/queue.ts) — drivers, illustrative scales, tiers (≥80 high, ≥66 medium, else low), filtering, sorting, review-status toggles, URL query parsing, CSV export, and the verified summary string used in the queue header and CSV `source_note`.
- [`packet/claim-audit.md`](packet/claim-audit.md) — every number and claim mapped to its source, forbidden-claim checklist with grep evidence, and residual risks.

---

## Project structure

```
src/
  data/facts.ts              locked verified facts (single source of truth)
  data/illustrativeFlags.ts  24 illustrative demo records (ILL-01…ILL-24)
  lib/results.ts             derived percentages and Test page view models
  lib/queue.ts               queue drivers, filters, sort, status, URL, CSV
  components/                Layout, OwnershipSlice, FalseAlarmChart, FlagDetail,
                             TierBadge, Marks, ErrorBoundary, PageLoading
  pages/                     HomePage, QueuePage, TestPage, CutPage, MethodPage, NotFoundPage
  hooks/                     usePageTitle, useReviewStatus (sessionStorage), useMediaQuery
  styles/                    tokens, layout, home, queue, evidence (plain CSS, no framework)
  test/                      app.test.tsx + setup
  lib/*.test.ts              results.test.ts, queue.test.ts
scripts/
  capture.mjs                screenshots → packet/screenshots/
  capture-gifs.mjs           GIF capture + ffmpeg encoding → packet/gifs/
  capture-thumbnail.mjs      thumbnail render + text/dimension check
  qa-check.mjs               automated real-browser QA → qa/qa-report.json
  lib/browser.mjs            Chromium resolution and QA page factory
design/thumbnail.html        1536×1024 editorial poster source
packet/
  fact-card.md               locked facts and claim boundaries
  devpost-submission.md      paste-ready Devpost packet
  claim-audit.md             number/claim audit and grep evidence
  qa-log.md                  eight QA passes with findings, fixes, and retests
  video-script.md            timed 78-second script + shot list (video not recorded)
  screenshots/               16 PNGs (desktop 2880×1800, mobile 750×1624)
  gifs/                      2 GIFs (960×600)
  thumbnail-1536x1024.png    Devpost thumbnail
qa/qa-report.json            latest browser QA results
public/_redirects            SPA fallback for Netlify / Cloudflare Pages
vercel.json                  SPA rewrites for Vercel
netlify.toml                 Netlify build + redirect config
```

Queue state lives in the URL: `?year=all|2018|2019`, `?tier=all|high|medium|low`, `?status=all|open|reviewed|deprioritized`, `?driver=all|shareGrowth|netIssuance|sbc|cashBurn|dilutiveSec`, `?sort=rank|tier|driver|year`, `?flag=ILL-xx`. Filter/sort changes replace the history entry; opening a flag adds one. Review marks persist in `sessionStorage` under `dilution-watch.review-status.v1` and are never sent anywhere.

---

## Design system

Editorial ledger on warm paper: ink `#1c1a16`, paper `#f2ebdc`, alarm vermilion `#c13b20`, ours/keep green `#1e5a46`, baseline `#7b6f5c`, amber hatch `#9a5f12`, slate `#4d6172`. Fraunces Variable for display, Public Sans Variable for text, IBM Plex Mono for numerals and labels (self-hosted via Fontsource). Square corners, hairline rules, one hard offset shadow per card. Color is never the only signal: bars carry text labels and values, statuses carry words and stamps, and the numbers+text bar is hatched. Motion is limited to the slider transition and respects `prefers-reduced-motion`.

---

## Deployment (not done — Aaron's step)

**Site status: not deployed.** No hosting credentials exist here, so no site was deployed; the only running instance is a local preview at `http://127.0.0.1:4173`. The source is pushed to the public GitHub repo <https://github.com/aquatichan/dilution-watch> (branch `main`).

The production build is a static SPA in `dist/`. SPA fallback files are already included so deep links like `/queue?flag=ILL-03` and `/method` work on refresh:

- **Netlify:** connect the repo (or drag `dist/` into Netlify Drop). `netlify.toml` sets `command = "npm run build"`, `publish = "dist"`, and a `/* → /index.html 200` redirect; `dist/_redirects` also ships from `public/_redirects`.
- **Vercel:** import the repo; Vite is detected, and `vercel.json` rewrites all paths to `/index.html` (static assets are served first).
- **Cloudflare Pages:** build command `npm run build`, output directory `dist`; `dist/_redirects` provides the SPA fallback.
- After deploying, check `/queue?flag=ILL-03`, `/test?year=2019`, `/cut`, `/method`, and a refresh on `/method` on the live URL. Then put the live URL into `packet/devpost-submission.md` §"Live demo".

No environment variables are used. Never commit credentials.

---

## Licenses and credits

- **Evaluation figures:** verified fact card for the Dilution Watch entry (provided for this build). No third-party dataset, price feed, or tracker data is included. The best simple rule's exact formula is not specified in the fact card and is not invented here.
- **Fonts (SIL Open Font License 1.1):** Fraunces Variable, Public Sans Variable, IBM Plex Mono, self-hosted with Fontsource packages (`OFL-1.1`).
- **Runtime libraries (MIT):** React 19, React DOM 19, React Router 7.
- **Build/test tooling:** Vite (MIT), @vitejs/plugin-react (MIT), Vitest (MIT), jsdom (MIT), Testing Library packages (MIT), TypeScript (Apache-2.0), playwright-core (Apache-2.0). `ffmpeg` is used locally for GIF encoding only.
- **Icons and marks:** inline SVG drawn in code; no third-party icon set or stock art.
- **AI use:** see the disclosure in [`packet/devpost-submission.md`](packet/devpost-submission.md). An AI coding agent (Freebuff) wrote the code, tests, copy drafts, QA scripts, and packet drafts from a brief and locked fact card; the thumbnail is hand-authored HTML/CSS rendered in headless Chrome, not AI-generated imagery.

## Packet index

- [`packet/devpost-submission.md`](packet/devpost-submission.md) — title, tagline, ~50-word pitch, full long description, Built With, credits, AI-use disclosure, screenshot list with captions, thumbnail, GIFs, video plan, deploy blocker, repo path, test count, claim-audit checklist, and pre-upload gaps for Aaron.
- [`packet/qa-log.md`](packet/qa-log.md) — the eight QA passes.
- [`packet/claim-audit.md`](packet/claim-audit.md) — claim-by-claim audit.
- [`packet/video-script.md`](packet/video-script.md) — timed script and shot list.
- [`packet/fact-card.md`](packet/fact-card.md) — the locked facts.
