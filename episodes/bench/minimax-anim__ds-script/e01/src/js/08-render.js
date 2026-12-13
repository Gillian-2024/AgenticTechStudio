/* Per-frame rendering of the world: islands, bridges, roads, castles, gates, flags, arrows. */

/* recap (shot 22): the islands and bridges light up yellow together, then fall back to grey */
function recapState(t) {
  const y = win(t, T.recapOn, T.recapOff, 0.25);
  const g = eio(prog(t, T.recapOff, T.recapOff + 0.3)) * (1 - eio(prog(t, S(22).end - 0.2, S(22).end)));
  return { y: y, g: g, op: 0.5 * y + 0.34 * g, gray: g > 0.05 };
}

function renderIslands(t) {
  const rc = recapState(t);
  /* shot 9: the home island's boundary fence lights up — "the island runs its own affairs" */
  const fg = win(t, T.fenceGlow, S(9).end - 0.05, 0.25);
  for (const I of ISLOBJ) {
    const o = I.o, pop = o.born < 0 ? 1 : eback(prog(t, o.born, o.born + 0.35));
    put(I.el, o.x, o.y + (1 - Math.min(1, pop)) * 46, pop, 0, Math.min(1, pop * 1.7));
    I.hl.setAttribute('fill', rc.gray ? P.gray : P.yellow);
    I.hl.setAttribute('opacity', rc.op.toFixed(3));
    if (I.fence) {
      const col = o.id === 'home' && fg > 0.05 ? P.yellow : '#b9a488';
      I.fence.setAttribute('stroke', col);
      for (const n of I.fence.querySelectorAll('path')) n.setAttribute('stroke', col);
    }
  }
}

function renderBridges(t) {
  const rc = recapState(t);
  for (const b of BROBJ) {
    const grow = prog(t, b.born, b.born + (b.main ? 0.6 : 0.5));
    if (grow <= 0) { b.el.style.display = 'none'; continue; }
    put(b.el, 0, b.main ? (1 - eo(grow)) * 80 : 0, 1, 0, Math.min(1, grow * 2.4));
    let pts = b.pts0;
    if (b.main && t >= S(10).start && t <= S(10).end + 0.4) {      // the deck breathes while it lights up
      const wob = Math.sin((t - S(10).start) * 5.2 + (b.id === 'b1' ? 0 : 1.7)) * 10 * win(t, S(10).start + 0.1, S(10).end + 0.3, 0.4);
      pts = curve(b.a, b.b, (b.bend || 0) + wob, 22);
    }
    const n = pts.length, k = Math.max(2, Math.round(2 + (n - 2) * grow)), d = polyD(pts, k);
    b.sh.setAttribute('d', d); b.ol.setAttribute('d', d); b.dk.setAttribute('d', d); b.hl.setAttribute('d', d);
    if (b.pl) b.pl.setAttribute('d', plankD(pts, k));
    let hl = 0;
    if (b.id === 'b1') hl = win(t, T.bridge1, T.bridge2 + 0.45, 0.2);
    else if (b.id === 'b2') hl = win(t, T.bridge2, S(10).end + 0.2, 0.2);
    b.hl.setAttribute('opacity', (0.9 * Math.max(hl, rc.y)).toFixed(3));
    b.hl.setAttribute('stroke', rc.gray && hl < 0.05 ? P.gray : P.yellow);
  }
}

function renderRoads(t, cam) {
  for (const r of ROADEL) {
    const a = eio(prog(t, r.born, r.born + 0.4));
    if (a <= 0 || !onScreen(r, cam)) { r.el.style.display = 'none'; continue; }
    put(r.el, 0, 0, 1, 0, a);
  }
}

function renderCastles(t, cam) {
  for (const c of CASTLES) {
    const pop = eback(prog(t, c.born, c.born + 0.32));
    K.castle.pose(c.el, { x: c.x, y: c.y + (1 - Math.min(1, pop)) * 34, scale: pop, opacity: Math.min(1, pop * 2),
      label: c.label || '', flagText: c.flag, flagWave: t });
    /* the flag pole is only 6 units wide: drop it (and the flag) when it would thin out to a sliver */
    if (c.pole) {
      const thin = 6 * c.s * cam.s < 2.7;
      c.pole.style.display = thin ? 'none' : '';
      c.el.querySelector('[data-part="flag"]').style.display = thin ? 'none' : '';
    }
  }
}

/* yellow = "this is the one being talked about" (outline colour table) */
function gateFocus(g, t) {
  const fl = (t0, d) => { const u = (t - t0) / d; return u > 0 && u < 1 ? bump(u) : 0; };
  let f = fl(g.born, 0.55);
  if (g.id === 'ga') f = Math.max(f, fl(T.gateFlash5, 0.6), fl(T.gatePoint, 0.65), win(t, T.gateOpen, T.bitRun1, 0.2));
  else if (g.id === 'gc') f = Math.max(f, fl(T.gateFlash13, 0.55), win(t, T.gateOpen13, S(13).end, 0.2));
  else if (g.id === 'gn1') f = Math.max(f, win(t, T.bitIn19 - 0.3, S(19).end, 0.2));
  else if (g.id === 'gn2') f = Math.max(f, fl(T.farGate, 0.7), win(t, T.hops[0] - 0.35, S(20).end, 0.2));
  else if (g.id === 'gn3') f = Math.max(f, win(t, T.hops[1] - 0.35, S(20).end, 0.2));
  if (t >= S(21).start && t <= S(21).end) {                       // shot 21: every gate blinks on its own clock
    f = Math.max(f, Math.sin((t - S(21).start) * 9 + g.x * 0.017) > 0.15 ? 1 : 0);
  }
  return f;
}
function gateSwing(g, t) {
  const op = (t0, d, t1) => eio(prog(t, t0, t0 + d)) * (1 - eio(prog(t, t1, t1 + 0.3)));
  let s = 0;
  if (g.id === 'ga') s = op(T.gateOpen, 0.35, S(13).start);
  else if (g.id === 'gc') s = op(T.gateOpen13, 0.35, S(14).start);
  else if (g.id === 'gn1') s = op(T.bitIn19, 0.35, S(20).start);
  else if (g.id === 'gn2') s = op(T.hops[0] - 0.3, 0.3, S(21).start);
  else if (g.id === 'gn3') s = op(T.hops[1] - 0.3, 0.3, S(21).start);
  if (t >= S(17).start && t <= S(17).end) s = 0.5 + 0.5 * Math.sin((t - S(17).start) * 7.5 + g.x * 0.021);  // nobody is in charge
  return s;
}

function renderGates(t, cam) {
  for (const g of GATES) {
    const pop = eback(prog(t, g.born, g.born + 0.32));
    const p = { x: g.x, y: g.y, scale: pop, opacity: Math.min(1, pop * 2), signLines: g.lines };
    Object.assign(p, K.idle(t, 40 + Math.round(g.x * 0.01)));
    p.blink = blinkPose(p.blink, GS, cam.s).blink;
    p.swing = gateSwing(g, t);
    p.state = gateFocus(g, t) > 0.35 ? 'focus' : 'normal';
    if (g.id === 'gn1' && t >= S(18).start && t <= S(18).end) {
      /* shot 18: the signpost swings round to face us, then the rows appear one at a time */
      let n = 0;
      for (const tl of T.signLines) if (t >= tl) n++;
      p.signLines = g.lines.slice(0, n);
      p.signHi = t >= T.signLines[2] ? 1 : -1;
    }
    K.gate.pose(g.el, p);
    /* the door knob squashes with the leaf: hide it rather than leave a sliver */
    if (g.knob) g.knob.style.display = (14 * GS * cam.s * Math.max(0.12, 1 - 0.7 * Math.abs(p.swing)) < 2.7) ? 'none' : '';
    if (g.board) {
      /* only shot 18 turns this board edge-on and back; everywhere else it faces us */
      const turn = (g.id === 'gn1' && t >= S(18).start - 0.2 && t <= S(18).end + 0.2) ? eio(prog(t, T.signTurn - 0.3, T.signTurn + 0.1)) : 1;
      K._.attr(g.board, 'transform', 'translate(0,-160) scale(' + Math.max(0.12, turn).toFixed(3) + ',1)');
    }
  }
}

function renderArrows(t) {
  for (const A of ARROWS) {
    const pop = eback(prog(t, A.t0, A.t0 + 0.3)) * (1 - eio(prog(t, A.t1, A.t1 + 0.3)));
    let d = A.a1 - A.a0;
    while (d > 180) d -= 360; while (d < -180) d += 360;
    put(A.el, A.x, A.y + 6 * Math.sin(t * 3), pop, A.a0 + d * eio(prog(t, A.turn, A.turn + 0.4)), Math.min(1, pop * 2));
  }
}

function renderProps(t) {
  FLAGS.forEach((f, i) => {
    const pop = eback(prog(t, f.born, f.born + 0.32));
    put(f.el, f.x, f.y, pop, 2.2 * Math.sin(t * 1.5 + i * 2), Math.min(1, pop * 2));
  });
  const pop = eback(prog(t, HOMESIGN.born, HOMESIGN.born + 0.35));
  const settle = (t - HOMESIGN.born - 0.35) / 0.5;
  put(HOMESIGN.el, HOMESIGN.x, HOMESIGN.y, pop, settle > 0 && settle < 1 ? 7 * Math.sin(settle * Math.PI * 3) * (1 - settle) : 0, Math.min(1, pop * 2));
}

function renderWorld(t, cam) {
  world.style.transform = 'translate(' + AX + 'px,' + AY + 'px) scale(' + cam.s.toFixed(4) + ') translate(' + (-cam.cx).toFixed(1) + 'px,' + (-cam.cy).toFixed(1) + 'px)';
  renderIslands(t);
  renderBridges(t);
  renderRoads(t, cam);
  renderCastles(t, cam);
  renderGates(t, cam);
  renderArrows(t);
  renderProps(t);
  renderQ(t);
  renderMice(t, cam);
  renderBit(t, cam);
  renderTexts(cam, t);
  /* anything entirely off screen is switched off, so it neither paints nor trips the frame audit */
  for (const o of OBJS) if (!onScreen(o, cam)) o.el.style.display = 'none';
}
