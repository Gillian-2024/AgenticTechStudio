/* 04-bit — 主角比特：样片 01 的小老鼠 + 本季的围裙；环形路线上的走位表（每一轮 = 翻开三张卡 → 回到开头）。 */
const BIT_S = 1.6, BIT_SEED = 11;
const bitShadow = document.createElement('div'); bitShadow.className = 'shadow'; $('wbit').appendChild(bitShadow);
const bitEl = mk('wbit', R.svg('bit', { body: C.fur, sign: false, scale: BIT_S }));
shrink(bitEl, [-158, -204, 240, 210], BIT_S);
/* 尾巴收短一截：比特站在环路入口时，尾巴不会压到旁边的松鼠 */
bitEl.querySelector('[data-part="tail"] path').setAttribute('d', 'M-52 -36 C-88 -28 -98 -92 -122 -84');
bitEl.querySelector('[data-part="chest"]').insertAdjacentHTML('beforeend',
  '<g data-part="apron"><path d="M-42 -92 L42 -92 L48 -24 Q0 -10 -48 -24 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/>' +
  '<path d="M-42 -92 L-28 -116 M42 -92 L28 -116" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/>' +
  '<rect x="-16" y="-62" width="32" height="22" rx="6" fill="#fff4e4" stroke="#3b2a5e" stroke-width="3"/></g>');
/* 叉腰用的两只手（只在镜 17 出现） */
bitEl.querySelector('[data-part="body"]').insertAdjacentHTML('beforeend',
  '<g data-part="hips" opacity="0">' +
  '<path d="M-50 -98 Q-88 -84 -62 -54" stroke="#3b2a5e" stroke-width="20" fill="none" stroke-linecap="round"/>' +
  '<path d="M50 -98 Q88 -84 62 -54" stroke="#3b2a5e" stroke-width="20" fill="none" stroke-linecap="round"/>' +
  '<path d="M-50 -98 Q-88 -84 -62 -54" stroke="' + C.fur + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
  '<path d="M50 -98 Q88 -84 62 -54" stroke="' + C.fur + '" stroke-width="12" fill="none" stroke-linecap="round"/></g>');
const bitEars = bitEl.querySelector('[data-part="ears"]'), bitHand = bitEl.querySelector('[data-part="hand"]'), bitHips = bitEl.querySelector('[data-part="hips"]');

/* ---------- 走位表 ---------- */
const SEGS = [], LAPS = [];      // SEGS: [t0,t1,φ0,φ1]；LAPS: {t0,a:[三张卡各自被翻开的时刻],tEnd}
const addLap = (t0, a0, a1, a2, tEnd) => {
  SEGS.push([t0, a1, 180, 270], [a1, a2, 270, 360]);
  if (tEnd != null) SEGS.push([a2, tEnd, 360, 540]);
  LAPS.push({ t0, a: [a0, a1, a2], tEnd: tEnd == null ? a2 : tEnd });
};
addLap(T.lap1[0] + 0.07, T.lap1[0], T.lap1[1], T.lap1[2], null);          // 镜 7：第一轮（走完停在第三张卡）
SEGS.push([T.back0, T.back1, 360, 540]);                                    // 镜 8：被送回开头
addLap(T.round2[0], T.round2[0], T.round2[1], T.round2[2], T.round2[2] + 0.24);   // 镜 9：第二轮更快
addLap(T.round3[0], T.round3[0], T.round3[1], T.round3[2], T.round3[2] + 0.24);   // 镜 9：第三轮
T.countUp.forEach((tc) => addLap(tc - 0.36, tc - 0.36, tc - 0.18, tc, tc + 0.24));   // 镜 10：4→9
addLap(T.hit10 - 0.33, T.hit10 - 0.33, T.hit10 - 0.16, T.hit10, null);     // 镜 11：到数
for (let k = 0; k < 3; k++) { const b = T.whileRun0 + k * 1.15; addLap(b, b, b + 0.375, b + 0.75, b + 1.15); }   // 镜 14–15：条件成立就一直做
for (let t = T.stuck0 + 0.05, d = 0.95; t + d <= S(16).end - 0.08; d = Math.max(0.34, d * 0.78)) { addLap(t, t, t + d * 0.33, t + d * 0.66, t + d); t += d; }   // 镜 16：越跑越快
SEGS.sort((a, b) => a[0] - b[0]);

function ringPhi(t) {
  let phi = 180;
  for (const s of SEGS) { if (t >= s[1]) phi = s[3]; else if (t >= s[0]) { phi = lerp(s[2], s[3], eio((t - s[0]) / (s[1] - s[0]))); break; } else break; }
  return phi;
}
function ringMoving(t) { for (const s of SEGS) if (t >= s[0] && t < s[1]) return true; return false; }
/* 当前这一轮：比特站在第几张卡前（0 = 还没开始 / 1..3） */
function lapIndex(t) { let n = -1; for (let i = 0; i < LAPS.length; i++) if (t >= LAPS[i].t0 - 0.02) n = i; return n; }

/* 比特在 t 时刻的世界坐标与跳跃 */
function bitPath(t) {
  const H = L.hook, R0 = L.loop, p = { x: H.bit, y: 1262, hop: 0, run: 0, dir: 1 };
  const walk = (a, b, n, h) => { const k = (t - a) / (b - a); if (k > 0 && k < 1) { p.hop = -h * Math.abs(Math.sin(k * Math.PI * n)); p.run = 1; } };
  if (t < S(6).start) {                                       // 钩子：站在卡堆前，镜 5 走到计数器旁
    if (t >= T.walk0) { const k = eio((t - T.walk0) / (T.walk1 - T.walk0)); p.x = lerp(H.bit, H.bit + 220, k); walk(T.walk0, T.walk1, 3, 30); }
    return p;
  }
  if (t < T.go0) {                                            // 循环场景
    if (t >= T.stop && t < S(13).start) {                     // 镜 11–12：迈出环路，走向后面的卡
      const k = eio((t - T.stop) / 0.62), q = ringPt(360);
      p.x = lerp(q.x, R0.rack - 42, k); p.y = lerp(q.y, 1262, k); walk(T.stop, T.stop + 0.62, 2, 26); return p;
    }
    if (t >= S(13).start && t < S(14).start) { p.x = R0.rack - 42; p.y = 1262; return p; }   // 镜 13：站在原处看代码卡
    if (t >= S(14).start && t < T.whileRun0) {                // 镜 14：走回第一张卡前
      const k = eio((t - S(14).start - 0.15) / 1.0), q = ringPt(180);
      p.x = lerp(R0.rack - 42, q.x, k); p.y = lerp(1262, q.y, k); walk(S(14).start + 0.15, S(14).start + 1.15, 4, 28); return p;
    }
    if (t >= S(17).start) {                                   // 镜 17：站到环路中间叉腰
      const k = eio((t - S(17).start - 0.05) / 0.6), q = ringPt(180);
      p.x = lerp(q.x, R0.cx, k); p.y = lerp(q.y, 1262, k); walk(S(17).start + 0.05, S(17).start + 0.65, 2, 26); return p;
    }
    const phi = ringPhi(t), q = ringPt(phi);
    p.x = q.x; p.y = q.y;
    if (ringMoving(t)) { const s = SEGS.find((g) => t >= g[0] && t < g[1]); const k = (t - s[0]) / (s[1] - s[0]); p.hop = -24 * Math.abs(Math.sin(k * Math.PI * 3)); p.run = 1; }
    return p;
  }
  /* 镜 18–19：走向作坊另一头 */
  const k = eio((t - T.go0) / (T.go1 - T.go0));
  p.x = lerp(R0.cx, L.bitEnd, k); p.y = 1262;
  walk(T.go0, T.go1, 7, 30);
  return p;
}
/* 朝向：往左走时整只翻过来（尾巴朝后，不拖着尾巴倒着走）。走位是纯函数，用前后两个时刻的位置差判断。
   钩子段和循环场景之间是硬切，跨切点不判断。 */
function bitDir(t) {
  if ((t >= S(6).start) !== (t - 0.06 >= S(6).start)) return 1;
  return bitPath(t).x - bitPath(t - 0.06).x < -0.5 ? -1 : 1;
}
