/* S02E01 — core helpers, layout constants, camera. Everything is a pure function of time.
 * Files in src/js are concatenated in name order into one <script>, so top-level consts are shared. */
const TOTAL = TIMELINE.total, S = (n) => TIMELINE.shots[n - 1];
const BT = VoiceBeats(TIMELINE);
const W = (shot, phrase, nth) => BT.at(shot, phrase, nth || 0);
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), c01 = (x) => clamp(x, 0, 1), lerp = (a, b, k) => a + (b - a) * k;
const eio = (x) => { x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = (x) => { x = c01(x); return 1 - Math.pow(1 - x, 3); };
const ei = (x) => { x = c01(x); return x * x * x; };
const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const back = (x) => { x = c01(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const prog = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : c01((t - a) / (b - a)));
/* trapezoid window: 0 before a, ramps up over r, 1 until b - r, ramps down to 0 at b */
const win = (t, a, b, r) => { r = r || 0.25; if (t <= a || t >= b) return 0; return Math.min(c01((t - a) / r), c01((b - t) / r)); };
const f1 = (n) => (Math.round(n * 10) / 10).toString();
const f2 = (n) => (Math.round(n * 100) / 100).toString();
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

/* ---------------- palette (outline 颜色含义) ---------------- */
const C = { ink: '#3b2a5e', paper: '#fffaf0', cream: '#fff4e4', wood: '#c08a52', woodL: '#dcae74', woodD: '#a06c3c',
  purple: '#7a35c9', yellow: '#f2b632', yellowSoft: '#fff6d6', green: '#3f9a5f', greenSoft: '#d7f0d9', red: '#d9483a',
  blue: '#3d7bd9', gray: '#9a94a6', graySoft: '#e4e0ea', grayLine: '#b9b3c4', wall: '#c5c0cc' };

/* ---------------- world layout (world px == screen px at camera scale 1) ---------------- */
const GROUND = 1280;                     // bench top: everything stands on this line
const CARD_W = 280, CARD_H = 88, CARD_X = 570, CARD_CX = 710;
const SLOT_Y = (i) => 800 + 94 * i;      // five slots, top to bottom
const TRAY = { x: 124, y: 575, dy: 56, sc: 0.6, rot: [-3, 2, -2, 3, -1] };   // done pile, upper left (cards do not overlap)
const BIT_X = 390, BIT_SC = 1.9;
const BREAD1_X = 105, BREAD2_X = 185, JAR_X = 245, KNIFE_X = 80;
const REST_L = [BIT_X - 58 * BIT_SC, GROUND - 22 * BIT_SC], REST_R = [BIT_X + 58 * BIT_SC, GROUND - 22 * BIT_SC];   // hands hanging at the sides
const HOLDER = { x0: 560, x1: 860, y0: 770, y1: 1266 };
const CARD_TXT = ['拿两片面包', '拧开罐子', '用刀舀一勺', '抹在面包上', '盖上另一片'];
const VAGUE_TXT = '抹上花生酱';
const slot = (i) => ({ x: CARD_X, y: SLOT_Y(i), rot: 0, sc: 1 });
const trayPos = (k) => ({ x: TRAY.x, y: TRAY.y + TRAY.dy * k, rot: TRAY.rot[k % 5], sc: TRAY.sc });

/* keyframe track: pts = [[t0,v0],[t1,v1],...] sorted by time; holds before the first and after the last point */
const kf = (t, pts, e) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const k = (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], (e || eio)(k)); }
  return pts[pts.length - 1][1];
};

/* shot registry (filled by the shot files) and sfx cue list (read by src/mix_sfx.sh) */
const SHOTS = [], SFX = { click: [], ding: [], pop: [] };

/* ---------------- camera ---------------- */
/* cam = {cx, cy, s}: world point (cx,cy) lands on screen centre (540,960) at scale s */
const SCX = 540, SCY = 960;
const camG = (cx, s, gy) => ({ cx, cy: GROUND - ((gy || 1280) - SCY) / s, s });   // keeps the bench line at screen y = gy
const camMix = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: lerp(a.s, b.s, k) });
const toScreen = (cam, wx, wy) => ({ x: (wx - cam.cx) * cam.s + SCX, y: (wy - cam.cy) * cam.s + SCY });
