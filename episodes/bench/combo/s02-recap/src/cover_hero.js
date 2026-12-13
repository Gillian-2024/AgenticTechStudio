// Render the hero frame for the cover: the 3x3 knowledge grid of shot 15, with the header pill and the subtitle hidden
// (cover-rules: 在原帧上隐藏那个元素). scripts/cover_v2.js then lays the badge / title / hook over it.
//
// Usage: NODE_PATH=$HOME/.cache/ats-tools/node_modules node episodes/bench/combo/s02-recap/src/cover_hero.js [t=44.6] [out=src/frames/cover-hero.png]
const path = require("path");
const puppeteer = require("puppeteer-core");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const E = "episodes/bench/combo/s02-recap/";

(async () => {
  const [t = "44.6", out = E + "src/frames/cover-hero.png"] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const g = await b.newPage();
  await g.setViewport({ width: 1080, height: 1920 });
  await g.goto("file://" + path.resolve(E + "index.html"), { waitUntil: "load" });
  await g.evaluate((t) => {
    window.seek(+t);
    for (const id of ["sub", "head", "bar"]) { const e = document.getElementById(id); if (e) e.style.visibility = "hidden"; }
  }, t);
  await g.screenshot({ path: out });
  await b.close();
  console.log("wrote", out, "at t =", t);
})();
