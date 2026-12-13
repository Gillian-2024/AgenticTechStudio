/* 07-render — 镜头表、逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
/* [起始时刻, 时长, 缩放, cx, cy, 是否硬切]；cy 让地面线落在屏幕 y≈1250。
   取景约束：文字（黑板式子、代码条、字卡、卡片夹上的字、盒里和台面上的数字）要落在安全框 x 60–890 内，
   货架和盒子不能压到字幕条（屏幕 1306–1440）。 */
const CAM = [
  [0, 0, 1.42, 366, 945, 1],                                 // 镜 1：黑板特写（黑板居中偏左到 x≈475，式子不出安全框）
  [S(1).start + 0.1, 2.8, 1.55, 362, 950],                   // 镜 1：缓推
  [REVEAL, 0, 1.25, 990, 1018, 1],                            // 镜 2：硬切到货架，x 盒 + 比特（提前到 2.85s，前 3 秒内出现反差画面）
  [S(3).start, 0.6, 1.0, 1100, 960],                         // 镜 3：拉开，看得到落卡的台面
  [S(4).start, 0, 0.9, 516, 928, 1],                         // 镜 4：黑板 + 比特
  [S(5).start, 0, 1.0, 1000, 960, 1],                        // 镜 5：从比特起
  [T.lookCards, T.ask - T.lookCards, 1.0, 2060, 960],        // 镜 5：顺着视线摇到卡片夹（卡上的字进安全框）
  [S(6).start, 0, 0.95, 1780, 945, 1],                       // 镜 6：一排灰盒子
  [T.pan0, T.pan1 - T.pan0, 0.95, 1090, 945],                // 镜 6：横移到 x 盒，比特走到它面前
  [S(7).start, 0, 3.4, 1100, 1010, 1],                       // 镜 7：名签特写
  [S(7).start + 0.1, 2.0, 3.8, 1100, 1012],                  // 镜 7：缓推
  [S(8).start, 0, 1.2, 1010, 1008, 1],                       // 镜 8：名签 + 字卡 + 比特
  [S(9).start, 0, 2.4, 1100, 1085, 1],                       // 镜 9：盒里那张卡
  [S(9).start + 0.1, 2.2, 2.8, 1100, 1085],                  // 镜 9：缓推
  [S(10).start, 0, 1.0, 1100, 960, 1],                       // 镜 10：中景，换值
  [S(11).start, 0, 2.2, 1100, 1085, 1],                      // 镜 11：一个卡槽
  [T.sweep0, T.sweep1 - T.sweep0, 2.2, 1850, 1085],          // 镜 11：扫过旁边的盒子
  [S(12).start, 0, 0.9, 1170, 928, 1],                       // 镜 12：代码条 + 盒子
  [S(13).start, 0, 1.5, 1330, 640, 1],                       // 镜 13：推近等号（盒子落在字幕条下面）
  [S(14).start, 0, 1.5, 1330, 910, 1],                       // 镜 14：5 → 蓝名签
  [S(15).start, 0, 0.9, 1170, 928, 1],                       // 镜 15：先算右边
  [S(16).start, 0.5, 0.9, 1168, 928],                        // 镜 16：取副本、装回
  [S(17).start, 0, 2.6, 1100, 1050, 1],                      // 镜 17：名字没变，值变了
  [S(18).start, 0, 1.35, 1337, 1081, 1],                     // 镜 18：三行代码 + 终端（盒子在字幕条上面）
  [S(19).start, 0, 0.92, 1140, 935, 1],                      // 镜 19：把 6 举过头顶
  [S(20).start, 0, 1.0, 2700, 960, 1],                       // 镜 20：作坊另一角，面包
  [S(21).start, 0, 0.9, 2672, 928, 1],                       // 镜 21：卡片夹 + bread 盒
  [S(22).start, 0, 1.0, 2710, 930, 1],                       // 镜 22：recap（比特的脚不压字幕条）
  [S(23).start + 0.05, 0.5, 0.9, 2660, 928],                 // 镜 23：拉远
  [S(24).start, 0, 0.9, 2660, 928, 1],                       // 镜 24：收尾
  [S(24).start + 0.2, 3.2, 0.9, 2672, 928],                  // 镜 24：缓推
];
const CUTS = [REVEAL, S(20).start, S(22).start];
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
  let fl = 0; for (const c of CUTS) { const u = (t - c) / 0.16; if (u >= 0 && u < 1) fl = Math.max(fl, 0.5 * (1 - u)); }
  const f = $('flash'); f.hidden = fl <= 0.01; if (!f.hidden) f.style.opacity = fl.toFixed(3);
}

function render(t) {
  t = clamp(t, 0, TOTAL);
  const c = camAt(t);
  camApply(c);
  prepareLab(t);          // 代码条版本要先定好：镜 16 的副本卡按代码条片段的世界坐标飞
  renderBg(t, c);
  renderWall(t, c);
  renderBoard(t, c);
  renderBoxes(t, c);
  renderHolder(t, c);
  renderBread(t, c);
  renderCards(t, c);
  renderBit(t, c);
  renderLab(t, c);
  renderHud(t);
}

/* 业务状态：order = x 盒里此刻的值（一个盒子只装一个值） */
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL); return { order: [Number(xValue(t))], x: xValue(t), bread: t >= T.put3e ? 3 : null, shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot }; };
window.__sfx = () => ({
  click: [T.cross2e, T.pull1, T.flip, T.put1, T.out1, T.bitIn1, T.tagInk, T.labelIn, T.lid1, T.push1, T.out10e, T.codeIn, T.crossEq, T.arrow1, T.code2, T.boxRight,
    T.copy1, T.to6, T.back1, T.swap, T.six, T.glow, T.count3, T.put3e, T.openB, T.closeB, T.l1, T.l2, T.l3, T.lidClose, T.cardFlip, T.qmark],
  ding: [T.six],
});

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
