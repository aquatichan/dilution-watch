import type { Tier } from "../lib/queue";

/** Wordmark mark: a ledger bar with one thin highlighted slice. */
export function SliceMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      className="slice-mark"
      viewBox="0 0 22 22"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="3.5" y="3.5" width="4" height="15" fill="var(--alarm)" />
    </svg>
  );
}

export function IconCheck() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        d="M2.5 8.6l3.3 3.2 7.7-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function IconMinus() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path d="M3 8h10" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
    </svg>
  );
}

export function IconClose() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        d="M3 3l10 10M13 3L3 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** Shape mark for a priority tier: filled, half-filled, or outlined square. */
export function TierMark({ tier }: { tier: Tier }) {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false">
      {tier === "high" && <rect x="1" y="1" width="10" height="10" fill="currentColor" />}
      {tier === "medium" && (
        <>
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <rect x="3.6" y="3.6" width="4.8" height="4.8" fill="currentColor" />
        </>
      )}
      {tier === "low" && (
        <rect x="1.5" y="1.5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      )}
    </svg>
  );
}
