/* gate behaviour, shared across shots */
function gateSignShow(t) {
  if (t >= S(11).start && t < S(12).start) return 'A';
  if (t >= S(13).start && t < S(14).start) return 'B';
  if (t >= S(18).start && t < S(20).start) return 'A';
  return '';
}
function gateRel(g, t) {
  if (g.far) return 1;
  if (g === gC || g === gD) return 1;
  if (g === gA) {
    if (t >= S(11).start && t < S(12).end) return 1;
    if (t >= S(18).start && t < S(20).start) return 1;
    return .56;
  }
  if (g === gB) {
    if (t >= S(13).start && t < S(15).start) return .86;
    if (t >= S(23).start) return .82;
    return .56;
  }
  return .6;
}
function poseGates(t) {
  const showSign = gateSignShow(t);
  const lines = ['学校 → 左桥', '公司 → 右桥', '网站 → 远桥'];
  const wide = cam.s <= 1.05;
  let hi = -1;
  if (t >= S(18).start) { if (t >= W(18, '每扇门')) hi = 0; if (t >= W(18, '自己的路标牌') + .4) hi = 2; if (t >= W(18, '自己的路标牌') + 1.0) hi = 1; }
  GATES.forEach((g, i) => {
    if (g.far || g === gC || g === gD) return;
    if ((t >= S(20).start - .3 && t < S(20).end + .35) || (FOCAL && ((g === gA && FOCAL !== ISL.home) || (g === gB && FOCAL !== ISL.company)))) { g.d.style.display = 'none'; return; }
    let pop = popOf(t, 6.38 + i * .12);
    let st = 'normal', sw = 0, focus = false;
    const focusWin = (a, b) => t >= a && t < b;
    if (g === gA) {
      focus = focusWin(8.86, 9.42) || focusWin(19.74, 20.36) || focusWin(37.55, 38.25);
      if (t >= S(18).start && t < S(19).start) sw = 0;
      else if (t >= S(19).start) sw = K.gate.swingTo(c01((t - S(19).start - .03) / .42), 0, 1).swing;
      else sw = t >= 22.02 ? K.gate.swingTo(c01((t - 22.02) / .5), 0, 1).swing : 0;
    }
    if (g === gB) {
      focus = focusWin(23.56, 24.42) || focusWin(38.95, 39.55);
      sw = t >= 24.58 ? K.gate.swingTo(c01((t - 24.58) / .5), 0, 1).swing : 0;
    }
    if (t >= S(17).start && t < S(17).end) {
      const ph = hash(i * 5.3 + 2) * .7, w = c01((t - S(17).start - ph) / .32) * (1 - c01((t - S(17).start - ph - .32) / .16));
      if (w > 0) { focus = true; sw = (hash(i + 3) > .5 ? 1 : -1) * .85 * w; }
    }
    if (t >= S(21).start + .1) { const ph = hash(i * 7.7 + 1) * 1.3; const w = bump(c01((t - S(21).start - ph) / 1.2)); focus = w > .55; }
    if (t >= W(22, '很多小网') - .15 && t < W(22, '用门') + .5) focus = true;
    if (focus) st = 'focus';
    if (t >= S(16).start && t < S(17).start) st = 'gray';
    const gop = Math.max(0, pop) * gateRel(g, t);
    if (gop < .02) { g.d.style.display = 'none'; return; }
    g.d.style.display = '';
    const mine = (showSign === 'A' && g === gA) || (showSign === 'B' && g === gB);
    K.gate.pose(g.el, {
      x: g.x, y: g.y, scale: gop, state: st, swing: sw,
      signLines: mine ? lines : [], signHi: mine ? hi : -1,
      bob: .25 * Math.sin(t * 2.1 + i), breath: Math.sin(t * 2 + i), look: (bitAt(t).x < g.x ? -1 : 1) * .6,
      eyes: focus ? 'wide' : 'open', blink: 0,
    });
    const post = g.el.querySelector('[data-part="post"]'); if (post) post.style.display = mine ? '' : 'none';
    const frameOff = t >= S(18).start && t < S(19).start;
    if (g === gA) {
      g.el.style.visibility = frameOff ? 'hidden' : '';
      if (post) post.style.visibility = 'visible';
      const bd2 = g.el.querySelector('[data-part="board"]'); if (bd2) bd2.style.visibility = 'visible';
    }
    if (g === gA && t >= S(18).start && t < S(19).start) {
      const s = clamp(eback((t - S(18).start - .08) / .55), .05, 1);
      const bd = g.el.querySelector('[data-part="board"]');
      if (bd) bd.setAttribute('transform', 'translate(0,-160) scale(' + s.toFixed(3) + ') rotate(' + ((1 - s) * -10).toFixed(1) + ')');
    }
    g.el.querySelectorAll('[data-part="leaf"] circle').forEach(c => { c.style.display = Math.abs(sw) > .7 ? 'none' : ''; });
  });
  FAR_GATES.forEach((g, i) => {
    const overhead = (t >= S(14).start && t < S(15).end) || (t >= S(21).start && t < S(22).start);
    if (!overhead) { g.d.style.display = 'none'; return; }
    let pop = popOf(t, 6.55 + i * .12);
    let st = 'normal', sw = 0;
    if (t >= S(14).start + .1) { const ph = hash(i * 3.3 + 5) * 1.5; if (((t - S(14).start - ph) % 1.7 + 1.7) % 1.7 < .3) st = 'focus'; }
    if (t >= S(21).start) { const ph = hash(i * 5.9 + 2) * 1.1; const w = bump(c01((t - S(21).start - ph) / 1.0)); st = w > .5 ? 'focus' : 'normal'; sw = (Math.sin(t * 2.4 + i) > .6 ? .8 : 0); }
    if (t >= S(16).start && t < S(17).start) st = 'gray';
    if (pop < .02) { g.d.style.display = 'none'; return; }
    g.d.style.display = '';
    K.gate.pose(g.el, { x: g.x, y: g.y, scale: pop, state: st, swing: sw, signLines: [] });
  });
  /* relay gates open as the courier reaches them */
  [gC, gD].forEach((g, i) => {
    const routeOn = t >= S(20).start - .3 && t < S(20).end + .3;
    if (!routeOn) { g.d.style.display = 'none'; return; }
    let pop = popOf(t, 6.7 + i * .1), st = 'normal', sw = 0;
    const k = (i === 0 ? .33 : .74), arrive = S(20).start + .1 + (S(20).end - S(20).start - .3) * k / .9;
    const w = win(t, arrive - .35, arrive + .3, .2);
    if (w > .5) st = 'focus';
    sw = K.gate.swingTo(c01((t - arrive + .1) / .4), 0, 1).swing;
    if (pop < .02) { g.d.style.display = 'none'; return; }
    const a = scr(g.x - 130, g.y - 250), b = scr(g.x + 130, g.y + 20);
    if (a.x < 2 || b.x > 1078 || a.y < 2 || b.y > 1918) { g.d.style.display = 'none'; return; }
    g.d.style.display = '';
    g.d.style.zIndex = '400';
    K.gate.pose(g.el, { x: g.x, y: g.y, scale: pop, state: st, swing: sw, signLines: [] });
  });
}

