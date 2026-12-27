# Dilution Watch — Verified Fact Card (LOCKED)

Locked: 2026-12-26, before UI copy, charts, screenshots, and packet were produced.
Source: verified fact card in the build brief for this entry.

## The one sentence

> Dilution Watch flags which small-cap companies are most likely to dilute existing holders next year, with 27% fewer false alarms than the best simple rule—70 versus 96 false alarms among 320 flags from 3,204 company-years—and it honestly shows that adding AI reading of filings made the result worse, so that feature was cut.

## Verified numbers (the only external numbers allowed)

| Item | Verified value |
| --- | --- |
| Evaluation frame | 3,204 company-years, FY2018–FY2019 |
| Flag rule | top 10%, equal to 320 flags per method |
| Numbers-only model (ours, shipped) | 70 false alarms |
| Best simple rule (baseline) | 96 false alarms |
| Relative improvement | 27% fewer false alarms (numbers-only vs best simple rule) |
| Pre-named numbers+text model | 79 false alarms; 17.7% fewer than 96; missed its pre-registered 20% improvement bar |
| Text-only model | 92 false alarms |
| Adding filing text to numbers | hurt by 12.9% versus numbers-only on the false-alarm comparison used in the test |
| Year split, 2018 | 42 (numbers-only) vs 59 (best simple rule) — most of the win |
| Year split, 2019 | 36 (numbers-only) vs 38 (best simple rule) — near-tied |
| Interpretation | Numbers-only is an observed held-out result with model selection disclosed; it is not a pre-registered pass |

## Transparent arithmetic restatements used in the product

All computed in `src/lib/results.ts` and asserted in `src/lib/results.test.ts`.

| Restatement | Formula | Result | Rounded display |
| --- | --- | --- | --- |
| Relative improvement vs best simple rule | (96 − 70) ÷ 96 | 0.270833… | 27.1% (headline: 27%) |
| Pre-named numbers+text improvement vs best simple rule | (96 − 79) ÷ 96 | 0.177083… | 17.7% |
| Text-only improvement vs best simple rule | (96 − 92) ÷ 96 | 0.041667… | 4.2% |
| Harm from adding filing text vs numbers-only | (79 − 70) ÷ 70 | 0.128571… | 12.9% |
| Difference in false alarms, numbers-only vs best simple rule | 96 − 70 | 26 | 26 fewer |
| Difference, numbers+text vs best simple rule | 96 − 79 | 17 | 17 fewer |
| Difference, text-only vs best simple rule | 96 − 92 | 4 | 4 fewer |
| Pre-registered 20% target | 96 × (1 − 0.20) | 76.8 | 76.8 or fewer |
| 2018 gap | 59 − 42 | 17 | 17 fewer (28.8% fewer: 17 ÷ 59) |
| 2019 gap | 38 − 36 | 2 | 2 fewer (5.3% fewer: 2 ÷ 38) |

## Year-split additivity — flagged for Aaron/Muse, not silently resolved

The verified fact card gives the year split (2018: 42 vs 59; 2019: 36 vs 38) and separately gives the combined totals (70 vs 96). The year figures do not sum to the combined totals:

- 42 + 36 = 78, not 70.
- 59 + 38 = 97, not 96.

Per the build brief, the fact card values are treated as a contract and no number was changed. Handling in this build:

- Combined view and year views are separate toggled views; there is no stacked chart and no visual that adds the years together.
- Each year view says the year figures are shown as reported and are not added to the combined totals.
- The packet and QA log list this as an open reconciliation question for Aaron/Muse (possible causes: different aggregation, rounding, or a transcription error in the fact card). Nothing in the product guesses at the cause.

## Claim boundaries (forbidden claims)

- Never claim the pre-registered test passed. The pre-named numbers+text model (79) missed the 20% bar (76.8 or fewer).
- Never compare against DilutionTracker, Finviz, Bloomberg, or any paid tracker. No such scores exist for this test.
- Never present FY2018–FY2019 results as live or current predictions, or imply the demo knows today's filings.
- Never give financial advice, buy/sell/hold recommendations, price targets, or portfolio instructions.
- Disclose survivorship bias: companies that stopped filing or disappeared may be absent.
- Disclose the arithmetic-signal caveat in plain language: a flag means "review first," not "dilution is certain."
- Present filing-text results as a negative ablation that changed the product; never market "AI reads filings" as a feature.
- Never invent real company names, tickers, filing excerpts, or real outcomes. The 24 queue records (ILL-01…ILL-24) are labeled illustrative at every point of use, including CSV export rows.
- Numbers-only is never described as a pre-registered pass.

## Demo-only numbers (not verified facts; labeled illustrative at point of use)

- Queue records: 24 illustrative records, IDs ILL-01 to ILL-24, 12 flagged at FY2018 close and 12 at FY2019 close, 8 per priority tier, 5 illustrative drivers on 0–100 display scales (`src/data/illustrativeFlags.ts`, `src/lib/queue.ts`).
- Ownership-slice arithmetic: 100 of 1,000 shares; slider issues 0–1,000 new shares in steps of 25; ownership % = 100 ÷ (1,000 + new shares).
- Counts of features, views, tests, and files actually created (recomputed in the final packet).
