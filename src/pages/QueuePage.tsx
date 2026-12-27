import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { FlagDetail } from "../components/FlagDetail";
import { IconCheck, IconMinus } from "../components/Marks";
import { TierBadge } from "../components/TierBadge";
import { FACT } from "../data/facts";
import { ILLUSTRATIVE_FLAGS } from "../data/illustrativeFlags";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePageTitle } from "../hooks/usePageTitle";
import { useReviewStatus } from "../hooks/useReviewStatus";
import {
  DRIVERS,
  DRIVER_ORDER,
  SORT_LABEL,
  STATUS_LABEL,
  TIER_LABEL,
  activeFilterCount,
  flagsToCsv,
  parseQueueQuery,
  reviewCsvFilename,
  selectFlags,
  statusOf,
  summarizeStatus,
  tierForScore,
  topDriverOf,
  verifiedQueueSummary,
  type QueueFilters,
  type SortKey,
} from "../lib/queue";

const TOTAL = ILLUSTRATIVE_FLAGS.length;
const ILLUSTRATIVE_NOTICE = `These ${TOTAL} flags are illustrative records, not real companies or model output. The real test produced ${FACT.dataset.flags} flags; row-level data is not included in this demo.`;
const SORT_KEYS: SortKey[] = ["rank", "tier", "driver", "year"];

export default function QueuePage() {
  usePageTitle("Review queue");
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const parsed = useMemo(() => parseQueueQuery(searchParams), [searchParams]);
  const { filters, sort, flagId } = parsed;

  const { statuses, toggle, reset } = useReviewStatus();
  const isSheet = useMediaQuery("(max-width: 959px)");

  const [exportNote, setExportNote] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const shouldFocusPanel = useRef(false);
  // When another view links straight to a flag (for example the home CTA), move focus
  // into the panel once so keyboard and screen-reader users land on the opened flag.
  const focusOnLoad = useRef(
    Boolean((location.state as { focusPanel?: boolean } | null)?.focusPanel),
  );

  const shown = useMemo(
    () => selectFlags(ILLUSTRATIVE_FLAGS, filters, statuses, sort),
    [filters, statuses, sort],
  );
  const summary = useMemo(() => summarizeStatus(ILLUSTRATIVE_FLAGS, statuses), [statuses]);
  const selected = flagId ? ILLUSTRATIVE_FLAGS.find((flag) => flag.id === flagId) ?? null : null;
  const activeCount = activeFilterCount(filters);

  const setParams = useCallback(
    (mutate: (next: URLSearchParams) => void, replace = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  const clearTransient = () => {
    setExportNote(null);
    setExportError(null);
  };

  const setFilter = (key: keyof QueueFilters, value: string) => {
    clearTransient();
    setParams((next) => {
      if (value === "all") next.delete(key);
      else next.set(key, value);
    });
  };

  const setSort = (value: SortKey) => {
    clearTransient();
    setParams((next) => {
      if (value === "rank") next.delete("sort");
      else next.set("sort", value);
    });
  };

  const clearFilters = () => {
    clearTransient();
    setParams((next) => {
      ["year", "tier", "status", "driver", "sort"].forEach((key) => next.delete(key));
    });
  };

  const handleResetMarks = () => {
    clearTransient();
    reset();
  };

  const openFlag = (id: string, trigger: HTMLElement | null) => {
    lastTriggerRef.current = trigger;
    shouldFocusPanel.current = true;
    setParams((next) => {
      next.set("flag", id);
    }, Boolean(flagId));
  };

  const closeFlag = useCallback(() => {
    const closingId = flagId;
    setParams((next) => {
      next.delete("flag");
    });
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    // Deep-linked panels have no trigger: return focus to the row that was open.
    const row = closingId
      ? document.querySelector<HTMLElement>(`.flag-open[data-flag-id="${closingId}"]`)
      : null;
    const target = trigger && document.contains(trigger) ? trigger : row;
    // On mobile the list is inert until the sheet's cleanup runs, so retry for a few
    // frames until the row can take focus again.
    const tryFocus = (attemptsLeft: number) => {
      if (!target || !document.contains(target)) return;
      if (!target.closest("[inert]")) {
        target.focus();
        if (document.activeElement === target) return;
      }
      if (attemptsLeft > 0) window.setTimeout(() => tryFocus(attemptsLeft - 1), 16);
    };
    window.setTimeout(() => tryFocus(10), 0);
  }, [setParams, flagId]);

  // Move focus into the detail panel after a user opens a flag or arrives from a flag link.
  useEffect(() => {
    if (selected && (shouldFocusPanel.current || focusOnLoad.current)) {
      shouldFocusPanel.current = false;
      focusOnLoad.current = false;
      // preventScroll keeps the page from jumping when the sticky panel receives focus.
      panelRef.current?.focus({ preventScroll: true });
    }
  }, [selected]);

  // Escape closes the detail panel.
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeFlag();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, closeFlag]);

  // Keep the list, counts, and panel describing the same set: if the open flag is
  // hidden by the active filters (for example a shared link combining a flag with
  // a filter it does not match), close the panel instead of showing a stale flag.
  useEffect(() => {
    if (!selected) return;
    if (shown.some((flag) => flag.id === selected.id)) return;
    setParams((next) => {
      next.delete("flag");
    });
  }, [selected, shown, setParams]);

  // Lock page scrolling behind the mobile detail sheet.
  useEffect(() => {
    if (!selected || !isSheet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [selected, isSheet]);

  // Make the mobile sheet genuinely modal: the shell and the list behind it become
  // inert, Tab wraps inside the dialog, and stray focus is pulled back to it.
  useEffect(() => {
    if (!selected || !isSheet) return;
    const panel = panelRef.current;
    if (!panel) return;
    const outside = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".skip-link, .site-header, .site-footer, .queue-page > :not(.queue-layout), .queue-list-col",
      ),
    );
    const previousInert = outside.map((element) => element.inert);
    outside.forEach((element) => {
      element.inert = true;
    });

    const focusable = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const outsidePanel = !active || !panel.contains(active) || active === panel;
      if (event.shiftKey) {
        if (active === first || outsidePanel) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || outsidePanel) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (target && panel.contains(target)) return;
      const items = focusable();
      (items[0] ?? panel).focus();
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn);
      outside.forEach((element, index) => {
        element.inert = previousInert[index];
      });
    };
  }, [selected, isSheet]);

  const handleToggle = (id: string, target: "reviewed" | "deprioritized") => {
    clearTransient();
    toggle(id, target);
  };

  const handleExport = () => {
    if (shown.length === 0) return;
    try {
      if (typeof URL.createObjectURL !== "function") {
        throw new Error("createObjectURL unavailable");
      }
      const now = new Date();
      const filename = reviewCsvFilename(now);
      const csv = flagsToCsv(shown, statuses, now.toISOString());
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportError(null);
      setExportNote(
        `Exported ${shown.length} illustrative ${shown.length === 1 ? "row" : "rows"} to ${filename}. Every row keeps its illustrative label.`,
      );
    } catch {
      setExportNote(null);
      setExportError(
        "The CSV file could not be created in this browser. Use a current browser, or reload the page and try again.",
      );
    }
  };

  const isEmpty = shown.length === 0;
  const emptyTitle =
    filters.status === "open"
      ? "Nothing left to review in this view."
      : "No illustrative flags match these filters.";
  const emptyBody =
    filters.status === "open"
      ? "Every flag that matches your other filters is already marked reviewed or deprioritized. Show all statuses to see what you marked, or clear the filters."
      : "Try a different flag year, tier, status, or top driver. Your review marks are safe and come back when the filters change.";

  return (
    <div className="page wide queue-page">
      <header className="page-head">
        <p className="kicker">The decision screen</p>
        <h1>Review queue</h1>
        <p className="page-lede">
          Open a flag to see why it was raised, then mark it reviewed or deprioritize it. Each mark
          lowers the noise for your next look.
        </p>
      </header>

      <section className="result-band" aria-label="Verified evaluation summary">
        <p>
          <span className="stamp stamp-xs stamp-verified">Verified result</span>{" "}
          {verifiedQueueSummary()}
        </p>
        <Link to="/test">How the test works →</Link>
      </section>

      <aside className="illustrative-notice" aria-label="About the queue records">
        <p>
          <span className="notice-label">Illustrative queue</span> {ILLUSTRATIVE_NOTICE}
        </p>
      </aside>

      <section className="review-progress" aria-labelledby="progress-title">
        <div className="progress-head">
          <h2 id="progress-title" className="section-title">
            Your review
          </h2>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={handleResetMarks}
            disabled={summary.marked === 0}
          >
            Reset review marks
          </button>
        </div>
        <div className="progress-bar" aria-hidden="true">
          <span
            className="progress-seg seg-reviewed"
            style={{ width: `${(summary.reviewed / summary.total) * 100}%` }}
          />
          <span
            className="progress-seg seg-deprioritized"
            style={{ width: `${(summary.deprioritized / summary.total) * 100}%` }}
          />
        </div>
        <p className="progress-counts" role="status" data-testid="progress-counts">
          <span className="progress-key key-reviewed" aria-hidden="true" />{" "}
          <strong>{summary.reviewed}</strong> reviewed ·{" "}
          <span className="progress-key key-deprioritized" aria-hidden="true" />{" "}
          <strong>{summary.deprioritized}</strong> deprioritized · <strong>{summary.open}</strong> still
          to check
        </p>
        <p className="progress-note">
          Counts cover all {summary.total} illustrative flags. Marks stay in this browser session only.
        </p>
      </section>

      <section className="queue-controls" aria-label="Filter and sort the queue">
        <div className="control-field">
          <label htmlFor="filter-year">Flag year</label>
          <select
            id="filter-year"
            value={filters.year}
            onChange={(event) => setFilter("year", event.target.value)}
          >
            <option value="all">All years</option>
            <option value="2018">2018</option>
            <option value="2019">2019</option>
          </select>
        </div>
        <div className="control-field">
          <label htmlFor="filter-tier">Priority tier</label>
          <select
            id="filter-tier"
            value={filters.tier}
            onChange={(event) => setFilter("tier", event.target.value)}
          >
            <option value="all">All tiers</option>
            <option value="high">{TIER_LABEL.high}</option>
            <option value="medium">{TIER_LABEL.medium}</option>
            <option value="low">{TIER_LABEL.low}</option>
          </select>
        </div>
        <div className="control-field">
          <label htmlFor="filter-status">Review status</label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(event) => setFilter("status", event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="open">{STATUS_LABEL.open}</option>
            <option value="reviewed">{STATUS_LABEL.reviewed}</option>
            <option value="deprioritized">{STATUS_LABEL.deprioritized}</option>
          </select>
        </div>
        <div className="control-field">
          <label htmlFor="filter-driver">Top driver</label>
          <select
            id="filter-driver"
            value={filters.driver}
            onChange={(event) => setFilter("driver", event.target.value)}
          >
            <option value="all">All top drivers</option>
            {DRIVER_ORDER.map((driver) => (
              <option key={driver} value={driver}>
                {DRIVERS[driver].label}
              </option>
            ))}
          </select>
        </div>
        <div className="control-field">
          <label htmlFor="filter-sort">Sort by</label>
          <select id="filter-sort" value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
            {SORT_KEYS.map((key) => (
              <option key={key} value={key}>
                {SORT_LABEL[key]}
              </option>
            ))}
          </select>
        </div>
        <div className="control-action">
          <button
            type="button"
            className="btn btn-quiet"
            onClick={clearFilters}
            disabled={activeCount === 0 && sort === "rank"}
          >
            Clear filters
          </button>
        </div>
      </section>

      <div className="queue-layout">
        <div className="queue-list-col">
          <div className="queue-count-row">
            <p className="queue-count" role="status" aria-live="polite" data-testid="queue-count">
              Showing <strong>{shown.length}</strong> of {TOTAL} illustrative flags
              {activeCount > 0
                ? ` · ${activeCount} ${activeCount === 1 ? "filter" : "filters"} active`
                : ""}
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleExport}
              disabled={isEmpty}
            >
              Export current view (CSV)
            </button>
          </div>
          <p className="export-hint">
            Exports the {shown.length} rows shown, in this order, with the illustrative label and the
            verified source note on every row.
          </p>
          <div aria-live="polite">
            {exportNote && <p className="export-note">{exportNote}</p>}
            {exportError && (
              <p className="form-error" role="alert">
                {exportError}
              </p>
            )}
          </div>

          {isEmpty ? (
            <div className="empty-state" role="status">
              <p className="micro-label">No results</p>
              <h2>{emptyTitle}</h2>
              <p>{emptyBody}</p>
              <div className="empty-actions">
                {activeCount > 0 && (
                  <button type="button" className="btn btn-primary" onClick={clearFilters}>
                    Clear all filters
                  </button>
                )}
                {filters.status !== "all" && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setFilter("status", "all")}
                  >
                    Show all statuses
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flag-list-head" aria-hidden="true">
                <span>Rank</span>
                <span>Flag</span>
                <span>Review mark</span>
              </div>
              <ol className="flag-list" aria-label="Illustrative flags, ranked">
                {shown.map((flag) => {
                  const tier = tierForScore(flag.score);
                  const topId = topDriverOf(flag);
                  const top = DRIVERS[topId];
                  const status = statusOf(statuses, flag.id);
                  const isSelected = flagId === flag.id;
                  return (
                    <li
                      key={flag.id}
                      className={`flag-row${isSelected ? " is-selected" : ""}${
                        status !== "open" ? " is-marked" : ""
                      }`}
                    >
                      <button
                        type="button"
                        className="flag-open"
                        data-flag-id={flag.id}
                        onClick={(event) => openFlag(flag.id, event.currentTarget)}
                        aria-current={isSelected ? "true" : undefined}
                        aria-label={`Rank ${flag.rank}. Illustrative flag ${flag.id}. ${TIER_LABEL[tier]}. Top driver: ${top.label}, ${top.format(flag.drivers[topId])}. Priority score ${flag.score}. Status: ${STATUS_LABEL[status]}. Open details.`}
                      >
                        <span className="flag-rank" aria-hidden="true">
                          {String(flag.rank).padStart(2, "0")}
                        </span>
                        <span className="flag-main">
                          <span className="flag-title-line">
                            <span className="flag-id">{flag.id}</span>
                            <TierBadge tier={tier} compact />
                            <span className="stamp stamp-xs">Illustrative</span>
                          </span>
                          <span className="flag-meta">
                            {flag.sizeBand} {flag.sector.toLowerCase()} · Flagged FY{flag.flagYear} ·
                            Status: {STATUS_LABEL[status]}
                          </span>
                          <span className="flag-driver">
                            Top driver: {top.label}{" "}
                            <span className="flag-driver-value">({top.format(flag.drivers[topId])})</span>
                          </span>
                        </span>
                        <span className="flag-score">
                          <span className="flag-score-num">{flag.score}</span>
                          <span className="flag-score-label">score</span>
                        </span>
                      </button>
                      <div className="flag-actions" role="group" aria-label={`Review status for ${flag.id}`}>
                        <button
                          type="button"
                          className="status-btn"
                          aria-pressed={status === "reviewed"}
                          onClick={() => handleToggle(flag.id, "reviewed")}
                        >
                          <IconCheck />
                          <span>{status === "reviewed" ? "Reviewed" : "Mark reviewed"}</span>
                        </button>
                        <button
                          type="button"
                          className="status-btn status-btn-deprioritize"
                          aria-pressed={status === "deprioritized"}
                          onClick={() => handleToggle(flag.id, "deprioritized")}
                        >
                          <IconMinus />
                          <span>{status === "deprioritized" ? "Deprioritized" : "Deprioritize"}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>

        <div className="queue-detail-col">
          {selected ? (
            <>
              {isSheet && (
                <div className="sheet-backdrop" aria-hidden="true" onClick={closeFlag} />
              )}
              <FlagDetail
                flag={selected}
                total={TOTAL}
                status={statusOf(statuses, selected.id)}
                isSheet={isSheet}
                panelRef={panelRef}
                onToggle={(target) => handleToggle(selected.id, target)}
                onClose={closeFlag}
              />
            </>
          ) : (
            <aside className="detail-placeholder" aria-label="Flag details">
              <p className="micro-label">Flag details</p>
              <h2>Open a flag to see why it was raised.</h2>
              <p>
                Pick a row to see its numeric drivers, what would weaken or strengthen the flag, and
                what to check next. Each panel explains the call in plain words.
              </p>
              <p className="placeholder-hint">
                Keyboard: press Tab to reach a row, then Enter or Space to open it. Escape closes the
                panel.
              </p>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
