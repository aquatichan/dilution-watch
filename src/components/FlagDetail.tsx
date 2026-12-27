import type { RefObject } from "react";
import type { IllustrativeFlag } from "../data/illustrativeFlags";
import {
  DRIVERS,
  STATUS_LABEL,
  TIER_LABEL,
  explainFlag,
  rankedDrivers,
  tierForScore,
  type ReviewStatus,
} from "../lib/queue";
import { IconCheck, IconClose, IconMinus } from "./Marks";
import { TierBadge } from "./TierBadge";

interface FlagDetailProps {
  flag: IllustrativeFlag;
  total: number;
  status: ReviewStatus;
  isSheet: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  onToggle: (target: "reviewed" | "deprioritized") => void;
  onClose: () => void;
}

/**
 * Detail view for one illustrative flag: why it was flagged, its numeric
 * drivers, what would weaken or strengthen it, and what to check next.
 */
export function FlagDetail({
  flag,
  total,
  status,
  isSheet,
  panelRef,
  onToggle,
  onClose,
}: FlagDetailProps) {
  const tier = tierForScore(flag.score);
  const ranked = rankedDrivers(flag);
  const explained = explainFlag(flag);
  const topMeta = DRIVERS[explained.topDriver];
  const secondMeta = DRIVERS[explained.secondDriver];
  const weaken = [topMeta.weaken[0], secondMeta.weaken[1]];
  const strengthen = [topMeta.strengthen[0], secondMeta.strengthen[1]];
  const checks = topMeta.checks;

  return (
    <div
      className={`detail-panel ${isSheet ? "as-sheet" : "as-aside"}`}
      ref={panelRef}
      tabIndex={-1}
      role={isSheet ? "dialog" : "region"}
      aria-modal={isSheet ? true : undefined}
      aria-labelledby="flag-detail-title"
    >
      <div className="detail-topline">
        <p className="micro-label">
          Flag {flag.rank} of {total} · <span className="stamp stamp-xs">Illustrative record</span>
        </p>
        <button type="button" className="detail-close" onClick={onClose} aria-label="Close flag details">
          <IconClose />
          <span>Close</span>
        </button>
      </div>

      <div className="detail-headline">
        <div className="detail-title-row">
          <h2 id="flag-detail-title" className="detail-title">
            {flag.id}
          </h2>
          <TierBadge tier={tier} />
        </div>
        <p className="detail-profile">
          {flag.sizeBand} {flag.sector.toLowerCase()} · Flagged at FY{flag.flagYear} close · Priority
          score {flag.score} ({TIER_LABEL[tier]})
        </p>
        <p className="detail-context">Illustrative profile: {flag.context.charAt(0).toLowerCase() + flag.context.slice(1)}</p>
      </div>

      <section className="detail-section" aria-labelledby="why-title">
        <h3 id="why-title" className="section-title">
          Why it was flagged
        </h3>
        <p className="detail-why">
          Ranked <strong>#{flag.rank} of {total}</strong> in this illustrative queue.{" "}
          {explained.driverLine}
        </p>
        <p className="detail-meaning">
          <strong>What it means:</strong> {explained.meaningLine}
        </p>
      </section>

      <section className="detail-section" aria-labelledby="drivers-title">
        <h3 id="drivers-title" className="section-title">
          The five illustrative drivers
        </h3>
        <p className="detail-note">
          Illustrative values, not real filings or model weights. Each bar compares the value with the
          top of its own display scale, shown under the bar.
        </p>
        <ol className="driver-list">
          {ranked.map((item, index) => {
            const meta = DRIVERS[item.driver];
            const tag = index === 0 ? "Top driver" : index === 1 ? "Also high" : null;
            return (
              <li key={item.driver} className={`driver-row${index === 0 ? " is-top" : ""}`}>
                <div className="driver-head">
                  <span className="driver-name">
                    {meta.label}
                    {tag && <span className="driver-tag">{tag}</span>}
                  </span>
                  <span className="driver-value">{meta.format(item.value)}</span>
                </div>
                <div className="driver-track" aria-hidden="true">
                  <span className="driver-fill" style={{ width: `${item.pressure}%` }} />
                </div>
                <p className="driver-scale">Illustrative scale: {meta.scaleLabel}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="detail-two-col">
        <section className="detail-section" aria-labelledby="weaken-title">
          <h3 id="weaken-title" className="section-title">
            What would weaken it
          </h3>
          <ul className="detail-list">
            {weaken.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="detail-section" aria-labelledby="strengthen-title">
          <h3 id="strengthen-title" className="section-title">
            What would strengthen it
          </h3>
          <ul className="detail-list">
            {strengthen.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="detail-section" aria-labelledby="checks-title">
        <h3 id="checks-title" className="section-title">
          What to check next
        </h3>
        <ol className="check-list">
          {checks.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>

      <section className="detail-section detail-status" aria-labelledby="status-title">
        <h3 id="status-title" className="section-title">
          Your review mark
        </h3>
        <p className="detail-status-line">
          Current status: <strong>{STATUS_LABEL[status]}</strong>. Marks stay in this browser session.
        </p>
        <div className="detail-status-actions">
          <button
            type="button"
            className="btn btn-status"
            aria-pressed={status === "reviewed"}
            onClick={() => onToggle("reviewed")}
          >
            <IconCheck />
            <span>{status === "reviewed" ? "Reviewed — undo" : "Mark as reviewed"}</span>
          </button>
          <button
            type="button"
            className="btn btn-status"
            aria-pressed={status === "deprioritized"}
            onClick={() => onToggle("deprioritized")}
          >
            <IconMinus />
            <span>{status === "deprioritized" ? "Deprioritized — undo" : "Deprioritize"}</span>
          </button>
        </div>
      </section>

      <p className="detail-footnote">
        Illustrative record only: not a real company, not a prediction that dilution is certain, and
        not financial advice. A flag means “review first.”
      </p>
    </div>
  );
}
