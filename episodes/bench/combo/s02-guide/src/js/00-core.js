/* S02 GUIDE — core helpers, palette, layout, camera. Everything is a pure function of time.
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
/* inverse of eio on [0,1]: the time fraction at which an eased move reaches fraction k */
const eioInv = (k) => { k = c01(k); return k < 0.5 ? Math.cbrt(k / 4) : 1 - Math.cbrt((1 - k) * 2) / 2; };

/* ---------------- palette (outline 颜色含义) ----------------
 * cream = 背景, ink = 主色深紫, orange = 强调, blue = 名签/名字类, green = 跑对/是, gold = 正在执行的那张卡,
 * red = 出错, purple = 指令卡上的字, gray = 背景件/否 */
const C = { ink: '#3b2a5e', cream: '#fbf3e4', wall: '#f3e6d0', orange: '#ffc79e', blue: '#2f6fd6', green: '#5a8f5a',
  paper: '#fffaf0', desk: '#f0d2a4', deskD: '#e3bd8c', deskDD: '#c99e66', floor: '#e9c99a', floorD: '#d9b07c',
  gray: '#7a6a9a', grayL: '#cfc6dc', gold: '#f2b632', goldSoft: '#fff6d6', red: '#d9483a', purple: '#7a35c9',
  fur: '#c7bfd6', pink: '#f5b3c3', body: '#d6a373' };

/* ---------------- workshop layout (world px == screen px at camera scale 1) ---------------- */
const GROUND = 1280;                                   // floor line: everything stands on this
const BIT_SC = 1.9;
const BIT_COR = -430, BIT_HOME = 480, BIT_SQ = 2350;   // where bit stands: corridor / by the rack / by the squirrel
const BIT_AWAY = 300;                                 // in the rack close-ups bit stands clear of the frame
const RACK_X = 820, RACK_W = 460, RACK_TOP = 356, CARD_W = 400, CARD_H = 80, SLOT_DY = 96;
const slotY = (i) => RACK_TOP + 46 + SLOT_DY * i;      // nine slots, top to bottom (402 … 1170)
const SHELF_X = 1360, FROG_X = 1900, DECK_L = 1730, DECK_R = 2070, SQ_X = 2600, BOOK_X = 3000, DOLL_X = 3700, DOG_X = 4300;
const SET_X = 6000;                                    // the tail shot's front view of the workshop door
const CARD_TXT = ['程序', '变量', '条件判断', '循环', '函数', 'Bug', '调试', '递归', '对象'];
const restL = (x) => [x - 58 * BIT_SC, GROUND - 22 * BIT_SC], restR = (x) => [x + 58 * BIT_SC, GROUND - 22 * BIT_SC];

/* keyframe track: pts = [[t0,v0],[t1,v1],...] sorted by time; holds before the first and after the last point */
const kf = (t, pts, e) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const k = (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], (e || eio)(k)); }
  return pts[pts.length - 1][1];
};

/* shot registry (filled by the shot files) and sfx cue list (read by src/mix_sfx.sh) */
const SHOTS = [], SFX = { click: [], ding: [], pop: [] };

/* ---------------- camera ----------------
 * cam = {cx, cy, s}: world point (cx,cy) lands on screen centre (540,960) at scale s */
const SCX = 540, SCY = 960;
const camG = (cx, s, gy) => ({ cx, cy: GROUND - ((gy || 1280) - SCY) / s, s });   // keeps the floor line at screen y = gy
const camMix = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: lerp(a.s, b.s, k) });
/* pan from cx0 to cx1 over [a,b] with eio; tAt returns the moment the camera passes world x */
const panK = (t, a, b, x0, x1) => eio(prog(t, a, b));
const panAt = (a, b, x0, x1, x) => a + (b - a) * eioInv((x - x0) / (x1 - x0));
