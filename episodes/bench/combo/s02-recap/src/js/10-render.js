/* render / seek / state / sfx. All output is a pure function of t. */
/* idle pass: breathing, head bob, ear / tail sway and blinks, so a held pose never freezes. Additive on top of the
 * shot's own acting, and applied after fitReach so the hands stay on their props. */
function bitAlive(St, t) {
  [St.bit, St.bit2].forEach((B, n) => {
    if (num(B.op, 1) < 0.01) return;
    const ph = 1.7 + n * 2.3;
    B.sq = num(B.sq, 0) - 0.05 * Math.sin(t * 2.2 + ph);
    B.turn = num(B.turn, 0) + 0.07 * Math.sin(t * 0.8 + ph);
    B.tilt = num(B.tilt, 0) + 1.6 * Math.sin(t * 1.3 + ph * 2);
    B.tail = num(B.tail, 0) + 8 * Math.sin(t * 2.0 + ph * 2);
    B.ear = num(B.ear, 0) + 7 * Math.sin(t * 3.4 + ph) * Math.max(0, Math.sin(t * 0.7 + ph));
    const per = 3.1 + n * 0.7, b = (((t + 0.9 + n * 1.3) % per) + per) % per;
    B.blink = Math.max(num(B.blink, 0), b < 0.14 ? bump(b / 0.14) : 0);
  });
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

/* business state for the acceptance program: which pages have been turned, which cards are on the grid, which lamps are on */
function stateInfo(t) {
  t = clamp(Number(t) || 0, 0, TOTAL);
  const St = stateAt(t), order = [];
  for (let i = 0; i < 9; i++) if (t >= S(5 + i).start + 0.15) order.push(i + 1);
  return { order, page: order.length ? order[order.length - 1] : 0, grid: St.cells.filter((c) => c.op > 0.5).length,
    lamps: St.lamps.filter((l) => l > 0.5).length, apron: St.apron.op > 0.5 || St.bit.apronOn !== false ? 1 : 0 };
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
