/* 13-render — 逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
const GLOW_BOX = [LOOP_X + 90, 290, 900, 700];
$('wglow').style.cssText = 'position:absolute;left:' + GLOW_BOX[0] + 'px;top:' + GLOW_BOX[1] + 'px;width:' + GLOW_BOX[2] + 'px;height:' + GLOW_BOX[3] + 'px;' +
  'background:radial-gradient(ellipse at 50% 50%,rgba(63,154,95,.5) 0%,rgba(63,154,95,.18) 42%,rgba(63,154,95,0) 70%)';

function renderHud(t) {
  $('bar').style.width = (t / TOTAL * 1080).toFixed(1) + 'px';
  let line = '', sw = 0;
  for (const s of TIMELINE.shots) for (const c of (s.subs || [])) if (t >= c.t0 && t < c.t1) { line = c.text; sw = Math.min(c01((t - c.t0) / 0.08), c01((c.t1 - t) / 0.08)); }
  const sub = $('sub');
  setT(sub, line); sub.hidden = !line;
  sub.style.opacity = Math.max(sw, 0.02).toFixed(3);
  sub.style.transform = 'translateX(-50%)';
  /* 镜 16：画面边缘泛红 */
  const vg = win(t, T.red, S(17).start, 0.4), v = $('vign');
  v.hidden = vg <= 0.01; if (!v.hidden) v.style.opacity = f3(vg * (0.7 + 0.3 * Math.sin(t * 9)));
  /* 镜 17：环路、计数器、两张代码卡亮起绿光 */
  const gg = win(t, T.recapOn, S(18).start, 0.45), g = $('wglow');
  g.hidden = gg <= 0.01; if (!g.hidden) g.style.opacity = f3(gg * (0.85 + 0.15 * Math.sin(t * 3)));
  /* 硬切处的一次白闪 */
  let fl = 0; for (const c of CUTS) { const u = (t - c) / 0.16; if (u >= 0 && u < 1) fl = Math.max(fl, 0.5 * (1 - u)); }
  const f = $('flash'); f.hidden = fl <= 0.01; if (!f.hidden) f.style.opacity = fl.toFixed(3);
}

function render(t) {
  t = clamp(t, 0, TOTAL);
  const c = camAt(t);
  camApply(c);
  renderStage(t, c);
  renderPile(t, c);
  renderRing(t, c);
  renderBench(t, c);
  renderCards(t, c);
  renderCode(t, c);
  renderFrog(t, c);
  renderSq(t, c);
  renderBit(t, c);
  renderHud(t);
  safeTextPass();
}

/* 业务状态：order = 计数器此刻的读数；cards = 三张指令卡各自的状态 */
window.__state = (t) => {
  t = clamp(Number(t) || 0, 0, TOTAL);
  return { order: [countAt(t)], cards: CARD_TXT.map((_, i) => (cardPose(i, t) ? cardPose(i, t).cls : 'none')), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot };
};
window.__sfx = () => {
  /* 同一时刻只留一个（翻卡和按计数器常常落在同一拍），否则混音时那一下会翻倍 */
  const uniq = (a) => [...new Set(a.map((x) => Math.round(x * 1000) / 1000))].sort((x, y) => x - y);
  return {
    click: uniq([T.codeIn, ...LAPS.flatMap((l) => l.a), T.press1, T.press2, T.press3, ...T.countUp, T.hit10, T.pressStop, T.fold1, T.flagDrop, T.recapOn, T.pick]),
    ding: uniq([T.hit10]),
  };
};

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
