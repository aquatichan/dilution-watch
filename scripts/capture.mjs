// Capture the judge-facing screenshots from the real running app.
// Usage: npm run preview  (in another terminal), then: npm run qa:shots
// Requires the preview server at QA_BASE_URL (default http://127.0.0.1:4173).
import path from "node:path";
import { BASE_URL, ensureDir, launchBrowser, newQaPage } from "./lib/browser.mjs";

const OUT = path.resolve("packet/screenshots");
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 375, height: 812 };

async function waitReady(page) {
  await page.waitForSelector("h1");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
}

async function scrollTo(page, selector, offset) {
  await page.evaluate(
    ([sel, off]) => {
      const element = document.querySelector(sel);
      if (!element) throw new Error(`Missing selector: ${sel}`);
      const y = element.getBoundingClientRect().top + window.scrollY - off;
      window.scrollTo(0, Math.max(0, y));
    },
    [selector, offset],
  );
  await page.waitForTimeout(220);
}

async function shot(browser, { name, url, viewport = DESKTOP, setup, fullPage = false }) {
  const { context, page, issues } = await newQaPage(browser, { viewport, deviceScaleFactor: 2 });
  try {
    await page.goto(`${BASE_URL}${url}`, { waitUntil: "networkidle" });
    await waitReady(page);
    if (setup) await setup(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(260);
    const file = path.join(OUT, name);
    await page.screenshot({ path: file, fullPage });
    if (issues.length) console.log(`[issues] ${name}:`, issues);
    console.log(`saved ${name}`);
  } finally {
    await context.close();
  }
}

const SHOTS = [
  {
    name: "01-home-desktop.png",
    url: "/",
  },
  {
    name: "02-queue-desktop-detail.png",
    url: "/queue",
    setup: async (page) => {
      await page
        .getByRole("group", { name: "Review status for ILL-01" })
        .getByRole("button", { name: "Mark reviewed" })
        .click();
      await page
        .getByRole("group", { name: "Review status for ILL-02" })
        .getByRole("button", { name: "Deprioritize" })
        .click();
      await page.getByRole("button", { name: /^Rank 3\. Illustrative flag ILL-03\./ }).click();
      await page.getByRole("region", { name: "ILL-03" }).waitFor();
      await scrollTo(page, ".detail-panel", 80);
    },
  },
  {
    name: "03-queue-desktop-filtered.png",
    url: "/queue?year=2018&tier=high",
  },
  {
    name: "04-queue-desktop-empty.png",
    url: "/queue?year=2018&tier=high&driver=sbc",
  },
  {
    name: "05-test-desktop-combined.png",
    url: "/test",
  },
  {
    name: "06-test-desktop-2018.png",
    url: "/test?year=2018",
  },
  {
    name: "07-test-desktop-2019.png",
    url: "/test?year=2019",
  },
  {
    name: "08-cut-desktop-shipped.png",
    url: "/cut",
    setup: async (page) => {
      await scrollTo(page, ".cut-ledger", 78);
    },
  },
  {
    name: "09-cut-desktop-cut-spec.png",
    url: "/cut",
    setup: async (page) => {
      await page.getByRole("button", { name: "Numbers + filing text (cut)" }).click();
      await page.waitForTimeout(120);
      await scrollTo(page, ".spec-inspector", 78);
    },
  },
  {
    name: "10-method-desktop.png",
    url: "/method",
  },
  {
    name: "11-home-mobile.png",
    url: "/",
    viewport: MOBILE,
  },
  {
    name: "12-queue-mobile-top.png",
    url: "/queue",
    viewport: MOBILE,
  },
  {
    name: "13-queue-mobile-list.png",
    url: "/queue?flag=ILL-01",
    viewport: MOBILE,
    setup: async (page) => {
      await page
        .getByRole("dialog", { name: "ILL-01" })
        .waitFor({ timeout: 4000 })
        .catch(() => undefined);
      // Close the deep-linked sheet so the list state is visible on mobile.
      const close = page.getByRole("button", { name: "Close flag details" });
      if (await close.isVisible().catch(() => false)) await close.click();
      await page
        .getByRole("group", { name: "Review status for ILL-01" })
        .getByRole("button", { name: "Mark reviewed" })
        .click();
      await page
        .getByRole("group", { name: "Review status for ILL-02" })
        .getByRole("button", { name: "Deprioritize" })
        .click();
      await scrollTo(page, ".queue-count-row", 76);
    },
  },
  {
    name: "14-queue-mobile-detail.png",
    url: "/queue?flag=ILL-03",
    viewport: MOBILE,
  },
  {
    name: "15-test-mobile-2019.png",
    url: "/test?year=2019",
    viewport: MOBILE,
  },
  {
    name: "16-cut-mobile.png",
    url: "/cut",
    viewport: MOBILE,
    setup: async (page) => {
      await scrollTo(page, ".cut-ledger", 78);
    },
  },
];

ensureDir(OUT);
const browser = await launchBrowser();
try {
  for (const spec of SHOTS) {
    await shot(browser, spec);
  }
} finally {
  await browser.close();
}
console.log("done");
