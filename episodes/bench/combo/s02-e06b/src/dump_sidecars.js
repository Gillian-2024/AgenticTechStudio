// 临时工具：从 index.html 读 window.__sfx() / window.__state()，写 sfx.json、beats.json、expected_end.json
// Usage: node src/dump_sidecars.js   （在仓库根目录跑）
const fs = require("fs"), path = require("path");
const puppeteer = require("puppeteer-core");
const E = "episodes/bench/combo/s02-e06b/";
(async () => {
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
  const p = await b.newPage();
  await p.setViewport({ width: 1080, height: 1920 });
  await p.goto("file://" + path.resolve(E + "index.html"), { waitUntil: "load" });
  const sfx = await p.evaluate(() => window.__sfx());
  fs.writeFileSync(E + "sfx.json", JSON.stringify(sfx));
  const tl = JSON.parse(fs.readFileSync(E + "timeline.json", "utf8"));
  const exp = {};
  for (const s of tl.shots) exp[s.shot] = await p.evaluate((t) => window.__state(t).order, s.end - 0.05);
  fs.writeFileSync(E + "expected_end.json", JSON.stringify(exp));
  console.log("sfx:", JSON.stringify(sfx));
  console.log("expected_end:", JSON.stringify(exp));
  await b.close();
})();
