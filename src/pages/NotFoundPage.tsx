import { Link } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Page not found");

  return (
    <div className="page notfound-page">
      <p className="kicker">404 · Page not found</p>
      <h1>This page is not in the ledger.</h1>
      <p className="page-lede">
        The link may be wrong, or the page may have moved. The four views below hold the whole proof.
      </p>
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/queue">
          Open the review queue
        </Link>
        <Link className="btn btn-outline" to="/">
          Back to the home page
        </Link>
      </div>
    </div>
  );
}
