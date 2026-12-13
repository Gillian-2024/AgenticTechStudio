/* 07-render — 镜头表、逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
const BAR_X = 124, BAR_PITCH = 26;                 // 32 格长条：4 组 × 8 格
/* [起始时刻, 时长, 缩放, cx, cy, 是否硬切] */
const CAM = [
  [S(3).start + 0.35, 0.65, 1.8, 540, 1010],       // 镜 3 快速推近门牌
  [S(4).start, 0.4, 1.25, 430, 1010],              // 镜 4 拉开看比特反应
  [S(5).start, 1.4, 1.28, 425, 1010],              // 镜 5 缓推
  [S(6).start, 0.5, 1.25, 440, 990],                // 镜 6 中景
  [S(7).start, 0.5, 0.8, 640, 980],                // 镜 7 特写信封 + 远处大城堡
  [S(8).start, 0, 2.4, 540, 1010, 1],              // 镜 8 特写门牌（硬切）
  [S(8).start + 0.1, 2.6, 2.5, 540, 1012],         // 镜 8 缓推
  [S(9).start, 0.9, 1.0, 540, 960],                // 镜 9 同轴拉远
  [S(10).start, 0, 2.2, 540, 500, 1],              // 镜 10 特写计数器（硬切）
  [S(11).start, 0, 1.0, 540, 960, 1],              // 镜 11 全景（硬切）
  [S(12).start, 0.6, 0.95, 560, 900],              // 镜 12 全景
  [S(13).start, 0.6, 1.0, 540, 900],               // 镜 13 中景
  [S(14).start, 0.6, 0.82, 560, 900],       // 镜 14 拉远才看全
  [S(15).start, 0, 1.25, 380, 1010, 1],            // 镜 15 回到小城堡（硬切）
  [S(16).start, 0.4, 1.0, 540, 960],               // 镜 16 全景
  [T.move0, T.move1 - T.move0, 1.0, CAFE_X + 120, 960],  // 镜 16 横移：与城堡同一条缓动，镜头始终跟住它
  [S(17).start, 0.5, 0.92, 2060, 1010],            // 镜 17 中景：篱笆内都是 192.168
  [S(18).start + 0.3, 0.5, 0.95, 2520, 1000],            // 镜 18 中景：篱笆口，门外灰蒙蒙
  [S(19).start, 0.6, 0.9, 2600, 980],              // 镜 19 全景：村口大门牌
  [S(21).start, 0, 0.85, 3500, 1000, 1],           // 镜 21 岔路口（硬切）
  [S(21).start + 0.2, 2.6, 0.9, 3500, 1000],       // 镜 21 缓推
];
const CUTS = [S(8).start, S(10).start, S(11).start, S(15).start, S(21).start];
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
  let fl = 0; for (const c of CUTS) { const u = (t - c) / 0.16; if (u >= 0 && u < 1) fl = Math.max(fl, 0.55 * (1 - u)); }
  const f = $('flash'); f.hidden = fl <= 0.01; if (!f.hidden) f.style.opacity = fl.toFixed(3);
}

function render(t) {
  t = clamp(t, 0, TOTAL);
  const c = camAt(t);
  camApply(c);
  renderBg(t, c);
  renderPhone(t);
  if (t >= S(3).start) { renderWorld(t, c); renderPlate(t, c); renderBit(t, c); renderLab(t, c); }
  renderHud(t);
}

/* 业务状态：order = 此刻钉在城堡上的门牌四段（没钉门牌时为空数组）；tag = 比特信封上的门牌签 */
function plateAt(t) { return t < T.nail ? [] : t < T.takeOff ? [192, 168, 1, 23] : t < T.hang ? [] : [192, 168, 0, 31]; }
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL); return { order: plateAt(t), tag: bitTagText(t), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot }; };
window.__sfx = () => ({ click: [T.nail, ...T.segs, T.blocks1, T.count1, T.flip1, T.stretch1, T.takeOff, T.hang, T.houses, T.dashed, T.bigUp, T.tear, T.swap, T.solid], ding: [T.count1] });

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
