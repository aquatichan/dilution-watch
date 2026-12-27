# Dilution Watch — Devpost Submission Packet

Paste-ready submission pack for Aaron. Everything below is on disk and verified locally. The source repo is pushed to public GitHub (§9); no site is deployed, and nothing has been uploaded to Devpost or submitted.

## 0. Quick facts

| Field | Value |
| --- | --- |
| **Project title** | Dilution Watch |
| **Tagline (one line)** | Which small-caps dilute you next? A weekly review queue with 27% fewer false alarms than the best simple rule — and an AI feature we tested, then cut. |
| **Pitch (~50 words)** | Dilution Watch is a weekly review queue for retail holders of small-cap stocks. It flags company-years most likely to dilute existing holders next year, with 27% fewer false alarms than the best simple rule: 70 versus 96 among 320 flags from 3,204 company-years. We tried AI filing analysis; it hurt, so we cut it. *(54 words)* |
| **Live demo URL** | **BLOCKED — not deployed.** Local production preview only: `http://127.0.0.1:4173` (run `npm run build && npm run preview`). See §12. |
| **Repository** | Public on GitHub: <https://github.com/aquatichan/dilution-watch> (branch `main`, pushed 2026-12-27 CST). Local path: `/Users/aaronqin/.config/freebuff-desktop/local-projects/92dec6b4-107d-48c1-9f6a-ba25e367b6ce`. See §9. |
| **Test count** | 74 automated tests passing (23 integration / 16 results logic / 35 queue logic) + 249 real-browser QA checks passing + production build passing |
| **Thumbnail** | `packet/thumbnail-1536x1024.png` — 1536×1024 PNG, 3:2 |
| **Screenshots** | 16 PNGs in `packet/screenshots/` (10 desktop 2880×1800 = 1440×900 @2×; 6 mobile 750×1624 = 375×812 @2×) |
| **GIFs** | `packet/gifs/gif-1-queue-why-flagged.gif` (960×600, 9.8 s) and `packet/gifs/gif-2-year-toggle.gif` (960×600, 11.2 s) |
| **Video** | Not recorded. Timed 78-second script + shot list in `packet/video-script.md`; recording/upload is Aaron's step. |
| **Claim audit** | `packet/claim-audit.md` — every number reconciled to the locked fact card; forbidden-claim checklist PASS |
| **QA log** | `packet/qa-log.md` — eight passes with findings, fixes, and retests |
| **Open question before upload** | Year-split additivity: 42 + 36 = 78 ≠ 70 and 59 + 38 = 97 ≠ 96 in the source facts. Shown as reported, never summed. Confirm with the evaluation owner before upload (see §13). |

---

## 1. About the project (paste into Devpost)

### Project title

Dilution Watch

### Tagline

Which small-caps dilute you next? A weekly review queue with 27% fewer false alarms than the best simple rule — and an AI feature we tested, then cut.

### Pitch (short description, 54 words)

Dilution Watch is a weekly review queue for retail holders of small-cap stocks. It flags company-years most likely to dilute existing holders next year, with 27% fewer false alarms than the best simple rule: 70 versus 96 among 320 flags from 3,204 company-years. We tried AI filing analysis; it hurt, so we cut it.

---

## 2. Long description (paste into Devpost's "About the project")

### Inspiration: the decision

Picture a retail investor on a Sunday night with a dozen small-cap stocks and one question: which of these is most likely to issue new shares and quietly shrink my slice before I check again?

That is dilution. When a company sells new shares, pays staff in stock, or lets options and convertible notes turn into shares, each existing share still exists — it just owns a smaller percentage of the business. Small-caps often fund operations this way because selling stock is one of the few funding doors open to them.

Checking every holding's share count, cash burn, and filings is slow, so most people either skim headlines or skip the check. The decision that actually matters each week is smaller and sharper: **which flags deserve immediate dilution-risk review first, and which can be deprioritized because the false-alarm cost is understood?**

Dilution Watch is built for that weekly decision. It does not predict with certainty and it does not tell anyone to buy or sell. It puts the highest-risk company-years in a review queue, explains what raised each flag, and states its own error rate before you rely on it.

### What it does

Dilution Watch is a five-view web app. Every view has one job:

1. **Home (`/`)** states the claim in five seconds: "Which small-caps dilute you next?", then **70 vs 96 false alarms — 27% fewer than the best simple rule**, among **320 flags** from **3,204 company-years (FY2018–FY2019)**, with one primary button: **Review the flagged list**. Beside it, a working ownership-slice card makes dilution physical: hold 100 of 1,000 shares (10.0%), drag the slider to issue new shares, and watch your stake fall to 6.7% at +500 new shares (5.0% at +1,000) while your 100 shares stay the same. It is labeled illustrative arithmetic, because it is.
2. **Review queue (`/queue`)** is the decision screen. It shows a ranked list of 24 flags with rank, risk tier, priority score, top driver, and review state. Every row carries an **Illustrative** stamp. Click or press Enter on a row to open the detail panel: why it was flagged in plain language (the two strongest signals), all five illustrative drivers with values and display scales, what would weaken the flag, what would strengthen it, and what to check next (for example: "Compare the share count on the latest 10-Q or 10-K cover page with the same period a year earlier"). Mark a flag **Reviewed** or **Deprioritized** and the row, panel, and progress count update together. Filter by flag year, priority tier, review status, or top driver; sort four ways; clear filters; and export the rows currently shown to a CSV that keeps the illustrative label and the verified source note on every row. Filters, sort, and the open flag live in the URL, so a view can be shared. Review marks persist for the browser session.
3. **The test (`/test`)** shows the evidence. Every method flagged the top 10%: 320 company-years from 3,204. False alarms, listed ours first because lower is better: **numbers-only 70**, numbers + filing text 79, filing text only 92, **best simple rule 96**. One toggle switches between Combined FY2018–19, 2018, and 2019; the headline, bars, key-comparison callout, bar notes, related context, and the data table all change together. The 2018 view shows **42 vs 59** ("most of the win came from 2018"); the 2019 view shows **36 vs 38** and says plainly that they were near-tied. The combined chart also draws the pre-registered bar for the pre-named model as a dashed line at 76.8 false alarms or fewer. Below are the accessible data table and a "What this test does not prove" section.
4. **The cut (`/cut`)** tells the negative ablation as a product decision, not an apology. A decision ledger shows three methods and one kept: **70 KEPT, 79 CUT, 92 CUT**, each with its comparison to the best simple rule. An inspector toggles between the shipped spec (numbers only) and the cut spec (numbers + filing text), showing what was removed: "Reads filing text? No. The shipped model reads numeric signals only." The key line: adding filing text hurt by **12.9%** versus numbers-only on the false-alarm comparison used in the test, so the feature was cut.
5. **Method & limits (`/method`)** defines every term in plain language (company-year, dilution, top-decile flag, false alarm, best simple rule, each model, the pre-registered 20% bar, held-out testing and selection disclosure, ablation, survivorship bias, arithmetic-signal caveat), separates what is verified from what is illustrative, lists responsible-use rules, and credits sources and licenses.

Smaller pieces make the main flow hold up: a skip link, a designed loading state for lazily loaded views, a recoverable error boundary, a designed empty state when filters match nothing ("No illustrative flags match these filters" with one-click recovery), a 404 page that keeps the routes in reach, a mobile detail sheet with dialog semantics and scroll lock, and keyboard behavior end to end (Enter opens a row, Escape closes it and returns focus, the home CTA lands focus inside the opened flag).

### How we built it: mechanism

**The evaluated result (not computed in the browser).** The proof comes from a held-out evaluation of 3,204 small-cap company-years from fiscal 2018 and 2019. Each method flagged the top 10% of its scores, which is 320 flags per method. A false alarm is a flagged company-year where existing holders were not diluted the next year.

- **Numbers-only model (ours, shipped):** 70 false alarms.
- **Pre-named numbers+text model:** 79 false alarms — 17.7% fewer than the best simple rule's 96, which missed the pre-registered bar of at least 20% fewer (76.8 false alarms or fewer).
- **Text-only model:** 92 false alarms.
- **Best simple rule (baseline):** 96 false alarms.

Adding filing text to numeric signals made the false-alarm count worse by 12.9% versus numbers-only (79 vs 70) on the comparison used in the test. The numbers-only model was kept; the filing-text layer was cut. Numbers-only is an observed held-out result with model selection disclosed. It is not a pre-registered pass.

**How the proof reaches the interface.** Every verified figure lives in one typed module (`src/data/facts.ts`). Derived numbers — the 27.1% improvement (headline rounded to 27%), the 17.7% for the pre-named model, 4.2% for text-only, the 12.9% text penalty, 76.8, and the year gaps (17 fewer / 28.8% in 2018; 2 fewer / 5.3% in 2019) — are computed in `src/lib/results.ts` and asserted in 16 unit tests. No component keeps its own copy of a verified fact. That is why the home proof, the chart, the table, the cut ledger, the footer, and the CSV source note cannot drift apart.

**The queue is a carefully labeled demo.** Row-level evaluation data is not part of this build, so the product does not pretend to show real companies. The 24 queue records (ILL-01…ILL-24) are illustrative: micro-cap or small-cap profiles with a sector, an illustrative priority score, and five illustrative drivers (share-count growth, net new shares issued, stock-based compensation, operating cash burn, and options/warrants/converts). Their names, scores, and thresholds are not model output. The illustrative label appears in the page notice, every row, the row's screen-reader label, the detail panel, the CSV file name, and every exported CSV row. No real company names or tickers appear anywhere.

**The stack is deliberately small and static.** React 19, TypeScript, Vite, and React Router 7, with plain CSS and three self-hosted Fontsource typefaces (Fraunces Variable, Public Sans Variable, IBM Plex Mono). There is no backend, no database, no login, no analytics, no API key, and no machine-learning runtime. Charts are CSS bars driven by the same view model as the table, which is why the year toggle cannot desynchronize them. Review marks live in `sessionStorage`; CSV export is generated in the browser.

**Why this mechanism fits the problem.** A weekly triage decision needs ranking, explanation, and a known error rate — not a price target. The product's most important engineering decision is that honesty is enforced structurally: one fact module, derived percentages only through tested functions, label text next to every illustrative value, and a separate ablation surface so the cut cannot be quietly forgotten.

### The proof

| Method (ours first; lower is better) | False alarms of 320 flags | Fewer than best simple rule (96) | Pre-registered 20% bar (76.8 or fewer) |
| --- | --- | --- | --- |
| **Numbers-only (ours, shipped)** | **70** | **27.1% fewer (26 fewer)** | Not a pre-registered pass (model selection disclosed) |
| Pre-named numbers + filing text (cut) | 79 | 17.7% fewer (17 fewer) | **Missed** (needed 76.8 or fewer) |
| Filing text only (cut) | 92 | 4.2% fewer (4 fewer) | Not applicable |
| Best simple rule (baseline) | 96 | — | Not applicable |

- **Frame:** 3,204 company-years, FY2018–FY2019; top 10% flagged = 320 flags per method. False alarm = a flagged company-year where existing holders were not diluted the next year.
- **Headline:** 70 vs 96 false alarms — 27.1% fewer (27% rounded) than the best simple rule.
- **Ablation:** text-only 92; numbers + filing text 79; numbers-only 70. Adding filing text hurt by 12.9% versus numbers-only (79 vs 70). The pre-named model's 79 also missed its pre-registered 20% bar (76.8 or fewer).
- **Where the win came from (shown as reported):** 2018: 42 vs 59 (17 fewer; 28.8% fewer than 59). 2019: 36 vs 38 (2 fewer; 5.3% fewer than 38, near-tied). Both years are disclosed wherever the headline is explained in depth, and the 2019 near-tie is featured on the page and in the cut.
- **Evidence level:** held-out evaluation results provided in the locked fact card for this entry. Model selection for numbers-only is disclosed. Numbers-only is not a pre-registered pass.
- **What the test does and does not establish.** It establishes that on this held-out frame, the numbers-only model produced fewer false alarms than the best simple rule, the pre-named text-augmented model, and the text-only model, and that the text-augmented model missed the pre-registered bar. It does **not** establish performance today, performance in other years, or performance on the full universe of small-caps. It says nothing about paid trackers because no such scores were tested.

![Home at desktop width: proof block and ownership-slice card above the fold](screenshots/01-home-desktop.png)

### Features

Every feature below exists and works in the build:

- **Ranked review queue** of 24 illustrative flags with rank, tier (High/Medium/Low priority), priority score, top driver, review state, and an Illustrative stamp on every row.
- **Detail panel** (desktop side panel; mobile dialog sheet) with why-flagged copy, five illustrative driver bars with values and scales, what would weaken or strengthen the flag, what to check next, and review actions.
- **Reviewed / Deprioritized marks** with toggle-off, shown as row stamps, button states, and progress counts ("1 reviewed · 1 deprioritized · 22 still to check"); persisted in `sessionStorage`; reset button.
- **Filters and sort** by year (2018/2019), tier (high/medium/low), status (open/reviewed/deprioritized), top driver, and four sort orders; active-filter count; shared URL state; deep links to a flag, a filter set, or a test year.
- **Designed empty state** with "Clear all filters"; export disabled when nothing is shown.
- **Real CSV export** of the rows currently shown and in the current order, with UTF-8 BOM, 12 columns, a dated filename (`dilution-watch-illustrative-review-list-YYYYMMDD.csv`), and the illustrative label plus verified source note inside every row.
- **The Test chart and year toggle**: proportional 0–100 bars, direct value labels, "lower is better", ours-first order, 76.8 target line on the combined view, key-comparison callout, per-bar notes, related context, and a matching accessible table; 2018 and 2019 views update every element together.
- **The Cut ledger and spec inspector**: KEPT/CUT stamps, hatch pattern for the cut numbers+text bar, 12.9% penalty, and a two-spec toggle with verdict, reads-text answer, false alarms, bar status, and comparisons.
- **Ownership-slice slider**: mouse, touch, and arrow-key operation; live percentage readout with a screen-reader summary.
- **Accessibility**: skip link, semantic landmarks and heading order, visible focus, described controls, chart text summary plus data table, non-color encodings (labels, stamps, hatch), reduced-motion support, tap targets of at least 36 px on every control and standalone link, keyboard focus management on open/close, and a mobile sheet that traps focus, makes the background inert, locks scroll, and returns focus to the row on close.
- **Resilience states**: lazy-route loading state, recoverable error boundary, 404 page, and a designed message if CSV generation fails.
- **Responsive layouts** at 1440, 820 tablet, and 375 widths with no horizontal overflow.

### Challenges

1. **Keeping the honesty in the interface, not a footnote.** The pre-named model's 79 is "better than baseline" but still a failure, and numbers-only is a good result that is not a pre-registered pass. Those two facts are easy to blur. We gave the table columns for "fewer than best simple rule" and "pre-registered 20% bar", gave the cut method the tag "Pre-named · missed bar · cut", and wrote the disclosure into the Test limits, the Cut spec card, and the glossary.
2. **A source inconsistency in the year split.** The reported year figures (2018: 42 vs 59; 2019: 36 vs 38) do not sum to the reported combined totals (70 vs 96). We did not silently adjust a number. Combined and year views are separate toggled datasets, there is no stacked chart, and each year view says the year figures are shown as reported and are not added to the combined totals. (Open for Aaron/Muse to confirm with the evaluation owner — see §13.)
3. **No row-level data.** The evaluation's 320 flags are not included, so inventing real-looking companies would have been dishonest. Instead the queue is built from 24 explicitly illustrative records, and "illustrative" is carried into row labels, the detail panel, the CSV file name, and each CSV row.
4. **A toggle that could desynchronize a chart.** Headline, bars, callout, notes, context, and table all come from one `getTestView(period)` model. Automated browser checks assert that clicking 2018 or 2019 changes all of them together and that bar widths are proportional (70.0, 79.0, 92.0, 96.0 on a 0–100 scale; target line at 76.8%).
5. **A sticky detail panel that stole the scroll.** Focusing the panel on open made the page jump. We focus with `preventScroll` and verified that opening a flag does not move the page; on mobile the panel is a modal sheet with scroll lock, a focus trap, and an inert background.
6. **Static hosting and deep links.** The app is a static single-page build, so refresh on `/method` or `/queue?flag=ILL-03` needs a fallback. `public/_redirects`, `netlify.toml`, and `vercel.json` are included so the same build works on common static hosts without server code.

### Accomplishments

- **A real margin with its cost stated first:** 70 vs 96 false alarms among 320 flags, 27.1% fewer than the best simple rule, with the 2019 near-tie (36 vs 38) and the 2018 concentration (42 vs 59) shown on the same page.
- **A negative ablation that changed the product and stayed visible:** The Cut shows text-only 92, numbers + text 79, numbers-only 70, and why the pre-named model missed its 20% bar. Nothing in the product markets the cut AI feature.
- **Labeling at the point of use:** verified result vs illustrative records vs illustrative arithmetic are separated in the UI itself (stamps, notices, captions, CSV filename and rows) — a judge never has to guess what is real.
- **One source of truth for numbers:** the audit found two hard-coded restatements (a 27.0833 literal and a "27%") and replaced them with shared derived constants. Tests assert the exact displayed strings.
- **Evidence across the stack:** 74 automated tests, 249 real-browser checks (1440, 375, and 320 px across all routes plus tablet 820 on the core routes; console/network cleanliness, overflow, clipped text, whole-shell tap targets, keyboard flow, mobile focus trap and inert background, persistence, CSV downloads, reduced motion), 16 screenshots, 2 GIFs, and a text-diffed thumbnail.

### What we learned

- **A feature can be well motivated and still make the product worse.** Reading filings was the most exciting idea in the project. On this test, text-only produced 92 false alarms and numbers + text 79, both worse than 70 for numbers alone; adding text hurt by 12.9%. Cutting it made the product more honest and more useful.
- **The margin is uneven across years.** Most of the win came from 2018 (42 vs 59). In 2019 the methods were near-tied (36 vs 38). A single headline percentage hides that; a year toggle does not.
- **Evaluation status is part of the result.** The pre-named model missed its pre-registered bar, and the surviving model is an observed held-out result with model selection disclosed. Presenting 70 vs 96 without those two sentences would have been a stronger-sounding, less truthful product.
- **Honest labeling is a design problem.** Making illustrative records unmistakable took deliberate visual and structural work: stamps, filenames, CSV columns, and a glossary entry that says "Do not cite them as findings."

### What's next (future work — not built)

- Connect a real, sourced filing pipeline (SEC EDGAR submissions and XBRL share counts) so a queue can flag current company-years, keeping the same separation between verified evaluation results and live data.
- Publish the 320 real flags from the evaluation with their source filing references so every flag can be checked against the underlying documents.
- Pre-register a fresh out-of-sample comparison of the numbers-only model against the best simple rule, with the 20% bar fixed in advance, and report the result whether or not it passes.
- Resolve the year-split additivity question with the evaluation owner and publish the reconciliation alongside the year toggle.
- Run a small usability study with retail small-cap holders to measure whether the review marks change triage decisions or just add clicks.

### Limitations and responsible use

- **Not financial advice.** Dilution Watch gives no buy, sell, or hold recommendations, no price targets, and no portfolio instructions. It is a review queue with uncertainty.
- **Not live data.** Results cover FY2018–FY2019. The demo does not know today's filings, share counts, or prices and has no live data pipeline. It is a historical held-out evaluation, not a prediction about today's companies.
- **The queue is illustrative.** The 24 records ILL-01…ILL-24 are not real companies, not real filings, and not model output. Row-level evaluation data is not included in this demo. Scores, drivers, tiers, and example checks are illustrative.
- **Survivorship bias.** Companies that stopped filing or disappeared may be absent from the 3,204 company-years, so the evaluation frame may look different from the full universe of small-caps.
- **Arithmetic-signal caveat.** Some numeric signals may partly reflect accounting and share-count mechanics rather than a deep causal forecast. A flag means "review first," not "dilution is certain."
- **Selection disclosure.** Numbers-only is an observed held-out result with model selection disclosed. It is not a pre-registered pass. The pre-registered numbers+text model missed its 20% bar (79 vs 76.8 or fewer).
- **Uneven years.** The margin came mostly from 2018 (42 vs 59). 2019 was near-tied (36 vs 38); do not expect the 27% gap every year.
- **No tracker comparison.** This test does not compare against DilutionTracker, Finviz, Bloomberg, or any paid tracker. No such scores were tested.
- **Not reproducible from bundled raw data.** The evaluation figures come from the verified fact card for this entry; raw data, filings, and model code are not part of this repository. The best simple rule's exact formula is not specified in the fact card and is not invented here.
- **Session-only marks.** Review marks stay in the browser session, are not synced, and are lost when the session ends.

### Sources and licenses

- **Evaluation figures:** verified fact card for the Dilution Watch entry (3,204 company-years FY2018–FY2019; 320 top-decile flags; false alarms 70 / 79 / 92 / 96; year split 42 vs 59 and 36 vs 38; pre-registered 20% bar = 76.8 or fewer). No third-party dataset, market data feed, or paid tracker data is included.
- **Queue records:** 24 illustrative records authored for this demo; not real data.
- **Typefaces (SIL Open Font License 1.1):** Fraunces Variable, Public Sans Variable, IBM Plex Mono, self-hosted via Fontsource packages.
- **Runtime libraries (MIT):** React 19.3.1, React DOM 19.3.1, React Router DOM 7.18.8.
- **Build, test, and QA tooling:** Vite 8.4.6 (MIT), @vitejs/plugin-react 6.4.0 (MIT), TypeScript 7.1.2 (Apache-2.0), Vitest 5.1.2 (MIT), jsdom 31.3.0 (MIT), Testing Library packages (MIT), playwright-core 1.66.1 (Apache-2.0), ffmpeg (local GIF encoding only). Full version list in `package.json`.
- **Icons and marks:** inline SVG drawn in code; no icon set, stock art, or AI-generated imagery.
- **Spelling and typography:** "FY2018–FY2019" is used for the full period and "FY2018–19" in compact labels (thumbnail and one toggle button).

### AI-use disclosure

- The application code, automated tests, QA scripts, copy drafts, GIF capture scripts, thumbnail HTML/CSS, and this packet were produced by **Freebuff, an AI coding agent**, working from a detailed brief and a locked verified fact card written for this entry, with a separate architect/QA role coordinating requirements and review passes. **Aaron Qin** is the entrant and final decision-maker: he directs the work, approves this packet, and performs any deployment, upload, or submission himself.
- No AI image or video generator was used. The thumbnail is hand-authored HTML/CSS rendered by headless Chrome and its visible text was diffed against an allowed-word list; the GIFs are real screen captures of the running app with capture-time captions.
- **The demo runs no AI or machine-learning model.** It presents verified evaluation results and illustrative records. The recorded experiment that produced the results included models that read filing text (described as AI reading in the brief); that layer was tested, made false alarms worse, and was cut. Its code and outputs are not part of this build, and the product does not claim any AI feature.
- The evaluation was not rerun, rescored, or retuned for this build. Every external number comes from the locked fact card; arithmetic restatements are computed in code and tested.

### Closing decision line

Next week, open the queue, review the highest-priority flags first, and deprioritize the rest with the false-alarm cost in view: 70 false alarms among 320 flags, 27% fewer than the best simple rule. **Review these first. Ignore the noise with eyes open.**

---

## 3. Built With (comprehensive)

**Languages:** TypeScript 7.1.2, HTML5, CSS3 (custom properties, grid, flexbox — no UI framework), JavaScript (Node 26.3.0 ESM scripts).

**Frontend:** React 19.3.1, React DOM 19.3.1, React Router DOM 7.18.8, Vite 8.4.6, @vitejs/plugin-react 6.4.0, plain CSS in `src/styles/`.

**Fonts (self-hosted):** Fraunces Variable (`@fontsource-variable/fraunces` 6.0.0), Public Sans Variable (`@fontsource-variable/public-sans` 6.0.0), IBM Plex Mono (`@fontsource/ibm-plex-mono` 6.0.0).

**Testing:** Vitest 5.1.2, jsdom 31.3.0, @testing-library/react 16.3.3, @testing-library/dom 10.4.2, @testing-library/jest-dom 8.0.0, @testing-library/user-event 14.6.15.

**QA and asset tooling:** playwright-core 1.66.1 driving Chrome headless shell (screenshots, real-browser QA, GIF frame capture, thumbnail rendering), ffmpeg 9.0.2 (GIF encoding), custom Node scripts in `scripts/`.

**Data and inputs:** locked verified fact card for this entry (aggregate evaluation results, FY2018–FY2019); 24 authored illustrative queue records; no external dataset, API, or model.

**Deploy target (prepared, not deployed):** static `dist/` build with SPA fallback configs for Netlify (`netlify.toml`, `public/_redirects`), Vercel (`vercel.json`), and Cloudflare Pages (`_redirects`).

**AI tools used:** Freebuff AI coding agent (code, tests, copy drafts, QA scripts, packet drafts). No AI image/video generators.

**Deliberately not used:** backend, database, auth, analytics, API keys, third-party data feeds, brokerage connections, machine-learning runtime, CSS framework, Three.js, ads, trackers.

---

## 4. Screenshots (upload to Devpost; suggested order and captions)

All files are in `packet/screenshots/`. Desktop shots are 2880×1800 PNG (captured at 1440×900, 2× DPR). Mobile shots are 750×1624 PNG (captured at 375×812, 2× DPR). After uploading in the Devpost editor, replace relative image links in §2 with Devpost-hosted URLs.

| # | File | Size | What it proves | Caption to paste |
| --- | --- | --- | --- | --- |
| 1 | `01-home-desktop.png` | 2880×1800 | Cold-open claim, baseline, denominator, primary CTA, hero visual | Home. The claim, baseline, denominator, and primary action sit above the fold; the ownership-slice card makes dilution physical — 100 of 1,000 shares, +500 new shares, stake falls from 10.0% to 6.7%. |
| 2 | `02-queue-desktop-detail.png` | 2880×1800 | Decision screen with a flag open and review states | Review queue with ILL-03 open. ILL-01 is marked Reviewed and ILL-02 Deprioritized. The panel explains why ILL-03 was flagged, shows the five illustrative drivers, what would weaken or strengthen it, and what to check next. Every row carries an Illustrative stamp. |
| 3 | `03-queue-desktop-filtered.png` | 2880×1800 | Working filters and counts | Queue filtered to FY2018 + high priority: 4 of 24 illustrative flags, 2 filters active. Review marks stay on the rows, and progress counts still cover all 24. |
| 4 | `04-queue-desktop-empty.png` | 2880×1800 | Designed no-match state | The empty state for a filter combination with no matches (2018 + high priority + stock-based compensation as top driver). It says what to do next and disables export. |
| 5 | `05-test-desktop-combined.png` | 2880×1800 | The proof chart, ours first, 0–100 axis | The Test, combined: 70, 79, 92, and 96 false alarms among 320 flags from 3,204 company-years, ours first, lower is better. The dashed line marks the pre-named model's 76.8 pre-registered bar. |
| 6 | `06-test-desktop-2018.png` | 2880×1800 | Year toggle: 2018 | 2018 view: 42 vs 59. Headline, bars, callout, notes, and the table all change together. The page states that year figures are shown as reported and are not added to combined totals. |
| 7 | `07-test-desktop-2019.png` | 2880×1800 | Year toggle: 2019 honest boundary | 2019 view: 36 vs 38 — the headline and callout say near-tied. This is the boundary under the 27% headline. |
| 8 | `08-cut-desktop-shipped.png` | 2880×1800 | Negative ablation ledger + shipped spec | The Cut: three methods, one kept. 70 KEPT, 79 CUT, 92 CUT, with the 12.9% text penalty. Below, the spec inspector shows Numbers only (shipped). |
| 9 | `09-cut-desktop-cut-spec.png` | 2880×1800 | Cut spec inspection | The Cut with Numbers + filing text selected: missed the pre-registered bar (76.8 or fewer) and 12.9% more false alarms than numbers-only (79 vs 70). |
| 10 | `10-method-desktop.png` | 2880×1800 | Definitions and evidence labels | Method & limits: plain-language definitions for every term, plus evidence labels, responsible use, and sources. |
| 11 | `11-home-mobile.png` | 750×1624 | Mobile cold-open proof | Mobile home: headline, 70 vs 96 with the baseline named, denominator, and primary button stay above the fold. |
| 12 | `12-queue-mobile-top.png` | 750×1624 | Mobile queue top: summary, illustrative notice, filters | Mobile queue: verified summary band, illustrative notice, progress counts, and filter controls. |
| 13 | `13-queue-mobile-list.png` | 750×1624 | Mobile ranked list | Mobile queue list: ranked illustrative flags with tier, Illustrative stamp, score, top driver, and review buttons. |
| 14 | `14-queue-mobile-detail.png` | 750×1624 | Mobile detail sheet | Mobile detail opens as a sheet with dialog semantics, scroll lock, and a Close button. Illustrative labels stay inside the panel. |
| 15 | `15-test-mobile-2019.png` | 750×1624 | Mobile year toggle | Mobile 2019 view: near-tied 36 vs 38, with the data table and "What this test does not prove" below. |
| 16 | `16-cut-mobile.png` | 750×1624 | Mobile Cut | Mobile Cut: the decision ledger at the top of the page, ours first. |

**GIFs (embed in the Devpost description as looping motion proof; both are 960×600, loop cleanly, captions included):**

- `packet/gifs/gif-1-queue-why-flagged.gif` — 9.8 s. Caption: "Opening illustrative flag ILL-03 shows why it was flagged; marking it reviewed updates the row, the panel, and the progress count (1 reviewed · 0 deprioritized · 23 still to check)."
- `packet/gifs/gif-2-year-toggle.gif` — 11.2 s. Caption: "The Test year toggle updates headline, bars, callout, and notes together: combined (70 vs 96) → 2018 (42 vs 59) → 2019 (near-tied, 36 vs 38) → combined."

**Thumbnail:** `packet/thumbnail-1536x1024.png` (1536×1024 PNG, 3:2). Flat editorial poster in the site's paper/ink/vermilion/green system. Exact visible text, verified by script and by eye:

- "Dilution Watch"
- "Which small-caps dilute you next?"
- "70 vs 96"
- "false alarms — 27% fewer"
- "3,204 company-years, FY2018–19"

No tickers, currency symbols, extra numbers, logos, or paid-tracker comparisons. Source: `design/thumbnail.html`; render + check: `npm run qa:thumbnail`. **Aaron should open this file before upload.**

---

## 5. Video

No video file exists. `packet/video-script.md` contains a timed 78-second script with a shot list, exact narration, burned-in captions, a 45-second cut-down, and recording/upload steps. Proof appears at 0:27, the 2019 near-tie follows, The Cut carries the ablation, and the close returns to the weekly decision. If video is optional, use the two GIFs. **Upload placeholder:** `[video URL — to be added by Aaron after recording]`.

---

## 6. Built-with (short form for Devpost's tag chips)

React · TypeScript · Vite · React Router · Vitest · Testing Library · Playwright · Node.js · CSS · HTML · Fraunces · Public Sans · IBM Plex Mono · Fontsource · ffmpeg

Do not add sponsor technologies that are not integrated.

---

## 7. What is real and what is not (one-screen summary for Aaron's check)

| Thing | Status |
| --- | --- |
| 3,204 company-years, FY2018–FY2019; top 10% = 320 flags; false alarms 70 / 79 / 92 / 96; year split 42 vs 59 and 36 vs 38; pre-registered bar 76.8 | **Verified** (fact card) |
| 27.1% / 27%, 17.7%, 4.2%, 12.9%, 26/17/4 fewer, 28.8% / 5.3%, 76.8 | **Transparent arithmetic** on verified facts (computed + tested) |
| Queue records ILL-01…ILL-24, scores, drivers, tiers, example checks, CSV rows | **Illustrative** demo data, labeled at every point of use |
| Ownership-slice percentages | **Illustrative arithmetic**, labeled |
| Filing-text ablation | **Verified** negative result; the AI feature was cut and is not in the product |
| Public GitHub repo | **Pushed** — <https://github.com/aquatichan/dilution-watch> |
| Deployed site, video, Devpost submission | **Not done** (assigned to Aaron) |

---

## 8. Live demo — BLOCKED

**Blocked step:** deployment requires a hosting account login that is not available in this environment. No site was deployed or uploaded. The source repo is already pushed (§9).

- **Local preview (built and verified):** `http://127.0.0.1:4173` while `npm run preview` runs; `npm run dev` serves `http://127.0.0.1:5173`.
- **Production build:** `npm run build` → `dist/` (passes). SPA fallback configs are in `public/_redirects`, `netlify.toml`, and `vercel.json`.
- **Exact steps for Aaron (any one host):**
  1. **Netlify:** sign in → "Add new site" → import from Git (the repo is already pushed, §9) or drag `dist/` into Netlify Drop. Config is pre-set (`npm run build`, publish `dist`, redirect `/* → /index.html 200`).
  2. **Vercel:** sign in → "Add New Project" → import the repo. Vite preset; `vercel.json` rewrites to `/index.html`.
  3. **Cloudflare Pages:** sign in → "Create a project" → connect repo → build command `npm run build`, output `dist` (`_redirects` ships in `dist/`).
  4. Verify on the live URL: `/`, `/queue?flag=ILL-03`, `/queue?year=2018&tier=high&driver=sbc`, `/test`, `/test?year=2019`, `/cut`, `/method`, refresh on `/method`, and an unknown path (404 page).
  5. Put the live URL in §0 and §8 of this file before submitting.
- **Source repo:** pushed to GitHub. See §9.

---

## 9. Repository — pushed to public GitHub

- **URL:** <https://github.com/aquatichan/dilution-watch> (public; branch `main`; `origin` is `git@github.com:aquatichan/dilution-watch.git`).
- **Path:** `/Users/aaronqin/.config/freebuff-desktop/local-projects/92dec6b4-107d-48c1-9f6a-ba25e367b6ce`
- **Git:** commits use a local identity; no AI co-author trailers. No `.env` files or credentials exist in the project or the repo.
- **Visibility:** the repo is public. To make it private: `gh repo edit aquatichan/dilution-watch --visibility private` (or GitHub → Settings → Danger Zone).
- **Devpost "Try it out" links:** add the live URL after §8 and the repo URL <https://github.com/aquatichan/dilution-watch>. GitHub links are optional but help judges inspect tests and the fact card.

---

## 10. Test and QA counts (exact)

- **Automated tests:** 74 passing — `src/test/app.test.tsx` 23, `src/lib/results.test.ts` 16, `src/lib/queue.test.ts` 35. Command: `npm test`.
- **Production build:** passing — `npm run build` (`tsc -b && vite build`).
- **Browser QA:** 249/249 checks passing — `npm run qa:check`, report in `qa/qa-report.json` (run against the local production preview: all 11 routes at 1440×900, 375×812, and 320×640, plus tablet 820×1180 on the four core routes, plus keyboard/state/focus-trap/reduced-motion checks).
- **Human/visual QA:** eight passes in `packet/qa-log.md`; screenshots and GIF frames inspected visually.
- **Assets:** 16 screenshots, 2 GIFs, 1 thumbnail.

---

## 11. Final claim-audit checklist

- [x] Headline stat "70 vs 96 false alarms — 27% fewer than the best simple rule" names the baseline and is followed by "among 320 flags from 3,204 company-years, FY2018–FY2019."
- [x] Exact restatement 27.1% (70 vs 96) is computed, not typed; 26 fewer = 96 − 70.
- [x] Pre-named numbers+text model shown as 79, 17.7% fewer than 96, **missed** the pre-registered 20% bar (76.8 or fewer) — never called a pass.
- [x] Text-only shown as 92 (4.2% fewer than 96).
- [x] Adding filing text shown as 12.9% **worse** than numbers-only (79 vs 70), baseline named; presented only as a negative ablation.
- [x] Numbers-only described as an observed held-out result with model selection disclosed — never as a pre-registered pass.
- [x] Year split shown as reported: 2018 42 vs 59 (most of the win; 17 fewer; 28.8% fewer than 59); 2019 36 vs 38 (near-tied; 2 fewer; 5.3% fewer than 38). Both disclosed wherever the headline is explained in depth.
- [x] Year figures are never summed or added to combined totals; combined and year views are separate.
- [x] 2019 near-tie appears on Home ("where it did not" index row), Test (2019 view + limits), Cut ("We do not claim the 2019 result was a win"), Method ("Do not expect the 27% margin to repeat every year"), and this packet.
- [x] No comparison to DilutionTracker, Finviz, Bloomberg, or any paid tracker; three explicit "no comparison" notes instead.
- [x] No claim of live/current data; "Not live data" in footer, Home, Test, Method, and this packet.
- [x] No financial advice, buy/sell/hold calls, or price targets; "Not financial advice" in footer, Home, Method, and detail footnote.
- [x] Survivorship bias disclosed on Test, Home, Method, and in this packet.
- [x] Arithmetic-signal caveat disclosed in plain language on Home, Test, Method, flag detail, and in this packet.
- [x] No "AI reads filings" feature marketing; the cut is stated on Home, The Cut, Method, and in this packet. The app runs no model.
- [x] 24 illustrative records labeled at every point of use (page notice, row stamp, row aria-label, detail panel, footnote, CSV filename, CSV columns, Method evidence label); no real company names or tickers anywhere.
- [x] Ownership-slice example labeled "Illustrative arithmetic / Not a prediction" with the formula shown.
- [x] "Ours first" order everywhere lower is better; "lower is better" stated.
- [x] Chart axis starts at 0 and ends at 100 (no truncated axis); target line at 76.8 only on the combined view; 2018/2019 views do not show the combined-only target line and say why.
- [x] Accessible data table matches chart values for every period; screen-reader chart summary present.
- [x] Every percentage names its baseline in the same sentence or visual block.
- [x] Thumbnail text matches the allowed list exactly (verified by script + eye); no extra numbers, tickers, or currency symbols.
- [x] No invented affiliation, users, partnerships, field testing, or deployment claims.
- [x] No secrets, API keys, analytics, or network calls in client code.
- [x] Mobile detail sheet is modal: Tab stays inside the dialog, the background is inert, Escape closes and returns focus to the row; 320 px reflow has no horizontal scroll.
- [ ] **Open — Aaron/Muse:** confirm year-split additivity with the evaluation owner (§13) before upload.
- [ ] **Open — Aaron:** deploy the site, record the video (if required), and submit to Devpost. (Repo is pushed: <https://github.com/aquatichan/dilution-watch>.)

---

## 12. Pre-upload checklist for Aaron (things the builder could not do)

1. Read `packet/qa-log.md` → "Unresolved issues" and decide on the year-split additivity question (§13). If the source resolves it, change `src/data/facts.ts` only, run `npm test`, `npm run build`, `npm run qa:check`, `npm run qa:shots`, `npm run qa:gifs`.
2. Run locally once yourself: `npm install && npm test && npm run build && npm run preview`, then open `http://127.0.0.1:4173` on desktop and a phone-sized window. Click through Home → Queue → Test → Cut → Method.
3. Look at `packet/thumbnail-1536x1024.png`, the 16 screenshots, and both GIFs at full size. Confirm the wording and numbers are what you want your name on.
4. Deploy using §8; verify deep links and refresh on the live URL; record the URL.
5. Record the video if the event requires one, using `packet/video-script.md`; upload it.
6. The repo is public at <https://github.com/aquatichan/dilution-watch> (§9); add that URL on Devpost.
7. On Devpost: create the project, paste title, tagline, pitch, and long description from §1–§2; set Built With from §3/§6; upload thumbnail, screenshots in the §4 order, and the two GIFs; paste captions; add live URL, repo URL, and video URL; answer custom questions honestly (including any AI-use question — see §2 "AI-use disclosure"); preview the page once before submitting.
8. Submit before **December 27, 2026, 1:45 am America/Chicago**. The builder did not deploy the site, submit to Devpost, create accounts, send messages, or spend money; the repo was pushed at Aaron's request.

---

## 13. Open question for Aaron/Muse: year-split additivity

The locked fact card gives the year split (2018: 42 vs 59; 2019: 36 vs 38) and the combined totals (70 vs 96). The year figures do not sum to the combined totals: **42 + 36 = 78 ≠ 70** and **59 + 38 = 97 ≠ 96**.

What the build does: shows every figure exactly as reported; keeps combined and year views as separate toggled datasets with no stacked chart and no sum; labels year views "shown as reported … not added to the combined totals." Nothing guesses at the cause.

What is needed: confirm with the evaluation owner whether the combined totals and year split are expected to be additive (possible causes include different aggregation or pooling, rounding, or a transcription issue). If the source resolves it, update `FACT` in `src/data/facts.ts`, recompute derivatives via tests, and re-capture assets before upload. **Do not edit a number to make the sums match without the evaluation owner's confirmation.**
