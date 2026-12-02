// Landscape covers (16:9 and 4:3) from a finished vertical cover, for B站 and other feeds that need both.
// Same badge / title / hook as the vertical cover on the left; the vertical cover's whole hero band
// (y 640-1680, see cover-rules) on the right, scaled to fit (never cropped), on
// the cover's cream ground, so signs, labels and characters at the band's edges stay readable in both ratios.
//
// Usage: node cover_wide.js <cover-final.png> <out_prefix> <tag> <subject> <title> <accent> <hook> [hero_x=50]
//   writes <out_prefix>-169.png (1920x1080) and <out_prefix>-43.png (1440x1080)
//   hero_x: unused, kept so old command lines still run.
const fs = require("fs");
const puppeteer = require("puppeteer-core");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const [src, out, tag, subject, title, accent, hook, hx = "50"] = process.argv.slice(2);
  const img = fs.readFileSync(src).toString("base64");
  const T = title.replace(/\[(.+?)\]/g, `<b>$1</b>`);
  const len = [...title.replace(/[\[\]]/g, "")].reduce((a, c) => a + (/[\x00-\x7f]/.test(c) ? 0.6 : 1), 0);
  const b = await puppeteer.launch({ executablePath: CHROME });
  const g = await b.newPage();
  for (const [k, W, L] of [["169", 1920, 760], ["43", 1440, 560]]) {
    const fs1 = Math.min(128, Math.floor((L - 90) / len));
    // fit the 1080x1040 hero band inside the right column with a 30 px margin
    const k0 = Math.min((W - L - 60) / 1080, (1080 - 60) / 1040), FW = Math.round(1080 * k0), FH = Math.round(1040 * k0);
    await g.setViewport({ width: W, height: 1080 });
    await g.setContent(`<html><head><meta charset="utf-8"><style>
    html,body{margin:0;width:${W}px;height:1080px;overflow:hidden;background:#fbf3e4;font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
    #h{position:absolute;left:${L}px;top:0;width:${W - L}px;height:1080px;overflow:hidden}
    #h .bg,#h .fg{position:absolute;background:url(data:image/png;base64,${img}) no-repeat}
    #h .bg{display:none}
    #h .fg{left:${Math.round((W - L - FW) / 2)}px;top:${Math.round((1080 - FH) / 2)}px;width:${FW}px;height:${FH}px;background-size:${FW}px auto;background-position:0 ${-Math.round(640 * FW / 1080)}px;border-radius:28px;box-shadow:0 10px 40px rgba(59,42,94,.18)}
    #t{position:absolute;left:0;top:0;width:${L}px;height:1080px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px}
    .badge{display:inline-flex;align-items:center;gap:14px;padding:12px 26px 12px 14px;border-radius:999px;background:#3b2a5e;color:#fdf3e1;font-size:34px;font-weight:800;white-space:nowrap}
    .badge i{font-style:normal;background:#ffc79e;color:#3b2a5e;border-radius:999px;padding:5px 18px;font-size:30px}
    h1{margin:0;font-size:${fs1}px;line-height:1.1;font-weight:900;color:#3b2a5e;letter-spacing:3px;white-space:nowrap}
    h1 b{color:${accent}}
    .hook{transform:rotate(-1.5deg);padding:14px 32px;border-radius:24px;background:#fff;border:6px solid #3b2a5e;color:#3b2a5e;font-size:${k == "43" ? 40 : 46}px;font-weight:800;white-space:nowrap;box-shadow:0 10px 0 #3b2a5e}
    </style></head><body><div id="h"><div class="bg"></div><div class="fg"></div></div>
    <div id="t"><div class="badge"><i>${tag}</i>${subject}</div><h1>${T}</h1><div class="hook">${hook}</div></div></body></html>`);
    // shrink the title until it fits the text column with a 40 px margin each side
    await g.evaluate((L) => { const h = document.querySelector("h1"); let f = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > L - 80 && f > 40) h.style.fontSize = (f -= 2) + "px"; }, L);
    await g.screenshot({ path: `${out}-${k}.png` });
  }
  await b.close();
  console.log(out);
})();
