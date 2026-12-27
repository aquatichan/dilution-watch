import { describe, expect, it } from "vitest";
import { FACT } from "../data/facts";
import {
  chartSummary,
  combinedRows,
  formatPct,
  getTestView,
  HEADLINE_IMPROVEMENT_PCT,
  IMPROVEMENT_VS_SIMPLE,
  PRE_NAMED_IMPROVEMENT,
  PRE_REGISTERED_TARGET_ALARMS,
  TEXT_ONLY_IMPROVEMENT,
  TEXT_PENALTY_VS_NUMBERS_ONLY,
} from "./results";

describe("verified fact card", () => {
  it("holds the exact dataset and flag counts", () => {
    expect(FACT.dataset.companyYears).toBe(3204);
    expect(FACT.dataset.flags).toBe(320);
    expect(FACT.dataset.period).toBe("FY2018–FY2019");
    expect(Math.round(FACT.dataset.companyYears * FACT.dataset.flagRuleShare)).toBe(FACT.dataset.flags);
  });

  it("holds the exact false-alarm counts for all four methods", () => {
    expect(FACT.methods.numbersOnly.falseAlarms).toBe(70);
    expect(FACT.methods.numbersPlusText.falseAlarms).toBe(79);
    expect(FACT.methods.textOnly.falseAlarms).toBe(92);
    expect(FACT.methods.bestSimpleRule.falseAlarms).toBe(96);
  });

  it("holds the exact year split", () => {
    expect(FACT.yearSplit["2018"]).toEqual({ numbersOnly: 42, bestSimpleRule: 59 });
    expect(FACT.yearSplit["2019"]).toEqual({ numbersOnly: 36, bestSimpleRule: 38 });
  });
});

describe("derived arithmetic restatements", () => {
  it("computes 27.1% fewer false alarms for numbers-only versus the best simple rule", () => {
    expect(formatPct(IMPROVEMENT_VS_SIMPLE)).toBe("27.1%");
    expect(HEADLINE_IMPROVEMENT_PCT).toBe(27);
  });

  it("computes 17.7% fewer for the pre-named numbers+text model versus the best simple rule", () => {
    expect(formatPct(PRE_NAMED_IMPROVEMENT)).toBe("17.7%");
  });

  it("computes 4.2% fewer for text-only versus the best simple rule", () => {
    expect(formatPct(TEXT_ONLY_IMPROVEMENT)).toBe("4.2%");
  });

  it("computes 12.9% more false alarms when filing text is added to numbers-only", () => {
    expect(formatPct(TEXT_PENALTY_VS_NUMBERS_ONLY)).toBe("12.9%");
  });

  it("sets the pre-registered 20% bar at 76.8 false alarms, which the pre-named model missed", () => {
    expect(PRE_REGISTERED_TARGET_ALARMS).toBeCloseTo(76.8, 10);
    expect(FACT.methods.numbersPlusText.falseAlarms).toBeGreaterThan(PRE_REGISTERED_TARGET_ALARMS);
    expect(FACT.methods.numbersOnly.falseAlarms).toBeLessThanOrEqual(PRE_REGISTERED_TARGET_ALARMS);
  });
});

describe("combined test view", () => {
  it("lists methods ours-first because lower is better", () => {
    const rows = combinedRows();
    expect(rows.map((row) => row.id)).toEqual([
      "numbersOnly",
      "numbersPlusText",
      "textOnly",
      "bestSimpleRule",
    ]);
    expect(rows.map((row) => row.falseAlarms)).toEqual([70, 79, 92, 96]);
  });

  it("names the baseline and denominator in the headline and deck", () => {
    const view = getTestView("combined");
    expect(view.headline).toBe(
      "Numbers-only produced 70 false alarms vs 96 for the best simple rule — 27.1% fewer.",
    );
    expect(view.deck).toBe(
      "Lower is better. Each method flagged the top 10%: 320 flags from 3,204 company-years, FY2018–FY2019.",
    );
    expect(view.showTargetMarker).toBe(true);
  });

  it("discloses the missed pre-registered bar and the text penalty in table rows", () => {
    const rows = combinedRows();
    expect(rows[0].vsBestSimple).toBe("27.1% fewer (26 fewer)");
    expect(rows[1].vsBestSimple).toBe("17.7% fewer (17 fewer)");
    expect(rows[1].preRegisteredBar).toBe("Missed (needed 76.8 or fewer)");
    expect(rows[1].note).toContain("12.9% more false alarms than numbers-only");
    expect(rows[2].vsBestSimple).toBe("4.2% fewer (4 fewer)");
    expect(rows[3].vsBestSimple).toBe("—");
    expect(rows[0].preRegisteredBar).toBe(
      "Not a pre-registered pass (model selection disclosed)",
    );
  });

  it("gives every bar a plain-language note naming the baseline", () => {
    const bars = getTestView("combined").bars;
    expect(bars.map((bar) => bar.falseAlarms)).toEqual([70, 79, 92, 96]);
    expect(bars[0].note).toBe("27.1% fewer than the best simple rule");
    expect(bars[1].note).toBe(
      "17.7% fewer than the best simple rule — missed the 20% pre-registered bar",
    );
    expect(bars[2].note).toBe("4.2% fewer than the best simple rule");
    expect(bars[1].hatch).toBe(true);
    expect(bars[0].hatch).toBe(false);
  });

  it("mentions both years in the context note", () => {
    const view = getTestView("combined");
    expect(view.contextNote).toContain("2018 was 42 vs 59");
    expect(view.contextNote).toContain("2019 was 36 vs 38");
  });
});

describe("year views", () => {
  it("shows 2018 as 42 vs 59 and calls it most of the win", () => {
    const view = getTestView("2018");
    expect(view.periodLabel).toBe("2018");
    expect(view.headline).toBe(
      "Most of the win came from 2018: numbers-only produced 42 false alarms vs 59 for the best simple rule.",
    );
    expect(view.bars.map((bar) => bar.falseAlarms)).toEqual([42, 59]);
    expect(view.bars[0].note).toBe("17 fewer false alarms than the best simple rule (28.8% fewer)");
    expect(view.rows[0].vsBestSimple).toBe("28.8% fewer (17 fewer)");
    expect(view.callout).toContain("17 fewer false alarms");
    expect(view.contextNote).toContain("In 2019 the two methods were near-tied: 36 vs 38.");
    expect(view.contextNote).toContain("not added to the combined totals");
    expect(view.showTargetMarker).toBe(false);
  });

  it("shows 2019 as 36 vs 38 and calls it near-tied", () => {
    const view = getTestView("2019");
    expect(view.periodLabel).toBe("2019");
    expect(view.headline).toBe(
      "In 2019, numbers-only and the best simple rule were near-tied: 36 vs 38 false alarms.",
    );
    expect(view.bars.map((bar) => bar.falseAlarms)).toEqual([36, 38]);
    expect(view.bars[0].note).toBe("2 fewer false alarms than the best simple rule (5.3% fewer)");
    expect(view.rows[0].vsBestSimple).toBe("5.3% fewer (2 fewer)");
    expect(view.callout).toBe("Near-tied: 2 false alarms apart (36 vs 38). 5.3% fewer than the best simple rule.");
    expect(view.contextNote).toContain("In 2018 the gap was wide: 42 vs 59.");
    expect(view.showTargetMarker).toBe(false);
  });

  it("summarizes chart values for assistive technology", () => {
    const combined = chartSummary(getTestView("combined"));
    expect(combined).toContain("Numbers-only: 70 false alarms");
    expect(combined).toContain("Best simple rule: 96 false alarms");
    const y2019 = chartSummary(getTestView("2019"));
    expect(y2019).toBe("2019. Lower is better. Numbers-only: 36 false alarms; Best simple rule: 38 false alarms.");
  });
});
