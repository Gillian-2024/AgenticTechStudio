// Fill one 小红书 video note and stop before 发布: upload video, set the 3:4 cover, title, body + topics,
// 合集, 原创声明, 内容类型声明「笔记含AI合成内容」, 定时发布 time. The script never clicks 发布.
// Runs in a background tab (focus emulation), never brings the window forward.
//
// Same Chrome as publish_bili.js (port 9222, logged-in profile ~/.cache/ats-publish-chrome).
//
// Usage: node publish_xhs.js <publish.md> <section> <final_dir> <file_key> "YYYY-MM-DD HH:MM"
//   reads <key>.mp4 and <key>-cover-34.png (the vertical cover cropped to 3:4, y 205-1645)
const fs = require("fs");
const puppeteer = require("puppeteer-core");
const S = (ms) => new Promise((r) => setTimeout(r, ms));

function xhs(md, section) {
  const b = fs.readFileSync(md, "utf8").split(/\n## /).find((x) => x.startsWith(section));
  if (!b) throw new Error("no section " + section);
  const part = b.split("**小红书**\n")[1].split("\n**")[0];
  const title = part.match(/^标题：(.*)$/m)[1];
  const lines = part.split("\n");
  const i = lines.findIndex((l) => l.startsWith("正文："));
  const j = lines.findIndex((l) => l.startsWith("#"));
  const body = lines.slice(i + 1, j).filter(Boolean);
  const topics = lines[j].split(/\s+/).map((t) => t.replace(/^#/, "")).filter(Boolean);
  return { title, body, topics };
}

(async () => {
  const [md, section, dir, key, when] = process.argv.slice(2);
  const { timestamp, navigateMonth } = require("./schedule");
  timestamp(when);
  const m = xhs(md, section);
  const b = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null, protocolTimeout: 90000 });
  // reuse a publish page that already holds this video
  let g, fresh = true;
  for (const x of await b.pages())
    if (x.url().includes("creator.xiaohongshu.com/publish") && (await x.evaluate((k) => document.body.innerText.includes(k + ".mp4"), key).catch(() => false))) { g = x; fresh = false; }
  if (!g) g = await b.newPage();
  { const c = await g.createCDPSession(); await c.send("Emulation.setFocusEmulationEnabled", { enabled: true }); }
  await g.setViewport({ width: 1440, height: 1300 });   // the cover dialog's 完成 sits below a 1000 px viewport

  const click = async (fn, arg) => {   // tag the element in page, then a real mouse click on its centre
    await g.evaluate(() => document.querySelectorAll("[data-q]").forEach((x) => x.removeAttribute("data-q")));
    if (!(await g.evaluate(fn, arg))) return false;
    const e = await g.$("[data-q]");
    await e.evaluate((x) => x.scrollIntoView({ block: "center" })); await S(300);
    const bx = await e.boundingBox(); if (!bx) return false;
    await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await S(1200); return true;
  };
  const byText = (t) => { const e = [...document.querySelectorAll("button,span,div")].filter((x) => x.getBoundingClientRect().width > 0 && x.childElementCount <= 1 && x.innerText?.trim() == t).pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true; };

  if (fresh) {
    await g.goto("https://creator.xiaohongshu.com/publish/publish?source=official&from=tab_switch", { waitUntil: "networkidle2" });
    await (await g.waitForSelector('input[type=file]', { timeout: 30000 })).uploadFile(`${dir}/${key}.mp4`);
    await g.waitForFunction(() => /重新上传/.test(document.body.innerText) && !!document.querySelector('input[placeholder^="填写标题"]'), { timeout: 240000 });
    await S(3000);
  }
  await click(byText, "我知道了");

  // cover: hover reveals 编辑封面; the dialog has an image input; 完成 closes it
  const coverOpen = () => g.evaluate(() => [...document.querySelectorAll(".d-modal-mask")].some((e) => e.getBoundingClientRect().width > 0 && e.innerText.includes("设置封面")));
  let img = (await coverOpen()) ? await g.$('input[type=file][accept^="image"]') : null;
  for (let i = 0; i < 3 && !img && !(await coverOpen()); i++) {
    const cv = await g.$(".cover .default"); await cv.evaluate((x) => x.scrollIntoView({ block: "center" })); await S(400);
    const cb = await cv.boundingBox(); await g.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await S(900);
    const eb = await (await g.$(".cover-edit-entry")).boundingBox();
    if (eb) { await g.mouse.click(eb.x + eb.width / 2, eb.y + eb.height / 2); }
    img = await g.waitForSelector('input[type=file][accept^="image"]', { timeout: 8000 }).catch(() => null);
    if (!img) await g.mouse.move(10, 10);
  }
  if (img) { await img.uploadFile(`${dir}/${key}-cover-34.png`); await S(5000); }
  else if (!(await coverOpen())) throw new Error("cover dialog did not open");
  await click(() => { const e = [...document.querySelectorAll(".circle-button-content, button, span")].filter((x) => x.getBoundingClientRect().width > 0 && x.innerText?.trim() == "完成").pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true; });
  await S(2500);
  if (await coverOpen()) throw new Error("cover dialog still open after 完成");

  // title
  const T = 'input[placeholder^="填写标题"]';
  if ((await g.$eval(T, (x) => x.value)) != m.title) {
    await g.$eval(T, (x) => { x.scrollIntoView({ block: "center" }); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(x, ""); x.dispatchEvent(new Event("input", { bubbles: true })); });
    await g.click(T); await g.keyboard.type(m.title);
  }

  // body, then each topic via the # suggestion box (pick the exact match so it becomes a real topic)
  const ED = ".tiptap.ProseMirror";
  const bodyDone = await g.$eval(ED, (x, m) => m.body.every((l) => x.innerText.includes(l)) && m.topics.every((t) => x.innerText.includes("#" + t + "[话题]#")), m);
  if (!bodyDone) {
  await g.$eval(ED, (x) => { x.scrollIntoView({ block: "center" }); x.innerHTML = "<p></p>"; x.dispatchEvent(new Event("input", { bubbles: true })); });
  await g.click(ED); await S(300);
  for (const [i, l] of m.body.entries()) { if (i) await g.keyboard.press("Enter"); await g.keyboard.type(l); }
  await g.keyboard.press("Enter");
  for (const t of m.topics) {
    await g.keyboard.type("#" + t, { delay: 30 }); await S(1800);
    const ok = await g.evaluate((t) => { const e = [...document.querySelectorAll(".item")].find((x) => x.getBoundingClientRect().width > 0 && x.innerText.split("\n")[0].trim() == "#" + t); if (!e) return false; e.setAttribute("data-q", "1"); return true; }, t);
    if (ok) { const bx = await (await g.$("[data-q]")).boundingBox(); await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await S(600); }
    else { await g.keyboard.press("Space"); }
  }
  }

  // 原创声明 switch (may open a confirm dialog)
  const sw = (label) => g.evaluate((label) => { const w = [...document.querySelectorAll(".custom-switch-card")].find((x) => x.innerText.includes(label)); return !!w?.querySelector("input")?.checked; }, label);
  // 合集: join the season collection, creating it the first time
  const COL = process.env.ATS_COLLECTION?.trim() || "比特照卡片｜程序设计";
  if (!(await g.evaluate((n) => (document.querySelector(".collection-plugin-wrapper")?.innerText || "").includes(n), COL))) {
    await click(() => { const e = document.querySelector(".collection-plugin-wrapper"); e.setAttribute("data-q", "1"); return true; });
    if (!(await click((n) => { const e = [...document.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().width > 0 && x.childElementCount == 0 && x.innerText?.trim() == n).pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true; }, COL))) {
      await click(byText, "创建合集");
      const mk = '[...document.querySelectorAll(".d-modal-mask")].find((e) => e.getBoundingClientRect().width > 0 && e.innerText.includes("创建合集"))';
      await (await g.evaluateHandle(new Function(`return ${mk}.querySelector("input")`))).click(); await g.keyboard.type(COL);
      await (await g.evaluateHandle(new Function(`return ${mk}.querySelector("textarea")`))).click(); await g.keyboard.type("小老鼠比特摘下信封系上围裙，在作坊里照着指令卡干活，9 集学完程序设计入门");
      await click(new Function(`const e = [...${mk}.querySelectorAll("button")].find((x) => x.innerText.trim() == "创建并加入"); e.setAttribute("data-q", "1"); return true;`));
    }
    await S(1000);
  }

  // 原创声明: switch, then the agreement dialog's 声明原创
  if (!(await sw("原创声明"))) {
    await click((l) => { const w = [...document.querySelectorAll(".custom-switch-card")].find((x) => x.innerText.includes(l)); w.querySelector(".d-switch").setAttribute("data-q", "1"); return true; }, "原创声明");
    const om = '[...document.querySelectorAll(".d-modal")].find((m) => m.getBoundingClientRect().width > 0 && m.innerText.includes("声明原创"))';
    await click(new Function(`const m = ${om}; const e = m && m.querySelector(".d-checkbox, [class*=checkbox]"); if (!e) return false; e.setAttribute("data-q", "1"); return true;`));
    await click(new Function(`const m = ${om}; const e = m && [...m.querySelectorAll("button,span,div")].filter((x) => x.childElementCount <= 1 && x.innerText.trim() == "声明原创").pop(); if (!e) return false; e.setAttribute("data-q", "1"); return true;`));
  }

  // 内容类型声明 → 笔记含AI合成内容
  const typeVal = () => g.evaluate(() => [...document.querySelectorAll(".d-select")].map((x) => x.innerText.trim()).find((t) => /AI合成|内容类型声明/.test(t)) || "");
  if (!/AI合成/.test(await typeVal())) {
    await click(() => { const e = [...document.querySelectorAll(".d-select")].find((x) => /内容类型声明/.test(x.innerText)); if (!e) return false; e.setAttribute("data-q", "1"); return true; });
    await click(() => { const e = [...document.querySelectorAll(".d-option-name")].find((x) => x.getBoundingClientRect().width > 0 && x.innerText.trim() == "笔记含AI合成内容"); if (!e) return false; (e.closest(".d-option, .d-grid") || e).setAttribute("data-q", "1"); return true; });
  }

  // 定时发布: switch on, then type into the time input
  if (!(await sw("定时发布")))
    await click(() => { const w = [...document.querySelectorAll(".custom-switch-card")].find((x) => x.innerText.includes("定时发布")); w.querySelector(".d-switch").setAttribute("data-q", "1"); return true; });
  // the time input opens a calendar + hour/minute columns; pick day, hour, minute (picking the minute closes it)
  const [day, hm] = when.split(" "); const [Y, Mo, D] = day.split("-").map(Number); const [hh, mm] = hm.split(":");
  await click(() => { const e = [...document.querySelector(".post-time-switch-container").parentElement.querySelectorAll("input.d-text")].find((x) => /\d{4}-/.test(x.value)); e.setAttribute("data-q", "1"); return true; });
  const P = ".post-time-date-picker-popover-class";
  await navigateMonth(when,
    () => g.$eval(P + " .d-datepicker-selector", x => x.innerText),
    async dir => {
      const moved = await click(({ P, dir }) => {
        const icons = [...document.querySelectorAll(P + " .d-datepicker-header span.d-clickable")]
          .filter(x => x.offsetWidth && x.querySelector("svg"));
        if (icons.length !== 4) return false;
        icons[dir > 0 ? 2 : 1].setAttribute("data-q", "1");
        return true;
      }, { P, dir });
      if (!moved) throw Error("Month arrow not found");
    });
  if (!await click(({ P, D }) => {
    const days = [...document.querySelectorAll(P + " .d-datepicker-cell")]
      .filter(x => x.offsetWidth && !/disabled|placeholder/.test(x.className) && x.innerText.trim() === String(D));
    if (days.length !== 1) return false;
    days[0].setAttribute("data-q", "1");
    return true;
  }, { P, D })) throw Error("Unavailable or ambiguous calendar day");
  for (const [col, v] of [[0, hh], [1, mm]])
    await click(({ P, col, v }) => { const bar = document.querySelector(P)?.querySelectorAll(".d-timepicker-timebar")[col]; const e = bar && [...bar.querySelectorAll(".d-timepicker-time")].find((x) => x.innerText.trim() == v); if (!e) return false; e.scrollIntoView({ block: "center" }); e.setAttribute("data-q", "1"); return true; }, { P, col, v });
  await S(600);

  const got = await g.evaluate((collection) => ({
    video: /重新上传/.test(document.body.innerText),
    title: document.querySelector('input[placeholder^="填写标题"]').value,
    body: document.querySelector(".tiptap.ProseMirror").innerText,
    topics: [...document.querySelectorAll(".tiptap.ProseMirror .tiptap-topic, .tiptap.ProseMirror [data-topic], .tiptap.ProseMirror a")].map((x) => x.innerText.trim()),
    original: !![...document.querySelectorAll(".custom-switch-card")].find((x) => x.innerText.includes("原创声明"))?.querySelector("input")?.checked,
    type: [...document.querySelectorAll(".d-select")].map((x) => x.innerText.trim()).find((t) => /AI合成|内容类型声明/.test(t)),
    collection: (document.querySelector(".collection-plugin-wrapper")?.innerText || "").includes(collection),
    time: [...document.querySelector(".post-time-switch-container").parentElement.querySelectorAll("input.d-text")].map((x) => x.value).find((v) => /\d{4}-/.test(v)),
  }), COL);
  console.log(JSON.stringify(got));
  const ok = got.video && got.collection && got.title == m.title && got.original && /AI合成/.test(got.type || "") && got.time == when && m.topics.every((t) => got.body.includes("#" + t));
  if (!ok) process.exitCode = 1;
  console.log(ok ? `READY ${key} ${when} (filled; click 发布 to schedule)` : "CHECK FAILED; page left open, rerun reuses it");
  b.disconnect();
})();
