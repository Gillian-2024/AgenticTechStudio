/* 08-render — 镜头表、逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
/* [起始时刻, 时长, 缩放, cx, cy, 是否硬切] */
const CAM = [
  [0, 0, 1.45, numWorld.x - 40, numWorld.y + 65, 1],                   // 镜 1 特写：飞蛾盖住「4」
  [T.handIn1, 0.9, 1.6, numWorld.x + 10, numWorld.y + 50],              // 镜头随手指微推
  [S(2).start, 0, 1.15, 1180, 760, 1],                                 // 镜 2 硬切 中景：写卡的手
  [S(3).start, 0.45, 1.45, 1100, 790],                                 // 镜 3 推近卡片夹
  [S(4).start, 0.5, 1.55, 1100, 800],                                  // 镜 4 微推：红光扫过
  [S(5).start, 0.5, 1.5, 1150, 710],                                   // 镜 5 字卡浮出
  [S(6).start, 0, 1.0, 940, 900, 1],                                   // 镜 6 硬切 中景：比特 + 写卡的手 + 主轴绿灯
  [S(7).start, 0.5, 1.0, 1150, 880],                                   // 镜 7 摇到订单牌
  [S(8).start, 0, 1.6, 1150, 730, 1],                                  // 镜 8 硬切 特写：循环卡
  [S(9).start, 0, 0.8, 1340, 900, 1],                                  // 镜 9 硬切 中景：松鼠按四下
  [S(10).start, 0.4, 0.82, 1363, 900],                                 // 镜 10 反应
  [S(11).start, 0, 1.45, 1540, 880, 1],                                // 镜 11 硬切 特写：流程指示灯
  [S(12).start, 0, 0.95, 1330, 850, 1],                                 // 镜 12 硬切 对比构图
  [S(13).start, 0, 0.8, 1340, 900, 1],                                 // 镜 13 硬切 中景：比特挠头
  [S(14).start, 0, 1.5, 1150, 710, 1],                                 // 镜 14 硬切 特写：字卡再亮
  [S(15).start, 0, 1.65, numWorld.x - 60, numWorld.y + 50, 1],               // 镜 15 硬切 特写：擦掉 4 写成 3
  [T.flick15, 0.7, 0.9, 1300, 880],                                    // 镜 15 拉回中景：比特重跑
  [S(16).start, 0, 0.86, 1370, 880, 1],                                // 镜 16 硬切：把空盘推回架子
  [S(17).start, 0, 1.15, 1150, 800, 1],                                // 镜 17 硬切 recap
  [S(18).start, 0.9, 0.69, 1200, 850],                                 // 镜 18 拉远 全景
];
function camAt(t) {
  let s = 1, cx = 540, cy = 960;
  for (const k of CAM) { if (t < k[0]) break; const e = k[1] < 0.01 ? 1 : eio((t - k[0]) / k[1]); s = lerp(s, k[2], e); cx = lerp(cx, k[3], e); cy = lerp(cy, k[4], e); }
  return { s, cx, cy };
}

function renderHud(t) {
  $('bar').style.width = (t / TOTAL * 1080).toFixed(1) + 'px';
  let line = '', sw = 0;
  for (const s of TIMELINE.shots) for (const c of (s.subs || [])) if (t >= c.t0 && t < c.t1) { line = c.text; sw = Math.min(c01((t - c.t0) / 0.08), c01((c.t1 - t) / 0.08)); }
  const sub = $('sub');
  setT(sub, line); sub.hidden = !line;
  sub.style.opacity = Math.max(sw, 0.02).toFixed(3);
  sub.style.transform = 'translateX(-50%)';
  $('black').hidden = t < T.black18;                                    // 收尾切黑
}

function render(t) {
  t = clamp(t, 0, TOTAL);
  const c = camAt(t);
  camApply(c);
  renderCards(t, c);
  renderBench(t, c);
  renderBit(t, c);
  renderHud(t);
}

/* 业务状态：order = 桌上此刻摆着三明治的盘编号；shot = 所在镜头 */
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL); return { order: platesAt(t), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot }; };
window.__sfx = () => ({
  click: [T.push1, T.red1, T.drop2b, T.bad3, ...T.chain3, ...T.gray3, T.sweep4a, T.sweep4b, T.bugCard5, T.bugWord5, T.pat6[0], T.pat6[1], T.spread6,
    T.sign7, T.nod7[0], T.card8, T.circle8, ...T.press9, T.red9, T.ears10, ...T.flow11, T.flowDone, T.sign12, T.circle12, T.show13, T.scratch13,
    T.bugCard14, T.moth14, T.flash14, T.erase15, T.write15, T.flick15, ...T.rerun15, T.push16, T.pat16, T.tuck16, ...T.hi17, T.land17, T.point17,
    T.hang18b, T.stand18],
  ding: [T.ok15],
});

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
