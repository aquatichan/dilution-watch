import { Link, useSearchParams } from "react-router-dom";
import { FalseAlarmChart } from "../components/FalseAlarmChart";
import { FACT } from "../data/facts";
import { usePageTitle } from "../hooks/usePageTitle";
import { getTestView, type TestPeriod } from "../lib/results";

const PERIODS: { id: TestPeriod; label: string }[] = [
  { id: "combined", label: "Combined FY2018–19" },
  { id: "2018", label: "2018" },
  { id: "2019", label: "2019" },
];

export default function TestPage() {
  usePageTitle("The test");
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get("year");
  const period: TestPeriod = raw === "2018" || raw === "2019" ? raw : "combined";
  const view = getTestView(period);

  const setPeriod = (next: TestPeriod) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (next === "combined") params.delete("year");
        else params.set("year", next);
        return params;
      },
      { replace: true },
    );
  };

  const { companyYears, flags, period: datasetPeriod } = FACT.dataset;
  const isCombined = view.period === "combined";

  return (
    <div className="page test-page">
      <header className="page-head">
        <p className="kicker">The evidence</p>
        <h1>The test</h1>
        <p className="page-lede">
          Each method flagged the top 10% of {companyYears.toLocaleString("en-US")} small-cap
          company-years ({datasetPeriod}): {flags} flags. A false alarm is a flagged company-year where
          existing holders were not diluted the next year. The score is how many flags were false
          alarms. Lower is better.
        </p>
      </header>

      <div className="period-toggle" role="group" aria-label="Choose time period">
        {PERIODS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`period-btn${period === item.id ? " is-active" : ""}`}
            aria-pressed={period === item.id}
            onClick={() => setPeriod(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <FalseAlarmChart view={view} />

      <section className="table-block" aria-labelledby="test-table-title">
        <h2 id="test-table-title" className="section-title">
          The same numbers as a table
        </h2>
        {isCombined ? (
          <div className="table-scroll" role="region" aria-label="False alarms by method, table" tabIndex={0}>
            <table className="data-table">
              <caption>
                False alarms by method, combined FY2018–FY2019. {flags} flags per method from{" "}
                {companyYears.toLocaleString("en-US")} company-years. Lower is better. Listed
                ours-first.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Method</th>
                  <th scope="col">False alarms (of {flags} flags)</th>
                  <th scope="col">Fewer than best simple rule (96)</th>
                  <th scope="col">Pre-registered 20% bar (76.8 or fewer)</th>
                  <th scope="col">Note</th>
                </tr>
              </thead>
              <tbody>
                {view.rows.map((row) => (
                  <tr key={row.id} className={row.role === "ours" ? "row-ours" : undefined}>
                    <th scope="row">
                      <span className="table-method">{row.name}</span>
                      <span className="table-tag">{row.tag}</span>
                    </th>
                    <td className="num-cell">{row.falseAlarms}</td>
                    <td>{row.vsBestSimple}</td>
                    <td>{row.preRegisteredBar}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-scroll" role="region" aria-label={`False alarms in ${view.periodLabel}, table`} tabIndex={0}>
            <table className="data-table">
              <caption>
                False alarms in {view.periodLabel}: numbers-only vs the best simple rule. Year figures
                are shown as reported and are not added to the combined totals. Lower is better.
                Listed ours-first.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Method</th>
                  <th scope="col">False alarms in {view.periodLabel}</th>
                  <th scope="col">Fewer than best simple rule</th>
                  <th scope="col">Note</th>
                </tr>
              </thead>
              <tbody>
                {view.rows.map((row) => (
                  <tr key={row.id} className={row.role === "ours" ? "row-ours" : undefined}>
                    <th scope="row">
                      <span className="table-method">{row.name}</span>
                      <span className="table-tag">{row.tag}</span>
                    </th>
                    <td className="num-cell">{row.falseAlarms}</td>
                    <td>{row.vsBestSimple}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="table-note">{view.tableNote}</p>
      </section>

      <section className="limits-box" aria-labelledby="limits-title">
        <h2 id="limits-title" className="section-title-lg">
          What this test does not prove
        </h2>
        <ul className="limits-list">
          <li>
            <strong>Survivorship bias.</strong> Companies that stopped filing or disappeared may be
            absent from the {companyYears.toLocaleString("en-US")} company-years. The real universe
            may look different.
          </li>
          <li>
            <strong>Not about today.</strong> These are held-out results from FY2018–FY2019, not a
            prediction about today&rsquo;s filings or today&rsquo;s companies.
          </li>
          <li>
            <strong>Selection disclosure.</strong> Numbers-only is an observed held-out result with
            model selection disclosed. It is not a pre-registered pass. The pre-registered
            numbers+text model missed its 20% bar (79 false alarms vs 76.8 or fewer needed).
          </li>
          <li>
            <strong>The 2019 near-tie.</strong> The margin came mostly from 2018 (42 vs 59). In 2019 the
            two methods were near-tied (36 vs 38), so do not expect this gap every year.
          </li>
          <li>
            <strong>Arithmetic signals.</strong> Some numeric signals may partly reflect accounting and
            share-count mechanics rather than a deep causal forecast. A flag means “review first,” not
            “dilution is certain.”
          </li>
          <li>
            <strong>No tracker comparison.</strong> This test does not compare against DilutionTracker,
            Finviz, Bloomberg, or any paid tracker. No such scores were tested.
          </li>
        </ul>
        <p className="limits-link">
          <Link to="/method">Definitions, method, and responsible use →</Link>
          <Link to="/cut">See the filing-text cut →</Link>
        </p>
      </section>
    </div>
  );
}
