/* ============ 02-world：王国地图（村、篱笆、门、路、旗、城堡） ============
   世界坐标：家村 H 在原点；每扇门立在自家篱笆顶边外侧；路从门连到门。
   篱笆圈切成 12 段（后 6 段在内容后面，前 6 段在前面），每段单独判断是否整块在画面内，
   不整块在画内的段直接隐藏 —— 这样特写时篱笆在画面边缘自然收住，不会出现半截出画。 */
const world = $('world');
const objs = [];
function addObj(el, x, y, hw, up, dn) { const o = { el, x, y, hw, up, dn }; objs.push(o); return o; }
function mkAt(html, x, y, cls) {
  const d = document.createElement('div'); d.className = cls || 'wo'; d.innerHTML = html;
  d.style.left = x + 'px'; d.style.top = y + 'px'; world.appendChild(d); return d;
}
const zOf = (y) => 3000 + Math.round(y);   // 返回数字（不是字符串）：村子最远 y≈-2800，基数取 3000 保证不落到地面下面
/* 收紧 svg 外框：kit 给的外框含举牌区/门卫区（本题不用），收紧后外框才不会在画面边缘被算成出画 */
function shrink(sv, box, s) {
  sv.setAttribute('viewBox', box.join(' ')); sv.setAttribute('width', box[2] * s); sv.setAttribute('height', box[3] * s);
  sv.style.left = box[0] * s + 'px'; sv.style.top = box[1] * s + 'px';
  sv.style.transformOrigin = -box[0] * s + 'px ' + -box[1] * s + 'px';
}

/* 地面：只铺满当前可见范围，纹理锚定世界坐标（缩放时点阵跟着地面走，不游动） */
const ground = document.createElement('div'); ground.id = 'ground'; world.appendChild(ground);
const mod = (a, n) => ((a % n) + n) % n;
function placeGround() {
  const m = 2 / cam.s, vx = cam.x - SCX / cam.s - m, vy = cam.y - SCY / cam.s - m;   // 只留 2px 余量：外框超出画面会被 frame_audit 记成出画
  ground.style.left = vx.toFixed(1) + 'px'; ground.style.top = vy.toFixed(1) + 'px';
  ground.style.width = (1080 / cam.s + 2 * m).toFixed(1) + 'px'; ground.style.height = (1920 / cam.s + 2 * m).toFixed(1) + 'px';
  const ox = mod(-vx, 120), oy = mod(-vy, 120);
  ground.style.backgroundSize = '120px 120px,120px 120px';
  ground.style.backgroundPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px,' + mod(ox + 60, 120).toFixed(1) + 'px ' + mod(oy + 60, 120).toFixed(1) + 'px';
}

/* ---------------- 村子清单 ---------------- */
const VIL = [
  { id: 'H', x: 0, y: 0, rx: 380, ry: 170, kind: 'home' },
  { id: 'C', x: -560, y: -480, rx: 230, ry: 105, kind: 'vil' },
  { id: 'S', x: 560, y: -480, rx: 230, ry: 105, kind: 'vil' },
  { id: 'V3', x: 0, y: -820, rx: 230, ry: 105, kind: 'vil' },
  { id: 'N1', x: -1200, y: -850, rx: 230, ry: 105, kind: 'vil' },
  { id: 'N4', x: 1150, y: -900, rx: 230, ry: 105, kind: 'vil' },
  { id: 'V6', x: 140, y: -1400, rx: 230, ry: 105, kind: 'vil' },
  { id: 'N2', x: -1250, y: -1700, rx: 230, ry: 105, kind: 'vil' },
  { id: 'N3', x: -750, y: -2050, rx: 230, ry: 105, kind: 'vil' },
  { id: 'N5', x: 1450, y: -2100, rx: 230, ry: 105, kind: 'vil' },
  { id: 'SITE', x: 800, y: -1900, rx: 330, ry: 140, kind: 'site' },
  { id: 'N6', x: -500, y: -2700, rx: 230, ry: 105, kind: 'vil' },
  { id: 'N7', x: 950, y: -2650, rx: 230, ry: 105, kind: 'vil' },
];
VIL.forEach((v, i) => { v.gx = v.x; v.gy = v.y - v.ry - 10; v.idx = i; });
const V = (id) => VIL.find((v) => v.id === id);
/* 门与门之间的路 */
const EDGES = [['H', 'C'], ['H', 'S'], ['H', 'V3'], ['C', 'N1'], ['S', 'N4'], ['V3', 'V6'], ['V3', 'N3'], ['V6', 'SITE'],
  ['N5', 'SITE'], ['N1', 'N2'], ['N2', 'N3'], ['N4', 'N5'], ['N3', 'N6'], ['N6', 'SITE'], ['N5', 'N7'], ['N7', 'SITE']];
const MAIN_EDGES = ['H-C', 'H-S', 'H-V3', 'V3-V6', 'V6-SITE'];   // 家村出门那条线（镜 20 的路线）

/* ---------------- 篱笆圈：12 段 ---------------- */
function ringPiece(rx, ry, a0, a1, step) {
  const n = Math.max(1, Math.round((Math.abs(a1 - a0) * (rx + ry)) / 2 / step));
  let s = '<g class="rg">';
  [-22, -46].forEach((dy) => {
    s += '<path class="rl" fill="none" stroke-width="7" stroke-linecap="round" d="M' + f2(rx * Math.cos(a0)) + ' ' + f2(ry * Math.sin(a0) + dy) +
      ' A' + rx + ' ' + ry + ' 0 0 1 ' + f2(rx * Math.cos(a1)) + ' ' + f2(ry * Math.sin(a1) + dy) + '"/>';
  });
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, x = rx * Math.cos(a), y = ry * Math.sin(a);
    s += '<path class="pf" stroke-width="3" stroke-linejoin="round" d="M' + f2(x - 7) + ' ' + f2(y) + ' V' + f2(y - 50) + ' L' + f2(x) + ' ' + f2(y - 62) +
      ' L' + f2(x + 7) + ' ' + f2(y - 50) + ' V' + f2(y) + ' Z"/>';
  }
  return s + '</g>';
}
function ringPieceBox(rx, ry, a0, a1) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i <= 8; i++) {
    const a = a0 + ((a1 - a0) * i) / 8, x = rx * Math.cos(a), y = ry * Math.sin(a);
    x0 = Math.min(x0, x - 18); x1 = Math.max(x1, x + 18); y0 = Math.min(y0, y - 70); y1 = Math.max(y1, y + 7);
  }
  return [x0, y0, x1 - x0, y1 - y0];
}
const NP = 12;

/* ---------------- 设备图标（挂在小城堡门上） ---------------- */
const ICON = {
  phone: '<rect x="-11" y="-20" width="22" height="38" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><circle cx="0" cy="11" r="2.5" fill="#3b2a5e"/>',
  pc: '<rect x="-20" y="-20" width="40" height="27" rx="3" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-26 14 h52 l-5 -7 h-42 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/>',
  tv: '<rect x="-22" y="-18" width="44" height="30" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-12 12 l-6 9 M12 12 l6 9" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/>',
};
/* 学校书本旗 / 公司公文包旗 */
const FLAG_SVG = {
  book: '<svg width="150" height="240" viewBox="0 0 150 240"><rect x="8" y="0" width="14" height="240" rx="5" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 l12 34 h-118 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M48 24 q18 -6 30 4 q12 -10 30 -4 v36 q-18 -6 -30 4 q-12 -10 -30 -4 Z" fill="#dbe8fb" stroke="#3d7bd9" stroke-width="4" stroke-linejoin="round"/><path d="M78 28 v36" stroke="#3d7bd9" stroke-width="4"/></svg>',
  bag: '<svg width="150" height="240" viewBox="0 0 150 240"><rect x="8" y="0" width="14" height="240" rx="5" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 l12 34 h-118 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><rect x="50" y="26" width="58" height="38" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="4"/><path d="M68 26 v-7 h22 v7" fill="none" stroke="#3b2a5e" stroke-width="4"/><path d="M50 42 h58" stroke="#3b2a5e" stroke-width="3"/></svg>',
};

/* ---------------- 逐村搭景 ---------------- */
const home = { castles: [] };
VIL.forEach((v) => {
  const step = v.rx > 300 ? 44 : 54;
  v.disc = mkAt('', v.x - v.rx, v.y - v.ry, 'wo disc');
  v.disc.style.width = 2 * v.rx + 'px'; v.disc.style.height = 2 * v.ry + 'px'; v.disc.style.zIndex = '100';
  v.discO = addObj(v.disc, v.x, v.y, v.rx, v.ry, v.ry);
  v.pieces = [];
  for (let k = 0; k < NP; k++) {
    const a0 = (k / NP) * 2 * Math.PI, a1 = ((k + 1) / NP) * 2 * Math.PI, back = Math.sin((a0 + a1) / 2) < 0;
    const box = ringPieceBox(v.rx, v.ry, a0, a1);
    const d = mkAt(K._.root('rp' + v.id + k, 'ring', box, 1, ringPiece(v.rx, v.ry, a0, a1, step)), v.x, v.y);
    d.style.zIndex = zOf(back ? v.y - v.ry : v.y + v.ry);
    v.pieces.push({ d, g: d.firstChild.firstChild, o: addObj(d, v.x + box[0] + box[2] / 2, v.y + box[1] + box[3] / 2, box[2] / 2, box[3] / 2, box[3] / 2), back });
  }
  // 门（路由器）：立在篱笆顶边外侧
  const gd = mkAt(K.gate.svg('g' + v.id, { scale: 0.8, sign: false, guard: false }), v.gx, v.gy);
  shrink(gd.firstChild, [-92, -262, 184, 274], 0.8);
  gd.style.zIndex = zOf(v.y - v.ry + 20); v.gateEl = gd.firstChild; v.gd = gd;
  v.gateO = addObj(gd, v.gx, v.gy, 80, 220, 12);
  if (v.kind === 'home') {
    [['phone', -230, 50], ['pc', 0, 40], ['tv', 230, 50]].forEach(([ic, dx, dy], i) => {
      const d = mkAt(K.castle.svg('hc' + i, { kind: 'home', scale: 0.8 }), v.x + dx, v.y + dy);
      const el = d.firstChild, pl = el.querySelector('[data-part="plate"]'); if (pl) pl.remove();
      el.querySelector('[data-part="castleBody"]').insertAdjacentHTML('beforeend', '<g transform="translate(0,-104) scale(1.25)">' + ICON[ic] + '</g>');
      d.style.zIndex = zOf(v.y + dy); const o = addObj(d, v.x + dx, v.y + dy, 112, 165, 12);
      home.castles.push({ el, x: v.x + dx, y: v.y + dy, o, ic, d });
    });
  } else if (v.kind === 'site') {
    const d = mkAt(K.castle.svg('site', { kind: 'site', scale: 0.9 }), v.x, v.y + 20);
    d.style.zIndex = zOf(v.y + 20); v.siteEl = d.firstChild; v.siteO = addObj(d, v.x, v.y + 20, 220, 400, 12);
    v.siteEl.querySelectorAll('rect[width="6"][height="104"]').forEach((r) => { r.setAttribute('x', '-6'); r.setAttribute('width', '12'); });   // 旗杆加粗，免得被算成细线
  } else {
    const d = mkAt(K.village.svg('v' + v.id, { houses: 3, fence: false, scale: 1.15 }), v.x + 40, v.y + 15);
    const g = d.firstChild.querySelector('[data-part="ground"]'); if (g) g.remove();
    shrink(d.firstChild, [-145, -130, 220, 138], 1.15);
    d.style.zIndex = zOf(v.y + 15); v.vilEl = d.firstChild; v.vilO = addObj(d, v.x, v.y + 15, 130, 150, 20);
  }
});
/* 家村木牌「你家」：立在篱笆上 */
home.sign = mkAt('<div class="plank">你家</div><div class="post"></div>', -300 - 75, -120 - 120, 'wo signw');
home.sign.style.zIndex = zOf(-100); home.signO = addObj(home.sign, -300, -120, 80, 124, 4);
/* 学校 / 公司的旗：立在各自篱笆的外侧 */
const FLAGS = [['book', 'S', 1], ['bag', 'C', -1]].map(([kind, id, dir]) => {
  const v = V(id), fx = v.x + dir * (v.rx - 40), fy = v.y - v.ry + 10;
  const d = mkAt(FLAG_SVG[kind], fx - 14, fy - 240, 'wo flag');
  d.style.zIndex = zOf(fy); addObj(d, fx + 60, fy, 90, 240, 10);
  return { d, v, kind };
});

/* ---------------- 路 ---------------- */
const ROADS = EDGES.map(([a, b], i) => {
  const A = V(a), B = V(b), main = MAIN_EDGES.indexOf(a + '-' + b) >= 0;
  const d = mkAt(K.road.svg('rd' + i, { width: main ? 34 : 26 }), 0, 0, 'wo road');
  d.style.zIndex = '150';
  return { a: A, b: B, main, road: d.firstChild, key: a + '-' + b, idx: i };
});
