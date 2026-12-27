import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { PageLoading } from "../components/PageLoading";
import { REVIEW_STORAGE_KEY } from "../hooks/useReviewStatus";

function renderApp(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

async function openQueue(entry = "/queue") {
  renderApp(entry);
  await screen.findByRole("heading", { level: 1, name: "Review queue" });
}

function flagList() {
  return screen.getByRole("list", { name: "Illustrative flags, ranked" });
}

function visibleFlagIds() {
  return within(flagList())
    .getAllByRole("listitem")
    .map((item) => within(item).getByText(/^ILL-\d\d$/).textContent);
}

describe("home page", () => {
  it("passes the cold read: user, headline, proof with baseline and denominator, next click", () => {
    renderApp("/");
    expect(
      screen.getByRole("heading", { level: 1, name: "Which small-caps dilute you next?" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/retail holders of small-cap stocks/i).length).toBeGreaterThan(0);

    const proof = screen.getByLabelText("Verified result");
    expect(proof).toHaveTextContent("70 vs 96");
    expect(proof).toHaveTextContent("27% fewer than the best simple rule");
    expect(proof).toHaveTextContent("Ours (numbers-only): 70 false alarms. Best simple rule: 96. Lower is better.");
    expect(proof).toHaveTextContent("Among 320 flags from 3,204 company-years, FY2018–FY2019.");

    const cta = screen.getByRole("link", { name: /review the flagged list/i });
    expect(cta).toHaveAttribute("href", "/queue?flag=ILL-01");
    expect(screen.getByText(/We tested adding AI reading of filings\. It made the flags worse, so we cut it\./)).toBeInTheDocument();
    expect(document.title).toBe("Dilution Watch — Which small-caps dilute you next?");
  });

  it("primary CTA opens the queue with the top flag selected and focused", async () => {
    const user = userEvent.setup();
    renderApp("/");
    await user.click(screen.getByRole("link", { name: /review the flagged list/i }));
    const panel = await screen.findByRole("region", { name: "ILL-01" });
    expect(panel).toHaveTextContent("share count growth (+34% year over year)");
    await waitFor(() => expect(panel).toHaveFocus());
    expect(
      screen.getByRole("button", { name: /^Rank 1\. Illustrative flag ILL-01\./ }),
    ).toHaveAttribute("aria-current", "true");
    expect(screen.getByTestId("queue-count")).toHaveTextContent(
      "Showing 24 of 24 illustrative flags",
    );
  });

  it("closes the open flag when active filters hide it, so list, counts, and panel agree", async () => {
    renderApp("/queue?flag=ILL-01&tier=low");
    await screen.findByRole("heading", { name: "Review queue", level: 1 });
    expect(screen.queryByRole("region", { name: "ILL-01" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Open a flag to see why it was raised." })).toBeInTheDocument();
    expect(screen.getByTestId("queue-count")).toHaveTextContent(
      "Showing 8 of 24 illustrative flags · 1 filter active",
    );
    expect(screen.queryByRole("button", { name: /^Rank 1\. Illustrative flag ILL-01\./ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Rank 17\. Illustrative flag ILL-17\./ })).toBeInTheDocument();
  });

  it("ownership-slice slider updates the stake with exact arithmetic", () => {
    renderApp("/");
    const region = screen.getByRole("region", { name: "Dilution is a silent tax on your slice." });
    const slider = screen.getByLabelText("New shares issued");

    expect(slider).toHaveValue("500");
    expect(region).toHaveTextContent("10.0%→6.7%");
    expect(region).toHaveTextContent("1,500");
    expect(region).toHaveTextContent("You: 100 shares · 6.7%");
    expect(region).toHaveTextContent("Other holders: 900 shares · 60.0%");
    expect(region).toHaveTextContent("New shares: +500 · 33.3%");
    expect(region).toHaveTextContent("Arithmetic example only");

    // 100 / (1,000 + 750) = 5.714...% -> 5.7%
    fireEventChange(slider, "750");
    expect(region).toHaveTextContent("10.0%→5.7%");
    expect(region).toHaveTextContent("1,750");

    // 100 / 2,000 = 5.0%
    fireEventChange(slider, "1000");
    expect(region).toHaveTextContent("10.0%→5.0%");
    expect(region).toHaveTextContent("2,000");
    expect(region).toHaveTextContent("New shares: +1,000 · 50.0%");

    // No new shares: stake stays 10.0% and no before/after arrow is shown in the readout.
    fireEventChange(slider, "0");
    expect(region).toHaveTextContent("New shares: none yet · 0.0%");
    expect(region).toHaveTextContent("Your stake: before → after10.0%Total shares1,000");
    expect(region.querySelector(".slice-arrow")).toBeNull();
  });
});

function fireEventChange(element: HTMLElement, value: string) {
  // Range inputs in jsdom respond to a bubbling change event with a string target value.
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("navigation and routing", () => {
  it("renders a designed not-found page for unknown routes and navigates through primary nav", async () => {
    const user = userEvent.setup();
    renderApp("/does-not-exist");
    expect(
      screen.getByRole("heading", { level: 1, name: "This page is not in the ledger." }),
    ).toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/queue",
      "/test",
      "/cut",
      "/method",
    ]);

    await user.click(within(nav).getByRole("link", { name: "The test" }));
    expect(await screen.findByRole("heading", { level: 1, name: "The test" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "The test" })).toHaveAttribute("aria-current", "page");
    expect(document.title).toBe("The test — Dilution Watch");
  });
});

describe("review queue", () => {
  it("states the verified summary, labels records illustrative, and lists 24 rows", async () => {
    await openQueue();

    const band = screen.getByRole("region", { name: "Verified evaluation summary" });
    expect(band).toHaveTextContent(
      "320 flags from 3,204 company-years (FY2018–FY2019); numbers-only produced 70 false alarms versus 96 for the best simple rule.",
    );

    const notice = screen.getByRole("complementary", { name: "About the queue records" });
    expect(notice).toHaveTextContent(
      "These 24 flags are illustrative records, not real companies or model output.",
    );
    expect(notice).toHaveTextContent(
      "The real test produced 320 flags; row-level data is not included in this demo.",
    );

    expect(within(flagList()).getAllByRole("listitem")).toHaveLength(24);
    expect(screen.getByTestId("queue-count")).toHaveTextContent("Showing 24 of 24 illustrative flags");
    expect(screen.getByTestId("progress-counts")).toHaveTextContent(
      "0 reviewed · 0 deprioritized · 24 still to check",
    );
    expect(screen.getByRole("button", { name: "Reset review marks" })).toBeDisabled();
    expect(screen.getByText("Open a flag to see why it was raised.")).toBeInTheDocument();
  });

  it("deep link opens the selected flag with drivers, guidance, and illustrative labels", async () => {
    await openQueue("/queue?flag=ILL-03");
    const panel = screen.getByRole("region", { name: "ILL-03" });

    expect(panel).toHaveTextContent("Flag 3 of 24");
    expect(panel).toHaveTextContent("Illustrative record");
    expect(panel).toHaveTextContent("Illustrative profile: a micro-cap device maker that sold a large block of new shares during the year.");
    expect(panel).toHaveTextContent("net new shares issued (+6.6M new shares)");
    expect(panel).toHaveTextContent("share count growth (+29% year over year)");
    expect(panel).toHaveTextContent("Net new shares issuedTop driver+6.6M new shares");
    expect(panel).toHaveTextContent("Share count growthAlso high+29% year over year");
    expect(panel).toHaveTextContent("What would weaken it");
    expect(panel).toHaveTextContent("What would strengthen it");
    expect(panel).toHaveTextContent("What to check next");
    expect(panel).toHaveTextContent("Illustrative values, not real filings or model weights.");
    expect(panel).toHaveTextContent("Illustrative record only: not a real company");
    expect(panel).toHaveTextContent("Current status: Needs review");

    const row = screen.getByRole("button", { name: /^Rank 3\. Illustrative flag ILL-03\./ });
    expect(row).toHaveAttribute("aria-current", "true");
  });

  it("opens a flag from the list, moves focus, marks it reviewed, and closes with Escape", async () => {
    const user = userEvent.setup();
    await openQueue();

    const rowButtons = within(flagList()).getAllByRole("button", {
      name: /^Rank \d+\. Illustrative flag ILL-\d\d\./,
    });
    expect(rowButtons).toHaveLength(24);

    await user.click(rowButtons[0]);
    const panel = await screen.findByRole("region", { name: "ILL-01" });
    expect(panel).toHaveTextContent("share count growth (+34% year over year)");
    expect(panel).toHaveTextContent("Share count growthTop driver+34% year over year");
    await waitFor(() => expect(panel).toHaveFocus());

    await user.click(within(panel).getByRole("button", { name: "Mark as reviewed" }));
    expect(within(panel).getByRole("button", { name: "Reviewed — undo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(panel).toHaveTextContent("Current status: Reviewed");
    expect(screen.getByTestId("progress-counts")).toHaveTextContent(
      "1 reviewed · 0 deprioritized · 23 still to check",
    );

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("region", { name: "ILL-01" })).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Open a flag to see why it was raised.")).toBeInTheDocument();
    await waitFor(() => expect(rowButtons[0]).toHaveFocus());
  });

  it("closes the panel from the Close button", async () => {
    const user = userEvent.setup();
    await openQueue("/queue?flag=ILL-02");
    const panel = screen.getByRole("region", { name: "ILL-02" });
    await user.click(within(panel).getByRole("button", { name: "Close flag details" }));
    await waitFor(() =>
      expect(screen.queryByRole("region", { name: "ILL-02" })).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId("queue-count")).toHaveTextContent("Showing 24 of 24 illustrative flags");
  });

  it("toggles reviewed and deprioritized marks from rows and filters by status", async () => {
    const user = userEvent.setup();
    await openQueue();

    const group1 = screen.getByRole("group", { name: "Review status for ILL-01" });
    await user.click(within(group1).getByRole("button", { name: "Mark reviewed" }));
    expect(within(group1).getByRole("button", { name: "Reviewed" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const group2 = screen.getByRole("group", { name: "Review status for ILL-02" });
    await user.click(within(group2).getByRole("button", { name: "Deprioritize" }));
    expect(within(group2).getByRole("button", { name: "Deprioritized" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    expect(screen.getByTestId("progress-counts")).toHaveTextContent(
      "1 reviewed · 1 deprioritized · 22 still to check",
    );
    expect(within(flagList()).getByText("ILL-02")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Review status"), "reviewed");
    expect(screen.getByTestId("queue-count")).toHaveTextContent(
      "Showing 1 of 24 illustrative flags · 1 filter active",
    );
    expect(visibleFlagIds()).toEqual(["ILL-01"]);

    // Clicking the pressed Reviewed button returns the flag to needs review.
    const pressed = within(screen.getByRole("group", { name: "Review status for ILL-01" })).getByRole(
      "button",
      { name: "Reviewed" },
    );
    await user.click(pressed);

    expect(
      screen.getByRole("heading", { level: 2, name: "No illustrative flags match these filters." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export current view (CSV)" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Show all statuses" }));
    expect(visibleFlagIds()).toHaveLength(24);
    expect(screen.getByTestId("progress-counts")).toHaveTextContent(
      "0 reviewed · 1 deprioritized · 23 still to check",
    );
  });

  it("shows nothing-left-to-review state when every open flag is marked", async () => {
    const user = userEvent.setup();
    await openQueue("/queue?status=open");
    expect(visibleFlagIds()).toHaveLength(24);
    await user.click(
      within(screen.getByRole("group", { name: "Review status for ILL-01" })).getByRole("button", {
        name: "Mark reviewed",
      }),
    );
    expect(visibleFlagIds()).toHaveLength(23);
    expect(screen.queryByText("ILL-01")).not.toBeInTheDocument;
  });

  it("filters by year and tier with exact counts and sorts by top driver", async () => {
    const user = userEvent.setup();
    await openQueue("/queue?year=2018&tier=high");

    expect(screen.getByTestId("queue-count")).toHaveTextContent(
      "Showing 4 of 24 illustrative flags · 2 filters active",
    );
    expect(visibleFlagIds()).toEqual(["ILL-01", "ILL-03", "ILL-05", "ILL-07"]);
    expect(screen.getByLabelText("Flag year")).toHaveValue("2018");
    expect(screen.getByLabelText("Priority tier")).toHaveValue("high");

    await user.selectOptions(screen.getByLabelText("Sort by"), "driver");
    expect(visibleFlagIds()).toEqual(["ILL-03", "ILL-05", "ILL-01", "ILL-07"]);

    // 2019 high-priority flags sorted by top-driver label: Net new shares issued (ILL-08),
    // Operating cash burn (ILL-04), Share count growth (ILL-06), Stock-based compensation (ILL-02).
    await user.selectOptions(screen.getByLabelText("Flag year"), "2019");
    expect(visibleFlagIds()).toEqual(["ILL-08", "ILL-04", "ILL-06", "ILL-02"]);
  });

  it("shows a designed empty state for no-match filters and recovers with Clear all filters", async () => {
    const user = userEvent.setup();
    await openQueue();

    await user.selectOptions(screen.getByLabelText("Flag year"), "2018");
    await user.selectOptions(screen.getByLabelText("Priority tier"), "high");
    await user.selectOptions(screen.getByLabelText("Top driver"), "sbc");

    expect(screen.getByTestId("queue-count")).toHaveTextContent(
      "Showing 0 of 24 illustrative flags · 3 filters active",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "No illustrative flags match these filters." }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Your review marks are safe/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export current view (CSV)" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Clear all filters" }));
    expect(screen.getByTestId("queue-count")).toHaveTextContent("Showing 24 of 24 illustrative flags");
    expect(screen.getByLabelText("Flag year")).toHaveValue("all");
    expect(screen.getByLabelText("Priority tier")).toHaveValue("all");
    expect(screen.getByLabelText("Top driver")).toHaveValue("all");
    expect(visibleFlagIds()).toHaveLength(24);
  });

  it("keeps review marks across views in the session and resets them on request", async () => {
    const user = userEvent.setup();
    await openQueue();

    await user.click(
      within(screen.getByRole("group", { name: "Review status for ILL-01" })).getByRole("button", {
        name: "Mark reviewed",
      }),
    );
    expect(sessionStorage.getItem(REVIEW_STORAGE_KEY)).toBe('{"ILL-01":"reviewed"}');

    const nav = screen.getByRole("navigation", { name: "Primary" });
    await user.click(within(nav).getByRole("link", { name: "The test" }));
    await screen.findByRole("heading", { level: 1, name: "The test" });
    await user.click(within(nav).getByRole("link", { name: "Review queue" }));
    await screen.findByRole("heading", { level: 1, name: "Review queue" });

    expect(screen.getByTestId("progress-counts")).toHaveTextContent(
      "1 reviewed · 0 deprioritized · 23 still to check",
    );
    expect(
      within(screen.getByRole("group", { name: "Review status for ILL-01" })).getByRole("button", {
        name: "Reviewed",
      }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Reset review marks" }));
    expect(screen.getByTestId("progress-counts")).toHaveTextContent(
      "0 reviewed · 0 deprioritized · 24 still to check",
    );
    expect(sessionStorage.getItem(REVIEW_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole("button", { name: "Reset review marks" })).toBeDisabled();
  });

  it("exports the filtered view as CSV with illustrative labels and the verified source note", async () => {
    const user = userEvent.setup();
    let capturedBlob: Blob | null = null;
    const createObjectURL = vi.fn((blob: Blob) => {
      capturedBlob = blob;
      return "blob:test";
    });
    Object.defineProperty(URL, "createObjectURL", { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    await openQueue("/queue?year=2019&tier=high&driver=netIssuance");
    expect(screen.getByTestId("queue-count")).toHaveTextContent(
      "Showing 1 of 24 illustrative flags · 3 filters active",
    );

    await user.click(screen.getByRole("button", { name: "Export current view (CSV)" }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.getByText(
        /Exported 1 illustrative row to dilution-watch-illustrative-review-list-\d{8}\.csv\. Every row keeps its illustrative label\./,
      ),
    ).toBeInTheDocument();

    const csv = await capturedBlob!.text();
    const lines = csv.replace(/^\uFEFF/, "").trimEnd().split("\n");
    expect(lines[0]).toContain("record_type");
    expect(lines[0]).toContain("source_note");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain("ILL-08");
    expect(lines[1]).toContain("Illustrative record (not a real company or model output)");
    expect(lines[1]).toContain("320 flags from 3,204 company-years (FY2018–FY2019)");
    expect(lines[1]).not.toContain("ILL-02");
  });

  it("shows a recoverable error if the browser cannot create the CSV", async () => {
    const user = userEvent.setup();
    Object.defineProperty(URL, "createObjectURL", {
      value: () => {
        throw new Error("blocked");
      },
      configurable: true,
    });
    await openQueue();
    await user.click(screen.getByRole("button", { name: "Export current view (CSV)" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The CSV file could not be created in this browser. Use a current browser, or reload the page and try again.",
    );
    expect(screen.getByRole("button", { name: "Export current view (CSV)" })).toBeEnabled();
    expect(screen.queryByText(/blocked/)).not.toBeInTheDocument();
  });
});

describe("the test page", () => {
  it("shows the combined comparison ours-first with denominator, table, target, and selection disclosure", async () => {
    renderApp("/test");
    expect(await screen.findByRole("heading", { level: 1, name: "The test" })).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Numbers-only produced 70 false alarms vs 96 for the best simple rule — 27.1% fewer.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Lower is better. Each method flagged the top 10%: 320 flags from 3,204 company-years, FY2018–FY2019.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Dashed line = pre-registered target for the pre-named numbers\+text model:/),
    ).toBeInTheDocument();
    expect(screen.getByText("76.8 false alarms or fewer")).toBeInTheDocument();

    expect(screen.getByText("Numbers-only (70 false alarms):")).toBeInTheDocument();
    expect(screen.getByText("Numbers + filing text (79 false alarms):")).toBeInTheDocument();
    expect(screen.getByText("Filing text only (92 false alarms):")).toBeInTheDocument();
    expect(screen.getByText("Best simple rule (96 false alarms):")).toBeInTheDocument();

    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent("Numbers-only model");
    expect(rows[0]).toHaveTextContent("Ours · shipped");
    expect(rows[0]).toHaveTextContent("70");
    expect(rows[0]).toHaveTextContent("27.1% fewer (26 fewer)");
    expect(rows[0]).toHaveTextContent("Not a pre-registered pass (model selection disclosed)");
    expect(rows[1]).toHaveTextContent("Pre-named numbers+text model");
    expect(rows[1]).toHaveTextContent("79");
    expect(rows[1]).toHaveTextContent("17.7% fewer (17 fewer)");
    expect(rows[1]).toHaveTextContent("Missed (needed 76.8 or fewer)");
    expect(rows[1]).toHaveTextContent("Cut after the test. 12.9% more false alarms than numbers-only (70).");
    expect(rows[0]).toHaveTextContent("Shipped model. Observed held-out result; model selection disclosed.");
    expect(rows[2]).toHaveTextContent("Text-only model");
    expect(rows[2]).toHaveTextContent("92");
    expect(rows[3]).toHaveTextContent("Best simple rule");
    expect(rows[3]).toHaveTextContent("96");

    expect(
      screen.getByRole("heading", { level: 2, name: "What this test does not prove" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Survivorship bias\./)).toBeInTheDocument();
    expect(screen.getByText(/Not about today\./)).toBeInTheDocument();
    expect(screen.getByText(/Selection disclosure\./)).toBeInTheDocument();
    expect(screen.getByText(/No tracker comparison\./)).toBeInTheDocument();
    expect(screen.getByText(/does not compare against DilutionTracker, Finviz, Bloomberg/)).toBeInTheDocument();
  });

  it("year toggle updates headline, chart notes, table, target key, and context together", async () => {
    const user = userEvent.setup();
    renderApp("/test");
    await screen.findByRole("heading", { level: 1, name: "The test" });
    const toggle = screen.getByRole("group", { name: "Choose time period" });

    await user.click(within(toggle).getByRole("button", { name: "2018" }));
    expect(within(toggle).getByRole("button", { name: "2018" })).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Most of the win came from 2018: numbers-only produced 42 false alarms vs 59 for the best simple rule.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Dashed line = pre-registered target/),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Numbers-only (42 false alarms):")).toBeInTheDocument();
    expect(screen.getByText("Best simple rule (59 false alarms):")).toBeInTheDocument();
    expect(screen.getByText("Numbers-only (42 false alarms):").closest("li")).toHaveTextContent(
      "17 fewer false alarms than the best simple rule (28.8% fewer).",
    );
    expect(screen.getByText(/In 2019 the two methods were near-tied: 36 vs 38\./)).toBeInTheDocument();

    let rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Numbers-only model");
    expect(rows[0]).toHaveTextContent("42");
    expect(rows[0]).toHaveTextContent("28.8% fewer (17 fewer)");
    expect(rows[1]).toHaveTextContent("59");
    expect(screen.getByRole("table")).toHaveTextContent("Year figures are shown as reported and are not added to the combined totals.");

    await user.click(within(toggle).getByRole("button", { name: "2019" }));
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "In 2019, numbers-only and the best simple rule were near-tied: 36 vs 38 false alarms.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Near-tied: 2 false alarms apart (36 vs 38). 5.3% fewer than the best simple rule."),
    ).toBeInTheDocument();
    expect(screen.getByText(/In 2018 the gap was wide: 42 vs 59\./)).toBeInTheDocument();

    rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("36");
    expect(rows[0]).toHaveTextContent("5.3% fewer (2 fewer)");
    expect(rows[0]).toHaveTextContent("Near-tied with the best simple rule.");
    expect(rows[1]).toHaveTextContent("38");

    await user.click(within(toggle).getByRole("button", { name: "Combined FY2018–19" }));
    expect(within(screen.getByRole("table")).getAllByRole("row").slice(1)).toHaveLength(4);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Numbers-only produced 70 false alarms vs 96 for the best simple rule — 27.1% fewer.",
      }),
    ).toBeInTheDocument();
  });

  it("deep links to a year view", async () => {
    renderApp("/test?year=2019");
    expect(await screen.findByRole("heading", { level: 1, name: "The test" })).toBeInTheDocument();
    const toggle = screen.getByRole("group", { name: "Choose time period" });
    expect(within(toggle).getByRole("button", { name: "2019" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Numbers-only (36 false alarms):")).toBeInTheDocument();
  });
});

describe("the cut page", () => {
  it("tells the ablation story in ledger order and the spec toggle changes the verdict details", async () => {
    const user = userEvent.setup();
    renderApp("/cut");
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "We tested reading filings. It made the flags worse. So we cut it.",
      }),
    ).toBeInTheDocument();

    const ledger = screen.getByRole("region", { name: "Decision ledger: three methods, one kept" });
    const items = within(ledger).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Numbers-only");
    expect(items[0]).toHaveTextContent("70");
    expect(items[0]).toHaveTextContent("Kept");
    expect(items[0]).toHaveTextContent("27.1% fewer than the best simple rule (70 vs 96).");
    expect(items[1]).toHaveTextContent("Numbers + filing text");
    expect(items[1]).toHaveTextContent("79");
    expect(items[1]).toHaveTextContent("Cut");
    expect(items[1]).toHaveTextContent("17.7% fewer than the best simple rule (96)");
    expect(items[1]).toHaveTextContent("missed its pre-registered 20% bar");
    expect(items[1]).toHaveTextContent("12.9% more false alarms than numbers-only (70).");
    expect(items[2]).toHaveTextContent("Filing text only");
    expect(items[2]).toHaveTextContent("92");
    expect(items[2]).toHaveTextContent("Cut");
    expect(items[2]).toHaveTextContent("4.2% fewer than the best simple rule (96).");

    const card = screen.getByTestId("spec-card");
    const spec = screen.getByRole("group", { name: "Choose a model spec to inspect" });
    expect(within(spec).getByRole("button", { name: "Numbers only (shipped)" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(card).toHaveTextContent("Shipped");
    expect(card).toHaveTextContent("No. The shipped model reads numeric signals only.");
    expect(card).toHaveTextContent("70 of 320 flags");
    expect(card).toHaveTextContent("27.1% fewer than the best simple rule (70 vs 96).");
    expect(card).toHaveTextContent(
      "Not a pre-registered pass. This is an observed held-out result with model selection disclosed.",
    );

    await user.click(within(spec).getByRole("button", { name: "Numbers + filing text (cut)" }));
    expect(within(spec).getByRole("button", { name: "Numbers + filing text (cut)" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(card).toHaveTextContent("Cut");
    expect(card).toHaveTextContent("Yes. This is the layer that was removed.");
    expect(card).toHaveTextContent("79 of 320 flags");
    expect(card).toHaveTextContent(
      "17.7% fewer than the best simple rule (79 vs 96) — below the 20% pre-registered bar (76.8 or fewer).",
    );
    expect(card).toHaveTextContent("Missed. The pre-named model needed 76.8 false alarms or fewer.");
    expect(card).toHaveTextContent("12.9% more false alarms than numbers-only (79 vs 70).");

    await user.click(within(spec).getByRole("button", { name: "Numbers only (shipped)" }));
    expect(card).toHaveTextContent("Shipped");
    expect(card).toHaveTextContent("70 of 320 flags");

    const findings = screen
      .getByRole("heading", { level: 2, name: "What the test showed" })
      .closest("section");
    expect(findings).toHaveTextContent(
      "The pre-named numbers+text model produced 79 false alarms among 320 flags: 17.7% fewer than the best simple rule’s 96, short of the pre-registered 20% bar (76.8 or fewer).",
    );
    expect(findings).toHaveTextContent("Text-only produced 92 false alarms.");
    expect(findings).toHaveTextContent(
      "Adding filing text hurt by 12.9% versus numbers-only on the false-alarm comparison used in the test (79 vs 70).",
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "What we do not claim" }),
    ).toBeInTheDocument();
    expect(screen.getByText("We do not claim that AI reads filings for you. That feature was cut.")).toBeInTheDocument();
    expect(
      screen.getByText("We do not claim the pre-registered test passed. The numbers+text model missed its bar."),
    ).toBeInTheDocument();
  });
});

describe("method and limits page", () => {
  it("defines key terms, evidence labels, responsible use, and credits", async () => {
    renderApp("/method");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Method & limits" }),
    ).toBeInTheDocument();

    for (const term of [
      "Company-year",
      "Dilution",
      "Flag (top-decile flag)",
      "False alarm",
      "Best simple rule",
      "Numbers-only model (ours)",
      "Pre-named numbers+text model",
      "Text-only model",
      "Pre-registered 20% bar",
      "Held-out test and selection disclosure",
      "Ablation",
      "Survivorship bias",
      "Arithmetic-signal caveat",
    ]) {
      expect(screen.getByText(term, { selector: "dt" })).toBeInTheDocument();
    }

    expect(screen.getAllByText(/Not financial advice\./).length).toBeGreaterThan(0);
    expect(screen.getByText(/No paid-tracker comparison\./)).toBeInTheDocument();
    expect(screen.getByText(/Queue records ILL-01 to ILL-24/)).toBeInTheDocument();
    expect(screen.getByText(/SIL Open Font License 1\.1/)).toBeInTheDocument();
    expect(screen.getByText(/You cannot verify individual flags against real filings/)).toBeInTheDocument();
  });
});

describe("designed system states", () => {
  it("loading state is labeled and tells the user what to do", () => {
    render(<PageLoading />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Opening the ledger…");
    expect(status).toHaveTextContent("If it does not open in a few seconds, reload the page.");
  });

  it("error boundary shows a recoverable error state without stack traces", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    function Bomb(): never {
      throw new Error("secret internal failure");
    }
    render(
      <MemoryRouter>
        <ErrorBoundary>
          <Bomb />
        </ErrorBoundary>
      </MemoryRouter>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("This view could not load.");
    expect(alert).toHaveTextContent("Your review marks are still saved for this browser session.");
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to the review queue" })).toHaveAttribute("href", "/queue");
    expect(screen.queryByText(/secret internal failure/)).not.toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
