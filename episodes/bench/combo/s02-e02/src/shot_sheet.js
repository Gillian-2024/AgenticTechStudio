// Per-shot still sheet for the "stills first" check: N frames at given times, tiled into one PNG.
//
// Usage: node shot_sheet.js <index.html> <out.png> <t1> <t2> <t3> [...]
// Canvas size: VIDEO_SIZE (default 1080x1920). Needs ffmpeg on PATH.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const puppeteer = require("puppeteer-core");
const [W, H] = (process.env.VIDEO_SIZE || "1080x1920").split("x").map(Number);
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const [html, out, ...ts] = process.argv.slice(2);
  const times = ts.map(Number), n = times.length, cols = Math.min(n, 3);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sheet-"));
  const browser = await puppeteer.launch({ executablePath: CHROME });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewport({ width: W, height: H });
  await page.goto("file://" + path.resolve(html), { waitUntil: "load" });
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.seek(t), times[i]);
    await page.screenshot({ path: path.join(tmp, `s${String(i).padStart(3, "0")}.png`) });
  }
  await browser.close();
  const rows = Math.ceil(n / cols);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path.join(tmp, "s%03d.png"),
    "-vf", `scale=360:-1,tile=${cols}x${rows}:padding=6:color=white`, "-frames:v", "1", out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(out, times.map((t) => t.toFixed(2)).join(" "), errors.length ? "ERRORS: " + errors.join(" | ") : "no console errors");
})();
