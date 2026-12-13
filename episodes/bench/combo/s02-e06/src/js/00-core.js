/* 00-core — 时间线取词、缓动、镜头与通用工具。所有时间都从 TIMELINE 推导，不写死秒数。 */
const TOTAL = TIMELINE.total, S = (n) => TIMELINE.shots[n - 1];
const BT = VoiceBeats(TIMELINE);
const W = (shot, ph, n) => BT.at(shot, ph, n || 0);          // 念到某个词的绝对时刻
const K = window.S01Kit, C = K.C, INK = C.ink, R = MouseRig;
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
const GROUND = 1250;                                   // 地面线（世界坐标 y）

/* 颜色插值（#rrggbb → #rrggbb） */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, k) => { const A = hex(a), B = hex(b), r = (i) => Math.round(lerp(A[i], B[i], c01(k))); return 'rgb(' + r(0) + ',' + r(1) + ',' + r(2) + ')'; };

/* 舞台按窗口等比缩放（渲染时窗口正好 1080×1920） */
const stage = $('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

/* 镜头：屏幕 = (540,960) + s·(世界 − c)。c 由 09-render 按镜头给出。 */
const world = $('world');
const camApply = (c) => { world.style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; };
const viewX = (c) => [c.cx - 540 / c.s, c.cx + 540 / c.s];
const viewY = (c) => [c.cy - 960 / c.s, c.cy + 960 / c.s];
/* 元件的名义包围盒（世界坐标，原点 + 偏移）是否整块落在画面里；不在就隐藏，避免出框残影和审计误报 */
const inFrame = (x, y, x0, x1, y0, y1, c) => { const vx = viewX(c), vy = viewY(c); return x + x0 >= vx[0] - 1 && x + x1 <= vx[1] + 1 && y + y0 >= vy[0] - 1 && y + y1 <= vy[1] + 1; };
const vis = (el, on) => { if (el) el.style.visibility = on ? '' : 'hidden'; return on; };
/* 带文字的元件：屏幕投影落在文字安全框（x 60–890 / y 200–1460）之外就隐藏 */
const safeX = (x, c, hw) => { const sx = 540 + c.s * (x - c.cx); return sx - hw * c.s >= 58 && sx + hw * c.s <= 892; };
const safeY = (y, c, hh) => { const sy = 960 + c.s * (y - c.cy); return sy - hh * c.s >= 198 && sy + hh * c.s <= 1462; };
const mk = (host, html) => { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstChild; (typeof host === 'string' ? $(host) : host).appendChild(el); return el; };
const setT = (el, s) => { if (el && el.textContent !== String(s)) el.textContent = String(s); };
/* 元素在世界里（#world 内）的布局坐标，不受镜头 transform 影响 */
const worldPos = (el) => { let x = 0, y = 0, e = el; while (e && e !== world) { x += e.offsetLeft || 0; y += e.offsetTop || 0; e = e.offsetParent; } return { x, y }; };
const setOp = (el, o) => { if (!el) return; el.style.opacity = o >= 0.999 ? '' : o.toFixed(3); el.style.display = o <= 0.01 ? 'none' : ''; };
