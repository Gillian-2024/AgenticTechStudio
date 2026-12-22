// Fill one 视频号 post and stop before 发表: upload video, 3:4 cover, 描述 + 话题, 短标题, 合集,
// 视频标注「含AI生成内容」, 定时发表 time. The script never clicks 发表.
//
// 视频号助手 renders the form inside <wujie-app>'s shadow root on the main page (the iframe it also loads
// stays hidden), and its controls only react to real mousedown/mouseup at the element's centre.
// Choose an existing collection explicitly.
//
// Usage: node publish_wxchannels.js <publish.md> <section> <final_dir> <file_key> "YYYY-MM-DD HH:MM"
const fs = require("fs");
const { timestamp, navigateMonth } = require('./schedule');
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const R = "document.querySelector('wujie-app').shadowRoot";

function wx(md, section) {
  const b = fs.readFileSync(md, "utf8").split(/\n## /).find((x) => x.startsWith(section));
  if (!b) throw new Error("no section " + section);
  const part = b.split("**视频号**\n")[1].split("\n**")[0];
  const title = part.match(/^标题：(.*)$/m)[1].trim();
  const d = part.match(/^描述：(.*)$/m)[1].trim();
  const topics = (d.match(/#\S+/g) || []).map((t) => t.slice(1));
  const desc = d.replace(/#\S+/g, "").trim();
  return { title, desc, topics };
}

async function fill(g, m, dir, key, when, COL) {
  if (when !== undefined) timestamp(when);
  const fresh = true;
  { const c = await g.createCDPSession(); await c.send("Emulation.setFocusEmulationEnabled", { enabled: true }); }
  await g.bringToFront();
  await g.setViewport({ width: 1440, height: 1500 });

  const { ev, press } = controls(g);
  const input = async (js) => (await g.evaluateHandle(new Function(`const r = ${R}; return (${js}) || null;`))).asElement();

  if (fresh) {
    await g.goto("https://channels.weixin.qq.com/platform/post/create", { waitUntil: "domcontentloaded",timeout:45000 });
    await S(2800);
    if(/扫码登录|请先登录|操作过于频繁|安全验证|账号异常/.test(await g.evaluate(()=>document.body.innerText)))throw Error('login or account warning');

  }
  if(!await g.evaluate(k=>document.body.dataset.atsKey===k,key)){
    await g.waitForFunction(new Function(`try { return !!${R}.querySelector("input[type=file]"); } catch (e) { return false; }`), { timeout: 30000,polling:500 });
    if(!await g.evaluate(k=>document.body.dataset.atsUploading===k,key)){
      const blank=await ev(`!r.querySelector(".vertical-cover-wrap .edit-btn") && !!r.querySelector("input[type=file][accept^=video]") && !r.querySelector("input[type=file][accept^=video]").files.length && !r.querySelector(".input-editor")?.innerText.trim()`)
      if(!blank)throw Error('未确认空表，不重复上传')
      await (await input(`r.querySelector("input[type=file][accept^=video]")`)).uploadFile(`${dir}/${key}.mp4`);
      await g.evaluate(k=>document.body.dataset.atsUploading=k,key)
    }
    await g.waitForFunction(new Function(`try { const r = ${R}; return !!r.querySelector(".vertical-cover-wrap .edit-btn") && !/上传中|处理中/.test(r.querySelector(".post-edit-wrap")?.innerText || ""); } catch (e) { return false; }`), { timeout: 300000,polling:750 });
    await g.evaluate((k) => { document.body.dataset.atsKey = k; }, key);
    await S(3000);
  }

  // cover: 编辑 → upload in the dialog → 确定 (crop) → 确认
  if (!(await g.evaluate((k) => document.body.dataset.atsCover == k, key))) {
    await press(`r.querySelector(".vertical-cover-wrap .edit-btn")`);
    await (await input(`r.querySelector(".edit-cover-dialog input[type=file]")`)).uploadFile(`${dir}/${key}-cover-34.png`);
    await S(4000);
    for (const t of ["确定", "确认"])
      await press(`[...r.querySelectorAll(".edit-cover-dialog button")].filter((x) => x.getBoundingClientRect().width > 0 && x.innerText.trim() == "${t}").pop()`);
    await S(1500);
    await g.evaluate((k) => { document.body.dataset.atsCover = k; }, key);
  }

  // 描述 + 话题: type the text, then each #topic followed by a space
  const ED = `r.querySelector(".input-editor")`;
  if (!(await ev(`${ED}.innerText.includes(${JSON.stringify(m.desc)})`))) {
    await press(ED);
    await g.keyboard.down("Meta"); await g.keyboard.press("a"); await g.keyboard.up("Meta"); await g.keyboard.press("Backspace");
    await ev(ED+".focus()"); await g.keyboard.type(m.desc + " ");
    for (const t of m.topics) { await g.keyboard.type("#" + t, { delay: 40 }); await S(800); await g.keyboard.press("Space"); await S(300); }
  }

  // 短标题
  const T = `[...r.querySelectorAll("input")].find((x) => x.placeholder.startsWith("填写短标题"))`;
  if ((await ev(`${T}.value`)) != m.title) {
    await press(T);
    await g.keyboard.down("Meta"); await g.keyboard.press("a"); await g.keyboard.up("Meta"); await g.keyboard.press("Backspace");
    await g.keyboard.type(m.title);
  }

  // 合集
  if ((await ev(`r.querySelector(".post-album-display").innerText.trim()`)) != COL) {
    await press(`r.querySelector(".post-album-display-wrap")`);
    await S(1300);await press(`[...r.querySelectorAll("li,div,span")].filter((x) => x.offsetWidth&&x.innerText?.trim() == ${JSON.stringify(COL)}).pop()`);
  }

  await setSlot(g, when);
  const got = await ev(`({
    title: ${T}.value,
    desc: r.querySelector(".input-editor").innerText,
    collection: r.querySelector(".post-album-display").innerText.trim(),
    mark: r.querySelector(".mark-tag-select .select-display").innerText.trim(),
    time: r.querySelector("input[placeholder=请选择发表时间]")?.value,
    cover: !!document.body.dataset.atsCover,
  })`);

  const ok = got.title == m.title && got.desc.includes(m.desc) && m.topics.every((t) => got.desc.includes("#" + t)) && got.collection == COL && /含AI生成内容/.test(got.mark) && got.time == when && got.cover;
  if (!ok) throw Error("Form rejected");
  console.log(ok ? `READY ${key} ${when} (filled; click 发表 to schedule)` : "CHECK FAILED; inspect the open page before retrying");

}

function controls(g) {
  const ev = (js) => g.evaluate(new Function(`const r = ${R}; return (${js});`));
  const press = async (js) => {   // scroll into view, then a real mousedown/up at the centre
    const bx = await ev(`(() => { const e = ${js}; if (!e) return null; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return b.width ? [b.x, b.y, b.width, b.height] : null; })()`);
    if (!bx) return false;
    await S(300);
    const b2 = await ev(`(() => { const e = ${js}; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()`);
    await g.mouse.move(b2[0] + b2[2] / 2, b2[1] + b2[3] / 2); await S(150); await g.mouse.down(); await S(80); await g.mouse.up(); await S(1500);
    return true;
  };
  return { ev, press };
}

async function setSlot(g, when) {
  timestamp(when);
  const { ev, press } = controls(g);
  // 视频标注
  if (!/含AI生成内容/.test(await ev(`r.querySelector(".mark-tag-select .select-display").innerText`))) {
    await press(`r.querySelector(".mark-tag-select")`);
    await press(`[...r.querySelectorAll(".mark-tag-option .option-main")].find((e) => e.innerText.trim() == "含AI生成内容")`);
  }

  // 定时发表: radio 定时, then the date picker (day cells, hour/minute lists)
  const TI = `[...r.querySelectorAll("input")].find((x) => x.placeholder == "请选择发表时间")`;
  if (!(await ev(`!!${TI}`))) await press(`[...r.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().width > 0 && e.childElementCount <= 1 && (e.innerText || "").trim() == "定时").pop()`);
  const [day, hm] = when.split(" "); const [Y, Mo, D0] = day.split("-").map(Number); const [hh, mm] = hm.split(":");
  const DD = `${TI}.closest("dl").querySelector(".weui-desktop-picker__dd")`;
  for (let k = 0; k < 4 && (await ev(`${TI}.value`)) != when; k++) {
    if ((await ev(`getComputedStyle(${DD}).display`)) == "none") await press(TI);
    await navigateMonth(when,
      () => ev(`[...${DD}.querySelectorAll(".weui-desktop-picker__panel__label")].map(x => x.innerText.trim()).join("")`),
      async dir => {
        const side = dir > 0 ? "right" : "left";
        if (!await press(`${DD}.querySelector(".weui-desktop-btn__icon__${side}")`)) throw Error("Month arrow not found");
      });
    await press(`[...${DD}.querySelectorAll(".weui-desktop-picker__table a")].find((a) => a.innerText.trim() == "${D0}" && !/faded|disabled/.test(a.className))`);
    await press(`${DD}.querySelector(".weui-desktop-picker__time input")`);
    await press(`[...${DD}.querySelectorAll(".weui-desktop-picker__time__hour li")].find((x) => x.innerText.trim() == "${hh}")`);
    await press(`[...${DD}.querySelectorAll(".weui-desktop-picker__time__minute li")].find((x) => x.innerText.trim() == "${mm}")`);
  }
  await g.mouse.click(1350, 200); await S(600);
}

module.exports = { setSlot, parse: wx, fill }
if (require.main === module) require('./publishing/standalone')(module.exports, "wx")
