# Dilution Watch — QA Log

Logged: 2026-12-26 → 2026-12-27 (America/Chicago) · Build tested: production build (`npm run build`) served at `http://127.0.0.1:4173` by `npm run preview` · Environment: macOS arm64, Node 26.3.0, npm 11.16.0, Chrome headless shell (Playwright cache) · Assets re-captured from the final build at 22:34 CST.

Reproduce everything:

```bash
npm test              # 73 tests (3 files)
npm run build         # tsc -b && vite build
npm run preview &     # http://127.0.0.1:4173 (leave running)
npm run qa:check      # 179 browser checks → qa/qa-report.json
npm run qa:shots      # 16 screenshots → packet/screenshots/
npm run qa:gifs       # 2 GIFs → packet/gifs/ (needs ffmpeg)
npm run qa:thumbnail  # thumbnail + text/dimension check
```

## Summary

| # | Pass | Result | Primary evidence |
| --- | --- | --- | --- |
| 1 | Cold five-second | PASS (builder self-check; no external reader tested) | Screenshots 01, 11; copy in `HomePage.tsx` |
| 2 | Every element | PASS after fixes | 73 automated tests; 179 browser checks; manual enumeration below |
| 3 | States | PASS; 3 rare states verified by unit test/code review only (noted) | Screenshots 02, 04; browser checks; 404 sweep |
| 4 | Responsive (1440 / 820 / 375) | PASS after fixes | 132 route checks + 4 tablet checks; 16 screenshots inspected |
| 5 | Keyboard / accessibility | PASS after fixes; no screen-reader software or axe scan run | Browser checks; contrast calculation; reduced-motion check |
| 6 | Number / claim audit | PASS with 1 open source question | `packet/claim-audit.md` |
| 7 | Adversary | PASS after fixes; strongest objection remains "cannot verify raw evaluation from bundle" | Objections + answers below |
| 8 | Packet | PASS after fixes | Asset inventory, thumbnail text diff, command runs |

**Final automated status:** `npx vitest run` → 3 files, **73/73 tests pass** (app 22, queue 35, results 16). `npm run build` → passes (entry `index-*.js` 280.72 kB / 88.62 kB gzip; CSS 55.24 kB / 10.72 kB gzip; lazy chunks for Queue 30.77 kB, Method 10.24 kB, Test 8.40 kB, Cut 7.34 kB). `npm run qa:check` → **179/179 checks pass, 0 failed** (`qa/qa-report.json`, run 2026-12-27T04:34Z). Thumbnail check → exact text, fonts loaded, safe margins, no overflow.

---

## Pass 1 — Cold five-second

**Method.** Opened `http://127.0.0.1:4173/` fresh at 1440×900 and 375×812. Read only the first screen for five seconds and tried to name four things: the user, the decision, the proven result, and the next click. This is the builder's self-check; no unaffiliated reader was available before the deadline.

**What the first screen says (desktop and mobile).**

- **Who it is for:** kicker "FOR RETAIL HOLDERS OF SMALL-CAP STOCKS"; lede "Dilution Watch is a weekly review queue…".
- **The decision:** H1 "Which small-caps dilute you next?" and "…most likely to issue shares that thin existing holders next year, so you know which holdings to check first."
- **The proven result with baseline and denominator:** large mono "70 vs 96", "false alarms — 27% fewer than the best simple rule", "Ours (numbers-only): 70 false alarms. Best simple rule: 96. Lower is better.", "Among 320 flags from 3,204 company-years, FY2018–FY2019."
- **Next click:** filled vermilion button "Review the flagged list →", which opens `/queue?flag=ILL-01` with focus inside the opened flag. Beside it: "See the test". The honesty line ("We tested adding AI reading of filings. It made the flags worse, so we cut it. Read The Cut") is above the fold too.
- **Hero visual:** the ownership-slice card ("Dilution is a silent tax on your slice", 10.0% → 6.7%, +500 new shares, bar with your slice shrinking) is on the right on desktop and begins directly below the fold on mobile. Screenshot 11 confirms the wordmark, headline, proof number, baseline, denominator, and primary CTA all fit in 375×812 before any scrolling.

**Issues found during build and fixed.**

| Issue | Fix | Retest |
| --- | --- | --- |
| First hero draft pushed the proof below a long lede and broke "small-caps" across lines | Shortened the lede; H1 weight 630 at `clamp(3rem, 4.6vw, 4.15rem)` with `white-space: nowrap` on "small-caps" so it wraps as "Which small-caps / dilute you next?" | Screenshots 01 (desktop) and 11 (mobile) inspected |
| Proof and CTA competed for attention | Proof block placed before actions, primary action is the decision ("Review the flagged list"), secondary is a text link; honesty line sits between actions and the fold | Screenshots 01, 11 |

**Result:** PASS on the builder's five-second read. Limitation: it is not a usability study (see "Not verified" below).

---

## Pass 2 — Every element

**Method.** Enumerated every interactive control by route, exercised each in the browser QA script (`scripts/qa-check.mjs`) and/or the 22 integration tests (`src/test/app.test.tsx`), and inspected the resulting state in screenshots or assertions. Checked for dead controls, wrong labels, stale state, and confusing feedback.

| Route | Control | Expected → observed | Evidence |
| --- | --- | --- | --- |
| all | Skip link (first Tab) | Focus lands on "Skip to main content" → jumps to `#main` | Browser check; `Layout.tsx` |
| all | Brand "Dilution Watch — home" | → `/` | Manual + screenshot |
| all | Primary nav: Review queue, The test, The cut, Method & limits | → `/queue`, `/test`, `/cut`, `/method`; active underline + bold | All routes swept; tests |
| all | Footer nav (4 links) | Same targets | tests |
| `/` | Ownership slider (range 0–1,000, step 25, default 500) | 10.0% → 6.7% at +500; ArrowRight ×2 → 550 → 6.5%; 0 → single "10.0%", total 1,000; 1,000 → 5.0%, total 2,000; legend/bar/`aria-valuetext` follow | Unit tests + browser keyboard check |
| `/` | "Review the flagged list →" | → `/queue?flag=ILL-01`; ILL-01 panel open; focus inside panel; row `aria-current="true"`; count "Showing 24 of 24 illustrative flags" | Integration test + browser check |
| `/` | "See the test" | → `/test` | tests |
| `/` | "Read The Cut" (honesty line) | → `/cut` | tests |
| `/` | Three index rows (01 queue, 02 test, 03 cut) | → `/queue?flag=ILL-01` (focus panel), `/test`, `/cut` | tests |
| `/` | "Read the definitions, method, and limits →" | → `/method` | tests |
| `/queue` | Row button (Open details) | Opens panel; URL gains `flag=ILL-xx`; focus moves to panel without scroll jump | Browser check + tests |
| `/queue` | Detail Close button / Escape | Closes panel; URL drops `flag`; focus returns to the row that opened it | Browser check + tests |
| `/queue` | Mark reviewed / Deprioritize (row and panel, toggle-off) | Row stamp, button `aria-pressed`, panel status line, and progress counts update together; second press returns to open | Tests + browser check ("1 reviewed · 1 deprioritized · 22 still to check") |
| `/queue` | Reload after marking | Marks persist in `sessionStorage` (`{"ILL-01":"reviewed","ILL-02":"deprioritized"}`) | Browser check + tests |
| `/queue` | Reset review marks | Counts return to "0 reviewed · 0 deprioritized · 24 still to check"; storage key removed | Browser check + tests |
| `/queue` | Filters: Flag year, Priority tier, Review status, Top driver | List, "Showing X of 24 illustrative flags · N filters active", and counts update; URL updates (replace); reviewed status filter reads live marks | Tests + browser checks |
| `/queue` | Sort select (rank, tier, driver A–Z, year 2018 first) | Order changes deterministically; URL updates | Unit tests |
| `/queue` | Reset filters | Filters and sort return to defaults; disabled when already default | Tests |
| `/queue` | Export current view (CSV) | Real download `dilution-watch-illustrative-review-list-YYYYMMDD.csv`; BOM + 12-column header + one line per shown row; illustrative label and verified source note in every row; statuses reflected; filtered export has only the 4 shown rows; disabled when empty | Browser checks (Playwright `download` event) + unit tests |
| `/queue` | Empty state "Clear all filters" | Restores 24 rows; marks preserved | Browser check + tests |
| `/queue` | "How the test works →" | → `/test` | tests |
| `/test` | Period toggle Combined / 2018 / 2019 | Every element updates together (see Pass 3 / browser checks); URL `?year=2018|2019` (replace); reload keeps year | Browser checks + tests |
| `/test` | Links: "Definitions, method, and responsible use →", "See the filing-text cut →" | → `/method`, `/cut` | tests |
| `/cut` | Spec toggle: "Numbers only (shipped)" / "Numbers + filing text (cut)" | Verdict stamp, reads-text answer, false alarms, bar status, and comparisons switch; toggling back restores identical text | Browser check + tests |
| `/cut` | "Check the full test, including the year split →" | → `/test` | tests |
| `/method` | TOC anchors: Definitions, Evidence labels, Responsible use, What you can verify, Sources & licenses | Jump to `#definitions`, `#evidence-labels`, `#responsible-use`, `#verify`, `#credits` (all ids exist) | Code + tests |
| `/method` | "Back to the review queue →" | → `/queue` | tests |
| `/missing-page` | "Open the review queue", "Back to the home page" | → `/queue`, `/` | tests + route sweep |

**Dead controls: none found. Wrong labels/stale state: none remaining.** Fixes made during this pass:

| Issue | Fix | Retest |
| --- | --- | --- |
| Row open buttons had no CSS-independent accessible name (jsdom concatenated inline spans without separators) | Added explicit `aria-label`: "Rank N. Illustrative flag ILL-xx. Tier. Top driver: …. Priority score N. Status: …. Open details." | Tests + browser checks use these labels |
| Home CTA landed on the open flag but left keyboard focus at the top of the page | Home CTA and the queue index row pass `state={{ focusPanel: true }}`; `QueuePage` focuses the panel once on load with `preventScroll` | New integration test + browser check "Opening a flag moves focus to the detail region" |
| Standalone text links ("See the test", "How the test works →", TOC, limits links, footer) were 17–25 px tall | Padded standalone links to 36–44 px minimum height | QA note list dropped to only inline links inside sentences |
| Filter/sort changes polluted browser history | Filters and sort use `replace`; opening a flag pushes one entry, closing replaces | Unit tests on URL parsing + browser URL checks |
| GIF capture script failed on `getByRole("button", { name: "2018" })` (substring matched several controls) | Script uses `exact: true` for period buttons | `npm run qa:gifs` succeeds; frames inspected |

---

## Pass 3 — States

| State | How forced | What a user sees | Result |
| --- | --- | --- | --- |
| Empty / no results | `/queue?year=2018&tier=high&driver=sbc` | "No illustrative flags match these filters." + explanation + "Clear all filters" button; export disabled; sort/filter controls keep the active values; screenshot 04 | PASS (browser check + screenshot) |
| Completed / reviewed | Mark ILL-01 reviewed and ILL-02 deprioritized | Row stamps "Reviewed" / "Deprioritized", progress counts, segmented progress bar, panel status line, "Reset review marks" enabled; persists across reload; screenshot 02 | PASS (browser check + screenshot) |
| Reset | "Reset review marks", "Clear all filters" | Returns to 24 open flags, 0 marks; storage key removed | PASS (browser check) |
| Deep-linked flag | `/queue?flag=ILL-03` | Panel open on load (desktop region; mobile dialog sheet), row highlighted with `aria-current` | PASS (browser check + tests) |
| Deep-linked year | `/test?year=2019` | 2019 toggle `aria-pressed="true"`, 2019 headline/chart/table/notes | PASS (browser check) |
| Unknown URL | `/missing-page` | 404: "This page is not in the ledger." + two working buttons | PASS (route sweep, desktop + mobile) |
| Unknown query values | e.g. `?year=2030&tier=urgent&flag=ILL-99` | Falls back to defaults (combined/all/no flag) | PASS (unit tests) |
| 404 inside a lazy chunk / unknown route | App `*` route → `NotFoundPage` | Designed 404, not a blank screen | PASS |
| Loading (lazy routes) | `PageLoading` fallback: "Opening the ledger…", three skeleton lines, note "If it does not open in a few seconds, reload the page", `role="status"` | Rendered by unit test; **not visually captured in a real browser** because local chunks load in a few milliseconds | PASS by unit test + code review; visual capture not done |
| Error (view crash) | `ErrorBoundary` with a throwing child | Designed panel: "Something went wrong / This view could not load.", explanation that marks are still saved, "Reload page" button, "Go to the review queue" link; no stack trace | PASS by unit test + code review; not forced in a real browser |
| CSV failure | Code path when `Blob`/`URL.createObjectURL` throws | Announced error: "The CSV file could not be created in this browser. Use a current browser, or reload the page and try again." | Code review only; not forced in browser |
| Storage unavailable | `useReviewStatus` wraps `sessionStorage` reads/writes in try/catch; state still works in memory | Code review + unit-tolerant hook | Code review only |

---

## Pass 4 — Responsive

**Widths tested:** 1440×900 desktop, 820×1180 tablet (Home, Queue, Test, Cut), 375×812 mobile, each in headless Chrome.

**Automated checks (per route):** document scroll width ≤ viewport + 1 px; no visible element in `<main>` extending past the viewport (excluding the horizontally scrollable table region); no text clipped by `overflow: hidden`; fonts actually loaded (Fraunces, Public Sans, and every mono weight in use); zero console errors/warnings, page errors, failed requests, or HTTP ≥ 400 responses.

- 11 routes (Home, Queue, Queue+flag, Queue filtered, Queue empty, Test combined/2018/2019, Cut, Method, 404) × 6 checks × 2 widths = **132/132 pass**.
- Tablet: 4/4 routes pass.
- No horizontal page scroll at any width; wide tables scroll inside `.table-scroll` (`role="region"`, `tabIndex=0`, labelled).

**Visual inspection of all 16 screenshots (full-size) and both GIF contact sheets:**

- 01 home desktop, 02 queue detail, 03 queue filtered, 04 queue empty, 05 test combined, 06 test 2018, 07 test 2019, 08 cut shipped, 09 cut cut-spec, 10 method — all readable, no overlaps, no clipping, proof above the fold.
- 11 home mobile (proof and CTA above the fold), 12 queue mobile top (summary band, notice, progress, filters), 13 queue mobile list, 14 queue mobile detail sheet (dialog, Close visible), 15 test mobile 2019, 16 cut mobile (ledger at top).
- Mobile fixes made during build: compacted the queue header/progress block so the ranked list reaches the fold; moved the Cut ledger to the top of the page; reduced Test page lede and padding; turned the mobile detail panel into a fixed sheet with a caption-safe height in GIF capture.

**Tap targets:** scripted sweep of all visible `a/button/select/input/[tabindex]` in `<main>`. Remaining items under 32 px high are only inline text links inside sentences ("Read The Cut" and "See the test" inside the honesty sentence; hero CSS line-height), which fall under the WCAG 2.5.8 inline-link exception. All buttons, selects, rows, toggles, and standalone links are ≥ 36 px high (most 40–48 px); the mobile sheet Close button is 44 px.

**Data table at narrow widths:** on mobile the combined table (5 columns, now including a Note column) scrolls horizontally inside its labelled region instead of compressing text; screenshot 15 shows the 2019 table layout below the chart.

---

## Pass 5 — Keyboard and accessibility

| Check | Result | Evidence |
| --- | --- | --- |
| First Tab reaches "Skip to main content" | PASS | Browser check |
| Slider operable by keyboard (ArrowRight ×2: 500 → 550 → 6.5%) | PASS | Browser check + unit test |
| Enter on a focused row opens the panel and moves focus into it | PASS | Browser check |
| Opening a panel does not jump the page scroll | PASS | Browser check (focus with `preventScroll: true`) |
| Escape closes the panel and returns focus to the row button | PASS | Browser check (focused element is "Rank 4. Illustrative flag ILL-04. …") |
| CTA from Home lands focus in the opened flag panel | PASS | Browser check + integration test |
| Mobile sheet: `role="dialog"`, `aria-modal="true"`, body scroll locked, Escape and Close unlock scroll and close | PASS | Browser checks (6 mobile checks) |
| Semantic structure: banner/nav/main/footer landmarks, one H1 per view, ordered H2/H3, skip target `#main` | PASS | Code review, unit tests, screenshots |
| Form controls labelled: 4 filter selects + sort select via `<label htmlFor>`; slider via label + `aria-valuetext`; period and spec toggles in `role="group"` with `aria-pressed` | PASS | Code + tests |
| Live regions: progress counts, queue result count, slider readout, export note, spec card (`aria-live="polite"`); error boundary `role="alert"` | PASS | Code + tests |
| Chart: plot `aria-hidden` with direct text labels; `sr-only` chart summary; matching data table with `<caption>`, `scope="col"`, `scope="row"` | PASS | Code + tests + browser table checks |
| Meaning not by color alone: bars carry text labels, values, tags ("Ours · shipped", "Pre-missed bar · cut", hatch pattern on numbers+text, KEPT/CUT stamps, tier text + shape, status words + icons) | PASS | Screenshots 02, 05, 08 |
| Reduced motion: `prefers-reduced-motion: reduce` collapses transitions to 1e-06 s; static proof state still shows 10.0% → 6.7% and "70 vs 96" | PASS | Browser check |
| Text contrast (computed from tokens) | Ink on paper 14.64:1, ink on card 16.10:1, secondary ink on card 9.99:1, muted ink-3 on card 5.83:1 and on deep paper 4.71:1, vermilion on card 4.97:1, green on card 7.47:1, button text 5.09:1 (alarm) and 7.64:1 (keep), amber label on card 4.84:1, slate on card 5.95:1, focus ring 6.15–6.77:1. Hero baseline numeral "96" is 4.14:1 at ~66 px display size (passes the 3:1 large-text level). Every small-text pair is ≥ 4.5:1. | Calculation from `src/styles/tokens.css` |
| Focus visibility | Focus-visible outlines in `--focus` with offset on interactive elements (2–3 px) | CSS review; not screenshot-captured |

**Not done (honest gaps):** no automated axe/WAVE scan; no screen-reader session with VoiceOver or NVDA; focus-ring appearance not inspected in a screenshot.

---

## Pass 6 — Number and claim audit

Full detail: [`packet/claim-audit.md`](claim-audit.md).

- Every verified number in `src/` comes from `src/data/facts.ts`; percentages are computed in `src/lib/results.ts` and asserted in 16 unit tests (27.1% / headline 27%, 17.7%, 4.2%, 12.9%, 76.8, 26/17/4 fewer, 28.8%, 5.3%).
- Two hard-coded restatements found and fixed: `MethodPage.tsx` literal `formatPct(27.0833)` → `IMPROVEMENT_VS_SIMPLE`; `OwnershipSlice.tsx` literal "27%" → `HEADLINE_IMPROVEMENT_PCT`. One ambiguous sentence fixed ("…the best simple rule's 96. That missed the pre-registered bar.").
- Forbidden-claim grep: "pre-registered" appears only as a missed bar or an explicit "not a pre-registered pass"; tracker names appear only inside three "no comparison" negations; "live" only in negations and `aria-live`; no "guarantee", "accuracy", "outperform", or other unverified superlatives; no network calls, secrets, or analytics; only `sessionStorage`.
- Percentages all name their baseline and show the comparison (70 vs 96; 79 vs 96; 92 vs 96; 79 vs 70; 42 vs 59; 36 vs 38). The literal "20%" is the pre-registered bar; "10%" is the top-decile flag rule.
- "Ours first" ordering verified by tests, browser bar-proportion check (70.0 / 79.0 / 92.0 / 96.0), and ledger stamp order (KEPT, CUT, CUT).
- Illustrative labels verified at every point of use, including CSV filename, `record_type`, `illustrative_profile`, and `source_note` in all 24 rows; browser check asserts every exported row contains both labels.
- **Open source question:** year split does not sum to combined totals (42 + 36 = 78 ≠ 70; 59 + 38 = 97 ≠ 96). No number was edited; views stay separate and unsummed; flagged in claim audit §5 and in the Devpost packet §13.

**Result: PASS** on everything the build controls; one open question for Aaron/Muse to confirm with the evaluation owner.

---

## Pass 7 — Adversary pass

Written as a skeptical judge reading the entry cold; each objection is answered by a product fact or recorded as a disclosed limit.

| # | Objection | Answer in the product | Fix prompted |
| --- | --- | --- | --- |
| 1 | "Why is this not just a dashboard?" | It is a review queue with a weekly decision: ranked flags, plain-language why-flagged copy, what to check next, reviewed/deprioritized marks with progress counts, CSV export; each route has a distinct job and deep links. | Added "what to check next" and weaken/strengthen lists in the detail panel |
| 2 | "Why should I trust 70 vs 96?" | Frame and denominator stated next to the number (320 flags from 3,204 company-years, FY2018–FY2019); baseline named; ours-first; all three losing comparisons shown; percentages computed and tested; years shown; selection disclosed. | Added Key comparison callout and per-bar notes on the chart; added Note column to the combined table |
| 3 | "What baseline did you hide?" | Best simple rule 96 is in every chart, table, footer, and CSV note; the pre-named model's failure and text-only's 92 are shown too. | — |
| 4 | "Did the pre-registered test pass?" | No. Stated on the Test page limits, the Test table row, The Cut ("We do not claim the pre-registered test passed"), the Cut spec card, the Method glossary, and the packet. The 20% bar and 76.8 are tied to the pre-named model only. | Added explicit "We do not claim…" list on The Cut |
| 5 | "Is this just repackaged AI hype?" | The opposite: the AI filing-text layer was tested, made false alarms worse (79 vs 70; text-only 92), and was cut; The Cut is a first-class page. No model runs in the app. | Added "What the test showed" summary block under the ledger |
| 6 | "Are these real companies?" | No. 24 illustrative records, labeled on every row, in the page notice, the row aria-label, the detail panel, the footnote, the Method evidence labels, the CSV filename, and every CSV row. No real names or tickers exist in the code. | Added explicit illustrative columns and filename prefix; added notice text "not real companies or model output" |
| 7 | "What happens with real users or today's data?" | Not claimed. Historical FY2018–FY2019 only; no live pipeline; "What's next" lists a real filing pipeline and user study as future work. | Added "Not about today" limit |
| 8 | "Why don't 2018 + 2019 add up to the combined total?" | The source facts do not sum (78 vs 70; 97 vs 96). The product shows both as reported, never stacks or sums them, states they are not added, and flags the question for the evaluation owner. | Added "not added to the combined totals" and "Only the numbers-only model and the best simple rule are reported by year" to every year view and the table notes |
| 9 | "Could the 27% be an accounting artifact?" | Disclosed in plain language: "Some numeric signals may partly reflect accounting and share-count mechanics… a flag means 'review first,' not 'dilution is certain.'" | Added to Home not-box, Test limits, Method glossary, detail footnote |
| 10 | "Which screenshot proves it?" | 05 (combined chart 70/79/92/96, target line), 06 and 07 (year toggle 42 vs 59; near-tied 36 vs 38), 08 and 09 (ledger and cut spec), 02 (decision screen), 04 (empty state), 11–16 (mobile). | Captions written to point at the proof |
| 11 | "Do the illustrative scores look like model output?" | Detail panel says "Illustrative values, not real filings or model weights" and "Illustrative scale: …" on every driver; Method page separates verified / illustrative record / illustrative arithmetic. | Added evidence-label cards on the Method page |
| 12 | "What can't be verified here?" | Row-level evaluation data, raw filings, model code, and the best simple rule's formula are not in this build; the Method page says so under "What you can verify in this demo." | Added "What you can verify" section |

**Strongest remaining objection (disclosed, not fixable in this build):** a judge cannot re-derive 70/96/79/92 or the year split from bundled raw data because none exists in the workspace; the product faithfully presents a locked fact card and flags its one internal inconsistency. The Devpost packet says this plainly (Limitations; §13) rather than implying independent reproduction.

---

## Pass 8 — Packet pass

**Method.** Opened every asset and document as if uploading to Devpost: file names, pixel dimensions, visible text, captions, commands, numbers, and cross-references.

| Check | Result |
| --- | --- |
| 16 screenshots exist in `packet/screenshots/` with descriptive numbered names | PASS — 01–10 desktop 2880×1800, 11–16 mobile 750×1624 (ffprobe) |
| Every screenshot's caption matches what is actually in the image (review states, filters, empty state, year, spec) | PASS after visual inspection; 02 shows ILL-03 open with ILL-01 Reviewed / ILL-02 Deprioritized; 04 is the `2018 + high + sbc` empty state; 06 is 2018; 07 is 2019 |
| 2 GIFs exist, dimensions, duration, legible, captions accurate | PASS — 960×600, 98 frames / 9.8 s and 112 frames / 11.2 s (10 fps); contact sheets and individual frames inspected: GIF 1 list → ILL-03 panel → Mark as reviewed → counts "1 reviewed · 0 deprioritized · 23 still to check"; GIF 2 combined → 2018 (42 vs 59) → 2019 (36 vs 38 near-tied) → combined; captions 1/4…4/4 visible |
| Thumbnail 1536×1024, 3:2, visible text equals allowed words | PASS — script output: `Dilution Watch Which small-caps dilute you next? 70 vs 96 false alarms — 27% fewer 3,204 company-years, FY2018–19`; fonts loaded; boxes inside safe margins; inspected visually at full size |
| `packet/devpost-submission.md` has all required fields: title, tagline, ~50-word pitch (55 words), long description with all 12 sections, Built With, sources/licenses, AI-use disclosure, screenshot list + captions, thumbnail, GIF/video notes, blocked deploy, repo path, test count, claim-audit checklist | PASS |
| `packet/qa-log.md`, `packet/claim-audit.md`, `packet/video-script.md`, `packet/fact-card.md` exist and agree on numbers and file names | PASS |
| README commands actually work: `npm test`, `npm run build`, `npm run preview`, `npm run qa:check`, `npm run qa:shots`, `npm run qa:gifs`, `npm run qa:thumbnail` | PASS — all executed on the final build (Node 26.3.0, npm 11.16.0); Vite's engine requirement `^20.19.0 || >=22.12.0` recorded |
| Numbers in packet agree with fact card and UI: 3,204; 320; 70; 79; 92; 96; 27%/27.1%; 17.7%; 4.2%; 12.9%; 76.8; 42/59; 36/38; 28.8%; 5.3%; 26/17/4 fewer; 73 tests; 179 checks; 16 screenshots; 2 GIFs; 1 thumbnail | PASS |
| No secrets, emails, local-only credentials, or private data in packet, screenshots, GIFs, or repo | PASS (local path appears in the packet as required; no tokens or env values exist) |
| Build sizes in README match final build | Fixed: CSS gzip 10.72 kB (README updated from earlier draft); JS entry 280.72 kB / 88.62 kB gzip |

**Issues found in packet pass and fixed:** README CSS gzip figure corrected to 10.72 kB; README repository-status sentence updated to match actual local commits; verification that no sponsor tool is listed without integration (Built With lists only things actually used).

---

## Issues found and fixed across the whole QA effort

| Area | Issue | Fix | Verified by |
| --- | --- | --- | --- |
| Hero | H1 wrapped mid-word; proof crowded | Nowrap span + clamp size; shortened lede; reordered proof/actions | Screenshots 01, 11 |
| Queue focus | Focus moved to top of sticky panel and scrolled the page | `focus({ preventScroll: true })` | Browser check "does not scroll-jump" |
| Queue a11y | Row accessible name depended on CSS spacing | Explicit `aria-label` per row | Integration tests + browser checks |
| Queue entry | Home CTA did not move focus into the opened flag | Router state `focusPanel`; focus once on load | New test (22nd app test) + browser check |
| Queue URL | Filter changes created history entries | `replace` for filters/sort; push for first flag open | Unit tests + URL assertions |
| Mobile | Queue controls pushed list below fold; cut ledger far down | Compaction CSS; ledger moved to top on mobile; sticky desktop header made static on small screens | Screenshots 12–16 |
| Test page | Chart lacked a plain takeaway callout; combined table lacked per-method note | "Key comparison" callout; Note column | Screenshots 05–07; tests |
| Cut page | Story jumped from ledger to spec inspector | Added "What the test showed" block | Screenshot 08 |
| Method | Hard-coded 27.0833; ambiguous "which missed" sentence | Shared constant; rewritten sentence | Tests + audit |
| Home slice | Hard-coded "27%" | `HEADLINE_IMPROVEMENT_PCT` | Tests |
| Links | Standalone links 17–25 px tall | Min-height 36–44 px padding | QA target sweep |
| QA script | Font check used `FontFaceSet.check()` (false for subsetted variable fonts); label query hit 5 elements; bar ratio measured with borders; stamp case; scroll-unlock race | Corrected checks to measure the right things (documented in script comments) | 179/179 pass |
| Deploy | Static SPA deep links would 404 on hosts | Added `public/_redirects`, `netlify.toml`, `vercel.json` | Build output contains `dist/_redirects`; preview deep link 200 |

---

## Open issues and limitations at handoff

1. **Year-split additivity (blocked on source).** 2018 + 2019 do not sum to combined totals (42 + 36 = 78 ≠ 70; 59 + 38 = 97 ≠ 96). Shown as reported, never summed; needs confirmation from the evaluation owner before upload (packet §13).
2. **Deploy, repo publication, video, Devpost submission are not done.** No credentials/approval in this environment; steps are written out and static deploy config is in place. Live URL, repo URL, and video URL are placeholders in the packet for Aaron.
3. **No raw evaluation artifacts in the workspace.** Numbers come from the locked fact card and cannot be recomputed here; the best simple rule's formula is not specified and is not invented.
4. **Cold five-second pass was a builder self-check**, not a test with an unaffiliated reader.
5. **Accessibility gaps:** no axe/WAVE scan, no VoiceOver/NVDA session, focus-ring appearance not screenshot-captured. Automated + manual checks listed in Pass 5 passed.
6. **Rare states not visually forced in a browser:** lazy-load fallback, error boundary, CSV failure message, and storage-unavailable fallback are covered by unit tests/code review only.
7. **Video not recorded;** the GIFs carry motion proof, and `packet/video-script.md` is ready for Aaron to record.
8. **GIF frame rate is 10 fps** with held keyframes; inspected for legibility at 960×600. Devpost may re-encode GIFs on upload; check them in the Devpost preview.
9. **Tomato/amber chart tag contrast** is 4.84:1 (amber on card), which passes AA for normal text with little margin; no change made to avoid churning all assets for a marginal gain.
10. **Preview server** (`npm run preview` on 127.0.0.1:4173) is a local background process started for QA; it is not a deployment.

## Not verified (explicitly)

- Real-device testing (physical iOS/Android phones, Safari, Firefox). All browser QA ran in headless Chromium (Chrome headless shell). CSS uses widely supported features (grid, flexbox, custom properties, `clamp()`), and jsdom tests run without CSS, so cross-browser rendering is **not** verified.
- The production host's SPA rewrite behavior (no host was available). Config files follow each host's documented format, and `dist/_redirects` is present in the build output, but the fallback was only verified on the local preview server (which returns 200 for `/queue`).
- Real users, field use, or financial outcomes of using the queue.
