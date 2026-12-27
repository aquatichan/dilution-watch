// Shared Playwright helper for QA scripts. Uses the Playwright headless shell
// already cached on this machine, a CHROME_PATH override, or system Chrome.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function resolveChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const cacheCandidates = [
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
  ];
  for (const cache of cacheCandidates) {
    if (!fs.existsSync(cache)) continue;
    const dirs = fs
      .readdirSync(cache)
      .filter((name) => name.startsWith("chromium_headless_shell-"))
      .sort()
      .reverse();
    for (const dir of dirs) {
      const base = path.join(cache, dir);
      const arch = fs
        .readdirSync(base)
        .find((name) => name.startsWith("chrome-headless-shell"));
      if (!arch) continue;
      const binary = path.join(base, arch, "chrome-headless-shell");
      if (fs.existsSync(binary)) return binary;
    }
  }
  const system = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (fs.existsSync(system)) return system;
  throw new Error(
    "No Chromium executable found. Set CHROME_PATH to a Chrome or Chromium binary.",
  );
}

export async function launchBrowser() {
  return chromium.launch({
    executablePath: resolveChrome(),
    headless: true,
    args: ["--hide-scrollbars"],
  });
}

/** Create a page that records console errors, page errors, and failed requests. */
export async function newQaPage(browser, options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport ?? { width: 1440, height: 900 },
    deviceScaleFactor: options.deviceScaleFactor ?? 2,
    reducedMotion: options.reducedMotion ?? "no-preference",
    acceptDownloads: true,
    locale: "en-US",
  });
  const page = await context.newPage();
  const issues = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      issues.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => issues.push(`pageerror: ${error.message}`));
  page.on("requestfailed", (request) => {
    const failure = request.failure();
    issues.push(`requestfailed: ${request.url()} (${failure?.errorText ?? "unknown"})`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) issues.push(`http ${response.status()}: ${response.url()}`);
  });
  return { context, page, issues };
}

export const BASE_URL = process.env.QA_BASE_URL ?? "http://127.0.0.1:4173";

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}
