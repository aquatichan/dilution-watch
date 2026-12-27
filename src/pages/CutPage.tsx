import { useState } from "react";
import { Link } from "react-router-dom";
import { FACT } from "../data/facts";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  IMPROVEMENT_VS_SIMPLE,
  PRE_NAMED_IMPROVEMENT,
  PRE_REGISTERED_TARGET_ALARMS,
  TEXT_ONLY_IMPROVEMENT,
  TEXT_PENALTY_VS_NUMBERS_ONLY,
  formatPct,
} from "../lib/results";

const OURS = FACT.methods.numbersOnly.falseAlarms;
const PLUS_TEXT = FACT.methods.numbersPlusText.falseAlarms;
const TEXT_ONLY = FACT.methods.textOnly.falseAlarms;
const SIMPLE = FACT.methods.bestSimpleRule.falseAlarms;
const FLAGS = FACT.dataset.flags;

const LEDGER_ROWS = [
  {
    id: "numbersOnly",
    name: "Numbers-only",
    tag: "Shipped model",
    kept: true,
    verdict: "Kept",
    falseAlarms: OURS,
    note: `${formatPct(IMPROVEMENT_VS_SIMPLE)} fewer than the best simple rule (${OURS} vs ${SIMPLE}).`,
  },
  {
    id: "numbersPlusText",
    name: "Numbers + filing text",
    tag: "Pre-named model",
    kept: false,
    verdict: "Cut",
    falseAlarms: PLUS_TEXT,
    note: `${formatPct(PRE_NAMED_IMPROVEMENT)} fewer than the best simple rule (${SIMPLE}); missed its pre-registered 20% bar; ${formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)} more false alarms than numbers-only (${OURS}).`,
  },
  {
    id: "textOnly",
    name: "Filing text only",
    tag: "Text-only model",
    kept: false,
    verdict: "Cut",
    falseAlarms: TEXT_ONLY,
    note: `${formatPct(TEXT_ONLY_IMPROVEMENT)} fewer than the best simple rule (${SIMPLE}).`,
  },
];

type SpecId = "numbers" | "numbersText";

const SPECS: Record<
  SpecId,
  {
    button: string;
    verdict: string;
    kept: boolean;
    readsText: string;
    falseAlarms: string;
    vsSimple: string;
    bar: string;
    textPenalty: string;
  }
> = {
  numbers: {
    button: "Numbers only (shipped)",
    verdict: "Shipped",
    kept: true,
    readsText: "No. The shipped model reads numeric signals only.",
    falseAlarms: `${OURS} of ${FLAGS} flags`,
    vsSimple: `${formatPct(IMPROVEMENT_VS_SIMPLE)} fewer than the best simple rule (${OURS} vs ${SIMPLE}).`,
    bar: "Not a pre-registered pass. This is an observed held-out result with model selection disclosed.",
    textPenalty: "No filing-text layer, so there is no text penalty to report.",
  },
  numbersText: {
    button: "Numbers + filing text (cut)",
    verdict: "Cut",
    kept: false,
    readsText: "Yes. This is the layer that was removed.",
    falseAlarms: `${PLUS_TEXT} of ${FLAGS} flags`,
    vsSimple: `${formatPct(PRE_NAMED_IMPROVEMENT)} fewer than the best simple rule (${PLUS_TEXT} vs ${SIMPLE}) — below the 20% pre-registered bar (${PRE_REGISTERED_TARGET_ALARMS} or fewer).`,
    bar: `Missed. The pre-named model needed ${PRE_REGISTERED_TARGET_ALARMS} false alarms or fewer.`,
    textPenalty: `${formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)} more false alarms than numbers-only (${PLUS_TEXT} vs ${OURS}).`,
  },
};

export default function CutPage() {
  usePageTitle("The cut");
  const [spec, setSpec] = useState<SpecId>("numbers");
  const active = SPECS[spec];
  const ticks = [0, 20, 40, 60, 80, 100];

  return (
    <div className="page cut-page">
      <header className="page-head">
        <p className="kicker">Disciplined subtraction</p>
        <h1 className="cut-title">We tested reading filings. It made the flags worse. So we cut it.</h1>
        <p className="page-lede cut-lede">
          AI reading of filing text was a real hypothesis. We tested it two ways: text only, and text
          added to numeric signals. Both raised false alarms versus numbers alone, so the shipped
          product does not read filings.
        </p>
      </header>

      <section className="cut-ledger" aria-labelledby="ledger-title">
        <div className="ledger-head">
          <h2 id="ledger-title" className="section-title-lg">
            Decision ledger: three methods, one kept
          </h2>
          <p className="ledger-sub">
            False alarms per {FLAGS} flags · axis 0 to 100 · lower is better · listed ours-first
          </p>
        </div>

        <div className="cut-scale" aria-hidden="true">
          <span />
          <div className="cut-ticks">
            {ticks.map((tick) => (
              <span key={tick} className="cut-tick" style={{ left: `${tick}%` }}>
                {tick}
              </span>
            ))}
          </div>
          <span />
          <span />
        </div>

        <ol className="cut-rows">
          {LEDGER_ROWS.map((row) => (
            <li key={row.id} className={`cut-row ${row.kept ? "is-kept" : "is-cut"}`}>
              <div className="cut-row-head">
                <div className="cut-name">
                  <span className="cut-method">{row.name}</span>
                  <span className="cut-tag">{row.tag}</span>
                </div>
                <div className="cut-track" aria-hidden="true">
                  <span
                    className={`cut-bar ${row.kept ? "is-ours" : "is-cutbar"}`}
                    style={{ width: `${row.falseAlarms}%` }}
                  />
                </div>
                <div className="cut-value">
                  <span className="cut-number">{row.falseAlarms}</span>
                  <span className="cut-unit">false alarms</span>
                </div>
                <div className={`cut-stamp ${row.kept ? "stamp-kept" : "stamp-cut"}`}>
                  {row.verdict}
                </div>
              </div>
              <p className="cut-note">{row.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cut-findings" aria-labelledby="findings-title">
        <h2 id="findings-title" className="section-title">
          What the test showed
        </h2>
        <p>
          The pre-named numbers+text model produced <strong>{PLUS_TEXT} false alarms</strong> among{" "}
          {FLAGS} flags: {formatPct(PRE_NAMED_IMPROVEMENT)} fewer than the best simple rule&rsquo;s{" "}
          {SIMPLE}, short of the pre-registered 20% bar ({PRE_REGISTERED_TARGET_ALARMS} or fewer).
          Text-only produced {TEXT_ONLY} false alarms. Adding filing text hurt by{" "}
          <strong>{formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)}</strong> versus numbers-only on the
          false-alarm comparison used in the test ({PLUS_TEXT} vs {OURS}).
        </p>
      </section>

      <section className="spec-inspector" aria-labelledby="spec-title">
        <div className="spec-head">
          <h2 id="spec-title" className="section-title-lg">
            Inspect the two specs
          </h2>
          <div className="period-toggle" role="group" aria-label="Choose a model spec to inspect">
            <button
              type="button"
              className={`period-btn${spec === "numbers" ? " is-active" : ""}`}
              aria-pressed={spec === "numbers"}
              onClick={() => setSpec("numbers")}
            >
              {SPECS.numbers.button}
            </button>
            <button
              type="button"
              className={`period-btn${spec === "numbersText" ? " is-active" : ""}`}
              aria-pressed={spec === "numbersText"}
              onClick={() => setSpec("numbersText")}
            >
              {SPECS.numbersText.button}
            </button>
          </div>
        </div>

        <div
          className={`spec-card ${active.kept ? "is-kept" : "is-cut"}`}
          aria-live="polite"
          data-testid="spec-card"
        >
          <p className="spec-verdict-line">
            <span className="micro-label">Verdict</span>
            <span className={`cut-stamp ${active.kept ? "stamp-kept" : "stamp-cut"}`}>
              {active.verdict}
            </span>
          </p>
          <dl className="spec-grid">
            <div>
              <dt>Reads filing text?</dt>
              <dd>{active.readsText}</dd>
            </div>
            <div>
              <dt>False alarms</dt>
              <dd>{active.falseAlarms}</dd>
            </div>
            <div>
              <dt>Versus the best simple rule ({SIMPLE})</dt>
              <dd>{active.vsSimple}</dd>
            </div>
            <div>
              <dt>Pre-registered 20% bar</dt>
              <dd>{active.bar}</dd>
            </div>
            <div>
              <dt>Versus numbers-only ({OURS})</dt>
              <dd>{active.textPenalty}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="cut-prose">
        <section aria-labelledby="why-keep-title">
          <h2 id="why-keep-title" className="section-title">
            Why a cut belongs in the product
          </h2>
          <p>
            A false-alarm rate is part of the decision. If you know the rate, you can triage with eyes
            open; if the product hides its ablations, you cannot check it. Keeping the filing-text
            result visible — in the product, not only in a footnote — is how you can tell the difference
            between a claim and a measurement.
          </p>
        </section>
        <section aria-labelledby="no-claim-title">
          <h2 id="no-claim-title" className="section-title">
            What we do not claim
          </h2>
          <ul className="detail-list">
            <li>We do not claim that AI reads filings for you. That feature was cut.</li>
            <li>We do not claim the pre-registered test passed. The numbers+text model missed its bar.</li>
            <li>We do not claim the 2019 result was a win. That year was near-tied (36 vs 38).</li>
            <li>We do not claim numbers-only is a pre-registered pass. It is an observed result with model selection disclosed.</li>
          </ul>
          <p className="cut-link">
            <Link to="/test">Check the full test, including the year split →</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
