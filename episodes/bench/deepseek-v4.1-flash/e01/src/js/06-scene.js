/* ---------- scene poses: islands, bridges, gates, props ---------- */
/* final sighting: the website castle on a small far island */
const SITE = { x: 1060, y: -180, w: 300, h: 78, seed: 31, scale: .92, id: 'siteIsl' };
const SITEISL = mkIsland({ ...SITE, detail: false });
const siteD = document.createElement('div'); siteD.className = 'wo';
siteD.innerHTML = K.castle.svg('siteC', { kind: 'site', scale: .58 }); world.appendChild(siteD);
SITE.el = siteD.firstChild; SITE.d = siteD; SITE.el.style.zIndex = '160';

let POP_H = 1, FOCAL = null;
function focalMain(t) {
  if (cam.s <= .75 || t < S(4).start) return null;
  let best = null, bd = 1e9;
  ISL_LIST.forEach(o => { const d = Math.abs(o.x - cam.cx); if (d < bd) { bd = d; best = o; } });
  return best;
}
function popOf(t, t0) { return t < t0 ? 0 : clamp(eback((t - t0) / .5), 0, 1.08); }
function poseAllIslands(t) {
  const pre = t < S(3).start;
  FOCAL = focalMain(t);
  const routeShot = t >= S(20).start - .3 && t < S(20).end + .35;
  const gateClose = (t >= S(11).start && t < S(13).start) || (t >= S(18).start && t < S(20).start);
  const recapOn = t >= W(22, '很多小网') - .08 && t < W(22, '用门') + .45;
  const recapGray = t >= W(22, '用门') + .45 && t < S(23).start - .15;
  ISL_LIST.forEach((o, i) => {
    if (routeShot || gateClose) { o.d.style.display = 'none'; return; }
    if (FOCAL && o !== FOCAL) { o.d.style.display = 'none'; return; }
    if (pre && o !== ISL.home) { o.d.style.display = 'none'; return; }
    let pop = 1, op = 1, st = 'normal';
    if (pre) { op = t < S(2).start ? .5 : .18; pop = 1; }
    else { pop = popOf(t, 5.30 + i * .13); op = 1; }
    if (t >= S(16).start && t < S(19).start) st = 'gray';
    if (recapOn) st = 'focus';
    if (recapGray) st = 'gray';
    if (t >= S(23).start) st = 'normal';
    o.d.style.display = '';
    o.d.style.opacity = op;
    poseIsland(o, t, st, Math.max(0, pop));
    if (o === ISL.home) POP_H = Math.max(0, pop);
  });
  FAR.forEach((o, i) => {
    const overhead = (t >= S(14).start && t < S(16).start) || (t >= S(21).start && t < S(22).start);
    if ((!overhead && o.row > 1) || cam.s > 1.15) { o.d.style.display = 'none'; return; }
    const sc = (o.scale || 1) * (pre ? 1 : popOf(t, 5.62 + o.row * .16 + (i % 7) * .035));
    const a = scr(o.x - o.w * sc / 2 - 34, o.y - o.h * sc - 80), b = scr(o.x + o.w * sc / 2 + 34, o.y + 26);
    if (a.x < 2 || b.x > 1078 || a.y < 2 || b.y > 1918) { o.d.style.display = 'none'; return; }
    let pop = pre ? 1 : popOf(t, 5.62 + o.row * .16 + (i % 7) * .035);
    let st = (t >= S(16).start && t < S(19).start) ? 'gray' : 'normal';
    if (t >= S(14).start - .1 && t < S(15).end) {
      const ph = ((t - S(14).start) * 1.4 + i * .23) % 1.6;
      st = ph < .3 ? 'focus' : 'normal';
    }
    if (recapOn) st = 'focus';
    if (recapGray) st = 'gray';
    if (t >= S(23).start) st = 'normal';
    o.d.style.display = '';
    o.d.style.opacity = pre ? (t < S(2).start ? .34 : .12) : (t >= S(16).start ? .5 : (overhead ? .95 : .9));
    poseIsland(o, t, st, pop);
  });
  /* boundary ring: "岛上的事岛上自己管" */
  const ring = win(t, S(9).start + .30, S(9).end - .25, .22);
  homeRing.style.left = (ISL.home.x - (ISL.home.w + 70) / 2) + 'px';
  homeRing.style.top = (ISL.home.y - (ISL.home.h + 74) * .55) + 'px';
  homeRing.style.opacity = (ring * (.75 + .25 * Math.sin(t * 5))).toFixed(3);
  homeRing.style.display = ring < .01 ? 'none' : '';
}

function poseBridges(t) {
  const gA0 = t < S(3).start ? 0 : eio((t - (W(3, '拼') - .18)) / .75);
  const gB0 = t < S(3).start ? 0 : eio((t - (W(3, '拼') + .02)) / .78);
  const fA = win(t, S(10).start + .36, S(10).start + 1.25, .28);
  const fB = win(t, S(10).start + 1.48, S(10).end - .1, .28);
  const f22 = win(t, W(22, '很多小网') - .1, W(22, '用门') + .55, .22);
  BRIDGES.forEach((b, i) => {
    if (cam.s > 1.05) { b.d.style.display = 'none'; return; }
    const pa = scr(b.x1, b.y - b.rise - 60), pb = scr(b.x2, b.y + 24);
    if (pa.x < 2 || pb.x > 1078 || pa.y < 2 || pb.y > 1918) { b.d.style.display = 'none'; return; }
    const grow = i === 0 ? gA0 : gB0;
    b.state = (i === 0 ? fA : i === 1 ? fB : 0) > .5 || f22 > .5 ? 'focus' : 'normal';
    b.op = clamp(grow, 0, 1);
    if (b.op > .01) { b.d.style.display = ''; bridgePaths(b, t, Math.max(.05, grow), b.op); }
    else b.d.style.display = 'none';
  });
}

function poseRoute(t) {
  const on = t >= S(20).start - .22 && t < S(20).end + .25;
  routeD.style.display = on ? '' : 'none';
  if (!on) return;
  const pr = eio(c01((t - S(20).start + .22) / .38));
  K.road.pose(routeEl, { from: ROUTE.from, to: ROUTE.to, bend: ROUTE.bend, progress: pr, state: 'normal', dash: t * 30, opacity: 1 });
}

function poseProps(t) {
  const gs = (t >= S(16).start && t < S(19).start) ? 'gray' : 'normal';
  const pop = POP_H;
  const homeShown = !FOCAL || FOCAL === ISL.home;
  DEVICES.forEach(dev => {
    const on = homeShown && (t < S(16).start || t >= S(19).start);
    dev.d.style.display = on ? '' : 'none';
    if (!on) return;
    K.castle.pose(dev.el, { x: ISL.home.x + dev.dx, y: dev.y, scale: Math.max(.02, pop), state: gs, label: dev.name });
    const pl = dev.el.querySelector('[data-part="plate"]');
    if (pl) {
      const r = pl.getBoundingClientRect();
      const bad = cam.s < 1.0 || gs === 'gray' || pop < .9 || !inSafe(r, 2);
      pl.style.display = bad ? 'none' : '';
    }
  });
  const wideScene = cam.s <= .8;
  MINI.forEach(m => { m.d.style.display = wideScene ? '' : 'none'; if (wideScene) K.castle.pose(m.el, { x: m.x, y: m.y, scale: Math.max(.02, pop), state: gs }); });
  FLAGS.forEach(f => {
    const p = Math.max(0, popOf(t, W(7, f.kind === 'book' ? '学校' : '公司') - .05));
    const on = wideScene && p > .03;
    if (!on) { f.el.style.display = 'none'; return; }
    f.el.style.display = '';
    f.el.style.transform = 'translate(' + f.x + 'px,' + f.y + 'px) scale(' + (.9 * Math.min(1, p)).toFixed(3) + ')';
    f.g.setAttribute('transform', 'skewY(' + (2.5 * Math.sin(t * 1.8 + f.seed)).toFixed(2) + ')');
  });
  const sPop = [popOf(t, W(6, '你家') - .18), popOf(t, W(7, '学校') - .1), popOf(t, W(7, '公司') - .1)];
  const gateClose = (t >= S(11).start && t < S(14).start) || (t >= S(18).start && t < S(20).start);
  SIGNS.forEach((s, i) => {
    const S2 = s.sc * Math.min(1.03, sPop[i]);
    const ok = sPop[i] > .2 && signSafe(s.x, s.y, S2, 170, 150) && !gateClose && t < S(23).start && !(t >= S(16).start && t < S(19).start);
    s.d.style.visibility = ok ? '' : 'hidden';
    if (!ok) return;
    s.d.style.transformOrigin = '0 0';
    s.d.style.transform = 'scale(' + S2.toFixed(3) + ')';
    s.d.style.left = (s.x - 85 * S2).toFixed(1) + 'px';
    s.d.style.top = (s.y - 150 * S2).toFixed(1) + 'px';
  });
  /* question island */
  const qvis = t >= S(16).start + .15 && t < 33.58;
  QISL.d.style.display = qvis ? '' : 'none';
  if (qvis) {
    let p = eback(c01((t - S(16).start - .15) / .65));
    const shake = (t > 33.03 && t < 33.44) ? Math.sin((t - 33.03) * 55) * 9 : 0;
    if (t >= 33.32) p *= 1 - c01((t - 33.32) / .22);
    K._.place(QISL.el, { x: 540 + shake, y: -34 - 46 * (1 - Math.min(1, p)), scale: Math.max(.02, p), opacity: 1 });
    QISL.g.setAttribute('transform', 'translate(' + (Math.sin(t * 1.7) * 4).toFixed(1) + ',0)');
    QISL.fogs.forEach((f, i) => f.setAttribute('cx', (i ? 130 : -120) + Math.sin(t * .8 + i * 2) * 12));
    XMARK.style.left = '330px'; XMARK.style.top = '890px';
    XMARK.style.opacity = ((t >= 33.03 && t < 33.6) ? 1 - c01((t - 33.38) / .2) : 0).toFixed(2);
    XMARK.style.transform = 'scale(' + (t < 33.03 ? .2 : lerp(1.7, 1, eo(c01((t - 33.03) / .16)))).toFixed(3) + ')';
  } else XMARK.style.opacity = '0';
  /* crumb dots */
  const du = t >= 33.32 ? c01((t - 33.32) / .95) : -1;
  DOTS.forEach((d, i) => {
    if (du < 0 || du > 1) { d.d.style.display = 'none'; return; }
    d.d.style.display = '';
    const e = eio(du), x = 540 + Math.cos(d.a) * d.r * e * 1.5, y = -210 + Math.sin(d.a) * d.r * .62 * e + 520 * du * du;
    d.d.style.left = (x - d.s / 2).toFixed(1) + 'px'; d.d.style.top = (y - d.s / 2).toFixed(1) + 'px';
    d.d.style.width = d.s + 'px'; d.d.style.height = d.s + 'px';
    d.d.style.opacity = (1 - eio(du)).toFixed(2);
  });
  /* website castle, only in the last shot */
  const sv = t >= S(23).start;
  SITEISL.d.style.display = sv ? '' : 'none'; siteD.style.display = sv ? '' : 'none';
  if (sv) {
    poseIsland(SITEISL, t, 'normal', .96);
    K.castle.pose(SITE.el, { x: SITE.x, y: SITE.y - 64, scale: 1, state: 'normal', flagText: '网站', flagWave: t * 2 });
    SITE.el.style.zIndex = '165';
  }
}
