/* ---------- core: helpers, camera, background, HUD ---------- */
const TOTAL = TIMELINE.total;
const S = n => TIMELINE.shots[n - 1];
const BT = VoiceBeats(TIMELINE);
const W = (shot, ph, n) => BT.at(shot, ph, n || 0);
const K = S01Kit, C = K.C;
const $ = id => document.getElementById(id);
const stage = $('stage'), world = $('world');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = 'scale(' + s + ')'; stage.style.left = (innerWidth - 1080 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const c01 = x => clamp(x, 0, 1);
const lerp = (a, b, k) => a + (b - a) * k;
const eio = x => { x = c01(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = x => { x = c01(x); return 1 - Math.pow(1 - x, 3); };
const ei = x => { x = c01(x); return x * x * x; };
const eback = x => { x = c01(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const bump = x => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const hash = K.hash;
const win = (t, a, b, r) => eio((t - a) / (r || .25)) * (1 - eio((t - b + (r || .25)) / (r || .25)));

/* camera: world (x,y) -> screen; y=0 is the waterline, anchored to screen 1270 at scale 1 */
const SCX = 540, SCY = 1270;
const SAFE = { x0: 60, x1: 890, y0: 200, y1: 1440 };
let cam = { s: 1, cx: 540, cy: 0 };
const scr = (x, y) => ({ x: SCX + (x - cam.cx) * cam.s, y: SCY + (y - cam.cy) * cam.s });
function camApply() { world.style.transform = 'translate(' + (SCX - cam.cx * cam.s).toFixed(2) + 'px,' + (SCY - cam.cy * cam.s).toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')'; }
function inView(x, y, hw, up, dn) { const a = scr(x - hw, y - up), b = scr(x + hw, y + dn); return b.x > -20 && a.x < 1180 && b.y > -20 && a.y < 2010; }
function boxOnScreen(x, y, w, up, dn) { const a = scr(x - w / 2, y - up), b = scr(x + w / 2, y + dn); return { l: a.x, t: a.y, r: b.x, b: b.y }; }
const inSafe = (r, m) => r.l >= SAFE.x0 - (m || 0) && r.r <= SAFE.x1 + (m || 0) && r.t >= SAFE.y0 - (m || 0) && r.b <= SAFE.y1 + (m || 0);

/* ---------- background ---------- */
const CLOUDS = [], WAVES = [], BUOYS = [];
function buildBG() {
  const clouds = [[220, 190, 360, 150, 0], [760, 300, 410, 180, 1], [360, 560, 320, 130, 2], [890, 120, 260, 130, 3]];
  clouds.forEach(([x, y, w, h, k]) => { const d = document.createElement('div'); d.className = 'cloud'; d.style.cssText = 'left:' + (x - w / 2) + 'px;top:' + (y - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px'; $('clouds').appendChild(d); CLOUDS.push({ d, seed: k }); });
  const wspec = [[80, 940, 290], [420, 1010, 360], [760, 965, 260], [140, 1135, 330], [620, 1180, 300], [820, 1080, 220], [30, 1510, 380], [520, 1630, 380], [740, 1750, 300]];
  wspec.forEach(([x, y, w], k) => { const d = document.createElement('div'); d.className = 'wave'; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px'; $('waves').appendChild(d); WAVES.push({ d, seed: k, x, y }); });
  [[96, 1492], [972, 1588]].forEach(([x, y], k) => { const d = document.createElement('div'); d.className = 'buoy'; d.style.cssText = 'left:' + (x - 23) + 'px;top:' + (y - 46) + 'px'; d.innerHTML = '<b></b><i></i><u></u>'; $('deco').appendChild(d); BUOYS.push({ d, x, y, seed: k }); });
}
buildBG();
function poseBG(t) {
  CLOUDS.forEach((c, i) => { const b = 7 + i * 2.3; c.d.style.transform = 'translate(' + (Math.sin(t / b * 2 + i) * 26).toFixed(1) + 'px,' + (Math.cos(t / b * 1.4 + i) * 8).toFixed(1) + 'px) scale(' + (1 + .05 * Math.sin(t / b * 2 + i)).toFixed(3) + ')'; c.d.style.opacity = .8 + .2 * Math.sin(t / b + i); });
  WAVES.forEach(w => { w.d.style.transform = 'translate(' + (Math.sin(t * .5 + w.seed) * 22).toFixed(1) + 'px,' + (Math.sin(t * .9 + w.seed * 1.7) * 3).toFixed(1) + 'px)'; w.d.style.opacity = .5 + .35 * Math.sin(t * .7 + w.seed); });
  BUOYS.forEach(b => { b.d.style.transform = 'translate(0,' + (Math.sin(t * 1.6 + b.seed * 2) * 6).toFixed(1) + 'px) rotate(' + (Math.sin(t * 1.2 + b.seed) * 4).toFixed(1) + 'deg)'; });
}

/* ---------- HUD helpers ---------- */
function subAt(t) { for (const s of TIMELINE.shots) for (const c of (s.subs || [])) if (t >= c.t0 && t < c.t1) return c; return null; }
function setOp(el, op) { el.style.opacity = op.toFixed(3); el.hidden = op <= .002; }
