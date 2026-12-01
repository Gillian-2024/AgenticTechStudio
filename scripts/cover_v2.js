// Season cover template: one layout for every episode.
//   top  y 200-640   badge · knowledge-point title (what you learn) · playful hook pill
//   hero y 640-1680  a real frame of the episode (subtitles hidden), subject centred
//   3:4 feed crop (y 240-1680) keeps badge, title and hero; the bottom 240 px is floor only
//
// Usage: node cover_v2.js <index.html> <t_seconds> <out.png> <tag> <subject> <title> <accent> <hook> [shift_y=0] [zoom=1]
//   title: plain text; wrap the accent part in [ ] e.g. "[IP地址]是什么"
//   shift_y / zoom move and scale the frame so the subject sits in the hero band.
//   <index.html> may instead be a .png (an existing illustration) used as the hero as is.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const [html, t, out, tag, subject, title, accent, hook, shift = "0", zoom = "1.015"] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: CHROME });
  const g = await b.newPage();
  await g.setViewport({ width: 1080, height: 1920 });
  let frame;
  if (html.endsWith(".png")) frame = fs.readFileSync(html).toString("base64");
  else {
    await g.goto("file://" + path.resolve(html), { waitUntil: "load" });
    await g.evaluate((t) => { window.seek(+t); for (const id of ["sub", "subs", "caption"]) { const e = document.getElementById(id); if (e) e.style.visibility = "hidden"; } }, t);
    frame = await g.screenshot({ encoding: "base64" });
  }
  const len = [...title.replace(/[\[\]]/g, '')].reduce((a, c) => a + (/[\x00-\x7f]/.test(c) ? 0.6 : 1), 0);
  const fs1 = Math.min(150, Math.floor(960 / len));
  const T = title.replace(/\[(.+?)\]/g, `<b>$1</b>`);
  await g.setContent(`<html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
  #f{position:absolute;left:0;top:0;width:1080px;height:1920px;background:url(data:image/png;base64,${frame}) center/cover;transform:translateY(${shift}px) scale(${zoom});transform-origin:50% 0}   /* zoom >1 also pushes the player's progress bar off the bottom */
  #top{position:absolute;left:0;top:0;width:1080px;height:760px;background:linear-gradient(180deg,#fbf3e4 0%,#fbf3e4 76%,rgba(251,243,228,0) 100%)}
  .badge{position:absolute;left:50%;top:232px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:14px;padding:12px 26px 12px 14px;border-radius:999px;background:#3b2a5e;color:#fdf3e1;font-size:36px;font-weight:800;white-space:nowrap}
  .badge i{font-style:normal;background:#ffc79e;color:#3b2a5e;border-radius:999px;padding:5px 18px;font-size:32px}
  h1{position:absolute;left:0;width:1080px;top:318px;margin:0;text-align:center;font-size:${fs1}px;line-height:1.08;font-weight:900;color:#3b2a5e;letter-spacing:4px;white-space:nowrap}
  h1 b{color:${accent}}
  .hook{position:absolute;left:50%;top:510px;transform:translateX(-50%) rotate(-1.5deg);padding:16px 36px;border-radius:24px;background:#fff;border:6px solid #3b2a5e;color:#3b2a5e;font-size:52px;font-weight:800;white-space:nowrap;box-shadow:0 10px 0 #3b2a5e}
  </style></head><body><div id="f"></div><div id="top"></div>
  <div class="badge"><i>${tag}</i>${subject}</div><h1>${T}</h1><div class="hook">${hook}</div></body></html>`);
  await g.screenshot({ path: out });
  await b.close();
  console.log(out);
})();
