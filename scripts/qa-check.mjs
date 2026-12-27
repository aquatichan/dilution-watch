// Automated real-browser QA for Dilution Watch.
// Usage: npm run preview (in another terminal), then: npm run qa:check
// Writes qa/qa-report.json and exits non-zero if any check fails.
import fs from "node:fs";
import path from "node:path";
import { BASE_URL, ensureDir, launchBrowser, newQaPage } from "./lib/browser.mjs";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 375, height: 812 };
const NARROW = { width: 320, height: 640 };
const TABLET = { width: 820, height: 1180 };

const results = [];
let failed = 0;

function check(name, pass, detail = "") {
  results.push({ name, pass: Boolean(pass), detail });
  if (!pass) failed += 1;
  const mark = pass ? "PASS" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function settle(page) {
  await page.waitForSelector("h1");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(140);
}

// ---------------------------------------------------------------- 1. Route sweep
const ROUTES = [
  { path: "/", title: "Which small-caps dilute you next?" },
  { path: "/queue", title: "Review queue" },
  { path: "/queue?flag=ILL-03", title: "Review queue" },
  { path: "/queue?year=2018&tier=high", title: "Review queue" },
  { path: "/queue?year=2018&tier=high&driver=sbc", title: "Review queue" },
  { path: "/test", title: "The test" },
  { path: "/test?year=2018", title: "The test" },
  { path: "/test?year=2019", title: "The test" },
  { path: "/cut", title: "We tested reading filings. It made the flags worse. So we cut it." },
  { path: "/method", title: "Method & limits" },
  { path: "/missing-page", title: "This page is not in the ledger." },
];

async function auditLayout(page) {
  return page.evaluate(() => {
    const viewportWidth = window.innerWidth;
    const scroller = (element) => element.closest(".table-scroll");
    const isOffscreen = (element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") return false;
      if (rect.width === 0 || rect.height === 0) return false;
      if (element.closest(".sr-only, .skip-link, .table-scroll")) return false;
      return rect.right > viewportWidth + 1 || rect.left < -1;
    };
    const offenders = [];
    for (const element of document.querySelectorAll("main *")) {
      if (scroller(element)) continue;
      if (isOffscreen(element)) {
        const rect = element.getBoundingClientRect();
        offenders.push({
          tag: element.tagName.toLowerCase(),
          cls: element.className?.toString().slice(0, 60),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
      }
    }
    // Visible interactive controls anywhere in the shell that are smaller than 32px in
    // either dimension. Inline links inside sentences are exempt (WCAG 2.5.8 inline exception).
    const smallTargets = [];
    for (const element of document.querySelectorAll("a, button, select, input, [tabindex]")) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      if (rect.width === 0 || rect.height === 0) continue;
      if (element.closest(".table-scroll, .sr-only, .skip-link")) continue;
      if (element.tagName === "A" && element.closest("p")) continue;
      if (rect.height < 32 || rect.width < 32) {
        smallTargets.push({
          tag: element.tagName.toLowerCase(),
          text: (element.textContent || element.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        });
      }
    }
    // Text clipped by overflow:hidden containers.
    const clipped = [];
    for (const element of document.querySelectorAll("main h1, main h2, main h3, main p, main span, main strong, main dd, main dt, main button")) {
      if (element.closest(".sr-only, .table-scroll")) continue;
      if (element.children.length > 0) continue;
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      if (style.overflow === "hidden" || style.overflowX === "hidden") {
        if (element.scrollWidth > element.clientWidth + 2) {
          clipped.push({
            tag: element.tagName.toLowerCase(),
            text: (element.textContent || "").trim().slice(0, 40),
            sw: element.scrollWidth,
            cw: element.clientWidth,
          });
        }
      }
    }
    return {
      viewportWidth,
      docScrollWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > viewportWidth + 1,
      offenders: offenders.slice(0, 8),
      smallTargets: smallTargets.slice(0, 12),
      clipped: clipped.slice(0, 8),
      fontsOk: (() => {
        // FontFaceSet.check() returns false for subsetted variable fonts when other
        // unicode-range faces are not loaded, so verify the faces the page actually uses.
        const loaded = [...document.fonts]
          .filter((face) => face.status === "loaded")
          .map((face) => ({
            family: face.family.replace(/["']/g, ""),
            weight: String(face.weight),
          }));
        const requiredFamilies = new Set();
        const requiredMonoWeights = new Set();
        for (const element of document.querySelectorAll("body *")) {
          const style = getComputedStyle(element);
          if (style.display === "none" || style.visibility === "hidden") continue;
          const family = style.fontFamily.split(",")[0].replace(/["']/g, "").trim();
          if (family === "Fraunces Variable" || family === "Public Sans Variable") {
            requiredFamilies.add(family);
          } else if (family === "IBM Plex Mono") {
            requiredMonoWeights.add(String(Math.round(Number(style.fontWeight) / 100) * 100));
          }
        }
        const familiesOk = [...requiredFamilies].every((family) =>
          loaded.some((face) => face.family === family),
        );
        // CSS font matching sends weights 400–500 to the 500 face first, and >=600 to their own face.
        const monoOk = [...requiredMonoWeights].every((weight) => {
          if (Number(weight) >= 600) {
            return loaded.some((face) => face.family === "IBM Plex Mono" && (face.weight === weight || face.weight.includes(" ")));
          }
          return loaded.some((face) => face.family === "IBM Plex Mono" && ["400", "500"].includes(face.weight));
        });
        return document.fonts.status === "loaded" && familiesOk && monoOk;
      })(),
    };
  });
}

async function routeSweep(browser, label, viewport) {
  for (const route of ROUTES) {
    const { context, page, issues } = await newQaPage(browser, { viewport, deviceScaleFactor: 1 });
    try {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: "networkidle" });
      await settle(page);
      const h1 = (await page.locator("h1").first().innerText()).replace(/\s+/g, " ").trim();
      check(`[${label}] ${route.path} renders expected H1`, h1 === route.title, h1);
      const layout = await auditLayout(page);
      check(`[${label}] ${route.path} no horizontal overflow`, !layout.horizontalOverflow, `doc ${layout.docScrollWidth}px vs viewport ${layout.viewportWidth}px`);
      check(`[${label}] ${route.path} no off-screen main elements`, layout.offenders.length === 0, layout.offenders.length ? JSON.stringify(layout.offenders) : "0 offenders");
      check(`[${label}] ${route.path} no clipped text`, layout.clipped.length === 0, layout.clipped.length ? JSON.stringify(layout.clipped) : "0 clipped");
      check(`[${label}] ${route.path} fonts loaded`, layout.fontsOk);
      check(`[${label}] ${route.path} no console/page/network errors`, issues.length === 0, issues.join(" | "));
      if (layout.smallTargets.length > 0) {
        console.log(`      note [${label}] ${route.path} small targets: ${JSON.stringify(layout.smallTargets)}`);
      }
    } catch (error) {
      check(`[${label}] ${route.path} sweep ran`, false, error.message.split("\n")[0]);
    } finally {
      await context.close();
    }
  }
}

// ---------------------------------------------------------------- 2. Keyboard and state flows
async function functionalChecks(browser) {
  // Home: slider keyboard + CTA navigation.
  {
    const { context, page, issues } = await newQaPage(browser, { viewport: DESKTOP, deviceScaleFactor: 1 });
    try {
      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      await settle(page);
      await page.keyboard.press("Tab");
      const firstFocus = await page.evaluate(() => document.activeElement?.textContent?.trim());
      check("Keyboard: first Tab reaches the skip link", firstFocus === "Skip to main content", String(firstFocus));
      const slider = page.getByLabel("New shares issued");
      await slider.focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      const readout = await page.locator(".slice-numbers").innerText();
      check("Home slider responds to keyboard (500 → 550 → 6.5%)", readout.replace(/\s+/g, "") === "10.0%→6.5%", readout.replace(/\s+/g, ""));
      await page.getByRole("link", { name: /Review the flagged list/ }).click();
      await page.getByRole("region", { name: "ILL-01" }).waitFor();
      check("Home primary CTA opens the queue with flag ILL-01", page.url().endsWith("/queue?flag=ILL-01"), page.url());
      const focusInside = await page.evaluate(() => document.activeElement?.classList.contains("detail-panel"));
      check("Opening a flag moves focus to the detail region", focusInside === true);
      check("Home flow produced no console errors", issues.length === 0, issues.join(" | "));
    } finally {
      await context.close();
    }
  }

  // Queue: keyboard open/close, marks, reload persistence, filters, export, empty state.
  {
    const { context, page, issues } = await newQaPage(browser, { viewport: DESKTOP, deviceScaleFactor: 1 });
    try {
      await page.goto(`${BASE_URL}/queue`, { waitUntil: "networkidle" });
      await settle(page);

      const row = page.getByRole("button", { name: /^Rank 4\. Illustrative flag ILL-04\./ });
      await row.focus();
      await page.keyboard.press("Enter");
      const panel = page.getByRole("region", { name: "ILL-04" });
      await panel.waitFor();
      // Wait until React's open effects have flushed (focus is inside the panel) before pressing Escape.
      await page.waitForFunction(() => document.activeElement?.classList.contains("detail-panel"));
      check("Keyboard: Enter on a row opens its detail panel", (await panel.isVisible()) === true);
      check("URL deep-links the open flag", page.url().endsWith("/queue?flag=ILL-04"), page.url());
      const beforeClose = await page.evaluate(() => window.scrollY);
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector(".detail-panel"));
      const focusBack = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") || "");
      check("Keyboard: Escape closes the panel and returns focus to the row", focusBack.startsWith("Rank 4. Illustrative flag ILL-04."), focusBack.slice(0, 50));
      check("Keyboard: opening the panel does not scroll-jump the page", Math.abs(beforeClose - (await page.evaluate(() => window.scrollY))) < 400);

      // Mark reviewed + deprioritized from rows, check counts and reload persistence.
      await page.getByRole("group", { name: "Review status for ILL-01" }).getByRole("button", { name: "Mark reviewed" }).click();
      await page.getByRole("group", { name: "Review status for ILL-02" }).getByRole("button", { name: "Deprioritize" }).click();
      const counts = (await page.getByTestId("progress-counts").innerText()).replace(/\s+/g, " ").trim();
      check("Queue progress counts update (1 reviewed, 1 deprioritized, 22 open)", counts === "1 reviewed · 1 deprioritized · 22 still to check", counts);
      await page.reload({ waitUntil: "networkidle" });
      await settle(page);
      const countsAfterReload = (await page.getByTestId("progress-counts").innerText()).replace(/\s+/g, " ").trim();
      check("Review marks persist across reload in the same session", countsAfterReload === "1 reviewed · 1 deprioritized · 22 still to check", countsAfterReload);
      const stored = await page.evaluate(() => sessionStorage.getItem("dilution-watch.review-status.v1"));
      check("Review marks are stored in sessionStorage", stored === '{"ILL-01":"reviewed","ILL-02":"deprioritized"}', String(stored));

      // Export default (24 rows, statuses reflected).
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Export current view (CSV)" }).click(),
      ]);
      const filename = download.suggestedFilename();
      check("CSV export filename is dated and labeled illustrative", /^dilution-watch-illustrative-review-list-\d{8}\.csv$/.test(filename), filename);
      const csvPath = await download.path();
      const csv = fs.readFileSync(csvPath, "utf8");
      const csvLines = csv.replace(/^\uFEFF/, "").trimEnd().split("\n");
      check("CSV export has header + 24 rows", csvLines.length === 25, `${csvLines.length} lines`);
      check("CSV rows carry illustrative label + verified source note", csvLines.slice(1).every((line) => line.includes("Illustrative record (not a real company or model output)") && line.includes("320 flags from 3,204 company-years (FY2018–FY2019)")));
      check("CSV reflects review status", csvLines[1].includes("Reviewed") && csvLines[2].includes("Deprioritized"));

      // Filtered export honors filters.
      await page.getByLabel("Flag year", { exact: true }).selectOption("2018");
      await page.getByLabel("Priority tier", { exact: true }).selectOption("high");
      await page.waitForTimeout(120);
      const filteredCount = (await page.getByTestId("queue-count").innerText()).replace(/\s+/g, " ");
      check("Filter year=2018 + tier=high shows 4 of 24", filteredCount.includes("Showing 4 of 24 illustrative flags"), filteredCount);
      const [download2] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Export current view (CSV)" }).click(),
      ]);
      const csv2 = fs.readFileSync(await download2.path(), "utf8").replace(/^\uFEFF/, "").trimEnd().split("\n");
      check("Filtered CSV export contains only the 4 shown rows", csv2.length === 5 && csv2.slice(1).every((l) => /,(ILL-01|ILL-03|ILL-05|ILL-07),/.test(l)), `${csv2.length - 1} rows`);

      // Empty state.
      await page.getByLabel("Top driver", { exact: true }).selectOption("sbc");
      await page.waitForTimeout(120);
      const emptyHeading = await page.getByRole("heading", { level: 2, name: "No illustrative flags match these filters." }).isVisible();
      check("No-match filter combination shows the designed empty state", emptyHeading);
      check("Export is disabled when nothing is shown", await page.getByRole("button", { name: "Export current view (CSV)" }).isDisabled());
      await page.getByRole("button", { name: "Clear all filters" }).click();
      await page.waitForTimeout(150);
      const restored = (await page.getByTestId("queue-count").innerText()).replace(/\s+/g, " ");
      check("Clear all filters restores 24 rows and preserves review marks", restored.startsWith("Showing 24 of 24 illustrative flags") && !restored.includes("active"), restored);
      const countsFinal = (await page.getByTestId("progress-counts").innerText()).replace(/\s+/g, " ").trim();
      check("Review marks survive filter clearing", countsFinal === "1 reviewed · 1 deprioritized · 22 still to check", countsFinal);

      // Reset marks.
      await page.getByRole("button", { name: "Reset review marks" }).click();
      const countsReset = (await page.getByTestId("progress-counts").innerText()).replace(/\s+/g, " ").trim();
      check("Reset review marks clears the session marks", countsReset === "0 reviewed · 0 deprioritized · 24 still to check" && (await page.evaluate(() => sessionStorage.getItem("dilution-watch.review-status.v1"))) === null, countsReset);

      // A flag hidden by filters must not stay open next to a list that excludes it.
      await page.goto(`${BASE_URL}/queue?flag=ILL-01&tier=low`, { waitUntil: "networkidle" });
      await settle(page);
      const conflictCount = (await page.getByTestId("queue-count").innerText()).replace(/\s+/g, " ");
      const conflictClean =
        conflictCount.startsWith("Showing 8 of 24 illustrative flags") &&
        (await page.locator(".detail-panel").count()) === 0 &&
        (await page.getByRole("heading", { name: "Open a flag to see why it was raised." }).isVisible());
      check("Filter/exclusion conflict: a flag hidden by filters is closed, list and panel agree", conflictClean, conflictCount);
      check("Queue flow produced no console errors", issues.length === 0, issues.join(" | "));
    } finally {
      await context.close();
    }
  }

  // The Test: toggle updates, bar proportions, table, deep link.
  {
    const { context, page, issues } = await newQaPage(browser, { viewport: DESKTOP, deviceScaleFactor: 1 });
    try {
      await page.goto(`${BASE_URL}/test`, { waitUntil: "networkidle" });
      await settle(page);
      const widths = await page.evaluate(() =>
        [...document.querySelectorAll(".chart-bar")].map((bar) => {
          const track = bar.parentElement;
          const style = getComputedStyle(track);
          const contentWidth =
            track.getBoundingClientRect().width -
            parseFloat(style.borderLeftWidth) -
            parseFloat(style.borderRightWidth);
          return Number(((bar.getBoundingClientRect().width / contentWidth) * 100).toFixed(1));
        }),
      );
      check("Combined bars are proportional to 70/79/92/96 on a 0–100 axis", JSON.stringify(widths) === JSON.stringify([70, 79, 92, 96]), JSON.stringify(widths));
      const targetLeft = await page.evaluate(() => {
        const line = document.querySelector(".chart-target-line");
        const track = line.parentElement.getBoundingClientRect();
        const rect = line.getBoundingClientRect();
        return Number((((rect.left - track.left) / track.width) * 100).toFixed(1));
      });
      check("Pre-registered target line sits at 76.8% of the axis", Math.abs(targetLeft - 76.8) < 1.2, `${targetLeft}%`);
      const tableRows = await page.locator("table tbody tr").count();
      check("Combined table has 4 method rows", tableRows === 4, String(tableRows));

      const toggle = page.getByRole("group", { name: "Choose time period" });
      await toggle.getByRole("button", { name: "2018", exact: true }).click();
      await page.waitForTimeout(150);
      const headline2018 = (await page.locator("#test-chart-title").innerText()).replace(/\s+/g, " ");
      const bars2018 = await page.locator(".chart-bar").count();
      const rows2018 = await page.locator("table tbody tr").count();
      const targetVisible2018 = await page.locator(".chart-target-line").count();
      const notes2018 = await page.locator(".chart-note").allInnerTexts();
      const tableText2018 = (await page.locator("table").innerText()).replace(/\s+/g, " ");
      check("2018 toggle updates headline, bars, table, and target marker together",
        headline2018 === "Most of the win came from 2018: numbers-only produced 42 false alarms vs 59 for the best simple rule." &&
          bars2018 === 2 && rows2018 === 2 && targetVisible2018 === 0 &&
          notes2018.join(" ").includes("Numbers-only (42 false alarms): 17 fewer false alarms than the best simple rule (28.8% fewer).") &&
          tableText2018.includes("28.8% fewer (17 fewer)") &&
          tableText2018.includes("not added to the combined totals"),
        `bars ${bars2018}, rows ${rows2018}, target ${targetVisible2018}`);

      await toggle.getByRole("button", { name: "2019", exact: true }).click();
      await page.waitForTimeout(150);
      const headline2019 = (await page.locator("#test-chart-title").innerText()).replace(/\s+/g, " ");
      const callout2019 = (await page.locator(".chart-callout").innerText()).replace(/\s+/g, " ");
      const notes2019 = (await page.locator(".chart-notes").innerText()).replace(/\s+/g, " ");
      check("2019 toggle shows near-tie headline, callout, and notes",
        headline2019 === "In 2019, numbers-only and the best simple rule were near-tied: 36 vs 38 false alarms." &&
          callout2019.includes("Near-tied: 2 false alarms apart (36 vs 38). 5.3% fewer than the best simple rule.") &&
          notes2019.includes("Numbers-only (36 false alarms): 2 fewer false alarms than the best simple rule (5.3% fewer)."),
        headline2019);
      check("Year views disclose that only two methods are reported by year", (await page.locator(".chart-context").innerText()).includes("Only the numbers-only model and the best simple rule are reported by year"));

      await page.reload({ waitUntil: "networkidle" });
      await settle(page);
      const pressedAfterReload = await toggle.getByRole("button", { name: "2019", exact: true }).getAttribute("aria-pressed");
      check("Test page deep-links the selected year (/test?year=2019)", page.url().endsWith("/test?year=2019") && pressedAfterReload === "true", page.url());
      check("Test flow produced no console errors", issues.length === 0, issues.join(" | "));
    } finally {
      await context.close();
    }
  }

  // The Cut: spec toggle.
  {
    const { context, page, issues } = await newQaPage(browser, { viewport: DESKTOP, deviceScaleFactor: 1 });
    try {
      await page.goto(`${BASE_URL}/cut`, { waitUntil: "networkidle" });
      await settle(page);
      const ledgerStamps = await page.locator(".cut-rows .cut-stamp").allInnerTexts();
      check("Cut ledger shows KEPT, CUT, CUT ours-first", JSON.stringify(ledgerStamps) === JSON.stringify(["KEPT", "CUT", "CUT"]), JSON.stringify(ledgerStamps));
      const card = page.getByTestId("spec-card");
      const shipped = (await card.innerText()).replace(/\s+/g, " ");
      await page.getByRole("button", { name: "Numbers + filing text (cut)" }).click();
      const cut = (await card.innerText()).replace(/\s+/g, " ");
      await page.getByRole("button", { name: "Numbers only (shipped)" }).click();
      const shippedAgain = (await card.innerText()).replace(/\s+/g, " ");
      check("Spec toggle switches verdict, false alarms, bar status, and penalty",
        shipped.includes("70 of 320 flags") && shipped.includes("27.1% fewer than the best simple rule (70 vs 96).") &&
          cut.includes("79 of 320 flags") && cut.includes("Missed. The pre-named model needed 76.8 false alarms or fewer.") && cut.includes("12.9% more false alarms than numbers-only (79 vs 70).") &&
          shippedAgain === shipped,
        "shipped → cut → shipped");
      check("Cut flow produced no console errors", issues.length === 0, issues.join(" | "));
    } finally {
      await context.close();
    }
  }

  // Mobile sheet + Escape + scroll lock + slider.
  {
    const { context, page, issues } = await newQaPage(browser, { viewport: MOBILE, deviceScaleFactor: 2 });
    try {
      await page.goto(`${BASE_URL}/queue?flag=ILL-03`, { waitUntil: "networkidle" });
      await settle(page);
      const dialog = page.getByRole("dialog", { name: "ILL-03" });
      check("Mobile: deep-linked flag opens as a modal sheet", await dialog.isVisible());
      const overflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
      check("Mobile: page scroll locks behind the sheet", overflow === "hidden", overflow);

      // Focus trap: Tab and Shift+Tab must stay inside the dialog.
      const tabStops = new Set();
      let allInside = true;
      for (let index = 0; index < 14; index += 1) {
        await page.keyboard.press(index === 7 ? "Shift+Tab" : "Tab");
        const info = await page.evaluate(() => ({
          inside: Boolean(document.activeElement?.closest(".detail-panel")),
          label: (document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30),
        }));
        if (!info.inside) allInside = false;
        tabStops.add(info.label);
      }
      check("Mobile: Tab and Shift+Tab stay inside the open sheet (focus trap)", allInside, `${tabStops.size} stops: ${[...tabStops].join(" / ")}`);

      // Background is inert: rows and header cannot take focus or be activated behind the sheet.
      const inertInfo = await page.evaluate(() => {
        const row = document.querySelector('.flag-open[data-flag-id="ILL-01"]');
        const list = row?.closest(".queue-list-col");
        const header = document.querySelector(".site-header");
        const footer = document.querySelector(".site-footer");
        row?.focus();
        return {
          listInert: Boolean(list?.inert),
          rowBlocked: Boolean(row?.closest("[inert]")),
          headerInert: Boolean(header?.inert),
          footerInert: Boolean(footer?.inert),
          focusInside: Boolean(document.activeElement?.closest(".detail-panel")),
        };
      });
      check("Mobile: background is inert and cannot take focus while the sheet is open",
        inertInfo.listInert && inertInfo.rowBlocked && inertInfo.headerInert && inertInfo.footerInert && inertInfo.focusInside,
        JSON.stringify(inertInfo));

      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector(".detail-panel"));
      await page
        .waitForFunction(() => document.body.style.overflow !== "hidden", null, { timeout: 2000 })
        .catch(() => undefined);
      const bodyOverflowAfterClose = await page.evaluate(() => document.body.style.overflow);
      check("Mobile: Escape closes the sheet and unlocks scroll", bodyOverflowAfterClose === "", JSON.stringify(bodyOverflowAfterClose));
      const afterEscape = await page.evaluate(() => ({
        focusLabel: document.activeElement?.getAttribute("aria-label") || "",
        headerInert: Boolean(document.querySelector(".site-header")?.inert),
      }));
      check("Mobile: Escape returns focus to the open row and restores the background",
        afterEscape.focusLabel.startsWith("Rank 3. Illustrative flag ILL-03.") && afterEscape.headerInert === false,
        afterEscape.focusLabel.slice(0, 46));

      await page.getByRole("button", { name: /^Rank 1\. Illustrative flag ILL-01\./ }).click();
      const dialog2 = page.getByRole("dialog", { name: "ILL-01" });
      await dialog2.waitFor();
      check("Mobile: tapping a row opens the sheet", await dialog2.isVisible());
      await dialog2.getByRole("button", { name: "Close flag details" }).click();
      await page.waitForFunction(() => !document.querySelector(".detail-panel"));
      check("Mobile: Close button closes the sheet", true);
      check("Mobile flow produced no console errors", issues.length === 0, issues.join(" | "));
    } finally {
      await context.close();
    }
  }

  // Reduced motion.
  {
    const { context, page } = await newQaPage(browser, { viewport: DESKTOP, deviceScaleFactor: 1, reducedMotion: "reduce" });
    try {
      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      await settle(page);
      const durations = await page.evaluate(() => {
        const seg = document.querySelector(".slice-seg");
        return { seg: getComputedStyle(seg).transitionDuration };
      });
      check("Reduced motion: transitions collapse to near-zero", /^0(\.001)?m?s$|^1e-06s$|^0s$/.test(durations.seg) || parseFloat(durations.seg) <= 0.001, JSON.stringify(durations));
      const readout = (await page.locator(".slice-numbers").innerText()).replace(/\s+/g, "");
      check("Reduced motion: hero still shows the static proof state", readout === "10.0%→6.7%" && (await page.locator(".proof-number").innerText()).replace(/\s+/g, " ") === "70 vs 96", readout);
    } finally {
      await context.close();
    }
  }
}

const browser = await launchBrowser();
try {
  await routeSweep(browser, "desktop 1440", DESKTOP);
  await routeSweep(browser, "mobile 375", MOBILE);
  await routeSweep(browser, "narrow 320", NARROW);
  for (const route of ["/", "/queue", "/test", "/cut"]) {
    const { context, page, issues } = await newQaPage(browser, { viewport: TABLET, deviceScaleFactor: 1 });
    try {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      await settle(page);
      const layout = await auditLayout(page);
      check(`[tablet 820] ${route} no overflow, no off-screen elements, no console errors`,
        !layout.horizontalOverflow && layout.offenders.length === 0 && layout.clipped.length === 0 && issues.length === 0,
        `overflow ${layout.horizontalOverflow}, offenders ${layout.offenders.length}, clipped ${layout.clipped.length}, issues ${issues.length}`);
    } finally {
      await context.close();
    }
  }
  await functionalChecks(browser);
} finally {
  await browser.close();
}

ensureDir("qa");
const summary = {
  ranAt: new Date().toISOString(),
  baseUrl: BASE_URL,
  total: results.length,
  failed,
  results,
};
fs.writeFileSync(path.join("qa", "qa-report.json"), `${JSON.stringify(summary, null, 2)}\n`);
console.log(`\n${results.length - failed}/${results.length} checks passed, ${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
