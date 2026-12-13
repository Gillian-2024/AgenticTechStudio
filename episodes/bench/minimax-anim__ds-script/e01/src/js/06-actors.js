/* Actors: the question-mark island, the island mice, and bit (the messenger). */

/* ---------------- question-mark island (shots 16-17) ---------------- */
const QL = mk('div', 'abs', world); QL.style.width = '0px'; QL.style.height = '0px';
world.insertBefore(QL, LAY.cas);
const Q = { x: 0, y: -220, dots: [] };
const QPATH = 'M-62 -100 C-62 -178 66 -178 66 -105 C66 -58 4 -62 4 -8';
Q.el = wsvg(QL, [-140, -210, 280, 330],
  '<ellipse cx="0" cy="66" rx="108" ry="26" fill="rgba(59,42,94,.13)"/>' +
  '<g data-part="shape">' +
  '<path d="' + QPATH + '" fill="none" stroke="#9a94a6" stroke-width="60" stroke-linecap="round"/>' +
  '<path d="' + QPATH + '" fill="none" stroke="#c9c4d2" stroke-width="46" stroke-linecap="round"/>' +
  '<circle cx="4" cy="52" r="31" fill="#9a94a6"/><circle cx="4" cy="52" r="24" fill="#c9c4d2"/></g>' +
  '<path data-part="x1" pathLength="1" d="M-112 -186 L112 98" fill="none" stroke="' + P.red + '" stroke-width="26" stroke-linecap="round" stroke-dasharray="0 1"/>' +
  '<path data-part="x2" pathLength="1" d="M112 -186 L-112 98" fill="none" stroke="' + P.red + '" stroke-width="26" stroke-linecap="round" stroke-dasharray="0 1"/>' +
  '<g data-part="dots"></g>', 1);
Q.shape = Q.el.querySelector('[data-part="shape"]');
Q.x1 = Q.el.querySelector('[data-part="x1"]'); Q.x2 = Q.el.querySelector('[data-part="x2"]');
(function buildDots() {
  const host = Q.el.querySelector('[data-part="dots"]');
  for (let i = 0; i < 24; i++) {
    const a = rnd(i * 11 + 5) * 6.283, r = 20 + rnd(i * 11 + 6) * 80;
    const c = nsvg('circle', { cx: 0, cy: 0, r: (12 + rnd(i * 11 + 7) * 14).toFixed(1), fill: i % 3 ? '#b9b3c4' : '#9a94a6' }, host);
    Q.dots.push({ el: c, x0: Math.cos(a) * r * 0.9, y0: -40 + Math.sin(a) * r * 1.3, vx: Math.cos(a) * (120 + rnd(i * 11 + 8) * 260),
      vy: Math.sin(a) * (120 + rnd(i * 11 + 9) * 260) - 60 });
  }
})();
Q.ob = { o: Q, el: Q.el, x: Q.x, y: Q.y - 40, hw: 140, hh: 200 };
OBJS.push(Q.ob);

function renderQ(t) {
  const a = eio(prog(t, T.qIn, T.qIn + 0.45)), gone = t >= T.qBreak;
  if (a <= 0 || t > T.qBreak + 1.45) { Q.el.style.display = 'none'; return; }
  put(Q.el, Q.x, Q.y + (1 - a) * 90, 1, 0, a);
  const k1 = eio(prog(t, T.qCross, T.qCross + 0.22)), k2 = eio(prog(t, T.qCross + 0.16, T.qCross + 0.38));
  Q.x1.setAttribute('stroke-dasharray', k1.toFixed(3) + ' 1');
  Q.x2.setAttribute('stroke-dasharray', k2.toFixed(3) + ' 1');
  const hide = gone ? 'none' : '';
  Q.shape.style.display = hide; Q.x1.style.display = hide; Q.x2.style.display = hide;
  const u = gone ? prog(t, T.qBreak, T.qBreak + 1.15) : 0, k = eo(u);
  for (const d of Q.dots) {
    d.el.setAttribute('cx', (d.x0 + d.vx * k).toFixed(1));
    d.el.setAttribute('cy', (d.y0 + d.vy * k + 260 * u * u).toFixed(1));
    d.el.setAttribute('opacity', gone ? (1 - eio(c01(u * 1.25))).toFixed(3) : '0');
  }
}

/* ---------------- island mice (shots 8-9) ---------------- */
const MICE = [
  { id: 'mh1', cx: 0, cy: 468, rx: 190, ry: 12, ph: 0.00, fur: '#d6b896' },
  { id: 'mh2', cx: 0, cy: 468, rx: 190, ry: 12, ph: 0.5, fur: '#b4c3d6' },
  { id: 'ms1', cx: -540, cy: -288, rx: 150, ry: 10, ph: 0.12, fur: '#c3cfa9' },
  { id: 'ms2', cx: -540, cy: -288, rx: 150, ry: 10, ph: 0.62, fur: '#d6c79c' },
  { id: 'mc1', cx: 590, cy: -278, rx: 150, ry: 10, ph: 0.28, fur: '#c7bfd6' },
  { id: 'mc2', cx: 590, cy: -278, rx: 150, ry: 10, ph: 0.79, fur: '#d6b896' },
];
const MICE_IN = S(8).start - 0.15, MICE_OUT = S(10).start + 0.1;
MICE.forEach((m, i) => {
  LAY.mice.insertAdjacentHTML('beforeend', K.bit.svg(m.id, { scale: 0.62, envelope: false, sign: false, body: m.fur }));
  m.el = $(m.id);
  m.ob = { o: m, el: m.el, x: m.cx, y: m.cy, hw: m.rx + 150, hh: 150 };
  OBJS.push(m.ob);
});

function renderMice(t, cam) {
  const vis = t >= MICE_IN && t <= MICE_OUT + 0.3;
  const run = c01((t - S(8).start) / (S(9).end - S(8).start)) * 1.6;
  MICE.forEach((m, i) => {
    if (!vis) { m.el.style.display = 'none'; return; }
    const a = (m.ph + run) * 6.283, x = m.cx + m.rx * Math.cos(a), y = m.cy + m.ry * Math.sin(a);
    const dir = -Math.sin(a) >= 0 ? 1 : -1, moving = t >= S(8).start && t <= S(9).end;
    const pop = eback(prog(t, MICE_IN + i * 0.03, MICE_IN + i * 0.03 + 0.3)) * (1 - eio(prog(t, MICE_OUT, MICE_OUT + 0.3)));
    const hop = moving ? Math.abs(Math.sin(t * 9 + i * 1.7)) : 0;
    K.bit.pose(m.el, K.compose({ x: x, y: y, scale: pop }, R.idleBreath(t, 20 + i), blinkPose(R.blinkAt(t, 20 + i).blink, 0.62, cam.s),
      moving ? { y: -16 * hop, lean: 8 * dir, squash: -0.1, headTurn: dir } : null));
  });
}

/* ---------------- bit ---------------- */
function mkPath(parts) {
  const pts = [];
  for (const p of parts) for (const q of p) {
    const l = pts[pts.length - 1];
    if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 0.5) pts.push(q);
  }
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts: pts, acc: acc, len: acc[acc.length - 1] };
}
function pathAt(P, u) {
  const d = clamp(u, 0, 1) * P.len;
  let i = 1; while (i < P.acc.length - 1 && P.acc[i] < d) i++;
  const seg = (P.acc[i] - P.acc[i - 1]) || 1, k = (d - P.acc[i - 1]) / seg;
  return { x: lerp(P.pts[i - 1][0], P.pts[i][0], k), y: lerp(P.pts[i - 1][1], P.pts[i][1], k),
    dx: P.pts[i][0] - P.pts[i - 1][0], dy: P.pts[i][1] - P.pts[i - 1][1] };
}
function pathU(P, pt) {
  let bi = 0, bd = 1e9;
  P.pts.forEach((q, i) => { const d = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (d < bd) { bd = d; bi = i; } });
  return P.acc[bi] / P.len;
}
const BIT_HOME = [-200, 235];
const BITP = {
  toSchool: mkPath([[BIT_HOME], BRBY.b1.pts0]),
  intoSchool: mkPath([[[-290, -380], [-336, -386]]]),
  toN1: mkPath([[[-336, -386]], BRBY.b3.pts0, [[-200, -900]]]),
  north: mkPath([[[-190, -800]], [[-110, -848]], BRBY.b4.pts0, [[230, -1040], [140, -1090]], BRBY.b5.pts0, [[-110, -1224]]]),
};
const U_N2 = pathU(BITP.north, [230, -1040]);
/* [t0, t1, path, u0, u1] — bit's whole journey; every time comes from the timeline */
const BIT_LEGS = [
  [T.bitRun0, T.bitRun1, 'toSchool', 0, 0.94],
  [T.bitRun1, T.bitThrough13, 'toSchool', 0.94, 0.94],
  [T.bitThrough13, T.bitThrough13 + 0.4, 'intoSchool', 0, 1],
  [T.bitThrough13 + 0.4, S(17).start + 0.05, 'intoSchool', 1, 1],
  [S(17).start + 0.05, S(17).end - 0.1, 'toN1', 0, 0.97],
  [S(17).end - 0.1, T.bitIn19, 'toN1', 0.97, 0.97],
  [T.bitIn19, T.bitIn19 + 0.45, 'toN1', 0.97, 1],
  [T.bitIn19 + 0.45, T.hops[0] - 0.45, 'toN1', 1, 1],
  [T.hops[0] - 0.45, T.hops[0], 'north', 0, U_N2 - 0.02],
  [T.hops[0], T.hops[1], 'north', U_N2 - 0.02, 1],
  [T.hops[1], 1e9, 'north', 1, 1],
];
LAY.mice.insertAdjacentHTML('beforeend', K.bit.svg('bit', { scale: 1.05, sign: false, body: '#c7bfd6' }));
const bit = { x: BIT_HOME[0], y: BIT_HOME[1] };
bit.el = $('bit');
bit.ob = { o: bit, el: bit.el, x: bit.x, y: bit.y - 110, hw: 180, hh: 240 };
OBJS.push(bit.ob);

function bitAt(t) {
  if (t < T.bitRun0) return { x: BIT_HOME[0], y: BIT_HOME[1], run: 0, dir: 1 };
  for (const L of BIT_LEGS) {
    if (t < L[1]) {
      const u = lerp(L[3], L[4], eio(prog(t, L[0], L[1]))), p = pathAt(BITP[L[2]], u);
      return { x: p.x, y: p.y, run: L[3] !== L[4] ? 1 : 0, dir: (p.dx >= 0 ? 1 : -1) };
    }
  }
  const p = pathAt(BITP.north, 1);
  return { x: p.x, y: p.y, run: 0, dir: 1 };
}

function renderBit(t, cam) {
  const el = bit.el;
  if (t < T.peekIn) { el.style.display = 'none'; return; }
  const b = bitAt(t);
  bit.x = b.x; bit.y = b.y; bit.ob.x = b.x; bit.ob.y = b.y - 110;
  const pop = eback(prog(t, T.peekIn, T.peekIn + 0.32));
  const seed = 7, parts = [R.idleBreath(t, seed), blinkPose(R.blinkAt(t, seed).blink, 1.05, cam.s)];
  /* shot 4: pop up, freeze, blink, ear twitch */
  if (t >= T.freeze && t < S(5).start) parts.push({ eyes: 'wide', mouth: 'o', squash: 0.12 * bump(prog(t, T.freeze, T.freeze + 0.3)) });
  const tw = (t - T.earTwitch) / 0.28;
  if (tw > 0 && tw < 1) parts.push({ headTilt: 7 * Math.sin(tw * Math.PI * 3) * (1 - tw), tailPhase: 30 * bump(tw) });
  if (t >= T.blink1 && t < T.blink1 + 0.14) parts.push(blinkPose(bump((t - T.blink1) / 0.14), 1.05, cam.s));
  /* shot 5: turn to the nearest bridge */
  const look5 = eio(prog(t, T.bitTurn, T.bitTurn + 0.35)) * (1 - eio(prog(t, S(6).start - 0.2, S(6).start + 0.2)));
  if (look5 > 0.01) parts.push({ headTurn: look5, headTilt: 5 * look5, eyes: 'wide', lean: 5 * look5 });
  /* shots 8-9: watch the island mice go round */
  const look9 = win(t, S(8).start + 0.1, S(9).end - 0.1, 0.3);
  if (look9 > 0.01) parts.push({ headTurn: 0.8 * Math.sin(t * 2.2) * look9 });
  /* shot 18: read the signpost */
  const look18 = win(t, S(18).start + 0.1, S(18).end, 0.3);
  if (look18 > 0.01) parts.push({ headTurn: 0.9 * look18, headTilt: -6 * look18 });
  /* shot 23: hug the envelope, then look up at the castle */
  const hug = eio(prog(t, T.hug, T.hug + 0.3)) * (1 - eio(prog(t, T.lookSite, T.lookSite + 0.3)));
  if (hug > 0.01) parts.push({ squash: 0.16 * hug, chestPuff: 0.5 * hug, eyes: 'happy', headTilt: 6 * hug });
  const look23 = eio(prog(t, T.lookSite, T.lookSite + 0.35));
  if (look23 > 0.01) parts.push({ headTurn: 0.5 * look23, headTilt: -12 * look23, eyes: 'wide', mouth: 'o' });
  /* running: hop, lean, stretch */
  if (b.run) {
    const hop = Math.abs(Math.sin(((t * 3.4) % 1) * Math.PI));
    parts.push({ y: -20 * hop, lean: 9 * b.dir, squash: -0.14, headTurn: b.dir, tailPhase: -22 * b.dir });
  }
  const p = K.compose.apply(null, [{ x: b.x, y: b.y + (1 - pop) * 110, scale: pop, tag: '', letter: 'none' }].concat(parts));
  K.bit.pose(el, p);
}
