/* Sea: screen-space background with slow parallax, plus a foreground shallows band below the subtitles. */
const bg = $('bg'), fore = $('fore');
const bgSvg = nsvg('svg', { width: 2000, height: 3000, viewBox: '0 0 2000 3000', style: 'position:absolute;left:0;top:0;overflow:visible' }, bg);
const foreSvg = nsvg('svg', { width: 1080, height: 1920, viewBox: '0 0 1080 1920', style: 'position:absolute;left:0;top:0;overflow:visible' }, fore);

/* one scalloped wave line; wide enough (>= 1620 px) to stay out of the frame audit's way. */
function wavePath(y, period, amp, x0, x1) {
  let d = 'M' + x0 + ' ' + y, up = true;
  for (let x = x0; x < x1; x += period) {
    d += ' q' + (period / 2) + ' ' + (up ? -amp : amp) + ' ' + period + ' 0';
    up = !up;
  }
  return d;
}

const SEA = { layers: [], gulls: [] };
(function buildSea() {
  nsvg('rect', { x: 0, y: 0, width: 2000, height: 3000, fill: P.sea }, bgSvg);
  /* drifting bands of wave lines; each band is one path so it never trips OUT_OF_FRAME */
  [[250, 150, 16, 3.4, P.sea2, 7], [560, 190, 20, 4.6, P.sea2, 8], [900, 170, 18, 5.5, P.sea3, 7],
   [1260, 210, 22, 6.4, P.sea3, 8], [1640, 180, 20, 7.2, P.sea3, 7], [2010, 200, 22, 8.1, P.sea3, 8],
   [2380, 170, 18, 9.0, P.sea3, 7]].forEach((b, i) => {
    const p = nsvg('path', { d: wavePath(b[0], b[1], b[2], -260, 1940), fill: 'none', stroke: b[4], 'stroke-width': b[5], 'stroke-linecap': 'round' }, bgSvg);
    SEA.layers.push({ el: p, per: b[1], speed: 12 + i * 5, ph: i * 1.7 });
  });
  /* foam flecks: short dashes that breathe */
  for (let i = 0; i < 18; i++) {
    const x = 60 + rnd(i * 3 + 1) * 1250, y = 140 + rnd(i * 3 + 2) * 1850, w = 46 + rnd(i * 3 + 3) * 60;
    const p = nsvg('path', { d: 'M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' q' + (w / 2).toFixed(0) + ' -10 ' + w.toFixed(0) + ' 0',
      fill: 'none', stroke: P.foam, 'stroke-width': 8, 'stroke-linecap': 'round' }, bgSvg);
    SEA.layers.push({ el: p, speed: 0, ph: i * 0.9, foam: true });
  }
  /* two gulls: slow, seeded drift — the background never sits still */
  for (let i = 0; i < 2; i++) {
    const g = nsvg('path', { d: 'M-26 0 q13 -16 26 0 q13 -16 26 0', fill: 'none', stroke: P.ink, 'stroke-width': 6,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.45 }, bgSvg);
    SEA.gulls.push({ el: g, x: 360 + i * 360, y: 420 + i * 700, s: 1 - i * 0.25 });
  }
})();

/* foreground: a shallows band with a scalloped edge, so the bottom of the frame is never bare sea */
const FORE = [];
(function buildFore() {
  [[1560, 180, 26, 9], [1690, 210, 22, 10], [1790, 180, 20, 12], [1880, 200, 22, 14]].forEach((b, i) => {
    const p = nsvg('path', { d: wavePath(b[0], b[1], b[2], -240, 1320), fill: 'none', stroke: i % 2 ? P.foam : P.sea3,
      'stroke-width': 11, 'stroke-linecap': 'round', opacity: 0.9 }, foreSvg);
    FORE.push({ el: p, speed: b[3], ph: i * 2.1 });
  });
})();

function renderSea(t, cam) {
  /* parallax: the sea slides a little against the world so the camera move reads */
  const sc = 1 + (cam.s - 1) * 0.12;
  bg.style.transform = 'translate(' + (-cam.cx * 0.06).toFixed(1) + 'px,' + (-cam.cy * 0.06).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
  for (const L of SEA.layers) {
    if (L.foam) {
      L.el.setAttribute('opacity', (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.3 + L.ph))).toFixed(3));
      L.el.setAttribute('transform', 'translate(' + (Math.sin(t * 0.4 + L.ph) * 14).toFixed(1) + ',0)');
    } else {
      const dx = ((t * L.speed + L.ph * 40) % (L.per * 2)) - L.per;
      L.el.setAttribute('transform', 'translate(' + dx.toFixed(1) + ',0)');
    }
  }
  SEA.gulls.forEach((g, i) => {
    const a = t * 0.22 + i * 2.4;
    g.el.setAttribute('transform', 'translate(' + (g.x + Math.sin(a) * 100).toFixed(1) + ',' + (g.y + Math.cos(a * 1.3) * 60).toFixed(1) +
      ') scale(' + g.s + ',' + (g.s * (0.75 + 0.25 * Math.sin(t * 3 + i))).toFixed(3) + ')');
  });
  for (const F of FORE) {
    const dx = ((t * F.speed + F.ph * 30) % 380) - 190;
    F.el.setAttribute('transform', 'translate(' + dx.toFixed(1) + ',0)');
  }
}
