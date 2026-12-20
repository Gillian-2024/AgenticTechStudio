// Dense per-frame layout audit for a deterministic seek(t) animation page.
//
// Usage:
//   node frame_audit.js <index.html> <duration_s> <out_dir> [step_s=0.1]
//
// At every step it seeks the page and inspects every visible element:
//   - OUT_OF_FRAME  visible element partly outside the 1080x1920 canvas
//   - SLIVER        visible element squashed to a near-zero width or height (scale ~0 residue)
//   - TEXT_SAFE     visible text outside the text safe box x 60-890, y 200-1460
//   - TEXT_OVERLAP  two visible text elements overlapping
//   - WRAP          a single-line text element (#cmp, #sub, chip) wrapped to more lines
//   - SIGN_HIDDEN   a mouse's sign box overlaps another mouse's head/body box (either stacking order; lifted mouse exempt)
// Findings are grouped into time ranges and written to <out_dir>/audit.json; frames at the
// first time of each range are saved as PNG for a human look.
// Canvas size: VIDEO_SIZE (default 1080x1920). The default root is #stage.
// Set AUDIT_ROOT=body explicitly for templates without a stage wrapper.
// Missing roots and empty frames are audit failures, not clean layout reports.
// Only consume audit.json after this process exits successfully. Failed runs
// preserve previous reports. Use a fresh output folder for every version.

const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const [W, H] = (process.env.VIDEO_SIZE || "1080x1920").split("x").map(Number);
const SAFE = { x0: 60, x1: 890, y0: 200, y1: 1460 };
const ROOT = process.env.AUDIT_ROOT || "#stage";
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  const [html, durArg, outDir, stepArg = "0.1"] = process.argv.slice(2);
  const dur = Number(durArg), step = Number(stepArg);
  if (!html || !outDir) throw Error("Expected <index.html> <duration_s> <out_dir> [step_s]");
  fs.mkdirSync(outDir, { recursive: true });
  if (!["#stage", "body"].includes(ROOT)) throw Error("AUDIT_ROOT must be #stage or body");
  if (!Number.isFinite(dur) || dur < 0 || !Number.isFinite(step) || step <= 0)
    throw Error("Expected a finite nonnegative duration and positive step");
  const browser = await puppeteer.launch({ executablePath: CHROME, args: [`--window-size=${W},${H}`] });
  try {
    await audit(await browser.newPage(), html, dur, step, outDir);
  } finally {
    await browser.close();
  }
})().catch(err => {
  console.error("frame audit failed:", err.message);
  process.exitCode = 1;
});

async function audit(page, html, dur, step, outDir) {
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.setViewport({ width: W, height: H });
  await page.goto("file://" + path.resolve(html), { waitUntil: "load" });

  const hits = [];
  let checked = 0;
  for (let t = 0; t <= dur + 1e-6; t += step) {
    const tt = Math.round(t * 100) / 100;
    const found = await page.evaluate((tt, W, H, SAFE, selector) => {
      if (typeof window.seek !== "function") throw Error("Missing window.seek(t)");
      window.seek(tt);
      const stage = document.querySelector(selector);
      if (!stage) throw Error(`Missing audit root ${selector} at ${tt}s (for unwrapped pages set AUDIT_ROOT=body)`);
      const out = [];
      let visible = 0;
      const vis = (el) => {
        for (let e = el; e; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.05 || e.hidden) return false;
        }
        return true;
      };
      const name = (el) => el.id ? "#" + el.id : (el.className && el.className.baseVal === undefined ? "." + String(el.className).split(" ")[0] : el.tagName.toLowerCase()) + (el.parentElement && el.parentElement.id ? "<#" + el.parentElement.id : "");
      const all = stage.querySelectorAll("*");
      const texts = [];
      for (const el of all) {
        if (!vis(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        const big = r.width > 8 || r.height > 8;
        if (big && (r.width < 2.5 || r.height < 2.5) && el.tagName !== "line" && el.tagName !== "path")
          out.push(["SLIVER", name(el), Math.round(r.x), Math.round(r.y), +r.width.toFixed(1), +r.height.toFixed(1)]);
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        // Empty containers, invisible nodes and offstage placeholders cannot
        // establish coverage. Check paint candidates instead of raw tree size.
        if (!visible && r.width > 0 && r.height > 0 && r.left < W && r.right > 0 &&
            r.top < H && r.bottom > 0 && !el.closest("defs,clipPath,mask,symbol")) {
          const css = getComputedStyle(el);
          const shape = el instanceof SVGGeometryElement && (css.fill !== "none" || css.stroke !== "none");
          if (own || shape || el.matches("use, image, img, video, canvas") ||
              css.backgroundImage !== "none" || css.backgroundColor !== "rgba(0, 0, 0, 0)") visible++;
        }
        if (own && r.width > 4) {
          texts.push({ el, r, n: name(el) });
          if (r.left < SAFE.x0 - 2 || r.right > SAFE.x1 + 2 || r.top < SAFE.y0 - 2 || r.bottom > SAFE.y1 + 2)
            out.push(["TEXT_SAFE", name(el), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]);
        }
        if (big && r.width < W * 1.5 && (r.left < -4 || r.right > W + 4 || r.bottom > H + 4) && !["bg", "dots", "floor", "world", "stage", "hud", "cards"].includes(el.id))
          out.push(["OUT_OF_FRAME", name(el), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]);
      }
      if (!visible) throw Error(`No visible content under ${selector} at ${tt}s`);
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i], b = texts[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (ix > 6 && iy > 6) out.push(["TEXT_OVERLAP", a.n + " × " + b.n, Math.round(ix), Math.round(iy)]);
        }
      // SIGN_HIDDEN: any sign overlapping any other mouse's head+body box, whatever the stacking order (the lifted mouse is exempt)
      const rigs = [...stage.querySelectorAll("svg.mouse-rig")].filter((s) => vis(s) && s.dataset.lifted !== "1");
      const U = (rs) => rs.reduce((a, r) => ({ l: Math.min(a.l, r.left), r: Math.max(a.r, r.right), t: Math.min(a.t, r.top), b: Math.max(a.b, r.bottom) }), { l: 1e9, r: -1e9, t: 1e9, b: -1e9 });
      const bodyBox = (s) => U(["chest", "ears", "head"].map((n) => s.querySelector('[data-part="' + n + '"]')).filter(Boolean).map((e) => e.getBoundingClientRect()));
      const signOf = (s) => { const a = s.querySelector('[data-part="arm"]'), r = s.querySelector('[data-part="signRect"]');
        if (!a || !r || a.getAttribute("visibility") === "hidden" || !vis(r)) return null; const b = r.getBoundingClientRect(); return b.width > 2 ? { l: b.left, r: b.right, t: b.top, b: b.bottom } : null; };
      for (const a of rigs) { const sg = signOf(a); if (!sg) continue;
        for (const o of rigs) { if (o === a) continue; const bb = bodyBox(o);
          const ix = Math.min(sg.r, bb.r) - Math.max(sg.l, bb.l), iy = Math.min(sg.b, bb.b) - Math.max(sg.t, bb.t);
          if (ix > 0 && iy > 0) out.push(["SIGN_HIDDEN", "#" + a.id + ".sign × #" + o.id, Math.round(ix), Math.round(iy)]); } }
      for (const sel of ["#cmp", "#sub", ".chip"]) {
        for (const el of stage.querySelectorAll(sel)) {
          if (!vis(el) || !el.textContent.trim()) continue;
          const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3;
          const pad = parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom);
          if (el.getBoundingClientRect().height - pad > lh * 1.6) out.push(["WRAP", sel, el.textContent.trim().slice(0, 24)]);
        }
      }
      return out;
    }, tt, W, H, SAFE, ROOT);
    if (!checked) {
      // A blank canvas or white-on-white DOM can have valid geometry.
      const png = await page.screenshot({ encoding: "base64", type: "png" });
      const painted = await page.evaluate(async data => {
        const img = new Image();
        img.src = "data:image/png;base64," + data;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const pixels = new Uint32Array(ctx.getImageData(0, 0, img.width, img.height).data.buffer);
        return pixels.some(pixel => pixel !== pixels[0]);
      }, png);
      if (!painted) throw Error(`Blank first frame under ${ROOT}`);
    }
    checked++;
    for (const f of found) hits.push({ t: tt, kind: f[0], what: f[1], detail: f.slice(2) });
  }

  // group consecutive hits of the same kind+what into ranges
  const groups = {};
  for (const h of hits) {
    const k = h.kind + " " + h.what;
    const g = (groups[k] = groups[k] || []);
    const last = g[g.length - 1];
    if (last && h.t - last.t1 <= step * 1.5 + 1e-6) last.t1 = h.t;
    else g.push({ t0: h.t, t1: h.t, detail: h.detail });
  }
  const ranges = [];
  for (const [k, g] of Object.entries(groups)) for (const r of g) ranges.push({ issue: k, ...r });
  ranges.sort((a, b) => a.t0 - b.t0);
  const shot = [...new Set(ranges.map((r) => r.t0))].slice(0, 60);
  for (const t of shot) {
    await page.evaluate((t) => window.seek(t), t);
    await page.screenshot({ path: path.join(outDir, `t${t.toFixed(2)}.png`) });
  }
  if (errors.length) throw Error(errors[0]);
  fs.writeFileSync(path.join(outDir, "audit.json"), JSON.stringify(ranges, null, 1));
  console.log(`Audit root ${ROOT}, ${checked} frames checked`);
  console.log(`${ranges.length} issue ranges, ${hits.length} frame-hits; see ${outDir}/audit.json`);
  for (const r of ranges.slice(0, 80)) console.log(`${r.t0.toFixed(1)}-${r.t1.toFixed(1)}s  ${r.issue}  ${JSON.stringify(r.detail)}`);
}
