/* render / seek / state / sfx. All output is a pure function of t. */
/* idle pass: breathing, head bob, ear / tail sway, blinks and a slight bob of whatever bit holds, so a held pose never
 * freezes. Additive on top of the shot's own acting, and applied after fitReach so the hands stay on their props. */
function bitAlive(St, t) {
  const B = St.bit, ph = 1.7;
  B.sq = num(B.sq, 0) - 0.05 * Math.sin(t * 2.2 + ph);
  B.turn = num(B.turn, 0) + 0.07 * Math.sin(t * 0.8 + ph);
  B.tilt = num(B.tilt, 0) + 1.6 * Math.sin(t * 1.3 + ph * 2);
  B.tail = num(B.tail, 0) + 8 * Math.sin(t * 2.0 + ph * 2);
  B.ear = num(B.ear, 0) + 7 * Math.sin(t * 3.4 + ph) * Math.max(0, Math.sin(t * 0.7 + ph));
  const per = 3.1, b = (((t + 0.9) % per) + per) % per;
  B.blink = Math.max(num(B.blink, 0), b < 0.14 ? bump(b / 0.14) : 0);
  const bob = 3 * Math.sin(t * 2.2 + ph - 0.6);              // what bit holds rides the breath
  if (St.sand && St.sand.op > 0.5 && B.hL && B.hR) {
    const gL = sandHand(St.sand, 'L'), gR = sandHand(St.sand, 'R');
    if (Math.hypot(B.hL[0] - gL[0], B.hL[1] - gL[1]) < 60 && Math.hypot(B.hR[0] - gR[0], B.hR[1] - gR[1]) < 60) {
      St.sand.y += bob; B.hL[1] += bob; B.hR[1] += bob;
    }
  }
  St.cards.forEach((c, i) => { if (c.op > 0.01) c.y += 2.4 * Math.sin(t * 1.7 + i * 0.9); });   // the cards never sit perfectly still
}

function stateAt(t) {
  const St = baseState(t);
  for (const s of SHOTS) if (t >= s.a && t < s.b) { s.f(t, St); break; }
  fitReach(St);          // the body leans / steps to the hands instead of the arms stretching
  bitAlive(St, t);       // ... and never stands like a statue
  return St;
}

function render(t) {
  t = clamp(Number(t) || 0, 0, TOTAL);
  const St = stateAt(t);
  apply(St, t);
  let line = '', sw = 0;
  for (const s of TIMELINE.shots) for (const c of (s.subs || [])) {
    if (t >= c.t0 && t < c.t1) { line = c.text; sw = Math.min(c01((t - c.t0) / 0.08), c01((c.t1 - t) / 0.08)); }
  }
  const sub = $('sub');
  sub.textContent = line; sub.hidden = !line;
  sub.style.opacity = line ? Math.max(sw, 0.02) : 0;
  sub.style.transform = 'translateX(-50%)';
  $('bar').style.width = (t / TOTAL) * 1080 + 'px';
  return St;
}

/* business state for the acceptance program: which steps have been executed, what the holder holds */
function stateInfo(t) {
  const St = stateAt(clamp(Number(t) || 0, 0, TOTAL));
  const done = [];
  St.cards.forEach((c, i) => { if (c.st === 'done') done.push(i + 1); });
  const holder = [0, 1, 2, 3, 4].map((i) => {
    const c = St.cards[i];
    if (c.op > 0.5 && Math.abs(c.x - CARD_X) < 40 && Math.abs(c.y - SLOT_Y(i)) < 40) return i + 1;
    if (St.vague.op > 0.5 && Math.abs(St.vague.x - CARD_X) < 40 && Math.abs(St.vague.y - SLOT_Y(i)) < 40) return 6;
    if (St.c6.op > 0.5 && Math.abs(St.c6.x - CARD_X) < 40 && Math.abs(St.c6.y - SLOT_Y(i)) < 40) return 7;
    return 0;
  });
  return { order: done, holder, sandwich: St.smear.op > 0.5 && St.b2.y < GROUND - 20, jarOpen: St.jar.lid > 0.5,
    vague: St.vague.op > 0.5, qm: St.qm.op > 0.3 };
}

window.__state = (t) => stateInfo(t);
window.__sfx = () => ({ click: SFX.click.slice(), ding: SFX.ding.slice(), pop: SFX.pop.slice() });
window.seek = (t) => { stopped = true; render(t); };
let stopped = false, t0 = null;
function loop(now) {
  if (stopped) return;
  if (t0 === null) t0 = now;
  const t = (now - t0) / 1000;
  render(t);
  if (t < TOTAL) requestAnimationFrame(loop);
}
function fit() {
  const s = Math.min(innerWidth / 1080, innerHeight / 1920), st = $('stage');
  st.style.transform = 'scale(' + s + ')';
  st.style.left = (innerWidth - 1080 * s) / 2 + 'px'; st.style.top = (innerHeight - 1920 * s) / 2 + 'px';
}
addEventListener('resize', fit); fit();
render(0); requestAnimationFrame(loop);
