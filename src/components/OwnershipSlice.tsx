import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { FACT } from "../data/facts";
import { HEADLINE_IMPROVEMENT_PCT } from "../lib/results";

const BASE_SHARES = 1000;
const HELD_SHARES = 100;
const MAX_NEW_SHARES = 1000;
const STEP = 25;
const DEFAULT_NEW_SHARES = 500;

function pct(part: number, total: number): string {
  return `${((part / total) * 100).toFixed(1)}%`;
}

/**
 * Hero visual: an existing holder's ownership slice gets thinner as new shares
 * are issued. Arithmetic example only (100 of 1,000 shares, no real company).
 */
export function OwnershipSlice() {
  const [issued, setIssued] = useState(DEFAULT_NEW_SHARES);
  const sliderId = useId();
  const titleId = useId();

  const total = BASE_SHARES + issued;
  const otherShares = BASE_SHARES - HELD_SHARES;
  const before = pct(HELD_SHARES, BASE_SHARES);
  const after = pct(HELD_SHARES, total);
  const youPct = (HELD_SHARES / total) * 100;
  const othersPct = (otherShares / total) * 100;
  const newPct = (issued / total) * 100;

  const oursAlarms = FACT.methods.numbersOnly.falseAlarms;
  const simpleAlarms = FACT.methods.bestSimpleRule.falseAlarms;

  return (
    <section className="slice-card" aria-labelledby={titleId}>
      <div className="slice-topline">
        <span className="micro-label">Illustrative arithmetic</span>
        <span className="micro-label">Not a prediction</span>
      </div>

      <h2 id={titleId} className="slice-title">
        Dilution is a silent tax on your slice.
      </h2>
      <p className="slice-intro">
        You hold 100 of 1,000 shares: {before} of the company. New shares get a piece of the company
        too. Your 100 shares do not change — what they own does.
      </p>

      <div className="slice-readout">
        <div>
          <p className="micro-label">Your stake: before → after</p>
          {issued === 0 ? (
            <p className="slice-numbers" aria-live="polite">
              <span className="slice-after">{before}</span>
            </p>
          ) : (
            <p className="slice-numbers" aria-live="polite">
              <span className="slice-before">{before}</span>
              <span className="slice-arrow" aria-hidden="true">
                →
              </span>
              <span className="slice-after">{after}</span>
            </p>
          )}
        </div>
        <div className="slice-total">
          <p className="micro-label">Total shares</p>
          <p className="slice-total-num">{total.toLocaleString("en-US")}</p>
        </div>
      </div>
      <p className="sr-only">
        Before new shares: {before}. After issuing {issued} new shares: {after}.
      </p>

      <div className="slice-bar" aria-hidden="true">
        <span className="slice-seg slice-you" style={{ width: `${youPct}%` }} />
        <span className="slice-seg slice-others" style={{ width: `${othersPct}%` }} />
        {issued > 0 && <span className="slice-seg slice-new" style={{ width: `${newPct}%` }} />}
      </div>

      <ul className="slice-legend">
        <li>
          <span className="swatch swatch-you" aria-hidden="true" />
          <span>
            You: <strong>100 shares</strong> · {pct(HELD_SHARES, total)}
          </span>
        </li>
        <li>
          <span className="swatch swatch-others" aria-hidden="true" />
          <span>
            Other holders: <strong>{otherShares} shares</strong> · {pct(otherShares, total)}
          </span>
        </li>
        <li>
          <span className="swatch swatch-new" aria-hidden="true" />
          <span>
            New shares: <strong>{issued === 0 ? "none yet" : `+${issued.toLocaleString("en-US")}`}</strong>
            {issued > 0 ? ` · ${pct(issued, total)}` : " · 0.0%"}
          </span>
        </li>
      </ul>

      <div className="slice-slider">
        <div className="slice-slider-head">
          <label htmlFor={sliderId} className="micro-label">
            New shares issued
          </label>
          <output htmlFor={sliderId} className="slice-slider-value">
            +{issued.toLocaleString("en-US")} shares
          </output>
        </div>
        <input
          id={sliderId}
          className="range"
          type="range"
          min={0}
          max={MAX_NEW_SHARES}
          step={STEP}
          value={issued}
          onChange={(event) => setIssued(Number(event.target.value))}
          aria-valuetext={`${issued} new shares issued. Your stake becomes ${after}.`}
        />
        <div className="slice-slider-ends" aria-hidden="true">
          <span>0</span>
          <span>+1,000</span>
        </div>
      </div>

      <p className="slice-footnote">
        Arithmetic example only; no real company is shown. Ownership % = 100 ÷ (1,000 + new shares).
      </p>

      <div className="slice-compare">
        <p className="micro-label">False alarms among {FACT.dataset.flags} flags · lower is better</p>
        <div className="mini-compare">
          <div className="mini-row">
            <span className="mini-label">Numbers-only (ours)</span>
            <span className="mini-track" aria-hidden="true">
              <span className="mini-fill mini-ours" style={{ width: `${oursAlarms}%` }} />
            </span>
            <span className="mini-num">{oursAlarms}</span>
          </div>
          <div className="mini-row">
            <span className="mini-label">Best simple rule</span>
            <span className="mini-track" aria-hidden="true">
              <span className="mini-fill mini-base" style={{ width: `${simpleAlarms}%` }} />
            </span>
            <span className="mini-num">{simpleAlarms}</span>
          </div>
        </div>
        <p className="slice-compare-note">
          {FACT.methods.numbersOnly.falseAlarms} vs {FACT.methods.bestSimpleRule.falseAlarms} false
          alarms — {HEADLINE_IMPROVEMENT_PCT}% fewer than the best simple rule.{" "}
          <Link to="/test">See the test</Link>
        </p>
      </div>
    </section>
  );
}
