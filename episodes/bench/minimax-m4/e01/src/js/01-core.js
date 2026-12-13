(function () {
'use strict';
/* ============ 01-core：时间线、节拍、相机、坐标换算 ============
   本集所有时间都从 timeline.json 推导（shots 的 start/end、words 的逐字时间戳），不写死秒数。 */
const TOTAL = TIMELINE.total, S = (n) => TIMELINE.shots[n - 1];
const BT = VoiceBeats(TIMELINE);
const W = (shot, ph, n) => BT.at(shot, ph, n || 0);   // 第 shot 镜里念到 ph 的时刻
const K = S01Kit, C = K.C;
const stage = document.getElementById('stage');
function fit() {
  const s = Math.min(innerWidth / 1080, innerHeight / 1920);
  stage.style.transform = 'scale(' + s + ')';
  stage.style.left = (innerWidth - 1080 * s) / 2 + 'px';
  stage.style.top = (innerHeight - 1920 * s) / 2 + 'px';
}
addEventListener('resize', fit); fit();
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), c01 = (x) => clamp(x, 0, 1), lerp = (a, b, k) => a + (b - a) * k;
const eio = (x) => { x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = (x) => { x = c01(x); return 1 - Math.pow(1 - x, 3); };
const eback = (x) => { x = c01(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const hash = K.hash;
const f2 = (n) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(1);
const SAFE = { x0: 60, x1: 890, y0: 200, y1: 1460 };
const SCX = 540, SCY = 1250;          // 相机焦点落在屏幕 (540,1250)：主体地面线
const win = (t, a, b, r) => eio((t - a) / r) * (1 - eio((t - b + r) / r));

/* ---------------- 相机关键帧：[t0, 时长, 缩放, 焦点x, 焦点y] ----------------
   时长 < 0.02 视为硬切；否则从上一关键帧缓动过来。x/y 可以是函数（跟拍）。 */
const WIDE = { s: 0.32, x: 100, y: -327 };   // 开场全景：整张地图占满画面
const WIDE2 = { s: 0.30, x: 100, y: -178 };  // 镜 14-15：地图压在「互联网」字卡下面
const CAM0 = { s: 0.28, x: 100, y: -172 };
let CAM = [];                         // 由 05-shots.js 填充
const val = (v, t) => (typeof v === 'function' ? v(t) : v);
function camAt(t) {
  let ls = Math.log(CAM0.s), x = CAM0.x, y = CAM0.y;
  for (const k of CAM) {
    if (t < k[0]) break;
    const u = k[1] < 0.02 ? 1 : eio((t - k[0]) / k[1]);
    ls = lerp(ls, Math.log(k[2]), u); x = lerp(x, val(k[3], t), u); y = lerp(y, val(k[4], t), u);
  }
  return { s: Math.exp(ls), x, y };
}
let cam = { s: CAM0.s, x: CAM0.x, y: CAM0.y };
const scr = (x, y) => ({ x: (x - cam.x) * cam.s + SCX, y: (y - cam.y) * cam.s + SCY });
/* 把世界矩形换到屏幕，看是否整块出画（出画就 display:none，避免 frame_audit 报 OUT_OF_FRAME） */
function cull(o) {
  const a = scr(o.x - o.hw, o.y - o.up), b = scr(o.x + o.hw, o.y + o.dn);
  const off = b.x < -12 || a.x > 1092 || b.y < -12 || a.y > 1932;
  if (off) o.el.style.display = 'none'; else if (o.el.style.display === 'none') o.el.style.display = '';
  return !off;
}
/* 文字元素是否整块落在安全框内（不在就隐藏，避免 TEXT_SAFE） */
function inSafe(a, b, pad) {
  pad = pad || 4;
  return a.x >= SAFE.x0 + pad && b.x <= SAFE.x1 - pad && a.y >= SAFE.y0 + pad && b.y <= SAFE.y1 - pad;
}
