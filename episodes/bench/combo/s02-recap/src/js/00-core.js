/* S02 RECAP — core helpers, palette, layout, camera. Everything is a pure function of time.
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

/* ---------------- palette ----------------
 * cream = 背景/纸, ink = 主色深紫（线、字）, orange = 强调, blue = 名签/名字类, green = 跑对了, gold = 描金 */
const C = { ink: '#3b2a5e', cream: '#fbf3e4', wall: '#f3e6d0', orange: '#ffc79e', blue: '#2f6fd6', green: '#5a8f5a',
  paper: '#fffaf0', desk: '#f0d2a4', deskD: '#e3bd8c', deskDD: '#c99e66', gray: '#7a6a9a', grayL: '#cfc6dc',
  sky: '#cfe6f7', gold: '#f2b632', red: '#d9483a', purple: '#7a35c9' };

/* ---------------- workshop layout (world px == screen px at camera scale 1) ---------------- */
const GROUND = 1280;                                   // bench top: everything stands on this line
const BIT_X = 560, BIT_SC = 1.9;
const REST_L = [BIT_X - 58 * BIT_SC, GROUND - 22 * BIT_SC], REST_R = [BIT_X + 58 * BIT_SC, GROUND - 22 * BIT_SC];
const PEG = { x: 300, y: 1000 };                       // the apron hangs here (apron origin = peg + 136*sc below)
const APRON_TOP = 136;                                 // local y of the neck loop (negative up)
const BOARD = { x: 730, y: 680, w: 340, h: 600 };      // the empty card holder (卡片夹), stands on the bench
const PAGE = { x: 750, y: 700, w: 300, h: 520 };       // the blank page inside it
const DOOR = { x: -70, y: 430, w: 220, h: 850 };
const WIN = { x: 290, y: 330, w: 220, h: 360 };
const LAMPS = [190, 620, 960];
const ICON_POS = (i) => ({ x: 815 + 85 * (i % 3), y: 830 + 130 * Math.floor(i / 3) });

/* ---------------- album layer (screen px, shots 5-16) ---------------- */
const DESK_Y = 1325;                                   // the desk top the photo card and bit stand on
const ACARD = { x: 262, y: 215, w: 636, h: 1110 };     // the flashback photo card (9:16 frame inside)
const BIT2 = { x: 220, y: DESK_Y, sc: 1.7, tailK: 0.62 };   // host: stands clear of the left edge, tail drawn shorter so it is never cut
/* 3x3 grid: 830 wide centred on x=540, so every label inside it stays inside the text safe box (x 60-890) */
const GRID = { x: 95, y: 290, cw: 266, ch: 332, gx: 16, gy: 16, cx: 510, cy: 804 };
const cellPos = (i) => ({ x: GRID.x + (i % 3) * (GRID.cw + GRID.gx), y: GRID.y + Math.floor(i / 3) * (GRID.ch + GRID.gy) });
/* the nine knowledge points, one per episode (集名 + 一句话) */
const EPS = [['程序', '一步一张'], ['变量', '贴名字的盒子'], ['条件判断', '岔口问是不是'], ['循环', '一遍遍重复'],
  ['函数', '打包起名'], ['Bug', '错是人写的'], ['调试', '回头查'], ['递归', '函数喊自己'], ['对象', '数据带本事']];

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
const camG = (cx, s, gy) => ({ cx, cy: GROUND - ((gy || 1280) - SCY) / s, s });   // keeps the bench line at screen y = gy
const camMix = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: lerp(a.s, b.s, k) });
