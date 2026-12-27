import type { TestView } from "../lib/results";
import { PRE_REGISTERED_TARGET_ALARMS, chartSummary } from "../lib/results";

const AXIS_MAX = 100;
const TICKS = [0, 20, 40, 60, 80, 100];

function pctOfAxis(value: number): string {
  return `${(value / AXIS_MAX) * 100}%`;
}

/** Semantic bar tone: ours = green, baseline = warm grey, text-only = slate, text+numbers = amber hatch. */
function toneClass(id: string, role: string): string {
  if (role === "ours") return "is-ours";
  if (role === "baseline") return "is-baseline";
  return id === "numbersPlusText" ? "is-textplus" : "is-textonly";
}

/**
 * Horizontal bar chart of false alarms by method. The chart is a visual
 * companion to the accessible data table rendered next to it on The Test page:
 * the plot is aria-hidden, a text summary is available to assistive tech, and
 * every bar is also labeled in text.
 */
export function FalseAlarmChart({ view }: { view: TestView }) {
  const targetPct = pctOfAxis(PRE_REGISTERED_TARGET_ALARMS);

  return (
    <figure className="chart" aria-labelledby="test-chart-title">
      <figcaption className="chart-caption">
        <p className="micro-label">False alarms by method · {view.periodLabel} · lower is better</p>
        <h2 id="test-chart-title" className="chart-title">
          {view.headline}
        </h2>
        <p className="chart-deck">{view.deck}</p>
      </figcaption>

      {view.showTargetMarker && (
        <p className="chart-target-key">
          <span className="target-key-line" aria-hidden="true" />
          <span>
            Dashed line = pre-registered target for the pre-named numbers+text model:{" "}
            <strong>{PRE_REGISTERED_TARGET_ALARMS} false alarms or fewer</strong> (20% fewer than the
            best simple rule&rsquo;s 96).
          </span>
        </p>
      )}

      <div className="chart-plot" aria-hidden="true">
        <div className="chart-rows">
          {view.bars.map((bar) => {
            const tone = toneClass(bar.id, bar.role);
            return (
              <div className={`chart-row ${tone}`} key={bar.id}>
                <div className="chart-name">
                  <span className="chart-method">{bar.label}</span>
                  <span className="chart-tag">{bar.tag}</span>
                </div>
                <div className="chart-track-wrap">
                  <div className="chart-track">
                    <div
                      className={`chart-bar ${tone}${bar.hatch ? " is-hatch" : ""}`}
                      style={{ width: pctOfAxis(bar.falseAlarms) }}
                    />
                    {view.showTargetMarker && (
                      <span className="chart-target-line" style={{ left: targetPct }} />
                    )}
                  </div>
                </div>
                <div className="chart-value">
                  <span className="chart-number">{bar.falseAlarms}</span>
                  <span className="chart-unit">false alarms</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="chart-axis">
          <div className="chart-axis-spacer" />
          <div className="chart-track-wrap">
            <div className="chart-ticks">
              {TICKS.map((tick) => (
                <span key={tick} className="chart-tick" style={{ left: pctOfAxis(tick) }}>
                  {tick}
                </span>
              ))}
            </div>
            <p className="chart-axis-label">
              False alarms · axis starts at 0, ends at 100 · lower is better
            </p>
          </div>
          <div className="chart-axis-spacer" />
        </div>
      </div>

      <p className="sr-only">{chartSummary(view)}</p>

      <p className="chart-callout">
        <strong>Key comparison</strong>
        <span>{view.callout}</span>
      </p>

      <ul className="chart-notes" aria-label="What each bar shows">
        {view.bars.map((bar) => (
          <li key={bar.id} className="chart-note">
            <span
              className={`swatch ${toneClass(bar.id, bar.role)}${bar.hatch ? " is-hatch" : ""}`}
              aria-hidden="true"
            />
            <span>
              <strong>
                {bar.label} ({bar.falseAlarms} false alarms):
              </strong>{" "}
              {bar.note}.
            </span>
          </li>
        ))}
      </ul>

      <p className="chart-context">
        <strong>Related context:</strong> {view.contextNote}
      </p>
    </figure>
  );
}
