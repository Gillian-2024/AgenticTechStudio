// Save one episode as a B站 draft: upload video (watermark on), set both covers, fill title / 声明
// (含AI生成内容 + 自制禁止转载) / 分区 / tags / 话题 / 简介, upload the SRT, keep 二创 off,
// then either click 存草稿 or (with a 5th arg "YYYY-MM-DD HH:MM") turn on 定时发布, pick that time and stop
// with the form filled, ready for a human to click 立即投稿. B站 drafts drop the SRT, so scheduled posts
// are filled live on the upload page. The script itself never clicks 立即投稿.
// Runs in a background tab: focus emulation keeps the page "visible" so B站 does not throttle it, and the
// window is never brought to the front.
//
// Needs a Chrome started with --remote-debugging-port=9222 and a profile already logged in to B站
// (Chrome 136+ refuses remote debugging on the default profile, so use a separate one):
//   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222 \
//     --user-data-dir=$HOME/.cache/ats-publish-chrome
//
// Usage: node publish_bili.js <publish.md> <section> <final_dir> <file_key> ["YYYY-MM-DD HH:MM"]
//   section: the publish.md heading start, e.g. "导览" "第1集" "番外" "总结"
//   file_key: s01-guide / s01-e01 ...; reads <key>.mp4, <key>.srt, <key>-cover-43.png, <key>-cover-169.png
const fs = require("fs");
const puppeteer = require("puppeteer-core");
const S = (ms) => new Promise((r) => setTimeout(r, ms));

function bili(md, section) {
  const blocks = fs.readFileSync(md, "utf8").split(/\n## /);
  const b = blocks.find((x) => x.startsWith(section));
  if (!b) throw new Error("no section " + section);
  const part = b.split("**B站**\n")[1].split("\n**")[0];
  const get = (k) => (part.match(new RegExp("^" + k + "：(.*)$", "m")) || [])[1];
  const lines = part.split("\n");
  const i = lines.findIndex((l) => l.startsWith("简介："));
  const j = lines.findIndex((l) => l.startsWith("标签："));
  const intro = [lines[i].slice(3), ...lines.slice(i + 1, j)].filter(Boolean);
  return { title: get("标题"), zone: get("分区").split("›")[0].trim(), intro, tags: get("标签").split("、"), topic: get("话题") };
}

(async () => {
  const [md, section, dir, key, when] = process.argv.slice(2);
  const { timestamp, navigateMonth } = require("./schedule");
  if (when !== undefined) timestamp(when);
  const m = bili(md, section);
  const b = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null, protocolTimeout: 90000 });
  // reuse an open upload page that already holds this episode's video, so a retry never uploads twice
  let g, fresh = true;
  for (const x of await b.pages())
    if (x.url().includes("upload/video/frame") && (await x.evaluate((k) => (document.querySelector(".file-list-v2-container, [class*=file-item]")?.innerText || "").startsWith(k), key))) { g = x; fresh = false; }
  if (!g) g = await b.newPage();
  // keep a background tab live and wide enough (a narrow viewport scrolls sideways and clicks miss)
  { const c = await g.createCDPSession(); await c.send("Emulation.setFocusEmulationEnabled", { enabled: true }); }
  await g.setViewport({ width: 1440, height: 1000 });
  if (fresh) await g.goto("https://member.bilibili.com/platform/upload/video/frame", { waitUntil: "networkidle2" });
  // real mouse click on the last visible leaf with this text (Vue dropdowns ignore el.click());
  // found in one evaluate and tagged, since walking every node by handle times out on this page
  const clickVis = async (t, scope = "body") => {
    const ok = await g.evaluate((t, scope) => {
      document.querySelectorAll("[data-ats-hit]").forEach((x) => x.removeAttribute("data-ats-hit"));
      const e = [...document.querySelector(scope).querySelectorAll("*")].filter((x) => x.childElementCount == 0 && x.textContent.trim() == t && x.offsetParent).pop();
      if (!e) return false;
      e.setAttribute("data-ats-hit", "1"); e.scrollIntoView({ block: "center" }); return true;
    }, t, scope);
    if (!ok) return false;
    await S(300);
    const bx = await (await g.$("[data-ats-hit]")).boundingBox();
    if (!bx) return false;
    await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); return true;
  };
  const clickText = (t, scope = "body") => g.evaluate((t, scope) => {
    const e = [...document.querySelector(scope).querySelectorAll("*")].filter((x) => x.offsetParent && x.childElementCount <= 1 && x.textContent.trim() == t);
    if (e.length) e[e.length - 1].click();
    return e.length;
  }, t, scope);

  const box = (label) => g.evaluate((label) => {   // a checkbox by its label: [found, checked]
    const l = [...document.querySelectorAll(".bcc-checkbox")].find((x) => x.innerText.trim() == label);
    return l ? [true, /is-checked|checked/.test(l.className) || l.querySelector("input").checked] : [false, false];
  }, label);
  const setBox = async (label, want) => {
    const [found, on] = await box(label);
    if (!found || on == want) return;
    await g.evaluate((label) => { const l = [...document.querySelectorAll(".bcc-checkbox")].find((x) => x.innerText.trim() == label); l.setAttribute("data-ats-box", "1"); l.scrollIntoView({ block: "center" }); }, label);
    await S(300); await g.click("[data-ats-box]");
    await g.evaluate(() => document.querySelector("[data-ats-box]")?.removeAttribute("data-ats-box"));
    await S(500);
    if (!want) await clickVis("确认关闭");   // turning 二创 off asks for confirmation
  };

  if (fresh) {
    // the watermark only applies to a video uploaded after it is ticked, so tick it before uploading
    await (await g.waitForSelector("input[type=file]", { timeout: 30000 })).uploadFile(`${dir}/${key}.mp4`);
    await g.waitForSelector('input[placeholder="请输入稿件标题"]', { timeout: 60000 });
    await S(3000);
    await clickText("知道了");
  }
  // 更多设置 is collapsed by default; expand it until the watermark box is visible
  for (let i = 0; i < 3; i++) {
    const shown = await g.evaluate(() => { const l = [...document.querySelectorAll(".bcc-checkbox")].find((x) => x.innerText.trim() == "开启"); return !!(l && l.offsetParent); });
    if (shown) break;
    await g.evaluate(() => { const e = [...document.querySelectorAll(".label")].find((x) => /^更多设置/.test(x.textContent.trim())); e.scrollIntoView({ block: "center" }); e.click(); });
    await S(1500);
  }
  await setBox("开启", true);
  await setBox("允许二创", false);

  // covers: the dialog has one image input; pick the ratio panel first, sync unchecked
  // a reused page already has our covers (the system default is never .cover-img before upload)
  if (fresh || !(await g.$(".cover-main .cover-img"))) {
    const cv = await g.waitForSelector(".cover-empty, .cover-main .cover-img", { timeout: 60000 });
    await cv.evaluate((x) => x.scrollIntoView({ block: "center" })); await S(400);
    const cb = await cv.boundingBox(); await g.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
    await g.waitForSelector('input[accept^="image"]', { timeout: 20000 });
    await S(1500);
    for (const [panel, f] of [["首页推荐封面（4:3）", "43"], ["个人空间封面（16:9）", "169"]]) {
      await clickText(panel);
      await S(600);
      await (await g.$('input[accept^="image"]')).uploadFile(`${dir}/${key}-cover-${f}.png`);
      await S(4000);
    }
    await clickText("完成");
    await S(2000);
  }

  const t = await g.$('input[placeholder="请输入稿件标题"]');
  await t.evaluate((e) => e.select());
  await g.keyboard.press("Backspace");
  await t.type(m.title);

  const open = async (sel) => {
    await g.$eval(sel, (x) => x.scrollIntoView({ block: "center" })); await S(500);
    const bx = await (await g.$(sel)).boundingBox();
    await g.mouse.click(bx.x + Math.min(bx.width / 2, 60), bx.y + bx.height / 2); await S(900);
  };
  // 声明 holds one label (含AI生成内容) plus a separate 自制 toggle at the bottom of the same list;
  // clicking 自制 when it is already on turns it off, so read the state first
  const CL = 'input[placeholder="请选择符合您视频内容的创作声明"]';
  await g.$eval(CL, (x) => x.closest(".bcc-select").querySelector(".bcc-select-option-list").setAttribute("data-ats-claim", "1"));
  const claimOpen = () => g.$eval(CL, (x) => {   // 2026-12 leave animation keeps display:block with height 0; judge by real height
    const w = x.closest(".bcc-select").querySelector(".bcc-select-list-wrap");
    return !!w && w.getBoundingClientRect().height > 0 && !/leave/.test(w.className);
  });
  const openClaim = async () => { for (let i = 0; i < 3 && !(await claimOpen()); i++) await open(CL); };
  for (let i = 0; i < 3; i++) {   // retry: the first open sometimes closes again before the click lands
    if (await g.evaluate(() => document.querySelector('input[placeholder="请选择符合您视频内容的创作声明"]').closest(".bcc-select").querySelector("li.selected")?.innerText.trim() == "含AI生成内容")) break;
    await openClaim(); await clickVis("含AI生成内容", "[data-ats-claim]"); await S(800);
  }
  if (!(await g.evaluate(() => !!document.querySelector('input[placeholder="请选择符合您视频内容的创作声明"]').closest(".bcc-select").querySelector(".auth-content .option-text-selected")))) {
    await openClaim(); await clickVis("内容为自制：未经作者允许，禁止转载", "[data-ats-claim]"); await S(600);
  }
  if (await claimOpen()) { await g.keyboard.press("Escape"); await S(400); }

  for (let i = 0; i < 3; i++) {
    const shown = await g.$eval(".video-human-type .select-controller", (x) => x.innerText.trim());
    if (shown == m.zone || shown == m.zone.split(" › ")[0]) break;   // 2026-12 upload UI shows one level: compare against the first segment
    await open(".video-human-type .select-controller");
    for (const part of m.zone.split(" › ")) { await clickVis(part, ".video-human-type"); await S(600); }
    await S(800);
  }
  await S(1500);   // changing 分区 resets the auto tags, so tags come after it

  // clear the tag box (B站 pre-fills tags from the file name / 分区)
  for (let i = 0; i < 15; i++) {
    const n = await g.evaluate(() => { document.querySelectorAll("[data-ats-x]").forEach((x) => x.removeAttribute("data-ats-x"));
      const c = [...document.querySelectorAll(".tag-pre-wrp .close")].find((x) => x.getBoundingClientRect().width > 0);
      if (!c) return 0; c.setAttribute("data-ats-x", "1"); c.scrollIntoView({ block: "center" }); return 1; });
    if (!n) break;
    await S(200);
    const bx = await (await g.$("[data-ats-x]")).boundingBox();
    await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await S(400);
  }
  // re-find the input each time: the tag box re-renders after a chip is added, and a stale handle hangs
  const TG = 'input[placeholder="按回车键Enter创建标签"]';
  for (const k of m.tags) {
    if (await g.evaluate((k) => [...document.querySelectorAll(".tag-pre-wrp .label-item-v2-content")].some((e) => e.innerText.trim() == k), k)) continue;
    await g.$eval(TG, (x) => { x.scrollIntoView({ block: "center" }); x.focus(); }); await S(200);
    await g.keyboard.type(k); await S(300); await g.keyboard.press("Enter"); await S(700);
  }
  // the topic sits in the tag box as a chip and counts toward its 10; pick it in the topic dialog
  if (m.topic && !(await g.evaluate((t) => [...document.querySelectorAll(".tag-pre-wrp .label-item-v2-content")].some((e) => e.innerText.trim() == t), m.topic))) {
    await clickVis("搜索更多话题 >");
    await S(1200);
    const q = await g.waitForSelector('input[placeholder="请输入"]', { timeout: 10000 });
    await q.click(); await q.type(m.topic); await g.keyboard.press("Enter"); await S(2000);
    await clickVis(m.topic);
    await S(500);
    await clickVis("确定");
    await S(1200);
  }

  // CC subtitles: the dialog opens a native file chooser, language defaults to 中文
  if (!(await g.evaluate(() => /已上传【中文】字幕/.test(document.body.innerText)))) {
    await g.evaluate(() => { const e = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() == "上传字幕" && x.getBoundingClientRect().width > 0); e.setAttribute("data-ats-sb", "1"); e.scrollIntoView({ block: "center" }); });
    await S(400);
    { const bx = await (await g.$("[data-ats-sb]")).boundingBox(); await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); }
    await g.waitForFunction(() => [...document.querySelectorAll("*")].some((x) => x.getBoundingClientRect().width > 0 && x.childElementCount <= 2 && x.innerText?.trim() == "上传文件"), { timeout: 10000 });
    await g.evaluate(() => { const e = [...document.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().width > 0 && x.childElementCount <= 2 && x.innerText?.trim() == "上传文件").pop(); e.setAttribute("data-ats-up", "1"); });
    const ub = await (await g.$("[data-ats-up]")).boundingBox();
    const [fc] = await Promise.all([g.waitForFileChooser({ timeout: 10000 }), g.mouse.click(ub.x + ub.width / 2, ub.y + ub.height / 2)]);
    await fc.accept([`${dir}/${key}.srt`]); await S(2500);
    await clickVis("确认"); await S(1500);
  }

  await g.$eval(".ql-editor", (x) => x.scrollIntoView({ block: "center" })); await S(300);
  await g.click(".ql-editor");
  // empty the editor through its own model (select-all keys don't reach Quill here), then type
  await g.$eval(".ql-editor", (x) => { const q = x.closest(".ql-container")?.__quill; if (q) q.setText(""); else x.innerHTML = "<p><br></p>"; x.dispatchEvent(new Event("input", { bubbles: true })); });
  await S(400); await g.click(".ql-editor");
  for (const [i, l] of m.intro.entries()) { if (i) await g.keyboard.press("Enter"); await g.keyboard.type(l); }

  const got = await g.evaluate(() => ({
    upload: document.querySelector(".file-list-v2-container, [class*=file-item]")?.innerText.replace(/\n+/g, " "),
    cover: !!document.querySelector(".cover-main .cover-img"),
    title: document.querySelector('input[placeholder="请输入稿件标题"]').value,
    claim: document.querySelector('input[placeholder="请选择符合您视频内容的创作声明"]').closest(".bcc-select").querySelector("li.selected")?.innerText.trim(),
    zone: document.querySelector(".video-human-type .select-controller").innerText.trim(),
    tags: [...document.querySelectorAll(".tag-pre-wrp .label-item-v2-content")].map((e) => e.innerText),
    intro: document.querySelector(".ql-editor").innerText,
    srt: /已上传【中文】字幕/.test(document.body.innerText),
  }));
  got.watermark = (await box("开启"))[1];
  got.recreate = (await box("允许二创"))[1];
  got.ownWork = await g.evaluate(() => !!document.querySelector('input[placeholder="请选择符合您视频内容的创作声明"]').closest(".bcc-select").querySelector(".auth-content .option-text-selected"));
  const want = [...m.tags, ...(m.topic ? [m.topic] : [])].sort().join();
  const ok = got.cover && got.title == m.title && got.claim == "含AI生成内容" && got.ownWork && (got.zone == m.zone || got.zone == m.zone.split(" › ")[0]) && got.tags.slice().sort().join() == want
    && got.srt && got.watermark && !got.recreate && got.intro.replace(/\s+/g, "") == m.intro.join("").replace(/\s+/g, "");
  console.log(JSON.stringify(got));
  if (!ok) { console.log("CHECK FAILED, nothing saved; page left open, rerun reuses it"); b.disconnect(); process.exit(1); }
  if (when) {
    const [d, hm] = when.split(" "); const [hh, mm] = hm.split(":");
    const el = async (sel) => { const e = await g.$(sel); await e.evaluate((x) => x.scrollIntoView({ block: "center" })); await S(300); const bx = await e.boundingBox(); await g.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await S(900); };
    if (!(await g.$(".time-container .switch-container-active"))) await el(".time-container .switch-container");
    // date: the picker shows one month; step forward with its next arrow until the title matches
    await el(".date-picker-date");
    const [Y, M, D] = d.split("-").map(Number);
    await navigateMonth(when,
      () => g.$eval(".date-picker-nav-title", x => x.innerText),
      dir => el(".date-picker-nav-wrp ." + (dir > 0 ? "next" : "prev") + "-btn-month:not(.date-select-disabled)"));
    await g.evaluate(day => {
      document.querySelectorAll("[data-ats-d]").forEach(x => x.removeAttribute("data-ats-d"));
      const cells = [...document.querySelectorAll(".date-picker-container .date-item, .date-picker-container .date-item-selected")]
        .filter(x => x.offsetWidth && !/disabled|placeholder/.test(x.className) && x.innerText.trim() === String(day));
      if (cells.length !== 1) throw Error("Unavailable or ambiguous calendar day");
      cells[0].setAttribute("data-ats-d", "1");
    }, D);
    await el("[data-ats-d]");
    // time: two columns, hours 00-23 and minutes in 5-minute steps
    await el(".date-picker-timer");
    for (const [col, v] of [[0, hh], [1, mm]]) {
      await g.evaluate((col, v) => { const w = document.querySelectorAll(".time-picker-panel-select-wrp")[col]; const e = [...w.children].find((x) => x.innerText.trim() == v); e.scrollIntoView({ block: "center" }); e.setAttribute("data-ats-t", String(col)); }, col, v);
      await el(`[data-ats-t="${col}"]`);
    }
    await g.keyboard.press("Escape"); await S(500);
    const shown = await g.evaluate(() => [...document.querySelectorAll(".date-picker-date .date-show, .date-picker-timer .date-show")].map((x) => x.innerText.trim()).join(" "));
    if (shown !== when) process.exitCode = 1;
    console.log(shown == when ? "READY " + key + " " + shown + " (form filled; click 立即投稿 to schedule)" : "TIME MISMATCH " + shown + " want " + when);
    b.disconnect();
    return;
  }
  await clickText("存草稿");
  await S(4000);
  console.log(g.url().includes("draft") ? "SAVED " + key : "SAVE UNCLEAR " + g.url());
  await g.close();
  b.disconnect();
})();
