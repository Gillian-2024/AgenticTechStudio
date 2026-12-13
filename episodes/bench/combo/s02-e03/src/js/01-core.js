/* 01-core — 时间线取词、缓动、镜头与通用工具。所有时间从 TIMELINE 推导，不写死秒数。 */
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
/* 进度：从 a 到 b 的 0..1；d<0 表示还没开始，>1 表示已结束 */
const prog = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : c01((t - a) / (b - a)));
const INK = '#3b2a5e', PURPLE = '#7a4fd6', GREEN = '#3f9a5f', GRAY = '#9a95a6', YELLOW = '#ffc93c', BLUE = '#3d7bd9', RED = '#d6453d';
const GROUND = 1250;

/* 舞台按窗口等比缩放（渲染时窗口正好 1080×1920） */
const stage = $('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

/* 镜头：屏幕 = (540,960) + s·(世界 − c) */
const camApply = (c) => { $('world').style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; };
const viewX = (c) => [c.cx - 540 / c.s, c.cx + 540 / c.s];
const viewY = (c) => [c.cy - 960 / c.s, c.cy + 960 / c.s];
/* 屏幕坐标（用于文字安全框判断） */
const sx = (x, c) => 540 + c.s * (x - c.cx), sy = (y, c) => 960 + c.s * (y - c.cy);
/* 屏幕坐标 → 世界坐标（s 恒为 1）：镜头横移时让屏幕空间的元件留在原位 */
const wx = (x, c) => x - 540 + c.cx, wy = (y, c) => y - 960 + c.cy;
const safeBox = (x, y, hw, hh, c) => sx(x, c) - hw >= 58 && sx(x, c) + hw <= 892 && sy(y, c) - hh >= 198 && sy(y, c) + hh <= 1462;
/* 带文字的元件：屏幕投影落在文字安全框外就隐藏 */
const safeText = (el, x, y, hw, hh, c) => { const on = safeBox(x, y, hw, hh, c); el.style.visibility = on ? '' : 'hidden'; return on; };

const mk = (host, html) => { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstChild; $(host).appendChild(el); return el; };
const setT = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const attr = (el, k, v) => { if (el && el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v)); };
const show = (el, on) => { if (el) attr(el, 'opacity', on ? 1 : 0); };
const vis = (el, on) => { if (el) el.hidden = !on; };
const tf = (el, s) => { if (el) el.style.transform = s; };
/* 放在世界坐标 (x,y)，以自身中心为原点 */
const at = (el, x, y, s) => { el.style.transform = 'translate(' + (x).toFixed(1) + 'px,' + (y).toFixed(1) + 'px)' + (s == null ? '' : ' scale(' + s.toFixed(3) + ')'); };
const hash = R.hash;
