/* ---------- bit (the courier mouse), local mice, bit motion ---------- */
const R = MouseRig;
function mkActor(id, sc, body) {
  const wrap = document.createElement('div'); wrap.className = 'mm';
  wrap.innerHTML = K.bit.svg(id, { scale: sc, body: body || '#c7bfd6' });
  const sh = document.createElement('div'); sh.className = 'msh';
  sh.style.width = (150 * sc) + 'px'; sh.style.height = (22 * sc) + 'px'; sh.style.marginLeft = (-75 * sc) + 'px'; sh.style.top = (-6 * sc) + 'px';
  wrap.insertBefore(sh, wrap.firstChild); world.appendChild(wrap);
  const el = wrap.querySelector('svg'); el.querySelectorAll('g[data-part="arm"],g[data-part="sign"]').forEach(n => n.setAttribute('visibility', 'hidden'));
  return { wrap, el, sh, sc };
}
const bit = mkActor('bit', .62, '#c7bfd6');
const LOCALS = [];
[[ISL.home, 0], [ISL.home, 1], [ISL.school, 2], [ISL.school, 3], [ISL.company, 4], [ISL.company, 5]].forEach(([o, k], i) => {
  const m = mkActor('lm' + i, .34, ['#d6b896', '#b4c3d6', '#dcbccb', '#c3cfa9', '#d6c79c', '#c9bfd0'][k]);
  LOCALS.push({ m, o, k, seed: i + 1, rx: o.w * (i % 2 ? .26 : .33), ry: o.h * (i % 2 ? .15 : .2) });
});

/* rock at the shore for the reaction shot */
const rockD = document.createElement('div'); rockD.className = 'wo';
rockD.innerHTML = '<svg width="230" height="150" viewBox="-115 -110 230 150" style="overflow:visible"><ellipse cx="0" cy="4" rx="112" ry="18" fill="#86b3aa" opacity=".45"/><path d="M-92 0 C-100 -60,-58 -92,-6 -84 C48 -78,92 -50,86 0 Z" fill="#bdb4a8" stroke="#3b2a5e" stroke-width="6"/><path d="M-58 -56 C-30 -74,18 -66,42 -48" stroke="#8f877c" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
world.appendChild(rockD); rockD.style.zIndex = '175';
function poseRock(on) { rockD.style.display = on ? '' : 'none'; if (on) { rockD.style.transform = 'translate(' + (380 - 0) + 'px,' + (-30) + 'px)'; } }

/* ---------- bit motion ---------- */
function bitAt(t) {
  const o = { x: 420, y: -88, vis: true, sc: 1, dir: 1, run: 0, look: 0, hug: 0, rise: 1, eyes: '', mouth: '', lean: 0, blinkAt: 0 };
  if (t < S(4).start || t > S(23).end) { o.vis = false; return o; }
  if (t < S(5).start) {                                   /* shot 4: peep, freeze, blink, ear twitch */
    o.x = 452; o.y = -16; o.sc = 1.02;
    const rise = eback((t - S(4).start - .12) / .5);
    o.rise = c01(rise); if (t < S(4).start + .1) { o.vis = false; return o; }
    const tw = t > S(4).start + .78 ? Math.sin((t - S(4).start - .78) * 26) * Math.exp(-(t - S(4).start - .78) * 3) : 0;
    o.eyes = t > S(4).start + .30 ? 'wide' : ''; o.mouth = t > S(4).start + .30 ? 'o' : 'smile';
    o.lean = -4 + 2 * tw; o.headTilt = -6 * tw; o.headTurn = -.24;
    o.blinkAt = S(4).start + .58;
  } else if (t < S(6).start) {                            /* shot 5: turn to the bridge, gate lights */
    o.x = 452; o.y = -16; o.sc = 1.02;
    const lu = R.local(t, W(5, '这些'), 0);
    const look = eio(c01((t - W(5, '这些')) / .5));
    o.headTurn = lerp(-.24, -.95, look); o.look = -look;
    o.eyes = t > W(5, '靠') + .12 ? 'wide' : ''; o.mouth = 'smile';
    o.lean = -3 * look; o.rise = 1;
    const tu = t > W(5, '连成') ? Math.sin((t - W(5, '连成')) * 9) * Math.exp(-(t - W(5, '连成')) * 4) : 0;
    o.headTilt = 8 * tu; o.tail = 1 + tu;
  } else if (t < S(9).start) { o.vis = false; }
  else if (t < S(10).start) {                           /* home scenes: small at the front, or hidden */
    o.x = 668; o.y = -94; o.sc = .5; o.headTurn = -.4; o.look = -.4;
    if (t >= S(9).start) { o.x = 620; o.y = -94; o.sc = .56; o.run = .55; o.dir = -1; }
  } else if (t < S(10).end) { o.vis = false; }             /* panorama */
  else if (t < S(13).start) {                              /* shots 11-12: run through gate A */
    const p = bitPos12(t);
    Object.assign(o, p);
  } else if (t < S(14).start) {                            /* shot 13: through gate B, leftwards */
    const p = bitPos13(t);
    Object.assign(o, p);
  } else if (t < S(17).start) { o.vis = false; }
  else if (t < S(18).start) {                              /* shot 17: runs over bridge A */
    const u = c01((t - S(17).start) / (S(17).end - S(17).start));
    o.x = lerp(246, 330, eio(u)); o.y = -6 - 34 * Math.sin(Math.PI * u); o.sc = .62; o.run = .9; o.dir = 1;
  } else if (t < S(19).start) { o.vis = false; }
  else if (t < S(20).start) {                            /* shot 19: enters the gate */
    o.x = lerp(300, 400, eio(c01((t - S(19).start - .1) / 1.2))); o.y = 0; o.sc = .8; o.run = t < 38.7 ? .7 : .3; o.dir = 1; o.look = .3;
    if (t > 38.85) { o.x = 430; o.run = 0; o.look = 1; }
  } else if (t < S(21).start) {                            /* shot 20: relay along the boardwalk */
    const k = lerp(.05, .95, eio(c01((t - S(20).start - .1) / (S(20).end - S(20).start - .3))));
    const p0 = K.road.at(ROUTE, k), p1 = K.road.at(ROUTE, Math.max(0, k - .01));
    o.x = p0.x; o.y = p0.y - 10; o.sc = .78; o.run = .95; o.dir = p0.x >= p1.x ? 1 : -1; o.look = .2;
  } else if (t < S(22).start) { o.x = 668; o.y = -94; o.sc = .5; o.headTurn = -.5; o.look = -.6; }
  else if (t < S(23).start) { o.x = 668; o.y = -94; o.sc = .5; o.look = -.7; o.headTurn = -.6; }
  else {                                                   /* shot 23: bridgehead, hug the envelope */
    o.x = 760; o.y = -8; o.sc = 1.02; o.dir = 1;
    const hu = eio(c01((t - W(23, '岛和岛之间')) / 1.1));
    o.hug = hu; o.headTurn = .06 * hu; o.lean = 2 * hu; o.eyes = hu > .7 ? 'happy' : '';
    const lu = eio(c01((t - W(23, '东西')) / .8));
    o.look = .4 + .8 * lu; o.headTurn = lerp(.06, .95, lu); o.eyes = lu > .5 ? 'wide' : (hu > .7 ? 'happy' : '');
    o.mouth = 'o';
    const tu = t > W(23, '送') ? Math.sin((t - W(23, '送')) * 8) * Math.exp(-(t - W(23, '送')) * 3) : 0;
    o.headTilt = 8 * tu;
  }
  return o;
}
function bitPos12(t) {
  const o = { vis: true, sc: .8, dir: 1, y: 0, run: 0, look: 0, eyes: '', mouth: 'smile' };
  if (t < S(12).start + .18) { o.x = 286; o.run = 0; o.headTurn = .4; }
  else { const u = c01((t - S(12).start - .18) / 1.0); o.x = lerp(286, 468, eio(u)); o.y = -6 - 20 * Math.sin(Math.PI * u); o.run = u < .7 ? .9 : .2; }
  if (t < S(11).start) { o.x = 330; o.vis = false; }
  return o;
}
function bitPos13(t) {
  const o = { vis: true, sc: .88, dir: -1, y: 0, run: 0, look: -.4 };
  const u = c01((t - S(13).start - .1) / (S(13).end - S(13).start - .4));
  o.x = lerp(1010, 828, eio(u)); o.y = -6 - 16 * Math.sin(Math.PI * u); o.run = u > .08 && u < .92 ? .9 : .2;
  o.look = -1;
  return o;
}

/* ---------- apply ---------- */
function poseActor(A, p, x, y, sc, dir, shadowOn) {
  A.wrap.style.display = p.vis === false ? 'none' : '';
  if (p.vis === false) return;
  A.wrap.style.zIndex = String(300 + Math.round(y));
  K.bit.pose(A.el, K.compose({ x: 0, y: y, scale: sc }, p.mouse || {}));
  A.el.style.left = x.toFixed(1) + 'px';
  const sw = (150 * A.sc * sc);
  A.sh.style.left = (x + (dir < 0 ? 6 : -6)).toFixed(1) + 'px';
  A.sh.style.top = (y + 4).toFixed(1) + 'px';
  A.sh.style.width = sw.toFixed(1) + 'px'; A.sh.style.height = (22 * A.sc * sc).toFixed(1) + 'px';
  A.sh.style.marginLeft = (-sw / 2).toFixed(1) + 'px';
  A.sh.style.display = shadowOn === false ? 'none' : '';
  A.sh.style.opacity = (p.air ? .12 : .5).toFixed(2);
}
function poseBit(t) {
  const p = bitAt(t);
  window.__bitp = p;
  poseRock(t >= S(4).start && t < S(6).start);
  if (p.vis === false) { bit.wrap.style.display = 'none'; bit.sh.style.display = 'none'; return; }
  bit.wrap.style.display = ''; bit.sh.style.display = '';
  bit.wrap.style.zIndex = '450';
  bit.wrap.style.top = p.y.toFixed(1) + 'px';
  const breath = R.idleBreath(t, 3), blink = R.blinkAt(t, 3);
  const bob = p.run ? -Math.abs(Math.sin(t * 11)) * 9 * Math.min(1, p.run) : 0;
  const lean = (p.lean || 0) + (p.run ? p.dir * 7 * Math.min(1, p.run) : 0);
  const eye = p.eyes || (p.run > .5 ? 'open' : '');
  const m = {
    x: 0, y: bob - (1 - (p.rise == null ? 1 : p.rise)) * 52, scale: 1,
    squash: p.run ? -.06 : 0, lean: lean,
    headTurn: p.headTurn == null ? (p.look || 0) * .5 : p.headTurn,
    headTilt: p.headTilt || 0, eyes: eye, mouth: p.mouth || 'smile',
    chestPuff: p.hug || 0, tailPhase: (p.tail || 0) * 34,
  };
  if (p.blinkAt != null) { const b = t >= p.blinkAt && t < p.blinkAt + .15 ? Math.sin(Math.PI * (t - p.blinkAt) / .15) : 0; m.blink = b; }
  if (p.look != null && p.eyes !== 'wide') { m.headTurn = p.look * .55; }
  K.bit.pose(bit.el, K.compose({ tag: '192.168.1.23', flap: 0, letter: 'tcp', letterText: '' }, m, breath, blink));
  bit.el.style.left = p.x.toFixed(1) + 'px';
  const sw = 150 * bit.sc;
  bit.sh.style.left = p.x.toFixed(1) + 'px'; bit.sh.style.top = (-6 * bit.sc).toFixed(1) + 'px';
  bit.sh.style.width = sw.toFixed(1) + 'px'; bit.sh.style.height = (22 * bit.sc).toFixed(1) + 'px';
  bit.sh.style.marginLeft = (-sw / 2).toFixed(1) + 'px'; bit.sh.style.display = '';
  bit.sh.style.opacity = '0.5';
}

/* ---------- local mice (only while the three islands idle) ---------- */
function poseLocals(t) {
  const on = t >= S(7).start - .1 && t < S(9).end;
  LOCALS.forEach((L, i) => {
    if (!on) { L.m.wrap.style.display = 'none'; L.m.sh.style.display = 'none'; return; }
    L.m.wrap.style.display = '';
    const sp = .7 + (i % 2) * .18;
    const a = t * sp + L.seed * 1.9;
    const x = L.o.x + Math.cos(a) * L.rx, y = -L.o.h * .52 + Math.sin(a) * L.ry;
    L.m.wrap.style.top = y.toFixed(1) + 'px';
    const sp2 = scr(x, y);
    if (sp2.x < -80 || sp2.x > 1160 || sp2.y < -80 || sp2.y > 2000) { L.m.wrap.style.display = 'none'; L.m.sh.style.display = 'none'; return; }
    const dir = -Math.sin(a) >= 0 ? 1 : -1;
    const run = .7;
    K.bit.pose(L.m.el, K.compose({ x: 0, y: 0, scale: 1, tag: '', letter: 'none' }, R.idleBreath(t, L.seed + 11), R.blinkAt(t, L.seed + 11),
      { lean: dir * 6, eyes: 'open', squash: -.05, y: -Math.abs(Math.sin(t * 12 + i)) * 5, headTurn: dir * .3 }));
    L.m.wrap.style.zIndex = '260';
    L.m.el.style.left = x.toFixed(1) + 'px';
    const sw = 150 * L.m.sc;
    L.m.sh.style.left = x.toFixed(1) + 'px'; L.m.sh.style.top = (-5 * L.m.sc).toFixed(1) + 'px';
    L.m.sh.style.width = sw.toFixed(1) + 'px'; L.m.sh.style.height = (22 * L.m.sc).toFixed(1) + 'px';
    L.m.sh.style.marginLeft = (-sw / 2).toFixed(1) + 'px';
    L.m.sh.style.opacity = .45;
  });
}
