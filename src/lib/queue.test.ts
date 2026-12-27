import { describe, expect, it } from "vitest";
import { ILLUSTRATIVE_FLAGS, RECORD_TYPE_LABEL, type IllustrativeFlag } from "../data/illustrativeFlags";
import {
  CSV_HEADER,
  DEFAULT_FILTERS,
  DRIVERS,
  DRIVER_ORDER,
  activeFilterCount,
  explainFlag,
  filterFlags,
  flagsToCsv,
  parseQueueQuery,
  rankedDrivers,
  reviewCsvFilename,
  sanitizeStatuses,
  selectFlags,
  sortFlags,
  statusOf,
  summarizeStatus,
  tierForScore,
  toggleStatus,
  topDriverOf,
  verifiedQueueSummary,
  type StatusMap,
} from "./queue";

const ALL_OPEN: StatusMap = {};

describe("illustrative fixture integrity", () => {
  it("contains 24 unique illustrative records ranked 1 to 24 with non-increasing scores", () => {
    expect(ILLUSTRATIVE_FLAGS).toHaveLength(24);
    expect(new Set(ILLUSTRATIVE_FLAGS.map((flag) => flag.id)).size).toBe(24);
    expect(ILLUSTRATIVE_FLAGS.map((flag) => flag.rank)).toEqual(
      Array.from({ length: 24 }, (_, index) => index + 1),
    );
    for (let i = 1; i < ILLUSTRATIVE_FLAGS.length; i += 1) {
      expect(ILLUSTRATIVE_FLAGS[i].score).toBeLessThanOrEqual(ILLUSTRATIVE_FLAGS[i - 1].score);
    }
  });

  it("has 12 records per flag year and 8 per priority tier", () => {
    const years = ILLUSTRATIVE_FLAGS.reduce<Record<number, number>>((acc, flag) => {
      acc[flag.flagYear] = (acc[flag.flagYear] ?? 0) + 1;
      return acc;
    }, {});
    expect(years).toEqual({ 2018: 12, 2019: 12 });

    const tiers = ILLUSTRATIVE_FLAGS.reduce<Record<string, number>>((acc, flag) => {
      const tier = tierForScore(flag.score);
      acc[tier] = (acc[tier] ?? 0) + 1;
      return acc;
    }, {});
    expect(tiers).toEqual({ high: 8, medium: 8, low: 8 });
  });

  it("distributes top drivers across all five categories", () => {
    const counts: Record<string, number> = {};
    for (const flag of ILLUSTRATIVE_FLAGS) {
      const driver = topDriverOf(flag);
      counts[driver] = (counts[driver] ?? 0) + 1;
    }
    expect(counts).toEqual({
      shareGrowth: 7,
      netIssuance: 5,
      sbc: 5,
      cashBurn: 4,
      dilutiveSec: 3,
    });
  });

  it("assigns the designed top driver to every record", () => {
    const expected: Record<string, string> = {
      "ILL-01": "shareGrowth",
      "ILL-02": "sbc",
      "ILL-03": "netIssuance",
      "ILL-04": "cashBurn",
      "ILL-05": "dilutiveSec",
      "ILL-06": "shareGrowth",
      "ILL-07": "shareGrowth",
      "ILL-08": "netIssuance",
      "ILL-09": "sbc",
      "ILL-10": "shareGrowth",
      "ILL-11": "cashBurn",
      "ILL-12": "netIssuance",
      "ILL-13": "dilutiveSec",
      "ILL-14": "sbc",
      "ILL-15": "shareGrowth",
      "ILL-16": "cashBurn",
      "ILL-17": "netIssuance",
      "ILL-18": "shareGrowth",
      "ILL-19": "sbc",
      "ILL-20": "dilutiveSec",
      "ILL-21": "shareGrowth",
      "ILL-22": "netIssuance",
      "ILL-23": "cashBurn",
      "ILL-24": "sbc",
    };
    for (const flag of ILLUSTRATIVE_FLAGS) {
      expect(topDriverOf(flag), flag.id).toBe(expected[flag.id]);
    }
  });

  it("ranks drivers by pressure, highest first", () => {
    const ranked = rankedDrivers(ILLUSTRATIVE_FLAGS[0]);
    expect(ranked[0].driver).toBe("shareGrowth");
    expect(ranked[0].pressure).toBe(85);
    expect(ranked[1].driver).toBe("sbc");
    expect(ranked[1].pressure).toBe(81.7);
    expect(ranked[4].driver).toBe("netIssuance");
  });

  it("keeps every driver display value inside its illustrative scale", () => {
    for (const flag of ILLUSTRATIVE_FLAGS) {
      for (const driver of DRIVER_ORDER) {
        expect(flag.drivers[driver], `${flag.id} ${driver}`).toBeGreaterThan(0);
        expect(flag.drivers[driver], `${flag.id} ${driver}`).toBeLessThanOrEqual(DRIVERS[driver].scaleMax);
      }
    }
  });
});

describe("tiers and explanations", () => {
  it("maps scores to tiers at exact boundaries", () => {
    expect(tierForScore(80)).toBe("high");
    expect(tierForScore(79)).toBe("medium");
    expect(tierForScore(66)).toBe("medium");
    expect(tierForScore(65)).toBe("low");
  });

  it("explains the top two drivers of ILL-01 in plain words", () => {
    const explained = explainFlag(ILLUSTRATIVE_FLAGS[0]);
    expect(explained.topDriver).toBe("shareGrowth");
    expect(explained.secondDriver).toBe("sbc");
    expect(explained.topLine).toBe("Share count growth: +34% year over year");
    expect(explained.secondLine).toBe("Stock-based compensation: 9.8% of shares outstanding");
    expect(explained.driverLine).toBe(
      "Top drivers: share count growth (+34% year over year) and stock-based compensation (9.8% of shares outstanding).",
    );
    expect(explained.meaningLine).toContain("each existing share owns a smaller piece of the business");
  });
});

describe("filtering", () => {
  it("filters by flag year", () => {
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, year: "2018" }, ALL_OPEN)).toHaveLength(12);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, year: "2019" }, ALL_OPEN)).toHaveLength(12);
  });

  it("filters by priority tier", () => {
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, tier: "high" }, ALL_OPEN)).toHaveLength(8);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, tier: "medium" }, ALL_OPEN)).toHaveLength(8);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, tier: "low" }, ALL_OPEN)).toHaveLength(8);
  });

  it("filters by top driver", () => {
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, driver: "shareGrowth" }, ALL_OPEN)).toHaveLength(7);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, driver: "sbc" }, ALL_OPEN)).toHaveLength(5);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, driver: "netIssuance" }, ALL_OPEN)).toHaveLength(5);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, driver: "cashBurn" }, ALL_OPEN)).toHaveLength(4);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, driver: "dilutiveSec" }, ALL_OPEN)).toHaveLength(3);
  });

  it("combines filters with exact counts", () => {
    const ids = (filters: Partial<typeof DEFAULT_FILTERS>, statuses: StatusMap = ALL_OPEN) =>
      filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, ...filters }, statuses).map((flag) => flag.id);

    expect(ids({ year: "2018", tier: "high" })).toEqual(["ILL-01", "ILL-03", "ILL-05", "ILL-07"]);
    expect(ids({ year: "2019", tier: "high" })).toEqual(["ILL-02", "ILL-04", "ILL-06", "ILL-08"]);
    expect(ids({ tier: "low", driver: "shareGrowth" })).toEqual(["ILL-18", "ILL-21"]);
    expect(ids({ year: "2018", tier: "low", driver: "sbc" })).toEqual(["ILL-19"]);
    expect(ids({ tier: "high", driver: "cashBurn" })).toEqual(["ILL-04"]);
  });

  it("returns an empty list for filter combinations with no matches", () => {
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, year: "2018", tier: "high", driver: "sbc" }, ALL_OPEN)).toEqual([]);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, year: "2019", tier: "low", driver: "cashBurn" }, ALL_OPEN)).toEqual([]);
  });

  it("filters by review status", () => {
    const statuses: StatusMap = { "ILL-01": "reviewed", "ILL-02": "deprioritized" };
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, status: "open" }, statuses)).toHaveLength(22);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, status: "reviewed" }, statuses).map((f) => f.id)).toEqual(["ILL-01"]);
    expect(filterFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, status: "deprioritized" }, statuses).map((f) => f.id)).toEqual(["ILL-02"]);
  });

  it("counts active filters", () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
    expect(activeFilterCount({ year: "2018", tier: "high", status: "all", driver: "all" })).toBe(2);
  });
});

describe("sorting", () => {
  const reversed = [...ILLUSTRATIVE_FLAGS].reverse();

  it("sorts by rank", () => {
    expect(sortFlags(reversed, "rank").map((flag) => flag.id)[0]).toBe("ILL-01");
    expect(sortFlags(reversed, "rank").map((flag) => flag.id)[23]).toBe("ILL-24");
  });

  it("sorts by priority tier, then score descending", () => {
    const sorted = sortFlags(reversed, "tier");
    expect(sorted.slice(0, 8).map((flag) => flag.id)).toEqual([
      "ILL-01", "ILL-02", "ILL-03", "ILL-04", "ILL-05", "ILL-06", "ILL-07", "ILL-08",
    ]);
    expect(sorted.slice(8, 16).every((flag) => tierForScore(flag.score) === "medium")).toBe(true);
    expect(sorted.slice(16).every((flag) => tierForScore(flag.score) === "low")).toBe(true);
  });

  it("sorts by top driver label, then score descending", () => {
    const sorted = sortFlags(reversed, "driver");
    expect(topDriverOf(sorted[0])).toBe("netIssuance");
    expect(sorted[0].id).toBe("ILL-03");
    expect(topDriverOf(sorted[23])).toBe("sbc");
  });

  it("sorts by flag year, 2018 first, then rank", () => {
    const sorted = sortFlags(reversed, "year");
    expect(sorted.slice(0, 12).every((flag) => flag.flagYear === 2018)).toBe(true);
    expect(sorted.slice(0, 12).map((flag) => flag.id)).toEqual([
      "ILL-01", "ILL-03", "ILL-05", "ILL-07", "ILL-09", "ILL-11", "ILL-13", "ILL-15", "ILL-17", "ILL-19", "ILL-21", "ILL-23",
    ]);
    expect(sorted.slice(12).every((flag) => flag.flagYear === 2019)).toBe(true);
  });

  it("selects, filters, and sorts together", () => {
    const selected = selectFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, year: "2018", tier: "high" }, ALL_OPEN, "tier");
    expect(selected.map((flag) => flag.id)).toEqual(["ILL-01", "ILL-03", "ILL-05", "ILL-07"]);
  });
});

describe("review status state machine", () => {
  it("toggles reviewed on and off", () => {
    const once = toggleStatus(ALL_OPEN, "ILL-01", "reviewed");
    expect(once).toEqual({ "ILL-01": "reviewed" });
    expect(statusOf(once, "ILL-01")).toBe("reviewed");
    const twice = toggleStatus(once, "ILL-01", "reviewed");
    expect(twice).toEqual({});
    expect(statusOf(twice, "ILL-01")).toBe("open");
  });

  it("switches directly between reviewed and deprioritized", () => {
    const reviewed = toggleStatus(ALL_OPEN, "ILL-01", "reviewed");
    const deprioritized = toggleStatus(reviewed, "ILL-01", "deprioritized");
    expect(deprioritized).toEqual({ "ILL-01": "deprioritized" });
  });

  it("does not mutate the previous map", () => {
    const before: StatusMap = { "ILL-01": "reviewed" };
    const after = toggleStatus(before, "ILL-02", "deprioritized");
    expect(before).toEqual({ "ILL-01": "reviewed" });
    expect(after).toEqual({ "ILL-01": "reviewed", "ILL-02": "deprioritized" });
  });

  it("summarizes progress counts", () => {
    const statuses: StatusMap = { "ILL-01": "reviewed", "ILL-02": "reviewed", "ILL-03": "deprioritized" };
    expect(summarizeStatus(ILLUSTRATIVE_FLAGS, statuses)).toEqual({
      total: 24,
      reviewed: 2,
      deprioritized: 1,
      open: 21,
      marked: 3,
    });
  });

  it("sanitizes stored data", () => {
    expect(sanitizeStatuses({ "ILL-01": "reviewed", "ILL-02": "bogus", "NOPE": "reviewed", "ILL-03": "deprioritized" })).toEqual({
      "ILL-01": "reviewed",
      "ILL-03": "deprioritized",
    });
    expect(sanitizeStatuses(null)).toEqual({});
    expect(sanitizeStatuses("nope")).toEqual({});
    expect(sanitizeStatuses([1, 2])).toEqual({});
  });
});

describe("URL query parsing", () => {
  it("parses valid values", () => {
    const parsed = parseQueueQuery(
      new URLSearchParams("year=2018&tier=high&status=reviewed&driver=sbc&sort=driver&flag=ILL-03"),
    );
    expect(parsed.filters).toEqual({ year: "2018", tier: "high", status: "reviewed", driver: "sbc" });
    expect(parsed.sort).toBe("driver");
    expect(parsed.flagId).toBe("ILL-03");
  });

  it("falls back to defaults for unknown values", () => {
    const parsed = parseQueueQuery(new URLSearchParams("year=1999&tier=urgent&status=maybe&driver=vibes&sort=random&flag=REAL-1"));
    expect(parsed.filters).toEqual(DEFAULT_FILTERS);
    expect(parsed.sort).toBe("rank");
    expect(parsed.flagId).toBeNull();
  });

  it("handles empty params", () => {
    expect(parseQueueQuery(new URLSearchParams())).toEqual({
      filters: DEFAULT_FILTERS,
      sort: "rank",
      flagId: null,
    });
  });
});

describe("CSV export", () => {
  it("uses the expected header and one row per exported record", () => {
    const csv = flagsToCsv(ILLUSTRATIVE_FLAGS, ALL_OPEN, "2026-12-26T22:00:00.000Z");
    const lines = csv.replace(/^\uFEFF/, "").trimEnd().split("\n");
    expect(lines[0]).toBe(CSV_HEADER.join(","));
    expect(lines).toHaveLength(25);
    expect(CSV_HEADER).toContain("source_note");
    expect(CSV_HEADER).toContain("record_type");
  });

  it("keeps the illustrative label and the verified source note on every row", () => {
    const statuses: StatusMap = { "ILL-01": "reviewed" };
    const flags = selectFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, year: "2018", tier: "high" }, statuses, "rank");
    const csv = flagsToCsv(flags, statuses, "2026-12-26T22:00:00.000Z");
    const lines = csv.replace(/^\uFEFF/, "").trimEnd().split("\n");
    expect(lines).toHaveLength(5);
    expect(lines[1]).toContain(RECORD_TYPE_LABEL);
    expect(lines[1]).toContain("Reviewed");
    expect(lines[2]).toContain("Needs review");
    for (const line of lines.slice(1)) {
      expect(line).toContain(RECORD_TYPE_LABEL);
      expect(line).toContain("320 flags from 3,204 company-years (FY2018–FY2019)");
      expect(line).toContain("70 false alarms versus 96 for the best simple rule");
    }
  });

  it("exports only the rows it is given, in the given order", () => {
    const flags = selectFlags(ILLUSTRATIVE_FLAGS, { ...DEFAULT_FILTERS, tier: "high", driver: "cashBurn" }, ALL_OPEN, "rank");
    const csv = flagsToCsv(flags, ALL_OPEN, "2026-12-26T22:00:00.000Z");
    const lines = csv.replace(/^\uFEFF/, "").trimEnd().split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[1].startsWith("4,ILL-04,")).toBe(true);
    expect(lines[1]).toContain("Micro-cap Industrials (illustrative profile)");
    expect(lines[1]).toContain("Operating cash burn");
  });

  it("quotes and escapes cells that contain commas or quotes", () => {
    const tricky: IllustrativeFlag = {
      ...ILLUSTRATIVE_FLAGS[0],
      sector: 'Software, "Cloud"',
    };
    const csv = flagsToCsv([tricky], ALL_OPEN, "2026-12-26T22:00:00.000Z");
    expect(csv).toContain('"Micro-cap Software, ""Cloud"" (illustrative profile)"');
  });

  it("returns only the header for an empty list", () => {
    const csv = flagsToCsv([], ALL_OPEN, "2026-12-26T22:00:00.000Z");
    expect(csv.replace(/^\uFEFF/, "").trimEnd().split("\n")).toHaveLength(1);
  });

  it("builds a dated illustrative filename", () => {
    expect(reviewCsvFilename(new Date(2026, 11, 26))).toBe("dilution-watch-illustrative-review-list-20261226.csv");
  });
});

describe("verified queue summary", () => {
  it("states the flags, denominator, our result, and the baseline", () => {
    expect(verifiedQueueSummary()).toBe(
      "320 flags from 3,204 company-years (FY2018–FY2019); numbers-only produced 70 false alarms versus 96 for the best simple rule.",
    );
  });
});
