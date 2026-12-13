/* 05-bit-act — 比特的表演：仰头、踮脚、耳朵耷拉、愣住、点计数器、翻卡时的小跳、叉腰、冒汗。全部是 t 的纯函数。 */
const SWEAT = [0, 1, 2].map((i) => { const d = document.createElement('div'); d.className = 'sweat'; d.style.cssText = 'position:absolute;left:0;top:0;width:18px;height:26px;border-radius:9px 9px 12px 12px;background:#fffaf0;border:4px solid #3b2a5e'; $('wbit').appendChild(d); return d; });

function bitPose(t) {
  const d = bitDir(t);                                    // 朝向：-1 = 整只翻过来往左走
  const path = bitPath(t), p = R.compose({ x: path.x }, R.idleBreath(t, BIT_SEED), R.blinkAt(t, BIT_SEED));
  /* 整只翻面后，屏幕上的「看哪边 / 抬头低头」会反过来，所以这两个量按朝向换算 */
  const add = (o) => { for (const k in o) { const v = o[k]; if (typeof v === 'string') { if (v) p[k] = v; } else p[k] = (p[k] || 0) + (k === 'headTurn' || k === 'headTilt' ? v * d : v); } };
  p.y = path.hop;
  if (path.run) { p.lean = (p.lean || 0) + 6; p.squash = (p.squash || 0) - 0.08; p.headTurn = (p.headTurn || 0) + 0.5; }   // 跑动时脸朝前，跟着身体走
  /* 钩子镜 1–2：仰头看卡堆，镜 2 踮脚、耳朵耷拉 */
  if (t < S(3).start) {
    const up = eio((t - T.pile0) / 0.5);
    add({ headTilt: -13 * up, headTurn: 0.6 * up });
    const tp = win(t, T.tipToe, S(3).start + 0.2, 0.2);
    if (tp > 0) add({ y: -26 * tp, squash: -0.16 * tp, headTilt: -9 * tp, eyes: 'wide' });
    if (t >= T.earsDroop) add({ headTilt: 5 * eio((t - T.earsDroop) / 0.3), mouth: 'flat' });
  }
  /* 镜 3–5：看两张代码卡 → 愣住 → 点计数器 → 看向松鼠 */
  if (t >= T.suck && t < S(6).start) {
    const st = t < T.lookCounter ? 1 : 0;
    add({ headTilt: st ? -15 : -6, headTurn: st ? 0.45 : 1, eyes: 'wide', mouth: 'o' });
    if (t >= T.lookSq) add({ headTilt: -14 * eio((t - T.lookSq) / 0.25), headTurn: 0.9 });
    [T.blink1, T.blink2].forEach((b) => { const u = R.local(t, b, 0.13); if (u != null) p.blink = Math.max(p.blink || 0, bump(u)); });
  }
  /* 镜 6：站在第一张卡前，看卡、看环路 */
  if (t >= S(6).start && t < S(7).start) {
    const look = t < T.arrowBack ? 1 : 0;
    add({ headTilt: look ? -15 : -4, headTurn: look ? 0.3 : -0.7 });
  }
  /* 翻卡：走到哪张卡前就抬头看它一下 */
  for (const lap of LAPS) lap.a.forEach((a, i) => {
    const u = R.local(t, a - 0.06, 0.4);
    if (u != null) { const w = bump(u); add({ headTilt: -16 * w, squash: -0.12 * w, y: -12 * w, eyes: w > 0.4 ? 'wide' : '' }); }
  });
  /* 镜 8：松鼠一指，回头；小跑回去时抬头看计数器 */
  if (t >= T.point - 0.1 && t < T.back0) add({ headTurn: -0.9, headTilt: -4 });
  if (t >= T.glance - 0.1 && t < T.glance + 0.45) add({ headTurn: -0.9, headTilt: -16, eyes: 'wide' });
  /* 镜 11：到数时看计数器；镜 12：回头看循环 */
  if (t >= T.hit10 - 0.1 && t < T.stop) add({ headTurn: -0.9, headTilt: -10 });
  if (t >= T.lookBack && t < S(13).start) add({ headTurn: -1, headTilt: -8 });
  /* 镜 13：抬头看两张代码卡 */
  if (t >= S(13).start && t < S(14).start) add({ headTilt: -16, headTurn: -0.6, eyes: t >= T.fold1 ? 'wide' : '' });
  /* 镜 14–15：看青蛙的旗子 */
  if (t >= T.frogIn && t < S(16).start) { const w = win(t, T.frogIn, T.flagDrop, 0.25); add({ headTurn: 0.9 * w, headTilt: -12 * w }); }
  if (t >= T.flagDrop && t < S(16).start) add({ headTurn: 0.9, headTilt: -10, eyes: 'wide', mouth: 'o' });
  /* 镜 16：越跑越快、满头汗 */
  if (t >= T.runFast0 && t < S(17).start) add({ eyes: 'wide', mouth: 'o', squash: -0.1 });
  /* 镜 17：叉腰 */
  if (t >= S(17).start + 0.7 && t < S(18).start) { const u = R.local(t, S(17).start + 0.7, 1.6); if (u != null) add(R.puffChest(u)); }
  /* 镜 18–19：抱着卡，低头看、再抬头看镜头、歪头 */
  if (t >= S(18).start) {
    if (t >= T.lookDown && t < T.lookUp) add({ headTilt: 15, headTurn: 0.1, eyes: 'open' });
    if (t >= T.lookUp) add({ headTilt: -9 + 16 * eback((t - T.lookUp) / 0.4), headTurn: 0, mouth: 'o', eyes: 'wide' });
  }
  return { path, p };
}

function renderBit(t, c) {
  const { path, p } = bitPose(t);
  p.blink = Math.min(p.blink || 0, 0.62);                // 眨眼只压到 38%，不把眼睛压成一条线
  const d = bitDir(t);                                   // 朝向：-1 = 整只翻过来往左走
  const on = showIn(bitEl, path.x - 45 * d, 210, c) && path.y > viewY(c)[0] - 40 && path.y < viewY(c)[1] + 40;
  bitEl.style.visibility = on ? '' : 'hidden'; bitShadow.style.visibility = on ? '' : 'hidden';
  SWEAT.forEach((s) => { s.style.visibility = 'hidden'; });
  if (!on) return;
  R.pose(bitEl, p);
  put(bitEl, path.x, path.y, d < 0 ? ' scale(-1,1)' : '');
  /* 耳朵耷拉（镜 2） */
  const dr = t >= T.earsDroop && t < S(3).start + 0.4 ? eio((t - T.earsDroop) / 0.3) * (1 - c01((t - S(3).start - 0.1) / 0.3)) : 0;
  bitEars.setAttribute('transform', dr > 0.01 ? 'translate(0,' + f1(12 * dr) + ') scale(1,' + f3(1 - 0.24 * dr) + ')' : 'translate(0,0) scale(1,1)');
  /* 伸手点计数器（镜 5） */
  const tp = win(t, T.tap - 0.22, T.tap + 0.3, 0.2);
  bitHand.setAttribute('transform', 'translate(' + f1(52 * tp) + ',' + f1(-34 * tp) + ')');
  /* 叉腰（镜 17） */
  show(bitHips, t >= S(17).start + 0.6 && t < S(18).start + 0.1);
  /* 冒汗（镜 16） */
  if (t >= T.runFast0 && t < S(17).start) SWEAT.forEach((s, i) => {
    const ph = ((t - T.runFast0) * 1.9 + i * 0.33) % 1, a = -0.6 + i * 0.6;
    s.style.visibility = '';
    s.style.transform = 'translate(' + f1(path.x + d * (70 * Math.sin(a) + 60 * ph * Math.sign(a || 1))) + 'px,' + f1(path.y - 300 - 60 * ph) + 'px) rotate(' + f1(d * a * 40) + 'deg) scale(' + f3(1 - 0.5 * ph) + ')';
    s.style.opacity = f3(1 - ph);
  });
  const sh = R.shadow(p);
  bitShadow.style.left = f1(path.x - 30 * d) + 'px'; bitShadow.style.top = f1(path.y + 8) + 'px';
  bitShadow.style.transform = 'scale(' + f3(sh.scaleX) + ',' + f3(sh.scaleY) + ')'; bitShadow.style.opacity = f3(sh.opacity);
}
