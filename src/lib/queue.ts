/**
 * Review-queue logic: driver scales, priority tiers, filtering, sorting,
 * review-status transitions, URL parsing, and CSV export.
 *
 * All records handled here are ILLUSTRATIVE demo records (see
 * `src/data/illustrativeFlags.ts`). No real company data is present.
 */
import {
  ILLUSTRATIVE_FLAGS,
  RECORD_TYPE_LABEL,
  type DriverId,
  type IllustrativeFlag,
} from "../data/illustrativeFlags";
import { FACT } from "../data/facts";

export type { DriverId, IllustrativeFlag };

export type Tier = "high" | "medium" | "low";
export type ReviewStatus = "open" | "reviewed" | "deprioritized";
export type StatusMap = Record<string, ReviewStatus>;
export type SortKey = "rank" | "tier" | "driver" | "year";
export type YearFilter = "all" | "2018" | "2019";

export interface QueueFilters {
  year: YearFilter;
  tier: "all" | Tier;
  status: "all" | ReviewStatus;
  driver: "all" | DriverId;
}

export interface QueueQuery {
  filters: QueueFilters;
  sort: SortKey;
  flagId: string | null;
}

export const DEFAULT_FILTERS: QueueFilters = {
  year: "all",
  tier: "all",
  status: "all",
  driver: "all",
};

export const DEFAULT_SORT: SortKey = "rank";

export interface DriverMeta {
  id: DriverId;
  label: string;
  /** Value formatted for display, including units. */
  format: (value: number) => string;
  /** Top of the illustrative display scale for the driver bar (value at that top = 100%). */
  scaleMax: number;
  scaleLabel: string;
  /** Plain-language meaning of the signal. */
  plainMeaning: string;
  weaken: [string, string];
  strengthen: [string, string];
  checks: [string, string, string];
}

/** Order is fixed so ties in pressure resolve deterministically. */
export const DRIVER_ORDER: readonly DriverId[] = [
  "shareGrowth",
  "netIssuance",
  "sbc",
  "cashBurn",
  "dilutiveSec",
];

export const DRIVERS: Record<DriverId, DriverMeta> = {
  shareGrowth: {
    id: "shareGrowth",
    label: "Share count growth",
    format: (v) => `+${v}% year over year`,
    scaleMax: 40,
    scaleLabel: "0% to +40% a year",
    plainMeaning:
      "When a company issues new shares, each existing share owns a smaller piece of the business.",
    weaken: [
      "Share count growth slows or reverses: the latest quarter's share count is flat or lower than a year earlier.",
      "Buybacks or cancelled shares offset the new shares being issued.",
    ],
    strengthen: [
      "A new shelf registration or at-the-market (ATM) program that allows more share sales.",
      "Management says it will raise more equity or pay more of its costs in stock.",
    ],
    checks: [
      "Compare the share count on the latest 10-Q or 10-K cover page with the same period a year earlier.",
      "Search recent filings for “at-the-market”, “shelf”, or “underwriting”.",
      "Check whether the jump is real issuance or just a stock split, which does not change ownership.",
    ],
  },
  netIssuance: {
    id: "netIssuance",
    label: "Net new shares issued",
    format: (v) => `+${v.toFixed(1)}M new shares`,
    scaleMax: 8,
    scaleLabel: "0M to 8M new shares a year",
    plainMeaning:
      "Selling many new shares brings in cash, but it spreads the company across more shares.",
    weaken: [
      "The company buys back shares at a similar pace, offsetting the new issuance.",
      "The new shares raised cash that covers several years of spending.",
    ],
    strengthen: [
      "Net issuance repeats across several quarters, not just one.",
      "An open-ended ATM program still has capacity left to sell more shares.",
    ],
    checks: [
      "Read the statement of stockholders' equity for shares issued and shares repurchased.",
      "Look in the liquidity section for ATM sales and any follow-on offering.",
      "Check how much cash the company held after the offering.",
    ],
  },
  sbc: {
    id: "sbc",
    label: "Stock-based compensation",
    format: (v) => `${v.toFixed(1)}% of shares outstanding`,
    scaleMax: 12,
    scaleLabel: "0% to 12% of shares outstanding a year",
    plainMeaning:
      "Paying staff with stock instead of cash saves cash, but it creates new shares.",
    weaken: [
      "Stock pay shrinks as a share of revenue, or the company shifts toward cash pay.",
      "Buybacks or net share settlement absorb the shares that stock pay creates.",
    ],
    strengthen: [
      "Stock-based pay is rising faster than revenue.",
      "A large pool of unvested awards is still waiting to become shares.",
    ],
    checks: [
      "Read the stock-based compensation note and the shares reserved for future awards.",
      "Compare diluted and basic share counts in the income statement.",
      "Check whether buybacks are large enough to offset the new stock pay.",
    ],
  },
  cashBurn: {
    id: "cashBurn",
    label: "Operating cash burn",
    format: (v) => `${v}% of cash on hand`,
    scaleMax: 100,
    scaleLabel: "0% to 100% of cash on hand used in a year",
    plainMeaning:
      "Burning cash quickly raises the chance the company raises money by selling stock.",
    weaken: [
      "Cash burn slows, or the company raises cash without selling equity, such as debt or an asset sale.",
      "Cash on hand covers several years at the current burn rate.",
    ],
    strengthen: [
      "Cash on hand covers less than a year of operations.",
      "Management says it will need more capital to fund operations.",
    ],
    checks: [
      "Compare cash used in operations with cash on hand in the latest quarterly filing.",
      "Read the liquidity and going-concern disclosures.",
      "Look for new debt, credit lines, or share sales after the quarter ended.",
    ],
  },
  dilutiveSec: {
    id: "dilutiveSec",
    label: "Options, warrants & converts",
    format: (v) => `${v}% of shares outstanding`,
    scaleMax: 25,
    scaleLabel: "0% to 25% of shares outstanding in waiting shares",
    plainMeaning:
      "Options, warrants, and convertible notes can turn into new shares later, even if the share count is flat today.",
    weaken: [
      "Options and warrants are out of the money or expire unexercised.",
      "Convertible notes are settled in cash instead of shares.",
    ],
    strengthen: [
      "The share price is above the exercise prices of many options or warrants.",
      "Convertible notes are close to conversion, or the company granted many new awards.",
    ],
    checks: [
      "Read the diluted share count and the notes on options, warrants, and convertible debt.",
      "Compare each convertible note's conversion price with the current share price.",
      "Look for large new equity grants to executives or employees.",
    ],
  },
};

export const TIER_LABEL: Record<Tier, string> = {
  high: "High priority",
  medium: "Medium priority",
  low: "Low priority",
};

export const STATUS_LABEL: Record<ReviewStatus, string> = {
  open: "Needs review",
  reviewed: "Reviewed",
  deprioritized: "Deprioritized",
};

export const SORT_LABEL: Record<SortKey, string> = {
  rank: "Rank (highest first)",
  tier: "Priority tier",
  driver: "Top driver (A–Z)",
  year: "Flag year (2018 first)",
};

/** Priority tier inside the flagged top decile. Boundaries: ≥80 high, ≥66 medium, else low. */
export function tierForScore(score: number): Tier {
  if (score >= 80) return "high";
  if (score >= 66) return "medium";
  return "low";
}

/** Illustrative pressure of one driver: value as a percent of its display scale, capped at 100. */
export function driverPressure(flag: IllustrativeFlag, driver: DriverId): number {
  const meta = DRIVERS[driver];
  return Math.min(100, Math.round((flag.drivers[driver] / meta.scaleMax) * 1000) / 10);
}

/** Drivers sorted by pressure, highest first; ties keep DRIVER_ORDER. */
export function rankedDrivers(flag: IllustrativeFlag): { driver: DriverId; pressure: number; value: number }[] {
  return DRIVER_ORDER.map((driver, index) => ({
    driver,
    pressure: driverPressure(flag, driver),
    value: flag.drivers[driver],
    index,
  }))
    .sort((a, b) => b.pressure - a.pressure || a.index - b.index)
    .map(({ driver, pressure, value }) => ({ driver, pressure, value }));
}

export function topDriverOf(flag: IllustrativeFlag): DriverId {
  return rankedDrivers(flag)[0].driver;
}

export function statusOf(statuses: StatusMap, id: string): ReviewStatus {
  return statuses[id] ?? "open";
}

function tierRank(tier: Tier): number {
  return tier === "high" ? 0 : tier === "medium" ? 1 : 2;
}

export function filterFlags(
  flags: IllustrativeFlag[],
  filters: QueueFilters,
  statuses: StatusMap,
): IllustrativeFlag[] {
  return flags.filter((flag) => {
    if (filters.year !== "all" && String(flag.flagYear) !== filters.year) return false;
    if (filters.tier !== "all" && tierForScore(flag.score) !== filters.tier) return false;
    if (filters.status !== "all" && statusOf(statuses, flag.id) !== filters.status) return false;
    if (filters.driver !== "all" && topDriverOf(flag) !== filters.driver) return false;
    return true;
  });
}

export function sortFlags(flags: IllustrativeFlag[], sort: SortKey): IllustrativeFlag[] {
  const copy = [...flags];
  switch (sort) {
    case "rank":
      return copy.sort((a, b) => a.rank - b.rank);
    case "tier":
      return copy.sort(
        (a, b) =>
          tierRank(tierForScore(a.score)) - tierRank(tierForScore(b.score)) ||
          b.score - a.score ||
          a.rank - b.rank,
      );
    case "driver":
      return copy.sort(
        (a, b) =>
          DRIVERS[topDriverOf(a)].label.localeCompare(DRIVERS[topDriverOf(b)].label) ||
          b.score - a.score ||
          a.rank - b.rank,
      );
    case "year":
      return copy.sort((a, b) => a.flagYear - b.flagYear || a.rank - b.rank);
  }
}

export function selectFlags(
  flags: IllustrativeFlag[],
  filters: QueueFilters,
  statuses: StatusMap,
  sort: SortKey,
): IllustrativeFlag[] {
  return sortFlags(filterFlags(flags, filters, statuses), sort);
}

export interface StatusSummary {
  total: number;
  reviewed: number;
  deprioritized: number;
  open: number;
  marked: number;
}

export function summarizeStatus(flags: IllustrativeFlag[], statuses: StatusMap): StatusSummary {
  let reviewed = 0;
  let deprioritized = 0;
  for (const flag of flags) {
    const status = statusOf(statuses, flag.id);
    if (status === "reviewed") reviewed += 1;
    if (status === "deprioritized") deprioritized += 1;
  }
  const total = flags.length;
  const open = total - reviewed - deprioritized;
  return { total, reviewed, deprioritized, open, marked: reviewed + deprioritized };
}

/**
 * Toggle a review state. Setting the state a flag already has returns it to
 * "needs review" and removes the key from the map.
 */
export function toggleStatus(
  statuses: StatusMap,
  id: string,
  target: "reviewed" | "deprioritized",
): StatusMap {
  const next: StatusMap = { ...statuses };
  if (next[id] === target) {
    delete next[id];
  } else {
    next[id] = target;
  }
  return next;
}

/** Keep only valid ids and states from stored/session data. */
export function sanitizeStatuses(raw: unknown, flags: IllustrativeFlag[] = ILLUSTRATIVE_FLAGS): StatusMap {
  const validIds = new Set(flags.map((flag) => flag.id));
  const clean: StatusMap = {};
  if (!raw || typeof raw !== "object") return clean;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (validIds.has(id) && (value === "reviewed" || value === "deprioritized")) {
      clean[id] = value;
    }
  }
  return clean;
}

export function activeFilterCount(filters: QueueFilters): number {
  return (
    Number(filters.year !== "all") +
    Number(filters.tier !== "all") +
    Number(filters.status !== "all") +
    Number(filters.driver !== "all")
  );
}

const VALID_SORTS: readonly SortKey[] = ["rank", "tier", "driver", "year"];
const VALID_TIERS: readonly Tier[] = ["high", "medium", "low"];
const VALID_STATUSES: readonly ReviewStatus[] = ["open", "reviewed", "deprioritized"];

/** Read queue state from URL search params. Unknown values fall back to defaults. */
export function parseQueueQuery(params: URLSearchParams, flags: IllustrativeFlag[] = ILLUSTRATIVE_FLAGS): QueueQuery {
  const yearRaw = params.get("year");
  const tierRaw = params.get("tier");
  const statusRaw = params.get("status");
  const driverRaw = params.get("driver");
  const sortRaw = params.get("sort");
  const flagRaw = params.get("flag");

  const filters: QueueFilters = {
    year: yearRaw === "2018" || yearRaw === "2019" ? yearRaw : "all",
    tier: VALID_TIERS.includes(tierRaw as Tier) ? (tierRaw as Tier) : "all",
    status: VALID_STATUSES.includes(statusRaw as ReviewStatus) ? (statusRaw as ReviewStatus) : "all",
    driver: DRIVER_ORDER.includes(driverRaw as DriverId) ? (driverRaw as DriverId) : "all",
  };
  const sort = VALID_SORTS.includes(sortRaw as SortKey) ? (sortRaw as SortKey) : DEFAULT_SORT;
  const flagId = flagRaw && flags.some((flag) => flag.id === flagRaw) ? flagRaw : null;
  return { filters, sort, flagId };
}

/** Plain-language "why flagged" copy built from the record's two strongest illustrative drivers. */
export function explainFlag(flag: IllustrativeFlag): {
  driverLine: string;
  meaningLine: string;
  topDriver: DriverId;
  secondDriver: DriverId;
  topLine: string;
  secondLine: string;
} {
  const ranked = rankedDrivers(flag);
  const top = ranked[0];
  const second = ranked[1];
  const topMeta = DRIVERS[top.driver];
  const secondMeta = DRIVERS[second.driver];
  return {
    topDriver: top.driver,
    secondDriver: second.driver,
    topLine: `${topMeta.label}: ${topMeta.format(top.value)}`,
    secondLine: `${secondMeta.label}: ${secondMeta.format(second.value)}`,
    driverLine: `Top drivers: ${topMeta.label.toLowerCase()} (${topMeta.format(top.value)}) and ${secondMeta.label.toLowerCase()} (${secondMeta.format(second.value)}).`,
    meaningLine: `${topMeta.plainMeaning} ${secondMeta.plainMeaning}`,
  };
}

function csvCell(value: string | number): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export const CSV_HEADER = [
  "rank",
  "record_id",
  "record_type",
  "flag_year",
  "illustrative_profile",
  "priority_tier",
  "priority_score",
  "top_driver",
  "review_status",
  "driver_values",
  "exported_at",
  "source_note",
] as const;

/**
 * Build a CSV of the given (already filtered and sorted) illustrative records.
 * Every row carries the illustrative label and the verified source note.
 */
export function flagsToCsv(
  flags: IllustrativeFlag[],
  statuses: StatusMap,
  exportedAt: string,
): string {
  const lines: string[] = [CSV_HEADER.join(",")];
  const sourceNote = verifiedQueueSummary();
  for (const flag of flags) {
    const top = topDriverOf(flag);
    const values = DRIVER_ORDER.map((driver) => `${DRIVERS[driver].label}=${DRIVERS[driver].format(flag.drivers[driver])}`).join("; ");
    lines.push(
      [
        flag.rank,
        flag.id,
        RECORD_TYPE_LABEL,
        flag.flagYear,
        `${flag.sizeBand} ${flag.sector} (illustrative profile)`,
        TIER_LABEL[tierForScore(flag.score)],
        flag.score,
        DRIVERS[top].label,
        STATUS_LABEL[statusOf(statuses, flag.id)],
        values,
        exportedAt,
        sourceNote,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return `\uFEFF${lines.join("\n")}\n`;
}

export function reviewCsvFilename(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `dilution-watch-illustrative-review-list-${y}${m}${d}.csv`;
}

/** Verified aggregate context for the queue header. Built from the fact module. */
export function verifiedQueueSummary(): string {
  const { flags, companyYears, period } = FACT.dataset;
  const ours = FACT.methods.numbersOnly.falseAlarms;
  const simple = FACT.methods.bestSimpleRule.falseAlarms;
  return `${flags} flags from ${companyYears.toLocaleString("en-US")} company-years (${period}); numbers-only produced ${ours} false alarms versus ${simple} for the best simple rule.`;
}
