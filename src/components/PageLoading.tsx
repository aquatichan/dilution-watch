/** Designed loading state shown while a lazily loaded view opens. */
export function PageLoading() {
  return (
    <div className="page page-loading" role="status" aria-live="polite">
      <p className="micro-label">Dilution Watch</p>
      <p className="loading-title">Opening the ledger…</p>
      <div className="skeleton-lines" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="loading-note">Loading this view. If it does not open in a few seconds, reload the page.</p>
    </div>
  );
}
