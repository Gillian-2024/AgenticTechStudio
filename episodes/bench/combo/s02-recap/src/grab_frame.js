// Cut one flashback frame out of a finished episode page, for the recap video.
// Same idea as scripts/grab_frames.js (which the recap was asked to use), with one addition: it also hides the
// source episode's progress bar (#bar) and the rest of its HUD, so no yellow / blue / purple strip is left along the
// bottom edge of the frame. scripts/grab_frames.js only hides #sub / #subs / #caption and has no option for the bar.
//
// Usage: node grab_frame.js <episode index.html> <t_seconds> <out.jpg> [width=720]
//   writes <out.jpg> (the whole 9:16 page at <width> px, subtitles + progress bar hidden)
const path = require("path");
const puppeteer = require("puppeteer-core");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const HIDE = ["sub", "subs", "caption", "bar", "progress", "hud"];

(async () => {
  const [html, tArg, out, wArg = "720"] = process.argv.slice(2);
  const w = Number(wArg);
  const b = await puppeteer.launch({ executablePath: CHROME });
  const g = await b.newPage();
  await g.setViewport({ width: 1080, height: 1920, deviceScaleFactor: w / 1080 });
  await g.goto("file://" + path.resolve(html), { waitUntil: "load" });
  await g.evaluate((t, hide) => {
    window.seek(t);
    for (const id of hide) { const e = document.getElementById(id); if (e) e.style.visibility = "hidden"; }
  }, Number(tArg), HIDE);
  await g.screenshot({ path: out, type: "jpeg", quality: 82 });
  await b.close();
  console.log(`${out} @ ${tArg}s (${w}px, hidden: ${HIDE.join(", ")})`);
})();
