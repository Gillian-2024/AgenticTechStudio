/* World layout: islands and bridges. Coordinates are world px; the camera maps (cx,cy) to screen (540,900). */
const world = $('world');
const LAY = {};
['isl', 'road', 'brg', 'cas', 'gate', 'mice'].forEach((k) => {
  LAY[k] = mk('div', 'abs', world);
  LAY[k].style.width = '0px'; LAY[k].style.height = '0px';
});

/* ---- fixed islands: the three the story starts with, then the northern chain ---- */
const ISL = [
  { id: 'home', x: 0, y: 330, rx: 400, ry: 165, cliff: 52, born: -9, main: true },
  { id: 'school', x: -560, y: -380, rx: 270, ry: 112, cliff: 40, born: -9, main: true },
  { id: 'company', x: 570, y: -350, rx: 270, ry: 112, cliff: 40, born: -9, main: true },
  { id: 'n1', x: -190, y: -800, rx: 170, ry: 72, cliff: 28, born: T.isl.n1 },
  { id: 'n2', x: 230, y: -1040, rx: 180, ry: 76, cliff: 30, born: T.isl.n2 },
  { id: 'n3', x: -110, y: -1290, rx: 170, ry: 72, cliff: 28, born: T.isl.n3 },
  { id: 'site', x: -60, y: -1620, rx: 320, ry: 130, cliff: 44, born: T.isl.site },
];
const ISLBY = {};
ISL.forEach((o) => { ISLBY[o.id] = o; });

/* ---- gates: one per island. The three the story opens with stand at their bridge head;
       the northern relay islands keep theirs in the middle, with roads out to every shore. ---- */
const GATES = [
  { id: 'ga', x: 0, y: 185, born: T.gatesPop, main: true },
  { id: 'gc', x: -290, y: -380, born: T.gatesPop, main: true },
  { id: 'gd', x: 300, y: -350, born: T.gatesPop, main: true },
  { id: 'gn1', x: -190, y: -800, born: T.isl.n1 + 0.18 },
  { id: 'gn2', x: 230, y: -1040, born: T.isl.n2 + 0.18 },
  { id: 'gn3', x: -110, y: -1356, born: T.isl.n3 + 0.18 },
];

/* ---- bridges: shore to shore, never across the island they leave ---- */
const BR = [
  { id: 'b1', a: [0, 185], b: [-290, -380], born: T.bridgesRise, main: true, bend: -26 },
  { id: 'b2', a: [0, 185], b: [300, -350], born: T.bridgesRise + 0.14, main: true, bend: 26 },
  { id: 'b3', a: [-290, -380], b: [-190, -728], born: T.isl.n1 + 0.1, bend: -18 },
  { id: 'b4', a: [-110, -848], b: [130, -980], born: T.isl.n2 + 0.1, bend: 18 },
  { id: 'b5', a: [140, -1090], b: [-110, -1224], born: T.isl.n3 + 0.1, bend: -18 },
  { id: 'b6', a: [-110, -1356], b: [-60, -1515], born: T.isl.site + 0.1, bend: 14 },
];

/* distance from point p to segment a-b */
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
  const u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1);
  return Math.hypot(p[0] - (a[0] + dx * u), p[1] - (a[1] + dy * u));
}

/* ---- filler islands: deterministic jittered grid, skipping the story's corridors ---- */
const FILL = [];
(function genFillers() {
  const cols = 6, rows = 11, X0 = -1080, X1 = 1080, Y0 = -2050, Y1 = 760;
  const cw = (X1 - X0) / cols, ch = (Y1 - Y0) / rows, placed = ISL.slice();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    const x = X0 + cw * (c + 0.5) + (rnd(i * 5 + 1) - 0.5) * cw * 0.4;
    const y = Y0 + ch * (r + 0.5) + (rnd(i * 5 + 2) - 0.5) * ch * 0.4;
    const rx = 100 + rnd(i * 5 + 3) * 55, ry = rx * 0.42;
    let ok = !(Math.abs(x) < 320 && y > -540 && y < 90);            // keep the question island's spot clear
    if (Math.abs(x + 60) < 420 && y > -2050 && y < -1450) ok = false; // and the tall site castle's airspace
    for (const b of placed) if (ok && Math.abs(x - b.x) < rx + b.rx + 40 && Math.abs(y - b.y) < ry + b.ry + 70) ok = false;
    for (const b of BR) if (ok && segDist([x, y], b.a, b.b) < rx + 70) ok = false;
    if (!ok) continue;
    const o = { id: 'f' + (FILL.length < 10 ? '0' : '') + FILL.length, x: x, y: y, rx: rx, ry: ry, cliff: 22, fill: true };
    FILL.push(o); placed.push(o);
  }
  FILL.forEach((o, i) => { o.born = T.fill0 + (T.fill1 - T.fill0) * Math.pow(i / Math.max(1, FILL.length - 1), 0.8); });
  ISL.push.apply(ISL, FILL);
  FILL.forEach((o) => { ISLBY[o.id] = o; });
  /* each filler links back to its two nearest earlier islands, so the mesh grows outward */
  const FIXED = ISL.length - FILL.length, seen = {};
  FILL.forEach((o, i) => {
    const near = placed.slice(0, FIXED + i)
      .map((b) => ({ b: b, d: Math.hypot(b.x - o.x, b.y - o.y) }))
      .sort((p, q) => p.d - q.d).slice(0, 2);
    near.forEach((n, k) => {
      if (n.d > 640) return;
      const key = o.id + '|' + n.b.id; if (seen[key]) return; seen[key] = 1;
      /* span from this island's shore to the neighbour's shore, not centre to centre */
      const f1 = Math.min(0.45, (o.rx * 0.88) / n.d), f2 = Math.max(0.55, 1 - (n.b.rx * 0.88) / n.d);
      const a = [o.x + (n.b.x - o.x) * f1, o.y + (n.b.y - o.y) * f1];
      const b = [o.x + (n.b.x - o.x) * f2, o.y + (n.b.y - o.y) * f2];
      BR.push({ id: 'fb' + i + '_' + k, a: a, b: b, born: o.born + 0.08 + k * 0.06, bend: (rnd(i * 9 + k) - 0.5) * 30, fill: true });
      if (k === 0) GATES.push({ id: 'gf' + i, x: a[0], y: a[1], born: o.born + 0.05, fill: true, isl: o.id });
    });
  });
})();

/* company needs a third way out of its gate, like every other router in the film */
(function companyThirdWay() {
  let best = null, bd = 1e9;
  FILL.forEach((o) => { const d = Math.hypot(o.x - 300, o.y + 350); if (d < bd && d > 260) { bd = d; best = o; } });
  if (!best) return;
  const f = Math.max(0.55, 1 - (best.rx * 0.88) / bd);
  BR.push({ id: 'b7', a: [300, -350], b: [300 + (best.x - 300) * f, -350 + (best.y + 350) * f], born: best.born + 0.1, bend: 22 });
})();

/* ---------------- builders ---------------- */
const OBJS = [];   // every world element: {el, x, y, hw, hh} for off-screen culling

function buildIsland(o) {
  const rx = o.rx, ry = o.ry, cliff = o.cliff;
  const box = [-rx * 1.14, -ry * 1.2, rx * 2.28, ry * 1.2 + cliff + ry * 0.5];
  let s = '<ellipse cx="0" cy="' + (cliff * 0.45).toFixed(1) + '" rx="' + (rx * 1.1).toFixed(1) + '" ry="' + (ry * 1.18).toFixed(1) + '" fill="' + P.foam + '" opacity=".72"/>' +
    '<path d="M' + (-rx) + ' 0 A' + rx + ' ' + ry + ' 0 0 0 ' + rx + ' 0 L' + (rx * 0.93).toFixed(1) + ' ' + cliff + ' Q0 ' + (cliff + ry * 0.55).toFixed(1) + ' ' + (-rx * 0.93).toFixed(1) + ' ' + cliff + ' Z" fill="' + P.rock + '" stroke="' + P.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="' + P.sand + '" stroke="' + P.ink + '" stroke-width="5"/>' +
    '<ellipse cx="0" cy="' + (-ry * 0.04).toFixed(1) + '" rx="' + (rx * 0.9).toFixed(1) + '" ry="' + (ry * 0.84).toFixed(1) + '" fill="' + P.grass + '"/>';
  const n = o.main ? 7 : 3;
  for (let i = 0; i < n; i++) {
    const a = rnd(o.x * 0.013 + i * 2.3 + 1) * 6.283, rr = 0.3 + rnd(o.x * 0.017 + i * 5.1 + 2) * 0.5;
    const tx = Math.cos(a) * rx * rr, ty = Math.sin(a) * ry * rr * 0.78;
    s += '<path d="M' + (tx - 13).toFixed(1) + ' ' + ty.toFixed(1) + ' q6.5 -15 13 0 q6.5 -15 13 0" fill="none" stroke="' + P.grass2 + '" stroke-width="5" stroke-linecap="round"/>';
  }
  s += '<ellipse data-part="hl" cx="0" cy="0" rx="' + (rx + 8) + '" ry="' + (ry + 8) + '" fill="' + P.yellow + '" opacity="0"/>';
  if (o.main) {   // the island's boundary fence: posts round the shore and a rail between them
    s += '<g data-part="fence"><ellipse data-part="rail" cx="0" cy="0" rx="' + (rx + 17) + '" ry="' + (ry + 17) +
      '" fill="none" stroke="#b9a488" stroke-width="8" stroke-dasharray="34 20" stroke-linecap="round"/>';
    const np = Math.round(rx / 22);
    for (let i = 0; i < np; i++) {
      const a = (i + 0.5) / np * 6.283, px = Math.cos(a) * (rx + 17), py = Math.sin(a) * (ry + 17);
      s += '<path data-part="post" d="M' + px.toFixed(1) + ' ' + (py - 15).toFixed(1) + 'V' + (py + 13).toFixed(1) +
        '" stroke="#b9a488" stroke-width="8" stroke-linecap="round"/>';
    }
    s += '</g>';
  }
  const el = wsvg(LAY.isl, box, s, 1);
  const ob = { o: o, el: el, x: o.x, y: o.y, hw: rx * 1.14, hh: ry * 1.2 + cliff + ry * 0.5, hl: el.querySelector('[data-part="hl"]'),
    fence: el.querySelector('[data-part="fence"]') };
  OBJS.push(ob);
  return ob;
}

function curve(a, b, bend, n) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend, pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u;
    pts.push([v * v * a[0] + 2 * v * u * cx + u * u * b[0], v * v * a[1] + 2 * v * u * cy + u * u * b[1]]);
  }
  return pts;
}
function polyD(pts, k) {
  let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
  for (let i = 1; i < k; i++) d += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
  return d;
}
function plankD(pts, k) {
  let d = '';
  for (let i = 1; i < k - 1; i++) {
    const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
    const dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * 10, ny = (dx / L) * 10;
    d += 'M' + (p[0] - nx).toFixed(1) + ' ' + (p[1] - ny).toFixed(1) + 'L' + (p[0] + nx).toFixed(1) + ' ' + (p[1] + ny).toFixed(1);
  }
  return d;
}

function buildBridge(b) {
  b.pts = curve(b.a, b.b, b.bend || 0, 22);
  b.pts0 = b.pts;   // nominal shape, used for anything that walks along the bridge
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of b.pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  const pad = 30, box = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
  const sw = b.fill ? 20 : 30, dw = b.fill ? 13 : 21;
  /* the invisible pad rect keeps the group's box as wide as the bridge, so a near-vertical
     deck never registers as a zero-width sliver in the frame audit */
  let s = '<g data-part="g"><rect x="' + (x0 - pad) + '" y="' + (y0 - pad) + '" width="' + (x1 - x0 + 2 * pad) + '" height="' + (y1 - y0 + 2 * pad) + '" fill="none"/>' +
    '<path data-part="sh" fill="none" stroke="rgba(59,42,94,.15)" stroke-width="' + (sw + 4) + '" stroke-linecap="round" transform="translate(0,11)"/>' +
    '<path data-part="ol" fill="none" stroke="' + P.ink + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path data-part="dk" fill="none" stroke="' + P.wood + '" stroke-width="' + dw + '" stroke-linecap="round" stroke-linejoin="round"/>' +
    (b.main ? '<path data-part="pl" fill="none" stroke="' + P.wood2 + '" stroke-width="' + dw + '" stroke-linecap="butt"/>' : '') +
    '<path data-part="hl" fill="none" stroke="' + P.yellow + '" stroke-width="' + dw + '" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>' +
    '</g>';
  const el = wsvg(LAY.brg, box, s, 1);
  b.el = el; b.sh = el.querySelector('[data-part="sh"]'); b.ol = el.querySelector('[data-part="ol"]');
  b.dk = el.querySelector('[data-part="dk"]'); b.pl = el.querySelector('[data-part="pl"]'); b.hl = el.querySelector('[data-part="hl"]');
  b.cx = (x0 + x1) / 2; b.cy = (y0 + y1) / 2; b.hw = (x1 - x0) / 2 + pad; b.hh = (y1 - y0) / 2 + pad;
  OBJS.push({ o: b, el: el, x: b.cx, y: b.cy, hw: b.hw, hh: b.hh, bridge: true });
  return b;
}

const ISLOBJ = ISL.map(buildIsland);
const BROBJ = BR.map(buildBridge);

/* is a world box anywhere near the frame? (keeps fully off-screen elements out of the DOM audit and the paint) */
function onScreen(o, cam) {
  const s = cam.s, x = AX + (o.x - cam.cx) * s, y = AY + (o.y - cam.cy) * s;
  return !(x + o.hw * s < -10 || x - o.hw * s > 1090 || y + o.hh * s < -10 || y - o.hh * s > 1930);
}
