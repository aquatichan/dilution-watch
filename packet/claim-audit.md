# Dilution Watch — Number & Claim Audit

Audited: 2026-12-26 (America/Chicago), against `packet/fact-card.md` (locked before UI copy).
Scope: everything a judge can see or read — `src/`, `index.html`, `design/`, `packet/`, `README.md`, `package.json`.

Result: **every verified number in the product and packet matches the fact card or is a transparent arithmetic restatement of it.** No forbidden claim was found. Two hard-coded restatements were replaced with shared constants during this audit (see §6). One open question from the source facts is flagged for Aaron/Muse in §5 and was not silently resolved.

---

## 1. Verified facts: source → where shown

All values live in `src/data/facts.ts` (`FACT`). No component defines its own copy of these numbers.

| Verified fact (fact card) | `FACT` field | Where a judge sees it | Wording check |
| --- | --- | --- | --- |
| 3,204 company-years, FY2018–FY2019 | `dataset.companyYears`, `dataset.period` | Home (lede, proof denominator, slice card, not-box), Queue header + notice, Test page lede/captions/deck/limits/table, Cut ledger subtitle, Method glossary/evidence/credits, footer, CSV `source_note` | Always paired with FY2018–FY2019; never called live or current |
| Flag rule: top 10% = 320 flags | `dataset.flagRule`, `dataset.flags` | Home lede, proof denominator, slice compare; Queue band + notice + CSV note; Test page lede, deck, table caption/header, chart target key; Cut ledger subtitle ("per 320 flags"); Method glossary | "Top 10%" and "320 flags" appear together wherever the rule is defined |
| Numbers-only: 70 false alarms | `methods.numbersOnly.falseAlarms` | Home proof + slice compare; Test chart/table/notes/headlines; Cut ledger, findings, spec card; Method glossary/evidence; footer | Always labeled "ours" / "shipped"; baseline named in the same sentence for every percentage |
| Best simple rule: 96 false alarms | `methods.bestSimpleRule.falseAlarms` | Same surfaces as above | Always labeled "best simple rule"; never described as a "paid tracker" |
| 27% fewer false alarms vs best simple rule | Derived: `IMPROVEMENT_VS_SIMPLE` (27.083%), `HEADLINE_IMPROVEMENT_PCT` (27) | Home proof: "false alarms — 27% fewer than the best simple rule" with "Ours (numbers-only): 70 false alarms. Best simple rule: 96. Lower is better."; slice compare: "27% fewer than the best simple rule"; exact "27.1%" in Test headline/callout/chart note/table, Cut ledger + spec, Method glossary, footer; the `package.json` description uses the 27% headline wording with the baseline named | Baseline named in the same visual block; denominators (320 flags / 3,204 company-years) directly above or below; headline rounds 27.083% → 27%; exact restatement is 27.1% |
| Pre-named numbers+text: 79 false alarms; 17.7% fewer than 96; missed pre-registered 20% bar | `methods.numbersPlusText.falseAlarms`; `PRE_NAMED_IMPROVEMENT` (17.708%); `PRE_REGISTERED_TARGET_ALARMS` (76.8); `preRegisteredBar.requiredReductionVsBestSimpleRule` (0.2) | Test chart bar/notes, table row ("Missed (needed 76.8 or fewer)"), target marker + key, limits; Cut ledger row, findings, spec card ("Missed. The pre-named model needed 76.8 false alarms or fewer."); Method glossary/evidence | Never called a pass; always "pre-named", "missed", "cut"; 20% bar tied to the pre-named model only |
| Text-only: 92 false alarms | `methods.textOnly.falseAlarms` | Test chart/table/notes; Cut ledger; Method glossary/evidence | Marked "Cut"; 4.2% fewer than 96 is the transparent restatement (92 vs 96) |
| Adding filing text hurt by 12.9% vs numbers-only | `textAblation.relativeIncreaseVsNumbersOnly` = (79−70)/70; `TEXT_PENALTY_VS_NUMBERS_ONLY` | Test table Note column ("12.9% more false alarms than numbers-only (70)"); Cut ledger row, findings, spec card; Method glossary ("Ablation") | Baseline ("numbers-only", 70) named in the same sentence; presented only as a negative ablation |
| Year split 2018: 42 vs 59, most of the win | `yearSplit["2018"]` | Test 2018 view: headline, chart, callout, notes, table, related context; Method limits ("The margin came mostly from 2018 (42 vs 59)") | Shown as reported; note says year figures are not added to the combined totals |
| Year split 2019: 36 vs 38, near-tied | `yearSplit["2019"]` | Test 2019 view: headline ("near-tied: 36 vs 38"), callout ("Near-tied: 2 false alarms apart"), table note ("Near-tied with the best simple rule."), related context; Home index row ("where it did not"); Cut "What we do not claim"; Method responsibilities | Shown as reported; never shown as a win |
| Numbers-only is an observed held-out result with model selection disclosed, not a pre-registered pass | Fact card interpretation | Test limits ("Selection disclosure"), Test table row ("Not a pre-registered pass (model selection disclosed)"), Cut spec card + "What we do not claim", Method glossary ("Held-out test and selection disclosure"), Home proof detail? No — Home does not claim pre-registration at all | "Pre-registered" is never attached positively to numbers-only |

## 2. Arithmetic restatements (all computed in `src/lib/results.ts`, asserted in `src/lib/results.test.ts`)

| Display | Formula | Exact value | Rounded display | Asserted in tests |
| --- | --- | --- | --- | --- |
| 27.1% fewer (headline 27%) | (96 − 70) ÷ 96 | 0.270833… | 27.1% / 27% | yes |
| 26 fewer | 96 − 70 | 26 | 26 | yes |
| 17.7% fewer | (96 − 79) ÷ 96 | 0.177083… | 17.7% | yes |
| 17 fewer | 96 − 79 | 17 | 17 | yes |
| 4.2% fewer | (96 − 92) ÷ 96 | 0.041667… | 4.2% | yes |
| 4 fewer | 96 − 92 | 4 | 4 | yes |
| 12.9% more false alarms than numbers-only | (79 − 70) ÷ 70 | 0.128571… | 12.9% | yes |
| 76.8 or fewer | 96 × (1 − 0.20) | 76.8 | 76.8 | yes |
| 17 fewer / 28.8% fewer in 2018 | 59 − 42; 17 ÷ 59 | 0.288136… | 17 fewer / 28.8% | yes |
| 2 fewer / 5.3% fewer in 2019 | 38 − 36; 2 ÷ 38 | 0.052632… | 2 fewer / 5.3% | yes |
| Chart axis 0 to 100 | fixed 0–100 scale; bar width = falseAlarms ÷ 100 | — | Ticks 0, 20, 40, 60, 80, 100; no truncated axis | yes (browser QA measures 70.0 / 79.0 / 92.0 / 96.0%; target line at 76.8%) |
| Cut ledger bar width | falseAlarms as % of 100 | — | 70 / 79 / 92 on 0–100 axis | visual + QA stamp order |

No other percentages appear in verified copy. (Grep for `%` literals in `src/` returns only these, the illustrative driver strings in §3, CSS widths, and the slider's share percentages.)

## 3. Demo-only numbers (not verified facts; illustrative at point of use)

| Item | Value | Label at point of use |
| --- | --- | --- |
| Queue records | 24 records, IDs ILL-01 … ILL-24, 12 per flag year (FY2018 close / FY2019 close), 8 per priority tier (high ≥ 80, medium ≥ 66, low), top drivers 7/5/5/4/3 | Page notice ("Illustrative queue"), list row stamp "Illustrative", row `aria-label` ("Illustrative flag ILL-xx"), detail topline stamp "Illustrative record", detail footnote, CSV `illustrative_profile` + `record_type` columns + filename `dilution-watch-illustrative-review-list-YYYYMMDD.csv`, progress line "Counts cover all 24 illustrative flags", screen-reader list label "Illustrative flags, ranked" |
| Driver values and priority scores | Per-record values on display scales: share growth 0–40%, net issuance 0–8M, stock-based comp 0–12%, cash burn 0–100% of cash, options/warrants/converts 0–25% | Detail panel: "The five illustrative drivers", "Illustrative values, not real filings or model weights", each bar labeled "Illustrative scale: …"; list rows say "Top driver:"; CSV column `driver_values` |
| Illustrative profiles | Micro-cap / Small-cap + sector only; no company names, tickers, filing excerpts, or real outcomes anywhere | Every row and detail panel; `src/data/illustrativeFlags.ts` header comment |
| Ownership-slice arithmetic | 100 of 1,000 shares = 10.0%; slider issues 0–1,000 new shares in steps of 25, default 500 → 1,500 total → 6.7% (100 ÷ 1,500 = 6.66…%) | Card topline "Illustrative arithmetic" / "Not a prediction"; footnote "Arithmetic example only; no real company is shown. Ownership % = 100 ÷ (1,000 + new shares)."; Method evidence label "Illustrative arithmetic" |
| Priority tier thresholds | ≥ 80 high, ≥ 66 medium, else low (illustrative) | Method page labels tiers illustrative implicitly via queue records; the queue itself is labeled illustrative on every row; tiers are not presented as model output |
| Number of views, tests, screenshots, GIFs | 5 routes + 404; 74 tests (23 app, 16 results, 35 queue); 249 browser QA checks; 16 screenshots; 2 GIFs; 1 thumbnail | Counts of artifacts actually created; verified in QA log |

## 4. Forbidden-claim checklist

| Rule | Evidence (grep, non-test source) | Status |
| --- | --- | --- |
| Never claim the pre-registered test passed | Every "pre-registered" mention is a bar the pre-named model missed, or an explicit negation: "It is not a pre-registered pass" (Test limits), "Not a pre-registered pass (model selection disclosed)" (results.ts table), "Missed. The pre-named model needed 76.8 false alarms or fewer." (Cut), "We do not claim the pre-registered test passed." (Cut), "Not a pre-registered pass." (Cut spec), "not a pre-registered pass" (Method glossary). No positive "passed" string exists. | PASS |
| Never compare against DilutionTracker, Finviz, Bloomberg, or any paid tracker | The only three mentions are negations: Test limits "does not compare against DilutionTracker, Finviz, Bloomberg, or any paid tracker. No such scores were tested."; Method "We do not have … so no comparison is claimed."; Method credits "no paid tracker data". | PASS |
| Never present FY2018–2019 as live/current | Footer: "Results are historical (FY2018–FY2019), not live predictions."; Home: "Not live data."; Test limits: "Not about today."; Method: "Not live data… no live data pipeline." | PASS |
| No financial advice, buy/sell/hold calls, price targets | Footer "Not financial advice."; Home "Not financial advice. No buy, sell, or hold calls. No price targets."; Method responsible use. No recommendation, target price, or imperative trading language exists. ("buybacks" refers to company share repurchases.) | PASS |
| Disclose survivorship bias | Test limits; Home not-box; Method glossary + responsible use; packet description. | PASS |
| Arithmetic-signal caveat in plain language | Home not-box ("Some numeric signals may partly reflect accounting and share-count mechanics"); Test limits; Method glossary + detail footnote ("A flag means 'review first.'"); FlagDetail footnote. | PASS |
| Negative ablation only; never market "AI reads filings" as a feature | AI wording appears only on Home ("We tested adding AI reading of filings. It made the flags worse, so we cut it."), Cut ("…So we cut it.", "We do not claim that AI reads filings for you. That feature was cut."), and the Method spec rows ("Reads filing text? No."). The shipped spec says "No. The shipped model reads numeric signals only." | PASS |
| No invented real companies, tickers, excerpts, outcomes | No ticker patterns, exchange names, or company names in `src/`. Only ILL-xx records with size band + sector. | PASS |
| Numbers-only never described as a pre-registered pass | See row 1; Cut spec card reads "Not a pre-registered pass. This is an observed held-out result with model selection disclosed." | PASS |
| No secrets, API keys, analytics, or network calls | Grep for `api_key|secret|token|password|fetch(|axios|XMLHttpRequest|https?://` in `src/` returns only a data-URI SVG namespace and sessionStorage helper. No env vars needed. | PASS |
| Percentages name baseline in same sentence/visual | 27% / 27.1% (vs best simple rule, 70 vs 96 adjacent); 17.7% (vs 96, "79 vs 96"); 4.2% ("92 vs 96"); 12.9% ("than numbers-only (79 vs 70)" / "(70)"); 28.8% ("42 vs 59"); 5.3% ("36 vs 38"). Slider percentages are arithmetic shares of total shares, labeled as such. | PASS |
| "Ours first" ordering | `METHOD_ORDER` = numbersOnly, numbersPlusText, textOnly, bestSimpleRule; Cut ledger = numbers-only (KEPT), numbers+text (CUT), text-only (CUT); year views = numbers-only, best simple rule. Asserted in tests and browser QA. | PASS |

## 5. Open conflict flagged for Aaron/Muse — year-split additivity

The fact card gives the year split (2018: 42 vs 59; 2019: 36 vs 38) and separately the combined totals (70 vs 96). The year figures do not sum to the combined totals:

- 42 + 36 = **78**, not 70.
- 59 + 38 = **97**, not 96.

This build did **not** change any number and did **not** guess a cause. Handling:

- Combined and year views are separate toggled views with separate datasets; there is no stacked chart and no sum shown anywhere.
- Every year view and the Method page state: "Year figures are shown as reported and are not added to the combined totals."
- The Test page states that only numbers-only and the best simple rule are reported by year.
- **Action for Aaron/Muse before upload:** confirm with the evaluation owner whether the combined totals and year split are expected to be additive (possible causes: different aggregation, rounding, or a transcription issue). If the source resolves it, update `FACT.yearSplit` / method values in one place, re-run `npm test` and `npm run qa:check`, and re-capture screenshots/GIFs. Do not add a claim about which number is right until resolved.

## 6. Issues found and fixed during this audit

| # | Issue | Fix | Retest |
| --- | --- | --- | --- |
| 1 | `MethodPage.tsx` restated the 27.1% as a hard-coded `formatPct(27.0833)` instead of using the shared constant | Imported `IMPROVEMENT_VS_SIMPLE` and formatted it | `npx vitest run` (74/74) — Method test asserts the 27.1% string |
| 2 | `OwnershipSlice.tsx` hard-coded "27% fewer" in the mini comparison | Uses `HEADLINE_IMPROVEMENT_PCT` (rounds the derived value to 27) | `npx vitest run` — home test asserts "27% fewer" |
| 3 | Method glossary sentence: "17.7% fewer than the best simple rule, which missed its pre-registered bar" — "which" could read as the rule missing the bar | Rewritten: "17.7% fewer than the best simple rule's 96. That missed the pre-registered bar." | Copy read + tests |
| 4 | Factor of `76.8` appeared as a literal inside Cut spec copy ("Missed. The pre-named model needed 76.8 false alarms or fewer.") | The spec card now interpolates `PRE_REGISTERED_TARGET_ALARMS` in a template literal; the rendered sentence is unchanged | Tests assert the exact string |
| 5 | Method page credits said "(MIT and ISC)" although TypeScript and playwright-core are Apache-2.0 and no dependency is ISC | Credit now reads "(MIT and Apache-2.0; the typefaces above are SIL OFL 1.1). Versions and per-package licenses are listed in the README." | Copy read + audit recheck |

## 7. Grep evidence (re-runnable)

```bash
# Percentages in non-test source (headline vs exact)
grep -rhoE "[0-9]+(\.[0-9]+)?%" src --include="*.ts" --include="*.tsx" | sort | uniq -c | sort -rn

# Risk terms (word-boundary) outside tests
grep -rnEi "\b(guarantee[ds]?|revolutionary|game[- ]chang\w*|seamless\w*|robust\w*|delve\w*|leverage\w*|live|real[- ]time|accuracy|accurate|outperform\w*|AI|LLM|GPT|machine learning|neural)\b" src index.html --include="*.tsx" --include="*.ts" --include="*.html" | grep -v "\.test\."

# Tracker / competitor mentions
grep -rniE "dilutiontracker|finviz|bloomberg|paid|competitor|tracker" src index.html --include="*.tsx" --include="*.ts" --include="*.html" | grep -v "\.test\."

# Network / secrets / storage
grep -rniE "api[_-]?key|secret|token|password|fetch\(|axios|XMLHttpRequest|localStorage|https?://" src index.html --include="*.ts" --include="*.tsx" --include="*.html"
```

Observed at audit time:

- "live" matches only negations ("Not live data", "not live predictions", "no live data pipeline/feed", "no live stock prices") and `aria-live` attributes.
- Tracker names appear only in the three "no comparison" negations listed in §4.
- No `guarantee`, `revolutionary`, `game-changing`, `seamless`, `robust`, `accuracy`, `outperform`, `AI`-as-feature, or performance superlative exists in product copy. "AI" appears only in the negative-ablation story and in "we do not claim that AI reads filings for you."
- No network calls; only `sessionStorage` (key `dilution-watch.review-status.v1`) for review marks.

## 8. Residual claim risks Aaron should know before upload

1. **Source of truth is the prompt's fact card, not raw evaluation artifacts.** No row-level data or model outputs are in the workspace, so the demo cannot re-derive 70/96/79/92/42/59/36/38 from files. It faithfully presents the locked card. If the evaluation owner's numbers differ, update `src/data/facts.ts` (single file) and re-run tests/captures.
2. **"AI reading of filings" describes the prior experiment, not code in this repo.** The demo runs no model. Copy says "We tested adding AI reading of filings… so we cut it" and never implies a model reads filings in the product. The AI-use disclosure in the packet says the same.
3. **The best simple rule's formula is not in the fact card.** The Method page says so plainly instead of inventing a definition.
4. **"Most likely to dilute"** is the product's purpose statement. It is always paired with the false-alarm cost and "review first, not certain" caveats; no probability, confidence interval, or individualized prediction is claimed. No confidence intervals exist in the source facts; none are invented.
5. **Year split does not add up** (§5) — unresolved by source; do not resolve it by editing a number.
