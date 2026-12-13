/* Props on the islands: castles, gates (routers), roads, flags, the 「你家」 sign and the gate arrows. */
const GS = 0.7;   // gate scale in world px

/* ---- world text registry: text is only painted while it sits inside the platform safe box ---- */
const TEXTS = [];
function regText(el, wx, wy, hw, hh, box) { TEXTS.push({ el: el, wx: wx, wy: wy, hw: hw, hh: hh, box: box || el }); }
const CARD_BANDS = [[T.labRouter, S(11).end], [T.cardNet, S(15).end], [T.recapCard, S(22).end]];
function renderTexts(cam, t) {
  const s = cam.s;
  for (const T of TEXTS) {
    const x = AX + (T.wx - cam.cx) * s, y = AY + (T.wy - cam.cy) * s, hw = T.hw * s, hh = T.hh * s;
    let ok = x - hw >= SAFE.x0 && x + hw <= SAFE.x1 && y - hh >= SAFE.y0 && y + hh <= SAFE.y1;
    if (ok && y + hh > 1326) ok = false;                                   // never under the subtitle pill
    if (ok) for (const b of CARD_BANDS) if (t >= b[0] - 0.3 && t <= b[1] && y - hh < 446 && y + hh > 256) ok = false;
    T.box.style.opacity = ok ? '' : '0';
  }
}

/* ---- castles ---- */
const CASTLES = [
  { id: 'ch1', kind: 'home', x: -190, y: 366, s: 0.8, label: '手机', born: T.homeCastles[0] },
  { id: 'ch2', kind: 'home', x: 30, y: 380, s: 0.8, label: '电脑', born: T.homeCastles[1] },
  { id: 'ch3', kind: 'home', x: 250, y: 366, s: 0.8, label: '电视', born: T.homeCastles[2] },
  { id: 'cs1', kind: 'home', x: -610, y: -368, s: 0.6, born: T.schoolIn + 0.2, noplate: true },
  { id: 'cs2', kind: 'home', x: -470, y: -350, s: 0.6, born: T.schoolIn + 0.3, noplate: true },
  { id: 'cc1', kind: 'home', x: 520, y: -338, s: 0.6, born: T.companyIn + 0.2, noplate: true },
  { id: 'cc2', kind: 'home', x: 660, y: -352, s: 0.6, born: T.companyIn + 0.3, noplate: true },
  { id: 'cn1', kind: 'home', x: -290, y: -785, s: 0.45, born: T.isl.n1 + 0.25, noplate: true },
  { id: 'cn2', kind: 'home', x: 320, y: -1050, s: 0.45, born: T.isl.n2 + 0.25, noplate: true },
  { id: 'cn3', kind: 'home', x: -220, y: -1280, s: 0.45, born: T.isl.n3 + 0.25, noplate: true },
  { id: 'csite', kind: 'site', x: -60, y: -1560, s: 0.55, flag: '网站', born: T.isl.site + 0.25 },
];
CASTLES.forEach((c) => {
  LAY.cas.insertAdjacentHTML('beforeend', K.castle.svg(c.id, { kind: c.kind, scale: c.s }));
  c.el = $(c.id);
  if (c.noplate) K._.show(c.el.querySelector('[data-part="plate"]'), false);
  if (c.kind === 'home' && !c.noplate) regText(c.el.querySelector('[data-part="plateText"]'), c.x, c.y - 88 * c.s, 46 * c.s, 20 * c.s, c.el.querySelector('[data-part="plate"]'));
  if (c.kind === 'site') c.pole = Array.from(c.el.querySelectorAll('rect')).filter((n) => n.getAttribute('width') === '6')[0];
  if (c.kind === 'site') regText(c.el.querySelector('[data-part="flagText"]'), c.x + 68 * c.s, c.y - 380 * c.s, 60 * c.s, 18 * c.s, c.el.querySelector('[data-part="flag"]'));
  OBJS.push({ o: c, el: c.el, x: c.x, y: c.y, hw: 150 * c.s, hh: 240 * c.s });
});

/* ---- gates ---- */
const SIGN = {
  ga: ['学校 → 左桥', '公司 → 右桥', '你家 → 岛内'],
  gc: ['你家 → 下桥', '北岛 → 上桥', '学校 → 岛内'],
  gd: ['你家 → 下桥', '东岛 → 上桥', '公司 → 岛内'],
  gn1: ['学校 → 下桥', '网站 → 上桥', '本岛 → 岛内'],
  gn2: ['北岛 → 下桥', '网站 → 上桥', '本岛 → 岛内'],
  gn3: ['网站 → 上桥', '南岛 → 下桥', '本岛 → 岛内'],
};
GATES.forEach((g) => {
  const opts = { scale: GS, sign: !g.fill, guard: !g.fill };
  LAY.gate.insertAdjacentHTML('beforeend', K.gate.svg(g.id, opts));
  g.el = $(g.id);
  g.lines = SIGN[g.id] || [];
  g.knob = g.el.querySelector('[data-part="leaf"] circle');
  if (!g.fill) {
    g.board = g.el.querySelector('[data-part="board"]');
    if (g.board) regText(g.el.querySelector('[data-part="boardText"]'), g.x + 178 * GS, g.y - 160 * GS, 76 * GS, 46 * GS, g.el.querySelector('[data-part="post"]'));
  }
  OBJS.push({ o: g, el: g.el, x: g.x + 20 * GS, y: g.y - 140 * GS, hw: 250 * GS, hh: 170 * GS });
});

/* ---- arrows on the gates: they swing round to point at the next bridge ---- */
function arrowInner() {
  return '<path d="M-48 -13 H6 V-30 L50 0 L6 30 V13 H-48 Z" fill="' + P.yellow + '" stroke="' + P.ink + '" stroke-width="5" stroke-linejoin="round"/>';
}
const ARROWS = [
  { g: 'ga', to: 'b1', from: null, t0: T.gateOpen, turn: T.gateOpen + 0.1, t1: S(13).start },
  { g: 'gc', to: 'b3', from: null, t0: T.gateOpen13, turn: T.gateOpen13 + 0.1, t1: S(14).start },
  { g: 'gn1', to: 'b4', from: 'b3', t0: T.bitIn19 - 0.3, turn: T.arrowTurn, t1: S(20).start },
  { g: 'gn2', to: 'b5', from: null, t0: T.hops[0] - 0.35, turn: T.hops[0] - 0.3, t1: S(21).start },
  { g: 'gn3', to: 'b6', from: null, t0: T.hops[1] - 0.35, turn: T.hops[1] - 0.3, t1: S(21).start },
];
const BRBY = {}; BR.forEach((b) => { BRBY[b.id] = b; });
const GATEBY = {}; GATES.forEach((g) => { GATEBY[g.id] = g; });
function bridgeAngle(id, reverse) {
  const b = BRBY[id], p = b.pts0, a = reverse ? p[p.length - 1] : p[0], z = reverse ? p[0] : p[p.length - 1];
  return Math.atan2(z[1] - a[1], z[0] - a[0]) * 180 / Math.PI;
}
ARROWS.forEach((A) => {
  const g = GATEBY[A.g];
  A.el = wsvg(LAY.gate, [-70, -45, 140, 90], arrowInner(), 1.25);
  A.x = g.x; A.y = g.y - 380 * GS;
  A.a0 = A.from ? bridgeAngle(A.from, true) : bridgeAngle(A.to, false) + 180;
  A.a1 = bridgeAngle(A.to, false);
  OBJS.push({ o: A, el: A.el, x: A.x, y: A.y, hw: 70, hh: 50 });
});

/* ---- roads on the islands: from each gate to the shores and castles it serves ---- */
const ROADS = [
  ['home', [[0, 185], [-190, 366]], [[0, 185], [30, 380]], [[0, 185], [250, 366]]],
  ['school', [[-290, -380], [-470, -350]], [[-290, -380], [-610, -368]]],
  ['company', [[300, -350], [520, -338]], [[300, -350], [660, -352]]],
  ['n1', [[-190, -800], [-190, -728]], [[-190, -800], [-110, -848]], [[-190, -800], [-280, -784]]],
  ['n2', [[230, -1040], [130, -980]], [[230, -1040], [140, -1090]], [[230, -1040], [310, -1048]]],
  ['n3', [[-110, -1356], [-110, -1224]], [[-110, -1356], [-212, -1280]], [[-110, -1356], [-50, -1330]]],
  ['site', [[-60, -1515], [-60, -1555]]],
];
const ROADEL = [];
ROADS.forEach((r) => {
  const o = ISLBY[r[0]], born = o.born < 0 ? T.gatesPop + 0.2 : o.born + 0.3;
  r.slice(1).forEach((seg) => {
    const a = seg[0], b = seg[1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const d = 'M' + a[0] + ' ' + a[1] + ' Q' + mx + ' ' + (my + 26) + ' ' + b[0] + ' ' + b[1];
    const el = wsvg(LAY.road, [Math.min(a[0], b[0]) - 20, Math.min(a[1], b[1]) - 20,
      Math.abs(a[0] - b[0]) + 40, Math.abs(a[1] - b[1]) + 60], '<path d="' + d + '" fill="none" stroke="#f0dcb4" stroke-width="13" stroke-linecap="round"/>', 1);
    ROADEL.push({ el: el, born: born, x: mx, y: my, hw: Math.abs(a[0] - b[0]) / 2 + 20, hh: Math.abs(a[1] - b[1]) / 2 + 30 });
  });
});

/* ---- flags and the 「你家」 sign ---- */
function flagInner(icon) {
  return '<rect x="-5" y="-150" width="10" height="150" fill="' + C.warm + '" stroke="' + P.ink + '" stroke-width="4"/>' +
    '<path d="M5 -146 h96 l-16 30 l16 30 h-96 Z" fill="' + P.paper + '" stroke="' + P.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<g transform="translate(48,-116)">' + icon + '</g>';
}
const ICON = {
  book: '<path d="M-22 -14 h20 a4 4 0 0 1 4 4 v24 a4 4 0 0 0 -4 -4 h-20 Z" fill="' + C.blue + '" stroke="' + P.ink + '" stroke-width="3"/>' +
    '<path d="M22 -14 h-20 a4 4 0 0 0 -4 4 v24 a4 4 0 0 1 4 -4 h20 Z" fill="' + C.blueSoft + '" stroke="' + P.ink + '" stroke-width="3"/>',
  case: '<rect x="-22" y="-10" width="44" height="28" rx="5" fill="' + C.warm + '" stroke="' + P.ink + '" stroke-width="3"/>' +
    '<path d="M-9 -10 v-7 h18 v7" fill="none" stroke="' + P.ink + '" stroke-width="3"/><path d="M-22 2 h44" stroke="' + P.ink + '" stroke-width="3"/>',
};
const FLAGS = [
  { id: 'flSchool', x: -700, y: -330, icon: 'book', born: T.schoolIn + 0.12 },
  { id: 'flCompany', x: 730, y: -300, icon: 'case', born: T.companyIn + 0.12 },
];
FLAGS.forEach((f) => {
  f.el = wsvg(LAY.cas, [-12, -160, 120, 166], flagInner(ICON[f.icon]), 1);
  OBJS.push({ o: f, el: f.el, x: f.x + 50, y: f.y - 75, hw: 62, hh: 90 });
});
/* the wooden 「你家」 board at the head of the home island */
const HOMESIGN = { x: -330, y: 250, born: T.homeSign };
HOMESIGN.el = wsvg(LAY.cas, [-70, -130, 140, 136],
  '<rect x="-6" y="-96" width="12" height="96" fill="' + C.warm + '" stroke="' + P.ink + '" stroke-width="4"/>' +
  '<rect x="-62" y="-128" width="124" height="58" rx="9" fill="' + C.warm2 + '" stroke="' + P.ink + '" stroke-width="5"/>' +
  '<text data-part="t" x="0" y="-88" text-anchor="middle" font-size="36" fill="' + P.ink + '" style="font-family:inherit;font-weight:900">你家</text>', 1);
regText(HOMESIGN.el.querySelector('[data-part="t"]'), HOMESIGN.x, HOMESIGN.y - 96, 56, 22, HOMESIGN.el);
OBJS.push({ o: HOMESIGN, el: HOMESIGN.el, x: HOMESIGN.x, y: HOMESIGN.y - 60, hw: 70, hh: 76 });
