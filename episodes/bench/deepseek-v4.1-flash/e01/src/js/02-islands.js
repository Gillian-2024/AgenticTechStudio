/* ---------- islands, bridges, gates ---------- */
const ISL = {
  home: { id: 'home', x: 540, y: 0, w: 430, h: 120, seed: 1, scale: 1 },
  school: { id: 'school', x: -80, y: 0, w: 390, h: 98, seed: 2, scale: 1 },
  company: { id: 'company', x: 1170, y: 0, w: 390, h: 98, seed: 3, scale: 1 },
};
const ISL_LIST = [ISL.school, ISL.home, ISL.company];
const FAR = [];
[[-120, .62, [-180, 60, 300, 540, 780, 1020, 1260, 1500]], [-330, .5, [-120, 140, 400, 660, 920, 1180, 1440]], [-560, .4, [-60, 220, 500, 780, 1060, 1340, 1560]], [-820, .32, [40, 340, 640, 940, 1240, 1520]], [150, .46, [-100, 180, 460, 740, 1020, 1300]]]
  .forEach(([y, sc, xs], r) => xs.forEach((x, c) => FAR.push({ id: 'f' + r + '-' + c, x: x + (hash(r * 13 + c) - .5) * 60, y, w: 210, h: 58, seed: r * 9 + c + 10, scale: sc, row: r })));

function islandSVG(id, o) {
  const w = o.w, h = o.h, k = C.ink, s = o.seed;
  let g = '';
  g += '<ellipse cx="0" cy="12" rx="' + (w / 2 + 6) + '" ry="20" fill="#86b3aa" opacity=".5"/>';
  g += '<ellipse cx="0" cy="2" rx="' + (w / 2 + 16) + '" ry="11" fill="#e8f2ee" opacity=".85"/>';
  g += '<path d="M' + (-w / 2) + ' 0 C' + (-w / 2) + ' ' + (-h * .5) + ',' + (-w * .35) + ' ' + (-h * .98) + ',0 ' + (-h * .98) +
    ' C' + (w * .35) + ' ' + (-h * .98) + ',' + (w / 2) + ' ' + (-h * .5) + ',' + (w / 2) + ' 0 Z" fill="#e7d3a3" stroke="' + k + '" stroke-width="6"/>';
  g += '<path data-part="grass" d="M' + (-w / 2 + 10) + ' -4 C' + (-w * .30) + ' ' + (-h * .90) + ',' + (-w * .17) + ' ' + (-h * .94) + ',0 ' + (-h * .94) +
    ' C' + (w * .17) + ' ' + (-h * .94) + ',' + (w * .30) + ' ' + (-h * .90) + ',' + (w / 2 - 10) + ' -4 Z" fill="#a9c88f" stroke="' + k + '" stroke-width="2.5" opacity=".95"/>';
  g += '<path d="M' + (-w * .30) + ' -14 Q0 ' + (-h * .54) + ' ' + (w * .34) + ' -12" stroke="#efd9a8" stroke-width="17" fill="none" opacity=".9"/>';
  const tree = (x, y, sc) => '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')"><path d="M0 0 v-26" stroke="#7a5a3a" stroke-width="7" stroke-linecap="round"/><path d="M0 -18 l-22 4 l22 -40 l22 40 l-22 -4Z" fill="#7fa56a" stroke="' + k + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 -36 l-15 3 l15 -30 l15 30 l-15 -3Z" fill="#93b87c" stroke="' + k + '" stroke-width="3" stroke-linejoin="round"/></g>';
  g += tree(-w * .29 + (hash(s) - .5) * 30, -h * .80, .9);
  g += tree(w * .27 + (hash(s + 4) - .5) * 30, -h * .78, .78);
  g += '<circle cx="' + (-w * .38) + '" cy="' + (-h * .18) + '" r="13" fill="#8fb578" stroke="' + k + '" stroke-width="3"/>';
  g += '<circle cx="' + (w * .39) + '" cy="' + (-h * .15) + '" r="10" fill="#a9c88f" stroke="' + k + '" stroke-width="3"/>';
  if (o.detail !== false) {
    g += '<g data-part="fence" opacity=".9">';
    for (let i = 0; i < 7; i++) { const fx = -w / 2 + 26 + i * (w - 52) / 6; g += '<path data-fence d="M' + fx + ' 2 V-30 L' + (fx + 7) + ' -38 L' + (fx + 14) + ' -30 V2" fill="#d9bd88" stroke="' + k + '" stroke-width="2.6" stroke-linejoin="round"/>'; }
    g += '</g>';
  }
  return K._.root(id, 'island', [-w / 2 - 30, -h - 90, w + 60, h + 130], 1, g);
}

function mkIsland(o) {
  const d = document.createElement('div'); d.className = 'wo'; d.innerHTML = islandSVG(o.id, o);
  world.appendChild(d);
  const el = d.firstChild; const f = el.querySelector('[data-part="fence"]'); if (f) { f.querySelectorAll('[data-fence]').forEach(n => n.setAttribute('data-ink', 1)); }
  o.el = el; o.d = d; o.parts = { fence: f, grass: el.querySelector('[data-part="grass"]') };
  return o;
}
ISL_LIST.forEach(mkIsland); FAR.forEach(o => { o.detail = false; mkIsland(o); });

/* boundary ring for "岛上的事岛上自己管" */
const homeRing = document.createElement('div');
homeRing.style.cssText = 'position:absolute;width:' + (ISL.home.w + 70) + 'px;height:' + (ISL.home.h + 74) + 'px;left:0;top:0;border-radius:50%;border:7px dashed rgba(242,182,50,.95);box-shadow:0 0 0 5px rgba(255,250,240,.5);pointer-events:none;opacity:0';
world.appendChild(homeRing);

function poseIsland(o, t, st, pop) {
  const sc = (pop == null ? 1 : pop) * (o.scale || 1);
  const vis = inView(o.x, o.y, o.w / 2 + 30, o.h + 90, 30) && sc > .02;
  o.d.style.display = vis ? '' : 'none';
  if (!vis) return;
  K._.place(o.el, { x: o.x, y: o.y, scale: sc, opacity: 1 });
  const line = st === 'focus' ? C.yellow : st === 'gray' ? C.gray : C.ink;
  if (o.parts.fence) o.parts.fence.querySelectorAll('[data-fence]').forEach(n => { n.setAttribute('stroke', line); n.setAttribute('fill', st === 'gray' ? C.graySoft : st === 'focus' ? C.yellowSoft : '#d9bd88'); });
  if (o.parts.grass) o.parts.grass.setAttribute('fill', st === 'gray' ? C.graySoft : '#a9c88f');
  o.el.style.zIndex = String(100 + Math.round(o.y));
}

/* ---------- bridges ---------- */
const BRIDGES = [
  { id: 'bA', x1: 120, x2: 330, y: -6, rise: 44, seed: 1, main: true },
  { id: 'bB', x1: 754, x2: 972, y: -6, rise: 44, seed: 2, main: true },
];
function bridgeMarkup(o) {
  return '<svg id="' + o.id + '" data-kit="bridge" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0">' +
    '<path data-part="glow" fill="none" stroke="rgba(242,182,50,.0)" stroke-width="58" stroke-linecap="round"/>' +
    '<path data-part="edge" fill="none" stroke="' + C.sandDark + '" stroke-width="38" stroke-linecap="round"/>' +
    '<path data-part="deck" fill="none" stroke="' + C.sand + '" stroke-width="26" stroke-linecap="round"/>' +
    '<path data-part="rail" fill="none" stroke="' + C.ink + '" stroke-width="4.5" stroke-linecap="round"/>' +
    '<g data-part="posts"></g></svg>';
}
BRIDGES.forEach(b => {
  const d = document.createElement('div'); d.className = 'wo'; d.innerHTML = bridgeMarkup(b); world.appendChild(d);
  b.d = d; b.el = d.firstChild; b.parts = { glow: b.el.querySelector('[data-part="glow"]'), edge: b.el.querySelector('[data-part="edge"]'), deck: b.el.querySelector('[data-part="deck"]'), rail: b.el.querySelector('[data-part="rail"]') };
  b.el.style.zIndex = '90';
});
function bridgePaths(b, t, grow, op) {
  const rise = b.rise * grow, mid = (b.x1 + b.x2) / 2, wy = b.y - rise - 5 * Math.sin(t * 2.1 + b.seed);
  const d = 'M' + b.x1 + ' ' + b.y + ' Q' + mid + ' ' + wy + ' ' + b.x2 + ' ' + b.y;
  const dRail = 'M' + b.x1 + ' ' + (b.y - 16) + ' Q' + mid + ' ' + (wy - 26) + ' ' + b.x2 + ' ' + (b.y - 16);
  b.parts.edge.setAttribute('d', d); b.parts.deck.setAttribute('d', d); b.parts.rail.setAttribute('d', dRail); b.parts.glow.setAttribute('d', d);
  const st = b.state || 'normal';
  b.parts.glow.setAttribute('stroke', st === 'focus' ? 'rgba(242,182,50,.45)' : 'rgba(242,182,50,0)');
  b.parts.edge.setAttribute('stroke', st === 'focus' ? '#f2b632' : st === 'gray' ? C.grayLine : C.sandDark);
  b.parts.deck.setAttribute('stroke', st === 'focus' ? '#ffd76a' : st === 'gray' ? C.graySoft : C.sand);
  b.el.style.opacity = op.toFixed(3); b.el.style.display = op < .01 ? 'none' : '';
  let posts = '';
  if (grow > .9) for (let i = 1; i < 5; i++) {
    const k = i / 5, x = lerp(b.x1, b.x2, k), y = (1 - k) * (1 - k) * b.y + 2 * (1 - k) * k * wy + k * k * b.y;
    posts += '<path d="M' + x + ' ' + y + ' V' + (y - 24) + '" stroke="' + C.ink + '" stroke-width="4"/>';
  }
  const pg = b.el.querySelector('[data-part="posts"]'); if (pg) pg.innerHTML = posts;
}

/* ---------- gates ---------- */
const GATES = [];
function mkGate(id, x, y, sc, opts) {
  const d = document.createElement('div'); d.className = 'wo';
  d.innerHTML = K.gate.svg(id, { scale: sc, sign: opts.sign !== false, guard: opts.guard !== false });
  world.appendChild(d);
  const g = { id, x, y, sc, el: d.firstChild, d, sign: opts.sign !== false, guard: opts.guard !== false, swing: 0, state: null, signLines: null };
  d.firstChild.style.zIndex = String(200 + Math.round(y));
  GATES.push(g); return g;
}
const gA = mkGate('gA', 342, 0, .9, {});
const gB = mkGate('gB', 978, 0, .9, {});
const gC = mkGate('gC', 470, -6, .55, { sign: false, guard: false });
const gD = mkGate('gD', 840, -14, .55, { sign: false, guard: false });
const FAR_GATES = [];
[FAR[1], FAR[5], FAR[8], FAR[12], FAR[15]].forEach((f, i) => { const g = mkGate('fg' + i, f.x + 30, f.y - 4, .34 * (f.scale / .55), { sign: false, guard: false }); g.far = true; FAR_GATES.push(g); });

/* foreground boardwalk for the relay shot */
const ROUTE = { from: [80, 150], to: [1150, 150], bend: -62 };
const routeD = document.createElement('div'); routeD.className = 'wo'; routeD.innerHTML = K.road.svg('route', { width: 30 }); world.appendChild(routeD);
const routeEl = routeD.firstChild; routeEl.style.zIndex = '380';
const RG = { c: K.road.at(ROUTE, .33), d: K.road.at(ROUTE, .74) };
gC.x = RG.c.x; gC.y = RG.c.y; gD.x = RG.d.x; gD.y = RG.d.y;

/* ---------- label safety ---------- */
function signSafe(x, y, sc, w, h) { return inSafe(boxOnScreen(x, y, w * sc, h * sc, 0), -6); }
