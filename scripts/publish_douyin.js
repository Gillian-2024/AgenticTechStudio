// Fill one 抖音 video post and stop before 发布: upload video, 竖封面 3:4 + 横封面 4:3, title, 简介 + 话题,
// 合集, 自主声明「内容由AI生成」, 定时发布 time. The script never clicks 发布.
// Runs in a background tab (focus emulation), never brings the window forward.
//
// Same Chrome as publish_bili.js (port 9222, logged-in profile ~/.cache/ats-publish-chrome).
// The 合集 must exist first (创作者中心 › 内容管理 › 作品合集 › 创建合集; it needs a 1:1 cover).
//
// Usage: node publish_douyin.js <publish.md> <section> <final_dir> <file_key> "YYYY-MM-DD HH:MM"
//   reads <key>.mp4, <key>-cover-34.png, <key>-cover-43.png
const fs = require("fs");
const puppeteer = require("puppeteer-core");
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const COL = process.env.ATS_COLLECTION?.trim() || "比特照卡片｜程序设计";

function dy(md, section) {
  const b = fs.readFileSync(md, "utf8").split(/\n## /).find((x) => x.startsWith(section));
  if (!b) throw new Error("no section " + section);
  const part = b.split("**抖音**\n")[1].split("\n**")[0];
  const title = part.match(/^标题：(.*)$/m)[1].trim();
  const topics = part.match(/^话题：(.*)$/m)[1].split(/\s+/).map((t) => t.replace(/^#/, "")).filter(Boolean);
  return { title, topics };
}

(async () => {
  const [md, section, dir, key, when] = process.argv.slice(2);
  const { timestamp, navigateMonth } = require("./schedule");
  timestamp(when);
  const m = dy(md, section);
  const b = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null, protocolTimeout: 90000 });
  let g, fresh = true;
  for (const x of await b.pages())
    if (x.url().includes("creator.douyin.com/creator-micro/content/post/video") && (await x.evaluate((k) => document.body.dataset.atsKey == k, key).catch(() => false))) { g = x; fresh = false; }
  if (!g) g = await b.newPage();
  { const c = await g.createCDPSession(); await c.send("Emulation.setFocusEmulationEnabled", { enabled: true }); }
  await g.setViewport({ width: 1440, height: 1500 });   // the cover dialog's 完成 sits low

  const click = async (fn, arg) => {
    await g.evaluate(() => document.querySelectorAll("[data-q]").forEach((x) => x.removeAttribute("data-q")));
    if (!(await g.evaluate(fn, arg))) return false;
    const e = await g.$("[data-q]");
    await e.evaluate((x) => x.scrollIntoView({ block: "center" })); await S(300);
    const bx = await e.boundingBox(); if (!bx) return false;
    await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await S(1500); return true;
  };
  const leaf = (t) => { const e = [...document.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().width > 0 && x.childElementCount <= 1 && x.innerText?.trim() == t).pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true; };

  if (fresh) {
    await g.goto("https://creator.douyin.com/creator-micro/content/upload", { waitUntil: "networkidle2" });
    await S(1500);
    await click(leaf, "放弃");   // "继续编辑上次未发布的视频？"
    await (await g.waitForSelector("input[type=file]", { timeout: 30000 })).uploadFile(`${dir}/${key}.mp4`);
    await g.waitForFunction(() => /作品描述/.test(document.body.innerText) && !!document.querySelector(".zone-container"), { timeout: 240000 });
    await g.evaluate((k) => { document.body.dataset.atsKey = k; }, key);
    await S(4000);
  }
  await click(leaf, "我知道了");

  // title
  const T = 'input[placeholder^="填写作品标题"]';
  if ((await g.$eval(T, (x) => x.value)) != m.title) {
    await g.$eval(T, (x) => { x.scrollIntoView({ block: "center" }); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(x, ""); x.dispatchEvent(new Event("input", { bubbles: true })); });
    await g.click(T); await g.keyboard.type(m.title);
  }

  // 简介: topics only, each picked from the # suggestion box so it becomes a real topic
  const ED = ".zone-container";
  const have = await g.$eval(ED, (x) => x.innerText);
  if (!m.topics.every((t) => have.includes("#" + t))) {
    const bx = await (await g.$(ED)).boundingBox(); await g.mouse.click(bx.x + 30, bx.y + 15);
    await g.keyboard.down("Meta"); await g.keyboard.press("a"); await g.keyboard.up("Meta"); await g.keyboard.press("Backspace");
    for (const t of m.topics) {
      await g.keyboard.type("#" + t, { delay: 40 }); await S(2000);
      const ok = await click((t) => { const e = [...document.querySelectorAll("[class*=tag-hash-]")].find((x) => x.getBoundingClientRect().width > 0 && /^tag-/.test(x.className) && x.innerText.split(/\s/)[0] == "#" + t); if (!e) return false; e.setAttribute("data-q", "1"); return true; }, t);
      if (!ok) await g.keyboard.press("Space");
      await S(400);
    }
  }

  const D = '[...document.querySelectorAll("[class*=modal]")].filter((e) => e.getBoundingClientRect().width > 300).pop()';
  // covers: 竖 tab first, then the 横 tab (a step div at the top of the dialog), then 完成
  const coverSizes = () => g.evaluate(() => [...document.querySelectorAll("img")].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 40 && r.width < 200 && r.height > 60 && r.height <= 120; }).map((i) => Math.round(i.getBoundingClientRect().width) + "x" + Math.round(i.getBoundingClientRect().height)));
  const hasCovers = async () => { const c = await coverSizes(); return c.includes("90x120") && c.includes("160x120"); };
  if (!(await hasCovers()) || fresh) {
  for (let i = 0; i < 3 && !(await g.evaluate(new Function(`return !!${D}`))); i++) {
    await click(() => { const e = [...document.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().width > 0 && x.childElementCount <= 1 && x.innerText?.trim() == "选择封面")[0]; if (!e) return false; e.setAttribute("data-q", "1"); return true; });
    await S(1500);
  }
  if (!(await g.evaluate(new Function(`return !!${D}`)))) throw new Error("cover dialog did not open");
  const up = async (f) => {
    const h = await g.evaluateHandle(new Function(`return [...${D}.querySelectorAll("input[type=file]")].find((i) => { const a = i.closest("[class*=selectArea]"); return a && a.getBoundingClientRect().width > 0; })`));
    await h.asElement().uploadFile(f); await S(4500);
  };
  const tab = (t) => click(new Function(`const e = [...${D}.querySelectorAll("[class*=step-]")].find((x) => x.innerText.trim() == "${t}"); if (!e) return false; e.setAttribute("data-q", "1"); return true;`));
  await tab("设置竖封面"); await up(`${dir}/${key}-cover-34.png`);
  await tab("设置横封面"); await up(`${dir}/${key}-cover-43.png`);
  await click(new Function(`const e = [...${D}.querySelectorAll("button")].find((x) => x.innerText.trim() == "完成"); if (!e) return false; e.setAttribute("data-q", "1"); return true;`));
  await S(2500);
  }

  // 合集
  if (!(await g.evaluate((n) => document.body.innerText.includes(n), COL))) {
    await click(leaf, "请选择合集"); await click(leaf, COL);
  }
  // 自主声明
  if (!(await g.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.childElementCount == 0 && x.innerText?.trim() == "自主声明"); return /内容由AI生成/.test(e?.parentElement?.parentElement?.innerText || ""); }))) {
    await click(leaf, "请选择自主声明"); await click(leaf, "内容由AI生成");
    await click(() => { const e = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && x.innerText.trim() == "确定").pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true; });
  }

  // 定时发布: radio, then type into the 日期和时间 input
  await click(() => { const e = [...document.querySelectorAll("label,span,div")].filter((x) => x.getBoundingClientRect().width > 0 && x.childElementCount <= 2 && x.innerText?.trim() == "定时发布").pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true; });
  // Semi datepicker: pick the day, switch to time, then hour and minute wheels (each value repeats
  // several times as the wheel loops, so click the copy nearest the wheel's centre and re-check)
  const TI = 'input[placeholder="日期和时间"]';
  const cur = () => g.$eval(TI, (x) => x.value);
  const [day, hm] = when.split(" "); const [Y, Mo, D0] = day.split("-").map(Number); const [hh, mm] = hm.split(":");
  const openPicker = async () => { if (!(await g.$(".semi-datepicker-switch"))) { const e = await g.$(TI); await e.evaluate((x) => x.scrollIntoView({ block: "center" })); await S(300); const bx = await e.boundingBox(); await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await S(1200); } };
  for (let k = 0; k < 3 && (await cur()).slice(0, 10) != day; k++) {
    await openPicker();
    await navigateMonth(when,
      () => g.$eval(".semi-datepicker-navigation", x => x.innerText),
      async dir => {
        if (!await click(dir => {
          const buttons = [...document.querySelectorAll(".semi-datepicker-navigation button")];
          const e = dir > 0 ? buttons.at(-1) : buttons[0];
          if (!e || e.disabled) return false;
          e.setAttribute("data-q", "1");
          return true;
        }, dir)) throw Error("Month arrow not found");
      });
    await click((D0) => { const e = [...document.querySelectorAll(".semi-datepicker-day")].find((x) => x.getBoundingClientRect().width > 0 && x.innerText.trim() == String(D0) && !/disabled|offset/.test(x.className)); if (!e) return false; e.setAttribute("data-q", "1"); return true; }, D0);
  }
  const wheel = async (cls, v, at) => {
    for (let k = 0; k < 4 && (await cur()).slice(at, at + 2) != v; k++) {
      await openPicker();
      if (!(await g.$(".semi-scrolllist-item-wheel"))) await click(() => { const e = document.querySelector(".semi-datepicker-switch-time"); if (!e) return false; e.setAttribute("data-q", "1"); return true; });
      await click(({ cls, v }) => { const w = [...document.querySelectorAll(".semi-scrolllist-item-wheel")].find((x) => x.className.includes(cls)); if (!w) return false; const r = w.getBoundingClientRect(); const mid = r.y + r.height / 2;
        const ls = [...w.querySelectorAll("li")].filter((x) => x.innerText.replace("时", "").replace("分", "").trim() == v).sort((a, b) => Math.abs(a.getBoundingClientRect().y - mid) - Math.abs(b.getBoundingClientRect().y - mid));
        if (!ls.length) return false; ls[0].setAttribute("data-q", "1"); return true; }, { cls, v });
    }
  };
  await wheel("list-hour", hh, 11); await wheel("list-minute", mm, 14);
  await g.mouse.click(5, 300); await S(600);

  const got = await g.evaluate((COL) => {
    const near = (t) => { const e = [...document.querySelectorAll("*")].find((x) => x.childElementCount == 0 && x.innerText?.trim() == t); return e?.parentElement?.parentElement?.innerText || ""; };
    return {
      title: document.querySelector('input[placeholder^="填写作品标题"]').value,
      desc: document.querySelector(".zone-container").innerText,
      covers: [...document.querySelectorAll("img")].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 40 && r.width < 200 && r.height > 60 && r.height <= 120; }).map((i) => Math.round(i.getBoundingClientRect().width) + "x" + Math.round(i.getBoundingClientRect().height)),
      collection: document.body.innerText.includes(COL),
      ai: /内容由AI生成/.test(near("自主声明")),
      time: document.querySelector('input[placeholder="日期和时间"]')?.value,
    };
  }, COL);
  console.log(JSON.stringify(got));
  // 2026-12-13: 抖音 PC 端「设置竖封面」是 AI 封面编辑器。文件选择器能弹出、预览也能出现，
  // 但「完成」不保证把图片提交到作品上——第一季 11 集全部没生效（列表缩略图仍是视频首帧）。
  // 因此封面不再计入 READY 条件；发布后必须去内容管理核对缩略图，必要时在 App 里修改封面。
  const ok = got.title == m.title && m.topics.every((t) => got.desc.includes("#" + t)) && got.collection && got.ai && got.time == when;
  if (!ok) process.exitCode = 1;
  console.log(ok ? `READY ${key} ${when} (filled; click 发布 to schedule)` : "CHECK FAILED; page left open, rerun reuses it");
  console.log("WARNING 抖音封面：PC 端上传封面不可信（2026-12-13 第一季 11 集全部未生效）；发布后必须核对作品列表缩略图，必要时在 App 修改封面。");
  b.disconnect();
})();
