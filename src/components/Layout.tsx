import { Suspense, useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ErrorBoundary } from "./ErrorBoundary";
import { PageLoading } from "./PageLoading";
import { SliceMark } from "./Marks";
import { FACT } from "../data/facts";
import { IMPROVEMENT_VS_SIMPLE, formatPct } from "../lib/results";

const NAV_ITEMS = [
  { to: "/queue", label: "Review queue" },
  { to: "/test", label: "The test" },
  { to: "/cut", label: "The cut" },
  { to: "/method", label: "Method & limits" },
];

export function Layout() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const { flags, companyYears, period } = FACT.dataset;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link to="/" className="brand" aria-label="Dilution Watch — home">
            <SliceMark />
            <span className="brand-name">Dilution Watch</span>
          </Link>
          <nav className="site-nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="site-main">
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-about">
            <p className="footer-brand">
              <SliceMark size={18} />
              <span>Dilution Watch</span>
            </p>
            <p className="footer-line">
              A weekly review queue for retail holders of small-cap stocks. Not financial advice.
            </p>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            {NAV_ITEMS.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="footer-fact">
            Verified result: 70 vs 96 false alarms — {formatPct(IMPROVEMENT_VS_SIMPLE)} fewer than the
            best simple rule, among {flags} flags from {companyYears.toLocaleString("en-US")}{" "}
            company-years, {period}. Queue records are illustrative. Results are historical
            (FY2018–FY2019), not live predictions.
          </p>
        </div>
      </footer>
    </div>
  );
}
