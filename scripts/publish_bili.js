// Save one episode as a B站 draft: upload video, set both covers, fill title / 声明 / 分区 / tags / 简介,
// then click 存草稿. Never clicks 立即投稿; a human schedules the post from the draft box.
//
// Needs a Chrome started with --remote-debugging-port=9222 and a profile already logged in to B站
// (Chrome 136+ refuses remote debugging on the default profile, so use a separate one):
//   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222 \
//     --user-data-dir=$HOME/.cache/ats-publish-chrome
//
// Usage: node publish_bili.js <publish.md> <section> <final_dir> <file_key>
//   section: the publish.md heading start, e.g. "导览" "第1集" "番外" "总结"
//   file_key: s01-guide / s01-e01 ...; reads <key>.mp4, <key>-cover-43.png, <key>-cover-169.png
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
  return { title: get("标题"), zone: get("分区").split("›")[0].trim(), intro, tags: get("标签").split("、") };
}

(async () => {
  const [md, section, dir, key] = process.argv.slice(2);
  const m = bili(md, section);
  const b = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
  // reuse an open upload page that already holds this episode's video, so a retry never uploads twice
  let g, fresh = true;
  for (const x of await b.pages())
    if (x.url().includes("upload/video/frame") && (await x.evaluate((k) => (document.querySelector(".file-list-v2-container, [class*=file-item]")?.innerText || "").startsWith(k), key))) { g = x; fresh = false; }
  if (!g) { g = await b.newPage(); await g.goto("https://member.bilibili.com/platform/upload/video/frame", { waitUntil: "networkidle2" }); }
  await g.bringToFront();
  // real mouse click on the last visible leaf with this text (Vue dropdowns ignore el.click())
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
    await S(300); await g.click("[data-ats-hit]"); return true;
  };
  const clickText = (t, scope = "body") => g.evaluate((t, scope) => {
    const e = [...document.querySelector(scope).querySelectorAll("*")].filter((x) => x.offsetParent && x.childElementCount <= 1 && x.textContent.trim() == t);
    if (e.length) e[e.length - 1].click();
    return e.length;
  }, t, scope);

  if (fresh) {
    await (await g.waitForSelector("input[type=file]", { timeout: 30000 })).uploadFile(`${dir}/${key}.mp4`);
    await g.waitForSelector('input[placeholder="请输入稿件标题"]', { timeout: 60000 });
    await S(3000);
    await clickText("知道了");
  }

  // covers: the dialog has one image input; pick the ratio panel first, sync unchecked
  await (await g.waitForSelector(".cover-empty, .cover-main .cover-img", { timeout: 60000 })).click();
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

  const t = await g.$('input[placeholder="请输入稿件标题"]');
  await t.evaluate((e) => e.select());
  await g.keyboard.press("Backspace");
  await t.type(m.title);

  const open = async (sel) => { await g.$eval(sel, (x) => x.scrollIntoView({ block: "center" })); await S(500); await g.click(sel); await S(900); };
  await open('input[placeholder="请选择符合您视频内容的创作声明"]');
  await clickVis("含AI生成内容");

  await open(".video-human-type .select-controller");
  await clickVis(m.zone, ".video-human-type");
  await S(1500);   // changing 分区 resets the auto tags, so tags come after it

  for (let i = 0; i < 12; i++) { const c = await g.$(".tag-pre-wrp .close"); if (!c) break; await c.click(); await S(300); }
  const tg = await g.$('input[placeholder="按回车键Enter创建标签"]');
  for (const k of m.tags) { await tg.click(); await tg.type(k); await g.keyboard.press("Enter"); await S(500); }

  await g.click(".ql-editor");
  for (const [i, l] of m.intro.entries()) { if (i) await g.keyboard.press("Enter"); await g.keyboard.type(l); }

  const got = await g.evaluate(() => ({
    upload: document.querySelector(".file-list-v2-container, [class*=file-item]")?.innerText.replace(/\n+/g, " "),
    cover: !!document.querySelector(".cover-main .cover-img"),
    title: document.querySelector('input[placeholder="请输入稿件标题"]').value,
    claim: document.querySelector('input[placeholder="请选择符合您视频内容的创作声明"]').value,
    zone: document.querySelector(".video-human-type .select-controller").innerText.trim(),
    tags: [...document.querySelectorAll(".tag-pre-wrp .label-item-v2-content")].map((e) => e.innerText),
    intro: document.querySelector(".ql-editor").innerText,
  }));
  const ok = got.cover && got.title == m.title && got.claim == "含AI生成内容" && got.zone == m.zone && got.tags.join() == m.tags.join();
  console.log(JSON.stringify(got));
  if (!ok) { console.log("CHECK FAILED, draft not saved; page left open, rerun reuses it"); b.disconnect(); process.exit(1); }
  await clickText("存草稿");
  await S(4000);
  console.log(g.url().includes("draft") ? "SAVED " + key : "SAVE UNCLEAR " + g.url());
  await g.close();
  b.disconnect();
})();
