/* 10-render — 镜头表、逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
/* [起始时刻, 时长, 缩放, cx, cy, 是否硬切] */
const CAM = [
  [0, 0, 1.6, 600, 840, 1],                                  // 镜 1 特写：日志本上的飞蛾
  [T.pull0, T.pull1 - T.pull0, 1.0, 540, 960],               // 念到「飞蛾」拉远 → 镜 2 旧纸页露全
  [S(3).start, 0.45, 1.5, 600, 980],                         // 镜 3 推近旁注 + 比特凑近
  [S(4).start, 0.45, 1.4, 480, 820],                         // 镜 4 旧纸页页脚 1870s + 电路草图
  [S(5).start, 0.5, 1.0, 620, 900],                          // 镜 5 拉回中景：比特合上日志本
  [T.pan5, 0.7, 1.0, 790, 900],                              // 镜 5 摇向卡片夹
  [S(6).start, 0, 1.4, 1120, 780, 1],                        // 镜 6 硬切 中景：写卡的手
  [S(7).start, 0.4, 2.1, 1100, 800],                         // 镜 7 推近代码卡
  [S(8).start, 0, 0.85, 1310, 900, 1],                       // 镜 8 硬切 中景：比特 + 松鼠 + 四盘
  [S(9).start, 0.45, 1.0, 1400, 820],                        // 镜 9 第四盘 + Bug 字卡 + 飞蛾探头
  [S(10).start, 0.4, 0.86, 1315, 900],                       // 镜 10 反应
  [S(11).start, 0, 1.0, 1080, 900, 1],                       // 镜 11 硬切 中景：掏出放大镜
  [S(12).start, 0.45, 1.15, 1120, 960],                       // 镜 12 特写：循环卡 + n 盒
  [S(13).start, 0.5, 0.85, 1310, 880],                       // 镜 13 中景：逐轮对照
  [S(14).start, 0.4, 1.1, 1190, 920],                        // 镜 14 第四轮：n 盒跳到 4，卡变红
  [S(15).start, 0.4, 1.2, 1150, 967],                        // 镜 15 点卡 → 暂停徽章
  [S(16).start, 0.4, 1.4, 1220, 820],                        // 镜 16 改数 + 飞蛾落进玻璃瓶
  [S(17).start, 0, 0.87, 1320, 900, 1],                      // 镜 17 硬切 中景：三盘正好
  [S(18).start, 0.9, 0.8, 1320, 800],                        // 镜 18 拉远 全景：卡和瓶子挂上墙
  [S(19).start, 1.1, 0.72, 1330, 820],                       // 镜 19 缓拉
  [S(21).start, 0, 1.1, -300, 930, 1],                       // 镜 21 硬切 货架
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
  const c = camAt(t);
  camApply(c);
  renderDesk(t, c);
  renderCards(t, c);
  renderBench(t, c);
  renderBit(t, c);
  renderWall(t, c);
  renderHud(t);
}

/* 业务状态：order = 桌上此刻摆出的三明治盘编号；n = 蓝签 n 盒里的值 */
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL); return { order: platesAt(t), n: nAt(t), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot }; };
window.__sfx = () => ({
  click: [T.note0, T.bugGlow, T.foot4, T.close5, T.wing5, T.twitch6, T.drop6b, T.wrong7, T.chain7, ...T.press8, T.red8, T.bugWord9, T.ears10,
    T.mag11b, T.point11, ...ROUNDS, T.red14, T.magStop14, T.tap15, T.fix16a, T.fix16b, T.jar16, ...T.press17, T.tag18, T.pat18, T.hook19, ...T.rc20, T.pull21, T.open21],
  ding: [T.ok17],
});

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
