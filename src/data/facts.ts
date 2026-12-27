/**
 * Verified fact card for Dilution Watch.
 *
 * This module is the single source of truth for every verified number shown in
 * the product. UI, charts, tests, the README, and the Devpost packet must take
 * these values from here (or from a transparent arithmetic restatement in
 * `src/lib/results.ts`). Do not hard-code these numbers anywhere else.
 */

export type MethodId = "numbersOnly" | "numbersPlusText" | "textOnly" | "bestSimpleRule";

export interface MethodFact {
  id: MethodId;
  /** Full name used in tables and long copy. */
  name: string;
  /** Short name used in charts. */
  chartLabel: string;
  /** One-line role label. */
  roleLabel: string;
  falseAlarms: number;
  usesNumbers: boolean;
  usesFilingText: boolean;
  shipped: boolean;
  preNamed: boolean;
}

export const FACT = {
  product: "Dilution Watch",
  audience: "retail holders of small-cap stocks",
  dataset: {
    companyYears: 3204,
    period: "FY2018–FY2019",
    periodShort: "FY2018–19",
    years: [2018, 2019] as const,
    flagRule: "top 10%",
    flagRuleShare: 0.1,
    flags: 320,
  },
  /** False alarms in the combined held-out test, each method flagging 320 company-years. */
  methods: {
    numbersOnly: {
      id: "numbersOnly",
      name: "Numbers-only model",
      chartLabel: "Numbers-only",
      roleLabel: "Ours · shipped",
      falseAlarms: 70,
      usesNumbers: true,
      usesFilingText: false,
      shipped: true,
      preNamed: false,
    },
    numbersPlusText: {
      id: "numbersPlusText",
      name: "Pre-named numbers+text model",
      chartLabel: "Numbers + filing text",
      roleLabel: "Pre-named · cut",
      falseAlarms: 79,
      usesNumbers: true,
      usesFilingText: true,
      shipped: false,
      preNamed: true,
    },
    textOnly: {
      id: "textOnly",
      name: "Text-only model",
      chartLabel: "Filing text only",
      roleLabel: "Cut",
      falseAlarms: 92,
      usesNumbers: false,
      usesFilingText: true,
      shipped: false,
      preNamed: false,
    },
    bestSimpleRule: {
      id: "bestSimpleRule",
      name: "Best simple rule",
      chartLabel: "Best simple rule",
      roleLabel: "Baseline",
      falseAlarms: 96,
      usesNumbers: true,
      usesFilingText: false,
      shipped: false,
      preNamed: false,
    },
  } satisfies Record<MethodId, MethodFact>,
  /**
   * The pre-named numbers+text model was required to beat the best simple rule
   * by at least 20% fewer false alarms. 20% fewer than 96 = 76.8 or fewer.
   */
  preRegisteredBar: {
    requiredReductionVsBestSimpleRule: 0.2,
  },
  /**
   * Year split, as reported in the verified fact card. Only the numbers-only
   * model and the best simple rule are reported by year. These figures are
   * shown as reported and are NOT added to the combined totals.
   */
  yearSplit: {
    "2018": { numbersOnly: 42, bestSimpleRule: 59 },
    "2019": { numbersOnly: 36, bestSimpleRule: 38 },
  },
  /**
   * Adding filing text to numbers hurt versus numbers-only by 12.9% on the
   * false-alarm comparison used in the test: (79 - 70) / 70 = 12.857%.
   */
  textAblation: {
    relativeIncreaseVsNumbersOnly: (79 - 70) / 70,
  },
} as const;

/** Display order for comparison charts and tables: ours first, because lower is better. */
export const METHOD_ORDER: readonly MethodId[] = [
  "numbersOnly",
  "numbersPlusText",
  "textOnly",
  "bestSimpleRule",
];
