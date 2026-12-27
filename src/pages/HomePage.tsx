import { Link } from "react-router-dom";
import { OwnershipSlice } from "../components/OwnershipSlice";
import { usePageTitle } from "../hooks/usePageTitle";

const INDEX_ROWS = [
  {
    to: "/queue?flag=ILL-01",
    num: "01",
    title: "Open the review queue",
    desc: "Start with the highest-priority flags. Open one to see why it was raised, then mark it reviewed or deprioritize it.",
    cta: "Go to the queue",
  },
  {
    to: "/test",
    num: "02",
    title: "Check the test",
    desc: "70 vs 96 false alarms among 320 flags. Toggle 2018 and 2019 to see where the win came from — and where it did not.",
    cta: "See the evidence",
  },
  {
    to: "/cut",
    num: "03",
    title: "See what was cut",
    desc: "Reading filings with AI made the flags worse. The Cut shows the negative result that changed the product.",
    cta: "Read The Cut",
  },
];

export default function HomePage() {
  usePageTitle(null);

  return (
    <>
      <div className="wrap">
        <section className="hero" aria-labelledby="home-title">
          <div className="hero-copy">
            <p className="kicker">For retail holders of small-cap stocks</p>
            <h1 id="home-title" className="hero-title">
              Which <span className="nowrap">small-caps</span> dilute you next?
            </h1>
            <p className="hero-lede">
              Dilution Watch is a weekly review queue. It flags the top 10% of small-cap company-years
              most likely to issue shares that thin existing holders next year, so you know which
              holdings to check first.
            </p>

            <div className="proof-block" aria-label="Verified result">
              <div className="proof-main">
                <p className="proof-number">
                  <span className="num-ours">70</span>
                  <span className="proof-vs"> vs </span>
                  <span className="num-base">96</span>
                </p>
                <div className="proof-text">
                  <p className="proof-claim">
                    false alarms — <strong>27% fewer</strong> than the best simple rule
                  </p>
                  <p className="proof-detail">
                    Ours (numbers-only): 70 false alarms. Best simple rule: 96. Lower is better.
                  </p>
                </div>
              </div>
              <p className="proof-denom">
                Among <strong>320 flags</strong> from <strong>3,204 company-years</strong>, FY2018–FY2019.
              </p>
            </div>

            <div className="hero-actions">
              <Link
                className="btn btn-primary btn-lg"
                to="/queue?flag=ILL-01"
                state={{ focusPanel: true }}
              >
                Review the flagged list <span aria-hidden="true">→</span>
              </Link>
              <Link className="text-link" to="/test">
                See the test
              </Link>
            </div>

            <p className="hero-honesty">
              We tested adding AI reading of filings. It made the flags worse, so we cut it.{" "}
              <Link to="/cut">Read The Cut</Link>
            </p>
          </div>

          <OwnershipSlice />
        </section>

        <section className="home-index" aria-labelledby="index-title">
          <div className="section-head">
            <p className="kicker">Your weekly decision</p>
            <h2 id="index-title" className="section-title-lg">
              Review these first. Deprioritize the rest with eyes open.
            </h2>
          </div>
          <ol className="index-list">
            {INDEX_ROWS.map((row) => (
              <li key={row.num}>
                <Link
                  to={row.to}
                  className="index-row"
                  state={row.to.startsWith("/queue") ? { focusPanel: true } : undefined}
                >
                  <span className="index-num" aria-hidden="true">
                    {row.num}
                  </span>
                  <span className="index-body">
                    <span className="index-title">{row.title}</span>
                    <span className="index-desc">{row.desc}</span>
                  </span>
                  <span className="index-cta" aria-hidden="true">
                    {row.cta} →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="not-box" aria-labelledby="not-title">
          <h2 id="not-title" className="section-title">
            Read the proof with its limits attached
          </h2>
          <ul className="not-list">
            <li>
              <strong>Not a certainty.</strong> A flag means “review first,” not “dilution is certain.”
              Some numeric signals may partly reflect accounting and share-count mechanics.
            </li>
            <li>
              <strong>Not financial advice.</strong> No buy, sell, or hold calls. No price targets.
            </li>
            <li>
              <strong>Not live data.</strong> Results cover FY2018–FY2019. The demo queue is
              illustrative, and companies that stopped filing may be missing (survivorship bias).
            </li>
          </ul>
          <p className="not-link">
            <Link to="/method">Read the definitions, method, and limits →</Link>
          </p>
        </section>
      </div>
    </>
  );
}
