/* 01-core — 时间线取词、缓动、颜色、镜头换算、通用 DOM 小工具。所有时间都从 TIMELINE 推导。 */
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
const f1 = (n) => Number(n).toFixed(1), f2 = (n) => Number(n).toFixed(2), f3 = (n) => Number(n).toFixed(3);

/* 颜色：全系列五色 + 本季专用紫（指令卡上的字、画面里的代码） */
const C = {
  ink: '#3b2a5e', paper: '#fffaf0', cream: '#fff4e4', sand: '#ecc58f', sandDark: '#d9a86c', warm: '#d6b896',
  green: '#3f9a5f', greenSoft: '#d7f0d9', red: '#d9483a', redSoft: '#f8d4cf', yellow: '#f2b632', yellowSoft: '#fff1c7',
  blue: '#3d7bd9', gray: '#9a94a6', graySoft: '#e4e0ea', grayLine: '#b9b3c4',
  purple: '#7a4fd6', purpleDeep: '#5b34a8', purpleMid: '#6b3fc0', orange: '#e0702b',
  fur: '#c7bfd6', sq: '#c97b45', sqBelly: '#f6dcc0', frog: '#7fb069', frogBelly: '#d9ecbf',
};
const GROUND = 1250;                         // 地面线（世界坐标）
const HOOK_X = 0, LOOP_X = 1200, BENCH_X = 2400;   // 三个场景在世界里的横向偏移

/* 舞台按窗口等比缩放（渲染时窗口正好 1080×1920） */
const stage = $('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

/* 镜头：屏幕 = (540,960) + s·(世界 − c) */
const camApply = (c) => { $('world').style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; };
const sx = (x, c) => 540 + c.s * (x - c.cx), sy = (y, c) => 960 + c.s * (y - c.cy);
const viewX = (c) => [c.cx - 540 / c.s, c.cx + 540 / c.s];
const viewY = (c) => [c.cy - 960 / c.s, c.cy + 960 / c.s];
/* 元件整体在画面里才显示（避免半个元件出框） */
function showIn(el, x, hw, c) { const v = viewX(c); const on = x - hw >= v[0] - 1 && x + hw <= v[1] + 1; el.style.visibility = on ? '' : 'hidden'; return on; }
function showInY(el, y, hh, c) { const v = viewY(c); const on = y - hh >= v[0] - 1 && y + hh <= v[1] + 1; if (!on) el.style.visibility = 'hidden'; return on; }

/* 文字安全框：带文字的元件，屏幕投影落在 x 60–890 / y 200–1460 之外就隐藏 */
const SAFE = { x0: 60, x1: 890, y0: 200, y1: 1460 };
const TEXT_ELS = [];
function regText(el) { TEXT_ELS.push(el); return el; }
/* 带文字的元件（卡、代码卡）：外框可以出安全框，只有里面的文字要守安全框 */
function regTextBox(el) { el.__txt = regText(el.querySelector('span')); return el; }
const hideBox = (el) => { el.style.visibility = 'hidden'; if (el.__txt) el.__txt.__hidden = true; };
const showBox = (el) => { el.style.visibility = ''; if (el.__txt) el.__txt.__hidden = false; };
function safeTextPass() {
  for (const el of TEXT_ELS) {
    if (el.__hidden) { el.style.visibility = 'hidden'; continue; }
    const r = el.getBoundingClientRect();
    if (r.width < 1) { el.style.visibility = 'hidden'; continue; }
    const ok = r.left >= SAFE.x0 - 2 && r.right <= SAFE.x1 + 2 && r.top >= SAFE.y0 - 2 && r.bottom <= SAFE.y1 + 2;
    el.style.visibility = ok ? '' : 'hidden';
  }
}

const mk = (host, html) => { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstChild; $(host).appendChild(el); return el; };
const setT = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const attr = (el, k, v) => { if (el && el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v)); };
const show = (el, on) => { if (el) attr(el, 'opacity', on ? 1 : 0); };
/* 把 svg 外框收紧到实际绘制范围（原点位置不变），镜头推近时不会整块外框出框 */
function shrink(el, box, s) {
  el.setAttribute('viewBox', box.join(' ')); el.setAttribute('width', box[2] * s); el.setAttribute('height', box[3] * s);
  el.style.left = (box[0] * s) + 'px'; el.style.top = (box[1] * s) + 'px';
  el.style.transformOrigin = (-box[0] * s) + 'px ' + (-box[1] * s) + 'px';
}
/* 元件原点落在世界坐标 (x,y) */
function put(el, x, y, extra) { el.style.transform = 'translate(' + f1(x) + 'px,' + f1(y) + 'px)' + (extra || ''); }
const disp = (el, on) => { el.style.display = on ? '' : 'none'; };
