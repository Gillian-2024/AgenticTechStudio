// Cut a flashback clip out of a finished episode page as a JPEG sequence, for recap videos.
// The recap page swaps <img src> by frame index inside its own seek(t), so it stays deterministic.
//
// Usage: node grab_frames.js <episode index.html> <t0> <t1> <out_dir> [fps=15] [width=720] [hide_subs=1]
// Writes <out_dir>/f0000.jpg ... and <out_dir>/clip.json {fps, n, width, height}.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const [html, a, z, out, fpsArg = "15", wArg = "720", hide = "1"] = process.argv.slice(2);
  const t0 = Number(a), t1 = Number(z), fps = Number(fpsArg), w = Number(wArg), h = Math.round(w * 1920 / 1080);
  fs.mkdirSync(out, { recursive: true });
  const b = await puppeteer.launch({ executablePath: CHROME });
  const g = await b.newPage();
  await g.setViewport({ width: 1080, height: 1920, deviceScaleFactor: w / 1080 });
  await g.goto("file://" + path.resolve(html), { waitUntil: "load" });
  const n = Math.max(1, Math.round((t1 - t0) * fps));
  for (let i = 0; i < n; i++) {
    await g.evaluate((t, hide) => {
      window.seek(t);
      if (hide === "1") for (const id of ["sub", "subs", "caption"]) { const e = document.getElementById(id); if (e) e.style.visibility = "hidden"; }
    }, t0 + i / fps, hide);
    await g.screenshot({ path: path.join(out, `f${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 82 });
  }
  await b.close();
  fs.writeFileSync(path.join(out, "clip.json"), JSON.stringify({ src: html, t0, t1, fps, n, width: w, height: h }));
  console.log(`${out}: ${n} frames`);
})();
