/* ---------- far archipelago: rope bridges + gate lights ---------- */
const FARLINKS = [];
{
  const byRow = {};
  FAR.forEach(f => { (byRow[f.row] = byRow[f.row] || []).push(f); });
  Object.values(byRow).forEach(list => {
    list.sort((a, b) => a.x - b.x);
    for (let i = 0; i < list.length - 1; i++) FARLINKS.push([list[i], list[i + 1], i]);
  });
  for (let r = 0; r < 4; r++) {
    const a = byRow[r] || [], b = byRow[r + 1] || [];
    a.forEach((f, i) => { if (i % 2 === 0 && b.length) { const j = Math.min(b.length - 1, i); if (Math.abs(b[j].x - f.x) < 520) FARLINKS.push([f, b[j], i + 9]); } });
  }
}
const linkD = document.createElement('div'); linkD.className = 'wo';
linkD.innerHTML = '<svg width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0"></svg>';
world.appendChild(linkD);
const linkSvg = linkD.firstChild;
FARLINKS.forEach(([a, b], i) => {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 26;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'M' + a.x + ' ' + (a.y - 8) + ' Q' + mx + ' ' + my + ' ' + b.x + ' ' + (b.y - 8));
  p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#d9a86c'); p.setAttribute('stroke-width', '5');
  p.setAttribute('opacity', '.55'); p.setAttribute('stroke-linecap', 'round');
  linkSvg.appendChild(p);
});
linkD.style.zIndex = '70';
function poseFarLinks(t) {
  const on = (t >= S(14).start - .3 && t < S(16).start) || (t >= S(21).start - .2 && t < S(22).start);
  linkD.style.display = on ? '' : 'none';
  if (!on) return;
  linkD.style.opacity = .55;
  Array.from(linkSvg.children).forEach(p => { const r = p.getBoundingClientRect(); p.style.display = (r.right < 0 || r.left > 1080 || r.bottom < 0 || r.top > 1920) ? 'none' : ''; });
}

/* three roads that branch out behind the first gate (silent shot 12) */
const BR = [
  { to: [200, -240], bend: 24, t0: S(12).start + .38 },
  { to: [560, -330], bend: 70, t0: S(12).start + .56 },
  { to: [780, -250], bend: 86, t0: S(12).start + .74 },
];
BR.forEach((b, i) => {
  const d = document.createElement('div'); d.className = 'wo'; d.innerHTML = K.road.svg('br' + i, { width: 9 });
  world.appendChild(d); b.d = d; b.el = d.firstChild; d.style.zIndex = '170';
});
function poseBranches(t) {
  const on = t >= S(12).start - .05 && t < S(13).start + .25;
  BR.forEach((b, i) => {
    b.d.style.display = on ? '' : 'none';
    if (!on) return;
    const pr = eio(c01((t - b.t0) / .55));
    K.road.pose(b.el, { from: [346, -24], to: b.to, bend: b.bend, progress: pr, state: 'normal', dash: t * 24 });
    b.d.style.opacity = (.72 * (1 - c01((t - S(12).end) / .3))).toFixed(3);
  });
}

