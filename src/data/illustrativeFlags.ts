/**
 * ILLUSTRATIVE records for the demo review queue.
 *
 * These 24 records are not real companies, not real filings, and not model
 * output. They exist only to show how the review queue works. The verified
 * evaluation produced 320 flags from 3,204 company-years, but row-level data
 * is not included in this demo, so every surface that shows these records
 * labels them "illustrative".
 *
 * Driver values are plausible numbers on illustrative display scales defined
 * in `src/lib/queue.ts`. They are not the evaluated model's coefficients.
 */

export type DriverId = "shareGrowth" | "netIssuance" | "sbc" | "cashBurn" | "dilutiveSec";

export interface IllustrativeFlag {
  id: string;
  rank: number;
  /** Year-end at which the illustrative flag was raised (for review the next year). */
  flagYear: 2018 | 2019;
  sector: string;
  sizeBand: "Micro-cap" | "Small-cap";
  /** Illustrative priority score, 0–100. Higher means review sooner. */
  score: number;
  drivers: Record<DriverId, number>;
  /** One illustrative sentence of context. Never a real company. */
  context: string;
}

export const RECORD_TYPE_LABEL = "Illustrative record (not a real company or model output)";

export const ILLUSTRATIVE_FLAGS: IllustrativeFlag[] = [
  {
    id: "ILL-01",
    rank: 1,
    flagYear: 2018,
    sector: "Biotech",
    sizeBand: "Micro-cap",
    score: 91,
    drivers: { shareGrowth: 34, netIssuance: 3.4, sbc: 9.8, cashBurn: 78, dilutiveSec: 16 },
    context: "A micro-cap biotech that funded research with new stock and stock-heavy pay.",
  },
  {
    id: "ILL-02",
    rank: 2,
    flagYear: 2019,
    sector: "Software",
    sizeBand: "Small-cap",
    score: 90,
    drivers: { shareGrowth: 30, netIssuance: 2.8, sbc: 10.8, cashBurn: 52, dilutiveSec: 21 },
    context: "A small-cap software firm whose stock pay is large next to its share count.",
  },
  {
    id: "ILL-03",
    rank: 3,
    flagYear: 2018,
    sector: "Med-tech",
    sizeBand: "Micro-cap",
    score: 88,
    drivers: { shareGrowth: 29, netIssuance: 6.6, sbc: 6.2, cashBurn: 71, dilutiveSec: 18 },
    context: "A micro-cap device maker that sold a large block of new shares during the year.",
  },
  {
    id: "ILL-04",
    rank: 4,
    flagYear: 2019,
    sector: "Industrials",
    sizeBand: "Micro-cap",
    score: 87,
    drivers: { shareGrowth: 26, netIssuance: 5.8, sbc: 6.5, cashBurn: 88, dilutiveSec: 14 },
    context: "A micro-cap manufacturer using cash quickly relative to the cash it holds.",
  },
  {
    id: "ILL-05",
    rank: 5,
    flagYear: 2018,
    sector: "Energy",
    sizeBand: "Small-cap",
    score: 85,
    drivers: { shareGrowth: 27, netIssuance: 4.2, sbc: 5.4, cashBurn: 64, dilutiveSec: 20 },
    context: "A small-cap energy company with a thick layer of options, warrants, and convertible debt.",
  },
  {
    id: "ILL-06",
    rank: 6,
    flagYear: 2019,
    sector: "Healthcare services",
    sizeBand: "Small-cap",
    score: 84,
    drivers: { shareGrowth: 31, netIssuance: 3.0, sbc: 8.2, cashBurn: 57, dilutiveSec: 17 },
    context: "A small-cap clinic operator whose share count grew quickly during the year.",
  },
  {
    id: "ILL-07",
    rank: 7,
    flagYear: 2018,
    sector: "Materials",
    sizeBand: "Micro-cap",
    score: 82,
    drivers: { shareGrowth: 28, netIssuance: 4.9, sbc: 5.8, cashBurn: 69, dilutiveSec: 15 },
    context: "A micro-cap materials company growing its share count while using cash.",
  },
  {
    id: "ILL-08",
    rank: 8,
    flagYear: 2019,
    sector: "Telecom",
    sizeBand: "Micro-cap",
    score: 80,
    drivers: { shareGrowth: 25, netIssuance: 5.9, sbc: 6.8, cashBurn: 55, dilutiveSec: 13 },
    context: "A micro-cap network operator that issued a large block of new shares.",
  },
  {
    id: "ILL-09",
    rank: 9,
    flagYear: 2018,
    sector: "Consumer",
    sizeBand: "Small-cap",
    score: 79,
    drivers: { shareGrowth: 22, netIssuance: 3.1, sbc: 7.9, cashBurn: 44, dilutiveSec: 11 },
    context: "A small-cap consumer brand that pays a large part of pay in stock.",
  },
  {
    id: "ILL-10",
    rank: 10,
    flagYear: 2019,
    sector: "Biotech",
    sizeBand: "Micro-cap",
    score: 78,
    drivers: { shareGrowth: 25, netIssuance: 2.2, sbc: 6.1, cashBurn: 58, dilutiveSec: 14 },
    context: "A micro-cap biotech whose share count rose again while it spent cash.",
  },
  {
    id: "ILL-11",
    rank: 11,
    flagYear: 2018,
    sector: "Software",
    sizeBand: "Micro-cap",
    score: 76,
    drivers: { shareGrowth: 21, netIssuance: 2.4, sbc: 5.9, cashBurn: 72, dilutiveSec: 12 },
    context: "A micro-cap software firm spending cash quickly with modest share growth.",
  },
  {
    id: "ILL-12",
    rank: 12,
    flagYear: 2019,
    sector: "Industrials",
    sizeBand: "Small-cap",
    score: 75,
    drivers: { shareGrowth: 22, netIssuance: 5.2, sbc: 5.6, cashBurn: 41, dilutiveSec: 9 },
    context: "A small-cap industrial firm that issued several million new shares.",
  },
  {
    id: "ILL-13",
    rank: 13,
    flagYear: 2018,
    sector: "Med-tech",
    sizeBand: "Micro-cap",
    score: 73,
    drivers: { shareGrowth: 20, netIssuance: 2.0, sbc: 5.2, cashBurn: 47, dilutiveSec: 16 },
    context: "A micro-cap device maker with a heavy overhang of options and converts.",
  },
  {
    id: "ILL-14",
    rank: 14,
    flagYear: 2019,
    sector: "Materials",
    sizeBand: "Small-cap",
    score: 71,
    drivers: { shareGrowth: 19, netIssuance: 1.8, sbc: 7.2, cashBurn: 36, dilutiveSec: 12 },
    context: "A small-cap chemicals firm with stock pay rising faster than its share count.",
  },
  {
    id: "ILL-15",
    rank: 15,
    flagYear: 2018,
    sector: "Energy",
    sizeBand: "Micro-cap",
    score: 69,
    drivers: { shareGrowth: 23, netIssuance: 3.5, sbc: 4.8, cashBurn: 49, dilutiveSec: 10 },
    context: "A micro-cap oil services firm whose share count grew with modest cash use.",
  },
  {
    id: "ILL-16",
    rank: 16,
    flagYear: 2019,
    sector: "Consumer",
    sizeBand: "Micro-cap",
    score: 67,
    drivers: { shareGrowth: 18, netIssuance: 2.6, sbc: 4.6, cashBurn: 63, dilutiveSec: 8 },
    context: "A micro-cap consumer firm with high cash use relative to cash on hand.",
  },
  {
    id: "ILL-17",
    rank: 17,
    flagYear: 2018,
    sector: "Telecom",
    sizeBand: "Small-cap",
    score: 65,
    drivers: { shareGrowth: 18, netIssuance: 4.4, sbc: 4.1, cashBurn: 33, dilutiveSec: 7 },
    context: "A small-cap telecom issuer with steady new share sales.",
  },
  {
    id: "ILL-18",
    rank: 18,
    flagYear: 2019,
    sector: "Biotech",
    sizeBand: "Micro-cap",
    score: 63,
    drivers: { shareGrowth: 19, netIssuance: 1.6, sbc: 4.0, cashBurn: 45, dilutiveSec: 7 },
    context: "A micro-cap biotech with moderate share growth and cash use.",
  },
  {
    id: "ILL-19",
    rank: 19,
    flagYear: 2018,
    sector: "Software",
    sizeBand: "Micro-cap",
    score: 61,
    drivers: { shareGrowth: 15, netIssuance: 1.2, sbc: 5.4, cashBurn: 31, dilutiveSec: 8 },
    context: "A micro-cap software firm with a moderate stock-pay load.",
  },
  {
    id: "ILL-20",
    rank: 20,
    flagYear: 2019,
    sector: "Energy",
    sizeBand: "Small-cap",
    score: 59,
    drivers: { shareGrowth: 15, netIssuance: 2.1, sbc: 3.8, cashBurn: 28, dilutiveSec: 11 },
    context: "A small-cap energy firm with a notable options and warrants overhang.",
  },
  {
    id: "ILL-21",
    rank: 21,
    flagYear: 2018,
    sector: "Healthcare services",
    sizeBand: "Micro-cap",
    score: 57,
    drivers: { shareGrowth: 16, netIssuance: 1.9, sbc: 3.6, cashBurn: 35, dilutiveSec: 6 },
    context: "A micro-cap healthcare operator with mild share growth.",
  },
  {
    id: "ILL-22",
    rank: 22,
    flagYear: 2019,
    sector: "Industrials",
    sizeBand: "Small-cap",
    score: 55,
    drivers: { shareGrowth: 12, netIssuance: 3.2, sbc: 3.1, cashBurn: 22, dilutiveSec: 6 },
    context: "A small-cap industrial firm with a small but steady share issuance.",
  },
  {
    id: "ILL-23",
    rank: 23,
    flagYear: 2018,
    sector: "Materials",
    sizeBand: "Micro-cap",
    score: 52,
    drivers: { shareGrowth: 12, netIssuance: 1.4, sbc: 2.8, cashBurn: 42, dilutiveSec: 5 },
    context: "A micro-cap materials firm using a moderate share of its cash.",
  },
  {
    id: "ILL-24",
    rank: 24,
    flagYear: 2019,
    sector: "Consumer",
    sizeBand: "Micro-cap",
    score: 48,
    drivers: { shareGrowth: 11, netIssuance: 1.1, sbc: 4.2, cashBurn: 24, dilutiveSec: 4 },
    context: "A micro-cap consumer firm with a modest stock-pay load.",
  },
];
