/* 01-core — 时间线取词、缓动、镜头、舞台缩放、共用小工具。所有时间都从 TIMELINE 推导，不写死秒数。 */
const TOTAL = TIMELINE.total, S = (n) => TIMELINE.shots[n - 1];
const BT = VoiceBeats(TIMELINE);
const W = (shot, ph, n) => BT.at(shot, ph, n || 0);          // 念到某个词的绝对时刻
const K = window.S01Kit, R = MouseRig, C = K.C;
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
/* 本季专用色：紫 = 指令卡上的字 / 画面里的代码 */
const PURPLE = '#7a4fd6', PURPLE_SOFT = '#ece3fb';
const INK = C.ink, GROUND = 1250, BENCH_TOP = 1130;

/* 舞台按窗口等比缩放（渲染时窗口正好 1080×1920） */
const stage = $('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

/* 镜头：屏幕 = (540,960) + s·(世界 − c)。c 由 07-render 按镜头给出。 */
const camApply = (c) => { $('world').style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; };
const viewX = (c) => [c.cx - 540 / c.s, c.cx + 540 / c.s];
const viewY = (c) => [c.cy - 960 / c.s, c.cy + 960 / c.s];
/* 地面线落在屏幕 y=1250 时的镜头 cy（s 任意） */
const cyGround = (s) => GROUND - 290 / s;
/* 世界里 x 落在画面外的元件直接隐藏（避免出框残影和审计误报） */
function showAt(el, x, c, pad) { const v = viewX(c); const on = x + (pad || 0) > v[0] && x - (pad || 0) < v[1]; el.style.visibility = on ? '' : 'hidden'; return on; }
/* 整块都在画面里才显示（避免半个元件出框） */
const showIn = (el, x, hw, c) => { const v = viewX(c); const on = x - hw >= v[0] && x + hw <= v[1]; el.style.visibility = on ? '' : 'hidden'; return on; };
/* 整块都在画面外才隐藏（画外的元件不留着，审计不会判它出框） */
const visIn = (el, x, hw, c) => { const v = viewX(c); const on = x + hw > v[0] && x - hw < v[1]; if (el) el.style.visibility = on ? '' : 'hidden'; return on; };
const safeX = (x, c, hw) => { const sx = 540 + c.s * (x - c.cx); return sx - hw >= 58 && sx + hw <= 892; };
const safeY = (y, c, hh) => { const sy = 960 + c.s * (y - c.cy); return sy - hh >= 198 && sy + hh <= 1462; };
const mk = (host, html) => { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstChild; $(host).appendChild(el); return el; };
const setT = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const attr = (el, k, v) => { if (el && el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v)); };
const show = (el, on) => { if (el) attr(el, 'opacity', on ? 1 : 0); };
const place = (el, x, y, o) => {
  o = o || {};
  const s = o.scale == null ? 1 : o.scale, op = o.opacity == null ? 1 : o.opacity;
  if (Math.abs(s) < 0.02 || op < 0.01) { el.style.display = 'none'; return false; }
  el.style.display = '';
  el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (o.rot || 0).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ',' + (o.sy == null ? s : o.sy).toFixed(3) + ')';
  el.style.opacity = op < 1 ? op.toFixed(3) : '';
  return true;
};

/* ---------------- 背景：墙面（屏幕空间）+ 墙裙 + 墙上缓慢呼吸的装饰 ---------------- */
function renderBg(t, c) {
  const gy = 960 + c.s * (GROUND - c.cy);                       // 地面线在屏幕上的高度
  const skirt = $('skirt');
  skirt.style.top = (gy - 210).toFixed(1) + 'px';
  skirt.style.height = '210px';
  skirt.style.backgroundPosition = (-(c.cx * 0.5) % 180).toFixed(1) + 'px 0';
}
