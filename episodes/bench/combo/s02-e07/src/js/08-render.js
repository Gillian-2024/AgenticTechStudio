/* 08-render — 镜头表、色调叠层、逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
/* [起始时刻, 时长, 缩放, cx, cy]；时长 0 = 硬切 */
const CAM = [
  [0, S(1).end, 1.04, 570, 975],                        // 镜 1 全景缓推
  [S(2).start, 0.45, 1.28, 496, 1020],                   // 镜 2 特写翻开封面（比特 + 身侧摊开的小册子同框）
  [S(3).start, 0.5, 1.28, 496, 1020],                    // 镜 3 再翻开、抽出第二本
  [S(4).start, 0.4, 1.35, 386, 1010],                   // 镜 4 中近景，一手一本
  [S(5).start, 0.7, 1.0, 608, 960],                     // 镜 5 横移带出套娃
  [S(6).start, 0.5, 1.25, 490, 1010],                   // 镜 6 中景：箭头绕回蓝签
  [S(7).start, 0.4, 1.1, 553, 1000],                    // 镜 7 推近五只套娃
  [T.lift0 + 0.2, 1.0, 1.25, 485, 1000],                // 镜 7 捧起最大一只
  [S(8).start, 0.7, 1.25, 470, 1010],                   // 镜 8 越推越近
  [S(9).start, 0.5, 3.0, 600, 1020],                    // 镜 9 特写最小一只
  [S(10).start, 0.6, 1.4, 465, 1010],                   // 镜 10 拉回看比特点头
  [S(11).start, 0.5, 1.4, 465, 1010],                   // 镜 11 开始
  [T.back4, 1.0, 1.15, 545, 1000],                      // 镜 11 拉远，24 / 120 亮起
  [S(12).start, 0.6, 1.2, 520, 1000],                   // 镜 12 合体、拍拍它
  [S(13).start, 0, 1.0, 615, 1080, 1],                  // 镜 13 代码板（硬切）
  [S(16).start, 0.6, 1.0, 588, 960],                    // 镜 16 回到套娃
  [S(19).start, 0, 1.1, 545, 1000, 1],                  // 镜 19 回正常色调（硬切）
  [T.pullBack, 0.9, 1.05, 560, 980],                    // 镜 19 拉远，两者并排
  [T.cell0, 1.1, 1.42, 540, 430],                        // 镜 20 推到货架格子
];
function camAt(t) {
  let s = 1, cx = 588, cy = 960;
  for (const k of CAM) { if (t < k[0]) break; const e = k[1] < 0.01 ? 1 : (k === CAM[0] ? c01((t - k[0]) / k[1]) : eio((t - k[0]) / k[1])); s = lerp(s, k[2], e); cx = lerp(cx, k[3], e); cy = lerp(cy, k[4], e); }
  return { s, cx, cy };
}
const CUTS = [S(13).start, S(17).start, S(19).start];

function renderTone(t) {
  /* 片头不再压灰调：整层灰色蒙层去掉，全片保持正常亮度对比 */
  const redOn = c01((t - T.redAll) / 0.35) * (1 - c01((t - (S(19).start - 0.05)) / 0.35));
  const red = redOn * (0.9 + 0.1 * Math.sin(t * 6.3));          // 红场轻微呼吸，镜 17–18 不会整段静止
  const vig = Math.max(win(t, T.redEdge, T.redAll + 0.3, 0.4) * (0.72 + 0.28 * Math.sin(t * 19)),
    win(t, T.redAll + 0.2, S(19).start - 0.15, 0.3) * (0.24 + 0.1 * Math.sin(t * 7.5)));
  op($('tone'), 0); op($('red'), red); op($('vig'), vig);
  /* 镜 17–18：整个世界收掉，只留红场 */
  const hide = t >= T.redAll + 0.2 && t < S(19).start - 0.1;
  $('world').style.visibility = hide ? 'hidden' : '';
  let fl = 0; for (const c of CUTS) { const u = (t - c) / 0.16; if (u >= 0 && u < 1) fl = Math.max(fl, 0.5 * (1 - u)); }
  const f = $('flash'); show(f, fl > 0.01); if (!f.hidden) f.style.opacity = f3(fl);
  const fd = Math.max(1 - c01(t / 0.22), c01((t - T.fadeOut) / 0.45));
  op($('fade'), fd);
}

/* 字幕卡切点修正（timeline.json 不改）：subs 把切点放在「下一张卡第一个词的开头」。
   镜 14 的「5 乘 4 乘 3 乘 2 乘 1」在时间线里是一个整词，第二张卡「乘 2 乘 1 得一百二十」
   被推到词尾之后的「得」，后半张卡的字晚于配音。按词内时刻把切点挪到「乘 2」念到的时刻。 */
const SUB_RECUT = { 14: mulT(3) };
const subCards = (s) => (s.subs || []).map((c, i) => (i > 0 && SUB_RECUT[s.shot] != null ? { t0: SUB_RECUT[s.shot], t1: c.t1, text: c.text } : c));

function renderHud(t) {
  $('bar').style.width = (t / TOTAL * 1080).toFixed(1) + 'px';
  let line = '', sw = 0;
  for (const s of TIMELINE.shots) for (const c of subCards(s)) if (t >= c.t0 && t < c.t1) { line = c.text; sw = Math.min(c01((t - c.t0) / 0.08), c01((c.t1 - t) / 0.08)); }
  const sub = $('sub'); setT(sub, line); sub.hidden = !line;
  sub.style.opacity = Math.max(sw, 0.02).toFixed(3);
  sub.style.transform = 'translateX(-50%)';
}

function render(t) {
  t = clamp(t, 0, TOTAL);
  const c = camAt(t);
  camApply(c);
  renderBg(t);
  renderTone(t);
  const wv = $('world').style.visibility !== 'hidden';
  if (wv) { renderWorld(t, c); renderBit(t, c, bitVis(t)); renderBooks(t, c); renderDolls(t, c); renderLabels(t, c); }
  else { renderLabels(t, c); }
  renderBoard(t);
  renderScale(t);
  renderHud(t);
  safePass();
}
const bitVis = (t) => (t >= T.redAll && t < S(19).start - 0.1) ? 0 : EXIT(t);

/* 业务状态：order = 此刻套娃身上显示的数字（从外到内）；shot = 所在镜头 */
function orderAt(t) {
  if (t >= S(19).start) return ['120'];
  if (t >= S(16).start) return [];
  if (t >= T.merge0 || t >= NUM2_T[0]) return ['120'];
  if (t >= NUM2_T[1]) return ['24'];
  if (t >= NUM2_T[2]) return ['6'];
  if (t >= NUM2_T[3]) return ['2'];
  if (t >= T.ans1) return ['1'];
  return [];
}
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL);
  return { order: orderAt(t), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot }; };
window.__sfx = () => ({ click: [T.open1, T.turn, T.pullEnd, T.open2, T.open3, T.open4, S(9).start + 0.05, T.knock1, T.knock2,
  T.back2, T.back3, T.back4, T.back5, T.boxIn, T.bookIn, T.errT], ding: [T.out120] });

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
