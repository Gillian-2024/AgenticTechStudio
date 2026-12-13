/* 00-core: timeline, beats, easing, dom helpers, camera */
const TL = TIMELINE, TOTAL = TL.total;
const S = (n) => TL.shots[n - 1];
const BT = VoiceBeats(TL);
const W = (shot, ph, n) => BT.at(shot, ph, n || 0);   // time a phrase is spoken
const INK = '#3b2a5e', BLUE = '#3f7fd0', PURPLE = '#7a4ad6', GREEN = '#3f9a5f', YELLOW = '#ffc93c', WARM = '#fff3d6';
const FEET = 1262;                                     // world y of the bench surface line the characters stand on
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), c01 = (x) => clamp(x, 0, 1), lerp = (a, b, k) => a + (b - a) * k;
const eio = (x) => { x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = (x) => { x = c01(x); return 1 - Math.pow(1 - x, 3); };
const ei = (x) => { x = c01(x); return x * x * x; };
const eback = (x) => { x = c01(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const win = (t, a, b, r) => eio((t - a) / r) * (1 - eio((t - b + r) / r));   // 0→1→0 window
const $ = (id) => document.getElementById(id);
function mk(tag, cls, parent, html) { const d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; if (parent) parent.appendChild(d); return d; }
function setT(el, s) { const v = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px)' + (s.r ? ' rotate(' + s.r.toFixed(2) + 'deg)' : '') + (s.sx != null ? ' scale(' + (s.sx == null ? 1 : s.sx).toFixed(3) + ',' + (s.sy == null ? 1 : s.sy).toFixed(3) + ')' : ''); el.style.transform = v; }
function show(el, on) { el.style.visibility = on ? 'visible' : 'hidden'; }
function shotAt(t) { for (const s of TL.shots) if (t >= s.start && t < s.end) return s; return TL.shots[TL.shots.length - 1]; }

/* camera: focus point (cx,cy) maps to the screen centre; s = zoom */
const CAM = {};
/* CAM[shot] = [[t, s, cx, cy], ...] keyframes; eased between neighbours */
function camAt(t) {
  const sh = shotAt(t), K = CAM[sh.shot];
  if (!K) return { s: 1, cx: 540, cy: 960 };
  let a = K[0], b = K[0];
  for (let i = 0; i < K.length; i++) if (t >= K[i][0]) { a = K[i]; b = K[Math.min(i + 1, K.length - 1)]; }
  if (a === b) return { s: a[1], cx: a[2], cy: a[3] };
  const k = eio((t - a[0]) / Math.max(0.01, b[0] - a[0]));
  return { s: lerp(a[1], b[1], k), cx: lerp(a[2], b[2], k), cy: lerp(a[3], b[3], k) };
}
const toScreen = (wx, wy, c) => ({ x: 540 + (wx - c.cx) * c.s, y: 960 + (wy - c.cy) * c.s });
function applyCam(c) { $('world').style.transform = 'translate(540px,960px) scale(' + c.s.toFixed(4) + ') translate(' + (-c.cx).toFixed(2) + 'px,' + (-c.cy).toFixed(2) + 'px)'; }
function touchesFrame(c, x0, y0, x1, y1) {   // is any part of a world rect on the canvas? (for entrances that slide in)
  const a = toScreen(x0, y0, c), b = toScreen(x1, y1, c);
  return a.x < 1080 && b.x > 0 && a.y < 1920 && b.y > 0;
}
function inFrame(c, x0, y0, x1, y1, pad) {   // is a world rect fully inside the canvas?
  const p = pad || 0, a = toScreen(x0, y0, c), b = toScreen(x1, y1, c);
  return a.x >= -p && a.y >= -p && b.x <= 1080 + p && b.y <= 1920 + p;
}
/* visibility gate with a fade. An element that is fully inside the frame is drawn, but it fades over FADE
   seconds at the moment the camera carries it across the frame edge, so a push/pull never pops it in or out.
   A hard cut (the camera jumps at a shot boundary) is not a fade point: the element simply changes with the shot.
   The camera is a pure function of t, so this is evaluated by scanning the camera table, not by remembering state. */
const FADE = 0.24, FDT = 1 / 60;
let CUTS = [];
function cutsInit() {
  CUTS = TL.shots.map((s) => s.start).filter((t) => {
    const a = camAt(Math.max(0, t - 0.001)), b = camAt(t);
    return Math.abs(a.s - b.s) > 0.02 || Math.abs(a.cx - b.cx) > 5 || Math.abs(a.cy - b.cy) > 5;
  });
}
const cutIn = (a, b) => CUTS.some((c) => c > a + 1e-6 && c <= b + 1e-6);
function sideIn(t, dir, x0, y0, x1, y1, pad) {   // seconds the box stays fully in frame on this side of t (capped at FADE)
  for (let i = 1; i * FDT < FADE; i++) {
    const tt = t + dir * i * FDT;
    if (tt < 0 || tt > TOTAL) return FADE;
    if (cutIn(Math.min(t, tt), Math.max(t, tt))) return FADE;
    if (!inFrame(camAt(tt), x0, y0, x1, y1, pad)) return (i - 1) * FDT;
  }
  return FADE;
}
function gateFade(t, x0, y0, x1, y1, pad) {
  if (!inFrame(camAt(t), x0, y0, x1, y1, pad)) return 0;
  return Math.min(1, Math.min(sideIn(t, -1, x0, y0, x1, y1, pad), sideIn(t, 1, x0, y0, x1, y1, pad)) / FADE);
}

function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920), st = $('stage'); st.style.transform = 'scale(' + s + ')'; st.style.left = (innerWidth - 1080 * s) / 2 + 'px'; st.style.top = (innerHeight - 1920 * s) / 2 + 'px'; }
addEventListener('resize', fit); fit();
