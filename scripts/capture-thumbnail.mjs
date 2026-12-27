// Render the 1536×1024 (3:2) Devpost thumbnail from design/thumbnail.html,
// then verify the exact visible text and safe margins before saving.
// Usage: npm run qa:thumbnail
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "./lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "packet", "thumbnail-1536x1024.png");
const WIDTH = 1536;
const HEIGHT = 1024;
const SAFE = 48;

// The only text allowed on the thumbnail, in visual reading order.
const ALLOWED_TEXTS = [
  "Dilution Watch",
  "Which small-caps dilute you next?",
  "70 vs 96",
  "false alarms — 27% fewer",
  "3,204 company-years, FY2018–19",
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".woff2": "font/woff2",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const server = http.createServer((request, response) => {
  const urlPath = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    response.writeHead(404);
    response.end("not found");
    return;
  }
  response.writeHead(200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(response);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const browser = await launchBrowser();

const failures = [];
try {
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${port}/design/thumbnail.html`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);

  const report = await page.evaluate(
    ({ allowed, width, height, safe }) => {
      const normalized = document.body.innerText.replace(/\s+/g, " ").trim();
      const expected = allowed.join(" ");
      const fonts = {
        fraunces: document.fonts.check('600 124px "Fraunces"'),
        publicSans: document.fonts.check('700 43px "Public Sans"'),
        plexMono: document.fonts.check('600 36px "Plex Mono"'),
      };
      const selectors = [".brand", ".headline", ".stat-number", ".stat-sub", ".foot > span:first-child"];
      const boxes = selectors.map((selector) => {
        const element = document.querySelector(selector);
        const rect = element.getBoundingClientRect();
        return {
          selector,
          left: Math.round(rect.left),
          top: Math.round(rect.top),
          right: Math.round(rect.right),
          bottom: Math.round(rect.bottom),
          text: element.textContent.replace(/\s+/g, " ").trim(),
        };
      });
      const marginViolations = boxes.filter(
        (box) =>
          box.left < safe ||
          box.top < safe ||
          box.right > width - safe ||
          box.bottom > height - safe,
      );
      const overflow = {
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
      };
      return { normalized, expected, fonts, boxes, marginViolations, overflow };
    },
    { allowed: ALLOWED_TEXTS, width: WIDTH, height: HEIGHT, safe: SAFE },
  );

  if (report.normalized !== report.expected) {
    failures.push(`Visible text mismatch.\nExpected: ${report.expected}\nActual:   ${report.normalized}`);
  }
  if (!Object.values(report.fonts).every(Boolean)) {
    failures.push(`Fonts not loaded: ${JSON.stringify(report.fonts)}`);
  }
  if (report.marginViolations.length > 0) {
    failures.push(`Safe-margin violations: ${JSON.stringify(report.marginViolations)}`);
  }
  if (report.overflow.scrollWidth > WIDTH || report.overflow.scrollHeight > HEIGHT) {
    failures.push(`Overflow: ${JSON.stringify(report.overflow)}`);
  }

  await page.screenshot({ path: OUT, type: "png" });
  console.log("Thumbnail text (normalized):", report.normalized);
  console.log("Fonts:", report.fonts);
  console.log("Boxes:", report.boxes.map((b) => `${b.selector} [${b.left},${b.top} → ${b.right},${b.bottom}]`).join(" | "));
  console.log(`Saved ${path.relative(ROOT, OUT)} at ${WIDTH}×${HEIGHT}`);
  await context.close();
} finally {
  await browser.close();
  server.close();
}

if (failures.length > 0) {
  console.error("THUMBNAIL CHECK FAILED:\n- " + failures.join("\n- "));
  process.exit(1);
}
console.log("Thumbnail check passed: exact text, fonts loaded, safe margins, no overflow.");
