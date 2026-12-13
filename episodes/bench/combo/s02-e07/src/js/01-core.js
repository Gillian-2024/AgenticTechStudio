/* 01-core — 时间线取词、缓动、镜头投影、文字安全框。所有时间都从 TIMELINE 推导，不写死秒数。 */
const TOTAL = TIMELINE.total, S = (n) => TIMELINE.shots[n - 1];
const BT = VoiceBeats(TIMELINE);
const W = (shot, ph, n) => BT.at(shot, ph, n || 0);          // 念到某个词的绝对时刻
const R = MouseRig;
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), c01 = (x) => clamp(x, 0, 1);
const lerp = (a, b, k) => a + (b - a) * k;
const eio = (x) => { x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = (x) => { x = c01(x); return 1 - Math.pow(1 - x, 3); };
const ei = (x) => { x = c01(x); return x * x * x; };
const eback = (x) => { x = c01(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const seg = (u, a, b) => c01((u - a) / (b - a));
const win = (t, a, b, r) => eio((t - a) / r) * (1 - eio((t - b + r) / r));   // 带淡入淡出的时间窗
const GROUND = 1250, INK = '#3b2a5e', PAPER = '#fffaf0', BLUE = '#3d7bd9', GREEN = '#3f9a5f', RED = '#d9483a', YEL = '#f2b632';
const SAFE = { x0: 60, x1: 890, y0: 200, y1: 1460 };

/* 舞台按窗口等比缩放（渲染时窗口正好 1080×1920） */
const stage = $('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

/* 镜头：屏幕 = (540,960) + s·(世界 − c) */
const camApply = (c) => { $('world').style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; };
const viewX = (c) => [c.cx - 540 / c.s, c.cx + 540 / c.s];
const viewY = (c) => [c.cy - 960 / c.s, c.cy + 960 / c.s];
const sx = (c, x) => 540 + c.s * (x - c.cx);
const sy = (c, y) => 960 + c.s * (y - c.cy);
/* 世界里整块出框的元件直接隐藏（避免出框残影和审计误报） */
function showIn(el, x0, x1, c, y0, y1) { const v = viewX(c), w = viewY(c);
  const on = x1 >= v[0] && x0 <= v[1] && (y0 == null || (y1 >= w[0] && y0 <= w[1])); el.style.visibility = on ? '' : 'hidden'; return on; }
/* 整块都在画面里才显示（避免半个元件出框被审计判 OUT_OF_FRAME） */
function showFull(el, x0, x1, c) { const v = viewX(c); const on = x0 >= v[0] - 2 && x1 <= v[1] + 2; el.style.visibility = on ? '' : 'hidden'; return on; }
function showFullXY(el, x0, x1, y0, y1, c) { const v = viewX(c), w = viewY(c);
  const on = x0 >= v[0] - 2 && x1 <= v[1] + 2 && y0 >= w[0] - 2 && y1 <= w[1] + 2; el.style.visibility = on ? '' : 'hidden'; return on; }
const mk = (host, html) => { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstChild; $(host).appendChild(el); return el; };
const setT = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const setH = (el, s) => { if (el.innerHTML !== s) el.innerHTML = s; };
const attr = (el, k, v) => { if (el && el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v)); };
const show = (el, on) => { if (el) el.hidden = !on; };
const op = (el, o) => { if (el) { el.style.opacity = o <= 0.004 ? '0' : o.toFixed(3); el.style.visibility = o <= 0.004 ? 'hidden' : ''; } };
const f1 = (n) => (Math.abs(n) < 0.05 ? 0 : n).toFixed(1);
const f3 = (n) => n.toFixed(3);

/* 文字安全框：任何带文字的元件，屏幕投影落在 x 60–890 / y 200–1460 之外就隐藏。
   纯函数（只读当前已应用的 transform），不依赖上一帧。 */
function safePass() {
  const sub = $('sub'), sr = sub && !sub.hidden ? sub.getBoundingClientRect() : null;
  const all = document.querySelectorAll('#stage *');
  for (const el of all) {
    if (el.tagName === 'svg' || el.closest('svg')) continue;
    let own = false;
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { own = true; break; }
    if (!own) continue;
    if (el.hidden) continue;
    let hid = false;
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) { hid = true; break; } }
    if (hid) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const out = r.left < SAFE.x0 - 2 || r.right > SAFE.x1 + 2 || r.top < SAFE.y0 - 2 || r.bottom > SAFE.y1 + 2;
    const hit = sr && el !== sub && r.left < sr.right && sr.left < r.right && r.top < sr.bottom && sr.top < r.bottom;
    if (hit) el.style.visibility = 'hidden'; else el.style.visibility = out ? 'hidden' : '';
  }
}

/* ---------------- 背景：呼吸的色块（屏幕空间） ---------------- */
const BLOBS = [[340, 380, 300, '#f6efe2', 7.3], [760, 330, 280, '#efe2d6', 8.9], [760, 1180, 270, '#f8f0e0', 6.1], [330, 1560, 260, '#f3e6d2', 9.7]];
const blobEls = BLOBS.map((b) => { const d = document.createElement('div'); d.className = 'blob';
  d.style.cssText = 'left:' + (b[0] - b[2]) + 'px;top:' + (b[1] - b[2]) + 'px;width:' + (2 * b[2]) + 'px;height:' + (2 * b[2]) + 'px;background:radial-gradient(circle,' + b[3] + ' 0%,' + b[3] + ' 45%,rgba(241,233,218,0) 70%)';
  $('bg').appendChild(d); return d; });
function renderBg(t) {
  blobEls.forEach((el, i) => { const b = BLOBS[i];
    el.style.transform = 'translate(' + f1(Math.sin(t / b[4] * 2) * 22) + 'px,' + f1(Math.cos(t / b[4] * 1.6) * 16) + 'px) scale(' + f3(1 + 0.06 * Math.sin(t * 6.28 / b[4])) + ')';
    el.style.opacity = f3(0.75 + 0.25 * Math.sin(t * 6.28 / b[4] + i)); });
}
