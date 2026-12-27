import { Link } from "react-router-dom";
import { FACT } from "../data/facts";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  IMPROVEMENT_VS_SIMPLE,
  PRE_NAMED_IMPROVEMENT,
  PRE_REGISTERED_TARGET_ALARMS,
  TEXT_PENALTY_VS_NUMBERS_ONLY,
  formatPct,
} from "../lib/results";

const GLOSSARY: { term: string; def: string }[] = [
  {
    term: "Company-year",
    def: `One company in one fiscal year. The evaluation frame has ${FACT.dataset.companyYears.toLocaleString("en-US")} of them from ${FACT.dataset.period}.`,
  },
  {
    term: "Dilution",
    def: "When a company issues new shares, each existing share owns a smaller percentage of the company. The company can grow while your slice gets thinner.",
  },
  {
    term: "Flag (top-decile flag)",
    def: `A company-year placed in the top 10% by a method's score. Each method flagged ${FACT.dataset.flags} company-years, the top 10% of the ${FACT.dataset.companyYears.toLocaleString("en-US")}.`,
  },
  {
    term: "False alarm",
    def: "A flagged company-year where existing holders were not diluted the next year. Fewer false alarms is better.",
  },
  {
    term: "Best simple rule",
    def: `The strongest simple rule tested, used as the baseline every other method is compared with. It produced ${FACT.methods.bestSimpleRule.falseAlarms} false alarms among the ${FACT.dataset.flags} flags. The verified fact card for this entry does not describe its exact formula.`,
  },
  {
    term: "Numbers-only model (ours)",
    def: `The shipped method. It reads numeric signals only and produced ${FACT.methods.numbersOnly.falseAlarms} false alarms among the ${FACT.dataset.flags} flags: ${formatPct(IMPROVEMENT_VS_SIMPLE)} fewer than the best simple rule. It is an observed held-out result with model selection disclosed, not a pre-registered pass.`,
  },
  {
    term: "Pre-named numbers+text model",
    def: `The model named in advance to test whether reading filings helps. It produced ${FACT.methods.numbersPlusText.falseAlarms} false alarms: ${formatPct(PRE_NAMED_IMPROVEMENT)} fewer than the best simple rule's ${FACT.methods.bestSimpleRule.falseAlarms}. That missed the pre-registered bar.`,
  },
  {
    term: "Text-only model",
    def: `A model that reads filing text without numeric signals. It produced ${FACT.methods.textOnly.falseAlarms} false alarms among the ${FACT.dataset.flags} flags.`,
  },
  {
    term: "Pre-registered 20% bar",
    def: `A target fixed before the test ran: at least 20% fewer false alarms than the best simple rule's ${FACT.methods.bestSimpleRule.falseAlarms}, which means ${PRE_REGISTERED_TARGET_ALARMS} or fewer. The pre-named numbers+text model's ${FACT.methods.numbersPlusText.falseAlarms} missed it.`,
  },
  {
    term: "Held-out test and selection disclosure",
    def: "Held-out means the test data was not used to fit the models. Numbers-only's result is observed on held-out data, but the model was selected after seeing results. Disclosure is part of the claim, not a footnote.",
  },
  {
    term: "Ablation",
    def: `A test that removes or adds one part of a method to see how much that part matters. Adding filing text to numeric signals changed false alarms from ${FACT.methods.numbersOnly.falseAlarms} to ${FACT.methods.numbersPlusText.falseAlarms}: worse by ${formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)} on the false-alarm comparison used in the test.`,
  },
  {
    term: "Survivorship bias",
    def: "When companies that stopped filing or disappeared are missing from the data. Results can look better than they would on the full universe of small-caps.",
  },
  {
    term: "Arithmetic-signal caveat",
    def: "Some numeric signals may partly reflect accounting and share-count mechanics rather than a deep causal forecast, so a flag means “review first,” not “dilution is certain.”",
  },
];

export default function MethodPage() {
  usePageTitle("Method & limits");

  return (
    <div className="page method-page">
      <header className="page-head">
        <p className="kicker">Plain-language reference</p>
        <h1>Method &amp; limits</h1>
        <p className="page-lede">
          Every term on the queue, The Test, and The Cut, defined without jargon. Every evidence label,
          the responsible-use rules, and the credits for this demo.
        </p>
      </header>

      <nav className="toc" aria-label="On this page">
        <a href="#definitions">Definitions</a>
        <a href="#evidence-labels">Evidence labels</a>
        <a href="#responsible-use">Responsible use</a>
        <a href="#verify">What you can verify</a>
        <a href="#credits">Sources &amp; licenses</a>
      </nav>

      <section id="definitions" className="method-section" aria-labelledby="definitions-title">
        <h2 id="definitions-title" className="section-title-lg">
          Definitions
        </h2>
        <dl className="glossary">
          {GLOSSARY.map((item) => (
            <div key={item.term} className="glossary-row">
              <dt>{item.term}</dt>
              <dd>{item.def}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="evidence-labels" className="method-section" aria-labelledby="labels-title">
        <h2 id="labels-title" className="section-title-lg">
          Evidence labels: what is real and what is illustrative
        </h2>
        <div className="evidence-grid">
          <article className="evidence-item">
            <p className="micro-label">
              <span className="stamp stamp-xs stamp-verified">Verified result</span>
            </p>
            <h3>Held-out evaluation, FY2018–FY2019</h3>
            <p>
              3,204 company-years, 320 flags per method, and the false-alarm counts from that
              evaluation: 70 (numbers-only), 79 (pre-named numbers+text), 92 (text-only), and 96 (best
              simple rule). These come from the verified fact card for this entry. The demo does not
              include row-level evaluation data.
            </p>
          </article>
          <article className="evidence-item">
            <p className="micro-label">
              <span className="stamp stamp-xs">Illustrative record</span>
            </p>
            <h3>Queue records ILL-01 to ILL-24</h3>
            <p>
              The 24 review-queue records are made up to show the workflow. They are not real
              companies, not real filings, and not model output. Their scores, drivers, and example
              compliance checks are illustrative. Do not cite them as findings.
            </p>
          </article>
          <article className="evidence-item">
            <p className="micro-label">
              <span className="stamp stamp-xs">Illustrative arithmetic</span>
            </p>
            <h3>Ownership-slice example on the home page</h3>
            <p>
              You hold 100 of 1,000 shares. The slider issues 0 to 1,000 new shares so you can watch
              your ownership percentage fall (100 ÷ total shares). It is arithmetic, not a prediction
              or a real company.
            </p>
          </article>
        </div>
      </section>

      <section id="responsible-use" className="method-section" aria-labelledby="use-title">
        <h2 id="use-title" className="section-title-lg">
          Responsible use
        </h2>
        <ul className="limits-list">
          <li>
            <strong>Not financial advice.</strong> Dilution Watch gives no buy, sell, or hold
            recommendations, no price targets, and no portfolio instructions. It is a review queue with
            uncertainty.
          </li>
          <li>
            <strong>Not live data.</strong> Results cover FY2018–FY2019. The demo does not know
            today&rsquo;s filings, share counts, or prices, and it has no live data pipeline.
          </li>
          <li>
            <strong>A flag is a reason to look, not a verdict.</strong> The false-alarm cost is stated
            up front: 70 of 320 flags were false alarms in the held-out test, and that cost is part of
            using the tool.
          </li>
          <li>
            <strong>No paid-tracker comparison.</strong> We do not have DilutionTracker, Finviz,
            Bloomberg, or similar scores on this test, so no comparison is claimed.
          </li>
          <li>
            <strong>Survivorship bias.</strong> Companies that stopped filing or disappeared may be
            absent from the evaluation frame.
          </li>
          <li>
            <strong>Historical and uncertain.</strong> The 2019 year was near-tied (36 vs 38 false
            alarms). Do not expect the 27% margin to repeat every year.
          </li>
        </ul>
      </section>

      <section id="verify" className="method-section" aria-labelledby="verify-title">
        <h2 id="verify-title" className="section-title-lg">
          What you can verify in this demo
        </h2>
        <ul className="detail-list">
          <li>
            Every verified figure on The Test, The Cut, the home page, and the queue header matches the
            verified fact card and its transparent arithmetic restatements (percentages, differences,
            and the 76.8 target).
          </li>
          <li>
            The queue filters, review marks, deep links, progress counts, and CSV export work on the 24
            illustrative records.
          </li>
          <li>
            You cannot verify individual flags against real filings: row-level evaluation data is not
            included in this demo, and the queue records are illustrative.
          </li>
          <li>
            The filing-text ablation is presented as tested: 92 (text-only), 79 (numbers+text), 70
            (numbers-only), with adding text worse by {formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)} versus
            numbers-only.
          </li>
        </ul>
      </section>

      <section id="credits" className="method-section" aria-labelledby="credits-title">
        <h2 id="credits-title" className="section-title-lg">
          Sources &amp; licenses
        </h2>
        <dl className="credits">
          <div>
            <dt>Evaluation figures</dt>
            <dd>
              Verified fact card for the Dilution Watch entry (provided for this build): 3,204
              company-years FY2018–FY2019, 320 top-decile flags, and the false-alarm results. No
              third-party dataset or live data feed is included in this demo.
            </dd>
          </div>
          <div>
            <dt>Typefaces</dt>
            <dd>
              Fraunces Variable, Public Sans Variable, and IBM Plex Mono, self-hosted with Fontsource.
              All three are licensed under the SIL Open Font License 1.1.
            </dd>
          </div>
          <div>
            <dt>Software</dt>
            <dd>
              React, React Router, Vite, and TypeScript for the app; Vitest and Testing Library for
              tests; Playwright for screenshot and GIF capture scripts. These are open-source packages
              under their respective licenses (MIT and Apache-2.0; the typefaces above are SIL OFL
              1.1). Versions and per-package licenses are listed in the README.
            </dd>
          </div>
          <div>
            <dt>Icons and marks</dt>
            <dd>Drawn in code as small inline SVG shapes; no third-party icon set or stock art.</dd>
          </div>
          <div>
            <dt>Not used</dt>
            <dd>
              No brokerage connections, no live stock prices, no portfolio import, no analytics, no
              paid tracker data, and no API keys.
            </dd>
          </div>
        </dl>
        <p className="limits-link">
          <Link to="/queue">Back to the review queue →</Link>
        </p>
      </section>
    </div>
  );
}
