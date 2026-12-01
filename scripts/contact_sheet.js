// Contact sheet for a deterministic seek(t) page: N evenly spaced frames tiled in one PNG.
// Used for the main session's spot check before any inspection or fix round.
//
// Usage: node contact_sheet.js <index.html> <duration_s> <out.png> [n=12] [cols=6]
// Canvas size: VIDEO_SIZE (default 1080x1920). Needs ffmpeg on PATH.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const puppeteer = require("puppeteer-core");
const [W, H] = (process.env.VIDEO_SIZE || "1080x1920").split("x").map(Number);
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const [html, durArg, out, nArg = "12", colsArg = "6"] = process.argv.slice(2);
  const dur = Number(durArg), n = Number(nArg), cols = Number(colsArg);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sheet-"));
  const browser = await puppeteer.launch({ executablePath: CHROME });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H });
  await page.goto("file://" + path.resolve(html), { waitUntil: "load" });
  for (let i = 0; i < n; i++) {
    const t = Math.round(((i + 0.5) * dur / n) * 100) / 100;
    await page.evaluate((t) => window.seek(t), t);
    await page.screenshot({ path: path.join(tmp, `s${String(i).padStart(3, "0")}.png`) });
  }
  await browser.close();
  const rows = Math.ceil(n / cols);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path.join(tmp, "s%03d.png"),
    "-vf", `scale=270:-1,tile=${cols}x${rows}:padding=6:color=white`, "-frames:v", "1", out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(out);
})();
