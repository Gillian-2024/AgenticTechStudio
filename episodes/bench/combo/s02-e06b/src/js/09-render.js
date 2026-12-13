/* 09-render — 镜头表、逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
/* [起始时刻, 时长, 缩放, cx, cy, 是否硬切] */
const CAM = [
  [0, 0, 1.08, 1190, 890, 1],                                   // 镜 1 中景起始（已在推）
  [0, S(1).end, 1.34, 1160, 850],                               // 镜 1 整镜缓推
  [S(2).start, 0, 1.45, 1380, 800, 1],                          // 镜 2 硬切 特写：订单牌「3 个」+ 四盘
  [S(3).start, 0, 1.15, 1180, 880, 1],                          // 镜 3 硬切 中景：比特听卡片夹
  [S(3).start, S(3).end - S(3).start, 1.2, 1172, 872],          // 镜 3 缓推
  [S(4).start, 0.45, 1.2, 1150, 860],                           // 镜 4 举放大镜，第一张卡亮黄
  [S(5).start, S(5).end - S(5).start, 2.0, 1100, 800],          // 镜 5 推近第一张卡（第三张卡留在字幕上方）
  [S(6).start, 0, 1.12, 1150, 880, 1],                          // 镜 6 硬切 卡片夹
  [T.pan6, 0.6, 1.15, 1310, 880],                               // 镜 6 右摇，订单牌入画
  [S(7).start, 0.5, 1.16, 1312, 876],                           // 镜 7 逐轮核对（缓推）
  [S(9).start, 0.5, 1.17, 1312, 872],                           // 镜 9 稍推
  [S(10).start, 0.4, 1.05, 1320, 900],                          // 镜 10 中景：第四轮
  [S(11).start, 0, 1.45, 1240, 700, 1],                         // 镜 11 硬切 特写：n 盒 4 / 订单牌 3
  [S(12).start, 0.45, 1.7, 1120, 800],                          // 镜 12 特写：追到循环卡
  [S(13).start, 0.45, 2.15, 1100, 813],                         // 镜 13 特写：range(4)
  [S(14).start, 0.4, 1.9, 1090, 780],                           // 镜 14 比特凑近
  [S(15).start, 0.4, 1.75, 1110, 810],                          // 镜 15 镜柄点卡 → 暂停
  [S(16).start, 0.4, 1.7, 1184, 930],                           // 镜 16 改数 + 飞蛾落进玻璃瓶
  [S(17).start, 0, 1.05, 1320, 900, 1],                         // 镜 17 硬切 中景：三盘正好
  [S(18).start, 0.5, 1.12, 1330, 900],                          // 镜 18 放下放大镜
  [S(21).start, 0, 1.1, -300, 930, 1],                          // 镜 21 硬切 货架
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
}

function render(t) {
  t = clamp(t, 0, TOTAL);
  RECAP_ON = t >= S(19).start && t < S(21).start;
  const c = camAt(t);
  camApply(c);
  renderCards(t, c);
  renderBench(t, c);
  renderBit(t, c);
  renderRecap(t, c);
  renderHud(t);
}

/* 业务状态：order = 桌上此刻摆出的三明治盘编号；n = 蓝签 n 盒里的值 */
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL); return { order: platesAt(t), n: nAt(t), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot }; };
window.__sfx = () => ({
  click: [T.order2, T.red2, T.ear3, T.shake3, T.magUp4, T.focus4, T.lift5, T.plateOut, T.loop6, T.flip7, ...ROUNDS, T.ok7, T.ok8,
    T.hover9, T.look9, T.red10, T.flash11, T.magBack12, T.loop12, T.frame12, T.four13, T.wing13, T.lean14, T.tap15,
    T.erase16, T.write16, T.pop16, T.jar16, T.reset17, ...PRESS17, T.down18, T.pat18, T.zero18, ...T.rc19,
    T.red20, T.fix20, T.pull21, T.open21, T.page21],
  ding: [T.ok17, T.run20],
});

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
