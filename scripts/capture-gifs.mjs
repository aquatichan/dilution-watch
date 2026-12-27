// Record the two proof GIFs from real interactions with the running app.
// Frames are captured with Playwright, a caption bar and cursor marker are
// injected (capture-only overlay), then frames are assembled with ffmpeg.
// Usage: npm run preview (in another terminal), then: npm run qa:gifs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { BASE_URL, ensureDir, launchBrowser, newQaPage } from "./lib/browser.mjs";

const TMP = path.resolve("qa/tmp/gifs");
const OUT = path.resolve("packet/gifs");
const VIEWPORT = { width: 1440, height: 900 };

ensureDir(OUT);
ensureDir(TMP);

class Recorder {
  constructor(name) {
    this.dir = path.join(TMP, name);
    fs.rmSync(this.dir, { recursive: true, force: true });
    fs.mkdirSync(this.dir, { recursive: true });
    this.frames = [];
  }

  async snap(page, ms) {
    const buffer = await page.screenshot({ type: "png" });
    this.frames.push({ buffer, ms });
  }

  assemble(outFile) {
    this.frames.forEach((frame, index) => {
      fs.writeFileSync(
        path.join(this.dir, `f-${String(index).padStart(4, "0")}.png`),
        frame.buffer,
      );
    });
    const lines = ["ffconcat version 1.0"];
    this.frames.forEach((frame, index) => {
      lines.push(`file 'f-${String(index).padStart(4, "0")}.png'`);
      lines.push(`duration ${(frame.ms / 1000).toFixed(3)}`);
    });
    // The concat demuxer ignores the last duration unless the last file is repeated.
    const lastIndex = this.frames.length - 1;
    lines.push(`file 'f-${String(lastIndex).padStart(4, "0")}.png'`);
    const listPath = path.join(this.dir, "frames.txt");
    fs.writeFileSync(listPath, `${lines.join("\n")}\n`);

    const totalMs = this.frames.reduce((sum, frame) => sum + frame.ms, 0);
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        listPath,
        "-vf",
        // 10 fps, scale 1440x900 -> 960x600, two-pass-style palette in one filter graph
        "fps=10,scale=960:600:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=144:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
        "-loop",
        "0",
        outFile,
      ],
      { stdio: "inherit" },
    );
    const size = fs.statSync(outFile).size;
    console.log(
      `wrote ${path.relative(process.cwd(), outFile)} — ${this.frames.length} frames, ${(
        totalMs / 1000
      ).toFixed(1)}s, ${(size / 1024).toFixed(0)} KB`,
    );
  }
}

async function installOverlay(page) {
  await page.evaluate(() => {
    const style = document.createElement("style");
    style.id = "qa-overlay-style";
    style.textContent = `
      #qa-caption { position: fixed; left: 0; right: 0; bottom: 0; height: 64px; z-index: 2147483000; background: #1c1a16; color: #f2ebdc; display: flex; align-items: center; gap: 14px; padding: 0 28px; font-family: "Public Sans Variable", "Helvetica Neue", Arial, sans-serif; font-size: 21px; font-weight: 600; letter-spacing: -0.005em; }
      #qa-caption .tag { flex: none; width: 12px; height: 12px; background: #c13b20; }
      #qa-caption .step { flex: none; margin-left: auto; font-family: "IBM Plex Mono", monospace; font-size: 14px; font-weight: 500; letter-spacing: .08em; color: #cbbfa8; }
      #qa-cursor { position: fixed; z-index: 2147483001; left: -100px; top: -100px; width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; border: 3px solid #1c1a16; background: rgba(255, 248, 238, 0.92); box-shadow: 0 0 0 3px #c13b20; pointer-events: none; }
      #qa-cursor.is-down { transform: scale(0.72); background: #c13b20; }
      .detail-panel.as-aside { max-height: calc(100vh - 170px) !important; }
    `;
    document.head.appendChild(style);
    const caption = document.createElement("div");
    caption.id = "qa-caption";
    caption.innerHTML =
      '<span class="tag"></span><span id="qa-caption-text"></span><span class="step" id="qa-caption-step"></span>';
    document.body.appendChild(caption);
    const cursor = document.createElement("div");
    cursor.id = "qa-cursor";
    document.body.appendChild(cursor);
  });
}

async function setCaption(page, text, step) {
  await page.evaluate(
    ([t, s]) => {
      document.getElementById("qa-caption-text").textContent = t;
      document.getElementById("qa-caption-step").textContent = s;
    },
    [text, step],
  );
}

async function setCursor(page, x, y, down = false) {
  await page.evaluate(
    ([px, py, isDown]) => {
      const cursor = document.getElementById("qa-cursor");
      cursor.style.left = `${px}px`;
      cursor.style.top = `${py}px`;
      cursor.classList.toggle("is-down", isDown);
    },
    [x, y, down],
  );
}

async function scrollTo(page, selector, offset) {
  await page.evaluate(
    ([sel, off]) => {
      const element = document.querySelector(sel);
      if (!element) throw new Error(`Missing selector: ${sel}`);
      window.scrollTo(0, Math.max(0, element.getBoundingClientRect().top + window.scrollY - off));
    },
    [selector, offset],
  );
  await page.waitForTimeout(200);
}

async function moveCursor(page, recorder, from, to, steps = 5, stepMs = 60) {
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    await setCursor(page, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
    await recorder.snap(page, stepMs);
  }
  return to;
}

async function clickAt(page, recorder, point, holdMs = 90) {
  await setCursor(page, point.x, point.y, true);
  await recorder.snap(page, holdMs);
  await page.mouse.click(point.x, point.y);
  await setCursor(page, point.x, point.y, false);
  await recorder.snap(page, holdMs);
}

async function centerOf(locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element has no bounding box");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

// ---------------------------------------------------------------- GIF 1
async function recordQueueGif(browser) {
  const recorder = new Recorder("queue");
  const { context, page, issues } = await newQaPage(browser, {
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
  });
  try {
    await page.goto(`${BASE_URL}/queue`, { waitUntil: "networkidle" });
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    await installOverlay(page);
    await scrollTo(page, ".queue-count-row", 76);
    await page.waitForTimeout(200);

    await setCaption(page, "Review queue: pick a flag to see why it was raised.", "1 / 4");
    await recorder.snap(page, 1500);

    const rowPoint = await centerOf(
      page.getByRole("button", { name: /^Rank 3\. Illustrative flag ILL-03\./ }),
    );
    let cursor = { x: 1040, y: 420 };
    await setCursor(page, cursor.x, cursor.y);
    cursor = await moveCursor(page, recorder, cursor, rowPoint);
    await clickAt(page, recorder, cursor);
    await page.getByRole("region", { name: "ILL-03" }).waitFor();
    await page.waitForTimeout(350);

    await setCaption(
      page,
      "ILL-03 opened: why it was flagged, its drivers, and what to check next.",
      "2 / 4",
    );
    await recorder.snap(page, 2100);

    // Scroll inside the detail panel to the review-mark controls.
    await page
      .locator(".detail-panel")
      .evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
    await page.waitForTimeout(220);
    await recorder.snap(page, 450);

    const panel = page.getByRole("region", { name: "ILL-03" });
    const markPoint = await centerOf(panel.getByRole("button", { name: "Mark as reviewed" }));
    cursor = await moveCursor(page, recorder, cursor, markPoint, 4, 55);
    await clickAt(page, recorder, cursor);
    await page.waitForTimeout(280);
    await setCaption(
      page,
      "Marked reviewed: the panel, the row, and the count change together.",
      "3 / 4",
    );
    await recorder.snap(page, 1100);

    // Back to the top so the progress count is visible.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(260);
    await setCaption(
      page,
      "Marked reviewed: the panel, the row, and the count change together.",
      "4 / 4",
    );
    await recorder.snap(page, 1900);

    if (issues.length) console.log("[gif queue issues]", issues);
    recorder.assemble(path.join(OUT, "gif-1-queue-why-flagged.gif"));
  } finally {
    await context.close();
  }
}

// ---------------------------------------------------------------- GIF 2
async function recordYearGif(browser) {
  const recorder = new Recorder("year");
  const { context, page, issues } = await newQaPage(browser, {
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
  });
  try {
    await page.goto(`${BASE_URL}/test`, { waitUntil: "networkidle" });
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    await installOverlay(page);
    await page.waitForTimeout(200);

    await setCaption(
      page,
      "Combined: numbers-only 70 false alarms vs 96 for the best simple rule — 27.1% fewer.",
      "1 / 4",
    );
    await recorder.snap(page, 1900);

    const toggle = page.getByRole("group", { name: "Choose time period" });
    let cursor = { x: 1180, y: 560 };
    await setCursor(page, cursor.x, cursor.y);

    const y2018 = await centerOf(toggle.getByRole("button", { name: "2018", exact: true }));
    cursor = await moveCursor(page, recorder, cursor, y2018, 6, 55);
    await clickAt(page, recorder, cursor);
    await page.waitForTimeout(380);
    await setCaption(page, "2018: 42 vs 59 — most of the win came from 2018.", "2 / 4");
    await recorder.snap(page, 1900);

    const y2019 = await centerOf(toggle.getByRole("button", { name: "2019", exact: true }));
    cursor = await moveCursor(page, recorder, cursor, y2019, 3, 55);
    await clickAt(page, recorder, cursor);
    await page.waitForTimeout(380);
    await setCaption(page, "2019: 36 vs 38 — near-tied. The margin did not repeat.", "3 / 4");
    await recorder.snap(page, 2200);

    const combined = await centerOf(
      toggle.getByRole("button", { name: "Combined FY2018–19", exact: true }),
    );
    cursor = await moveCursor(page, recorder, cursor, combined, 4, 55);
    await clickAt(page, recorder, cursor);
    await page.waitForTimeout(380);
    await setCaption(
      page,
      "Combined: all four methods, ours first. Lower is better.",
      "4 / 4",
    );
    await recorder.snap(page, 2000);

    if (issues.length) console.log("[gif year issues]", issues);
    recorder.assemble(path.join(OUT, "gif-2-year-toggle.gif"));
  } finally {
    await context.close();
  }
}

const browser = await launchBrowser();
try {
  await recordQueueGif(browser);
  await recordYearGif(browser);
} finally {
  await browser.close();
}
console.log("gifs done");
