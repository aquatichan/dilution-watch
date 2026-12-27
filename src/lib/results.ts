/**
 * Derived arithmetic and view models for the held-out test.
 *
 * Every number in this file is either read from `FACT` or is a transparent
 * arithmetic restatement of `FACT` values (diff, ratio, or target). Each
 * derived number is covered by `src/lib/results.test.ts`.
 */
import { FACT, METHOD_ORDER, type MethodId } from "../data/facts";

export type TestPeriod = "combined" | "2018" | "2019";

export type Role = "ours" | "cut" | "baseline";

export interface TestBar {
  id: string;
  label: string;
  tag: string;
  role: Role;
  falseAlarms: number;
  note: string;
  hatch: boolean;
}

export interface TestRow {
  id: string;
  name: string;
  tag: string;
  role: Role;
  falseAlarms: number;
  vsBestSimple: string;
  preRegisteredBar: string;
  note: string;
}

export interface TestView {
  period: TestPeriod;
  periodLabel: string;
  /** Plain-language takeaway that names the baseline and the direction. */
  headline: string;
  /** Denominator and "lower is better" line. */
  deck: string;
  /** Short annotation that travels with the chart. */
  callout: string;
  /** Context about the other period or coverage. */
  contextNote: string;
  bars: TestBar[];
  rows: TestRow[];
  /** True only for the combined view, where the pre-registered bar applies. */
  showTargetMarker: boolean;
  /** Extra note shown near the table. */
  tableNote: string;
}

const SIMPLE = FACT.methods.bestSimpleRule.falseAlarms;
const OURS = FACT.methods.numbersOnly.falseAlarms;

/** Share of the baseline's false alarms that were avoided. Lower alarms is better. */
export function percentFewer(alarms: number, baseline: number): number {
  return (baseline - alarms) / baseline;
}

/** Format a fraction (0.270833) as a percentage string with one decimal ("27.1%"). */
export function formatPct(fraction: number, digits = 1): string {
  return `${(fraction * 100).toFixed(digits)}%`;
}

/** 27.083% — shown as "27%" in headlines and "27.1%" in exact comparisons. */
export const IMPROVEMENT_VS_SIMPLE = percentFewer(OURS, SIMPLE);
/** 17.708% fewer than the best simple rule. */
export const PRE_NAMED_IMPROVEMENT = percentFewer(
  FACT.methods.numbersPlusText.falseAlarms,
  SIMPLE,
);
/** 4.167% fewer than the best simple rule. */
export const TEXT_ONLY_IMPROVEMENT = percentFewer(FACT.methods.textOnly.falseAlarms, SIMPLE);
/** 12.857% more false alarms than numbers-only after adding filing text. */
export const TEXT_PENALTY_VS_NUMBERS_ONLY = FACT.textAblation.relativeIncreaseVsNumbersOnly;
/** 96 × (1 − 0.20) = 76.8 false alarms or fewer. */
export const PRE_REGISTERED_TARGET_ALARMS = Math.round(
  SIMPLE * (1 - FACT.preRegisteredBar.requiredReductionVsBestSimpleRule) * 10,
) / 10;

/** Whole-percent headline figure: Math.round(27.083) = 27. */
export const HEADLINE_IMPROVEMENT_PCT = Math.round(IMPROVEMENT_VS_SIMPLE * 100);

export function roleOf(methodId: MethodId): Role {
  if (methodId === "numbersOnly") return "ours";
  if (methodId === "bestSimpleRule") return "baseline";
  return "cut";
}

function tagFor(methodId: MethodId): string {
  switch (methodId) {
    case "numbersOnly":
      return "Ours · shipped";
    case "numbersPlusText":
      return "Pre-named · missed bar · cut";
    case "textOnly":
      return "Cut";
    case "bestSimpleRule":
      return "Baseline to beat";
  }
}

/** The combined held-out test, ours first because lower is better. */
export function combinedRows(): TestRow[] {
  return METHOD_ORDER.map((id) => {
    const method = FACT.methods[id];
    const role = roleOf(id);
    const pct = percentFewer(method.falseAlarms, SIMPLE);
    const vsBest = id === "bestSimpleRule" ? "—" : `${formatPct(pct)} fewer (${SIMPLE - method.falseAlarms} fewer)`;
    let preRegisteredBar = "Not applicable";
    if (id === "numbersPlusText") {
      preRegisteredBar = `Missed (needed ${PRE_REGISTERED_TARGET_ALARMS} or fewer)`;
    } else if (id === "numbersOnly") {
      preRegisteredBar = "Not a pre-registered pass (model selection disclosed)";
    }
    let note = "";
    if (id === "numbersOnly") note = "Shipped model. Observed held-out result; model selection disclosed.";
    if (id === "numbersPlusText") {
      note = `Cut after the test. ${formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)} more false alarms than numbers-only (${OURS}).`;
    }
    if (id === "textOnly") note = "Cut. Filing text without numbers.";
    if (id === "bestSimpleRule") note = "The baseline every other method is compared with.";
    return {
      id: method.id,
      name: method.name,
      tag: tagFor(id),
      role,
      falseAlarms: method.falseAlarms,
      vsBestSimple: vsBest,
      preRegisteredBar,
      note,
    };
  });
}

function combinedBars(): TestBar[] {
  return METHOD_ORDER.map((id) => {
    const method = FACT.methods[id];
    const role = roleOf(id);
    let note = "";
    if (id === "numbersOnly") note = `${formatPct(IMPROVEMENT_VS_SIMPLE)} fewer than the best simple rule`;
    if (id === "numbersPlusText") {
      note = `${formatPct(PRE_NAMED_IMPROVEMENT)} fewer than the best simple rule — missed the 20% pre-registered bar`;
    }
    if (id === "textOnly") note = `${formatPct(TEXT_ONLY_IMPROVEMENT)} fewer than the best simple rule`;
    if (id === "bestSimpleRule") note = "The baseline to beat";
    return {
      id: method.id,
      label: method.chartLabel,
      tag: tagFor(id),
      role,
      falseAlarms: method.falseAlarms,
      note,
      hatch: id === "numbersPlusText",
    };
  });
}

export function getTestView(period: TestPeriod): TestView {
  const { companyYears, period: datasetPeriod, flags } = FACT.dataset;
  const combinedDeck = `Lower is better. Each method flagged the top 10%: ${flags} flags from ${companyYears.toLocaleString("en-US")} company-years, ${datasetPeriod}.`;
  const yearDeck = `Lower is better. Year split shown as reported for the ${companyYears.toLocaleString("en-US")} company-years, ${datasetPeriod}. Year figures are not added to the combined totals.`;

  if (period === "combined") {
    return {
      period: "combined",
      periodLabel: "Combined FY2018–FY2019",
      headline: `Numbers-only produced ${OURS} false alarms vs ${SIMPLE} for the best simple rule — ${formatPct(IMPROVEMENT_VS_SIMPLE)} fewer.`,
      deck: combinedDeck,
      callout: `${formatPct(IMPROVEMENT_VS_SIMPLE)} fewer false alarms than the best simple rule (${OURS} vs ${SIMPLE}).`,
      contextNote: `Year split: 2018 was ${FACT.yearSplit["2018"].numbersOnly} vs ${FACT.yearSplit["2018"].bestSimpleRule} (most of the win). 2019 was ${FACT.yearSplit["2019"].numbersOnly} vs ${FACT.yearSplit["2019"].bestSimpleRule} (near-tied).`,
      bars: combinedBars(),
      rows: combinedRows(),
      showTargetMarker: true,
      tableNote:
        "Each method flagged the top 10% (320 flags). The pre-registered 20% bar applied to the pre-named numbers+text model and meant 76.8 false alarms or fewer, 20% fewer than the best simple rule's 96.",
    };
  }

  const split = FACT.yearSplit[period];
  const fewer = split.bestSimpleRule - split.numbersOnly;
  const pct = percentFewer(split.numbersOnly, split.bestSimpleRule);
  const otherPeriod = period === "2018" ? "2019" : "2018";
  const other = FACT.yearSplit[otherPeriod];
  const coverageNote =
    "Only the numbers-only model and the best simple rule are reported by year; the pre-registered bar and the filing-text variants apply to the combined test. Year figures are not added to the combined totals.";

  const bars: TestBar[] = [
    {
      id: "numbersOnly",
      label: FACT.methods.numbersOnly.chartLabel,
      tag: "Ours · shipped",
      role: "ours",
      falseAlarms: split.numbersOnly,
      note: `${fewer} fewer false alarms than the best simple rule (${formatPct(pct)} fewer)`,
      hatch: false,
    },
    {
      id: "bestSimpleRule",
      label: FACT.methods.bestSimpleRule.chartLabel,
      tag: "Baseline to beat",
      role: "baseline",
      falseAlarms: split.bestSimpleRule,
      note: "The baseline to beat",
      hatch: false,
    },
  ];

  const rows: TestRow[] = [
    {
      id: "numbersOnly",
      name: FACT.methods.numbersOnly.name,
      tag: "Ours · shipped",
      role: "ours",
      falseAlarms: split.numbersOnly,
      vsBestSimple: `${formatPct(pct)} fewer (${fewer} fewer)`,
      preRegisteredBar: "Based on the combined test only",
      note: period === "2018" ? "2018 drove most of the win." : "Near-tied with the best simple rule.",
    },
    {
      id: "bestSimpleRule",
      name: FACT.methods.bestSimpleRule.name,
      tag: "Baseline to beat",
      role: "baseline",
      falseAlarms: split.bestSimpleRule,
      vsBestSimple: "—",
      preRegisteredBar: "Based on the combined test only",
      note: "The baseline every other method is compared with.",
    },
  ];

  if (period === "2018") {
    return {
      period,
      periodLabel: "2018",
      headline: `Most of the win came from 2018: numbers-only produced ${split.numbersOnly} false alarms vs ${split.bestSimpleRule} for the best simple rule.`,
      deck: yearDeck,
      callout: `${fewer} fewer false alarms than the best simple rule (${split.numbersOnly} vs ${split.bestSimpleRule}) — ${formatPct(pct)} fewer.`,
      contextNote: `In 2019 the two methods were near-tied: ${other.numbersOnly} vs ${other.bestSimpleRule}. ${coverageNote}`,
      bars,
      rows,
      showTargetMarker: false,
      tableNote: coverageNote,
    };
  }

  return {
    period,
    periodLabel: "2019",
    headline: `In 2019, numbers-only and the best simple rule were near-tied: ${split.numbersOnly} vs ${split.bestSimpleRule} false alarms.`,
    deck: yearDeck,
    callout: `Near-tied: ${fewer} false alarms apart (${split.numbersOnly} vs ${split.bestSimpleRule}). ${formatPct(pct)} fewer than the best simple rule.`,
    contextNote: `In 2018 the gap was wide: ${other.numbersOnly} vs ${other.bestSimpleRule}. Most of the win came from 2018. ${coverageNote}`,
    bars,
    rows,
    showTargetMarker: false,
    tableNote: coverageNote,
  };
}

/** Plain-text chart summary for assistive technology (the visible table has the same values). */
export function chartSummary(view: TestView): string {
  const items = view.bars
    .map((bar) => `${bar.label}: ${bar.falseAlarms} false alarms`)
    .join("; ");
  return `${view.periodLabel}. Lower is better. ${items}.`;
}
