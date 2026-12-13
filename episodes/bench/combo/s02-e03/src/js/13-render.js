/* 13-render — 逐帧渲染、字幕、进度条、确定性 seek / __state / __sfx。 */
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
  const c = camAt(t), sc = sceneAt(t), amb = ambient(t);
  /* 镜 21–22：镜头跟着一起慢慢浮动（只动纵向，横向一动右叠路线牌的字就出安全框） */
  if (amb > 0) c.cy += amb * 7 * Math.sin(t * 0.9 + 0.3);
  camApply(c); renderBg(t, c);
  const forkOn = !(sc === 'phone' || sc === 'big' || sc === 'code');
  const fk = forkState(t);
  if (sc === 'shelf') { const sh = shelfState(t); fk.frog = sh.frog; Object.assign(fk.bit, sh.bit); if (sh.bit.nod) fk.bit.headTilt = 12 * sh.bit.nod; }
  /* 镜 20→21 过渡：作坊里的青蛙、比特、右叠卡淡入（手机同时退场） */
  const fin = t >= T21 ? eio(prog(t, T21, T21 + 0.32)) : 1;
  fk.R.alpha = fin;
  $('frogwrap').style.opacity = fin.toFixed(3); $('bitwrap').style.opacity = fin.toFixed(3);
  if (amb > 0) applyAmbient(t, fk.bit, amb);
  vis($('shelfs'), sc !== 'shelf'); vis($('decks'), forkOn); vis($('frogwrap'), forkOn && fk.frog.show); vis($('bitwrap'), forkOn && fk.showBit);
  vis($('stack'), forkOn && (fk.pile || 0) > 0); vis($('ticks'), forkOn);
  if (forkOn) { renderDecks(t, c, fk); renderFrog(t, fk.frog.n, fk.frog.y, c, deckTextRects(fk), amb); renderBit(t, fk.bit); renderExtra(t, c, fk); }
  /* 特写层 */
  const ph = phoneState(t), bg = sc === 'big' ? bigState(t) : { on: false }, sh2 = sc === 'shelf' ? shelfState(t) : { on: false },
    co = sc === 'code' ? codeState(t) : { on: false },
    sp = (sc === 'split' || (t >= T21 && t < T21 + 0.24)) ? splitState(t) : { on: false };
  if (ph.on) { ph.cx = wx(ph.cx, c); ph.cy = wy(ph.cy, c); }
  $('splitBar').style.transform = 'translate(' + wx(0, c).toFixed(1) + 'px,' + wy(0, c).toFixed(1) + 'px)';
  renderPhone(t, ph); renderBig(t, bg); renderShelf(t, sh2); renderCode(t, co); renderSplit(t, sp);
  /* 写卡的手：镜 5 高处那只；镜 6–8 在写卡 / 插卡 */
  let hand = { on: false };
  if (sc === 'big' && bg.hand) hand = bg.hand;
  else if (sc === 'fork' && t >= S(5).start && t < S(6).start) hand = { on: true, x: 760, y: 380, rot: -24, wob: 2, alpha: sw(t, T.look5 - 0.35, 0.3) };
  renderHand(t, hand);
  /* 手机 / 写卡的手在前景时，后墙两排货架退成远景（调暗），不跟前景抢层次 */
  const fg = Math.max(ph.on ? (ph.alpha == null ? 1 : ph.alpha) : 0, hand.on ? (hand.alpha == null ? 1 : hand.alpha) : 0);
  $('shelfs').style.opacity = lerp(1, 0.3, c01(fg)).toFixed(3);
  renderHud(t);
}
/* 业务状态：order = 已经执行过的卡（按执行顺序） */
window.__state = (t) => {
  t = clamp(Number(t) || 0, 0, TOTAL);
  return { order: orderAt(t), scene: sceneAt(t), shot: TIMELINE.shots.filter((s) => t >= s.start).pop().shot,
    flag: t < T.green9 ? (t < T.gray2 ? '' : t < T.green4 ? '否' : '是+否') : t < T.gray10 ? '是' : t < T.n16 ? '否' : t < T.out16 ? '是' : '是' };
};
window.__sfx = () => ({ click: [T.tap, T.err, T.gray2, T.green4, T.signL4, T.deckR4, T.stampY7, T.stampN7, T.insert8, T.green9, T.deckR9, T.step9, T.gray10, T.deckL10, T.stamp13, T.out14, T.exec15, T.tick15, T.n16, T.out16, T.flip18a, T.flip18b, S(19).start + 1.3, T.link20, T.look22],
  ding: [T.tick15] });
let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = (t) => { stopped = true; render(Number(t) || 0); };
render(0); requestAnimationFrame(loop);
