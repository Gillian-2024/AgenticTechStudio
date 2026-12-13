/* 01-core — 时间线取词、缓动、镜头与背景。所有时间都从 TIMELINE 推导，不写死秒数。 */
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
const GROUND = 1250, INK = C.ink;

/* 舞台按窗口等比缩放（渲染时窗口正好 1080×1920） */
const stage = $('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

/* 镜头：屏幕 = (540,960) + s·(世界 − c)。c 由 06-render 按镜头给出。 */
const camApply = (c) => { $('world').style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; };
const viewX = (c) => [c.cx - 540 / c.s, c.cx + 540 / c.s];
const viewY = (c) => [c.cy - 960 / c.s, c.cy + 960 / c.s];
/* 世界里 x 落在画面外的元件直接隐藏（避免出框残影和审计误报） */
function showAt(el, x, c, pad) { const v = viewX(c); const on = x + (pad || 0) > v[0] && x - (pad || 0) < v[1]; el.style.visibility = on ? '' : 'hidden'; return on; }
/* 带文字的元件：屏幕投影落在文字安全框（x 60–890 / y 200–1460）之外就隐藏 */
/* 整块都在画面里才显示（避免半个元件出框） */
const showIn = (el, x, hw, c) => { const v = viewX(c); const on = x - hw >= v[0] && x + hw <= v[1]; el.style.visibility = on ? '' : 'hidden'; return on; };
const safeX = (x, c, hw) => { const sx = 540 + c.s * (x - c.cx); return sx - hw >= 58 && sx + hw <= 892; };
const safeY = (y, c, hh) => { const sy = 960 + c.s * (y - c.cy); return sy - hh >= 198 && sy + hh <= 1462; };
const mk = (host, html) => { const w = document.createElement('div'); w.innerHTML = html.trim(); const el = w.firstChild; $(host).appendChild(el); return el; };
const setT = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const attr = (el, k, v) => { if (el && el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v)); };
const show = (el, on) => { if (el) attr(el, 'opacity', on ? 1 : 0); };

/* ---------------- 背景：天光、云、远山（屏幕空间，远山按镜头做视差） ---------------- */
const HILL_URI = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='320' viewBox='0 0 1080 320'><path d='M0 320 V150 Q180 40 380 120 T780 100 T1080 150 V320 Z' fill='%23dfe6c4'/><path d='M0 320 V220 Q240 150 520 210 T1040 190 T1080 220 V320 Z' fill='%23cfdcaf'/></svg>\")";
$('hills').style.backgroundImage = HILL_URI;
const CLOUDS = [[150, 330, 260, 96, 7.1], [820, 470, 200, 76, 9.3], [420, 210, 170, 62, 11.7]];
const cloudEls = CLOUDS.map((c) => { const d = document.createElement('div'); d.className = 'cloud'; d.style.cssText = 'left:' + c[0] + 'px;top:' + c[1] + 'px;width:' + c[2] + 'px;height:' + c[3] + 'px'; $('clouds').appendChild(d); return d; });
function renderBg(t, c) {
  const gy = 960 + c.s * (GROUND - c.cy);                       // 地面线在屏幕上的高度
  const top = clamp(gy - 300, 0, 1600);
  $('hills').style.top = top.toFixed(1) + 'px';
  $('hills').style.backgroundPosition = (-(c.cx * 0.18) % 1080).toFixed(1) + 'px 0';
  $('sun').style.transform = 'scale(' + (1 + 0.04 * Math.sin(t * 0.9)).toFixed(4) + ')';
  cloudEls.forEach((el, i) => { const k = CLOUDS[i]; el.style.transform = 'translate(' + (26 * Math.sin(t / k[4] * 2)).toFixed(1) + 'px,' + (8 * Math.cos(t / k[4] * 1.4)).toFixed(1) + 'px)'; el.style.opacity = (0.7 + 0.15 * Math.sin(t / k[4] * 3 + i)).toFixed(3); });
}
