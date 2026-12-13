// Export sfx.json from the built page. Run from the repo root:
//   NODE_PATH=$HOME/.cache/ats-tools/node_modules node episodes/bench/combo/s02-recap/src/export_sfx.js
// Reads window.__sfx() (click / ding moments derived from timeline.json) and writes s02-recap/sfx.json,
// which src/mix_sfx.sh mixes into voiceover_sfx.m4a.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const E = "episodes/bench/combo/s02-recap/";
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.setViewport({ width: 1080, height: 1920 });
  await p.goto("file://" + path.resolve(E + "index.html"), { waitUntil: "load" });
  const sfx = await p.evaluate(() => window.__sfx());
  await b.close();
  if (errors.length) { console.error("page errors:", errors); process.exit(1); }
  const round = (a) => a.map((t) => Math.round(t * 1000) / 1000);
  const out = { click: round(sfx.click), ding: round(sfx.ding), pop: round(sfx.pop) };
  fs.writeFileSync(E + "sfx.json", JSON.stringify(out) + "\n");
  console.log("wrote", E + "sfx.json", out.click.length, "clicks,", out.ding.length, "dings,", out.pop.length, "pops");
})();
