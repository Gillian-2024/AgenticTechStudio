/* 04-world — 世界层：地面道具、家村小城堡、咖啡馆村（篱笆/小屋/门卫/大门牌）、村外灰雾、岔路口五扇门。 */
const HOME_X = 540, CAFE_X = 2200, GATE_X = 2760, FAR_X = 1020, CROSS_X = 3500, OUT_X = 2860;
const castleX = (t) => lerp(HOME_X, CAFE_X, eio((t - T.move0) / (T.move1 - T.move0)));
const castleHop = (t) => { const k = (t - T.move0) / (T.move1 - T.move0); return k > 0 && k < 1 ? -52 * Math.abs(Math.sin(k * Math.PI * 5)) : 0; };

/* 地面：加一点木板纹（#floor 已在审计白名单里，不会被判出框） */
$('floor').style.backgroundImage = 'repeating-linear-gradient(90deg,rgba(160,110,62,.13) 0 5px,rgba(160,110,62,0) 5px 210px)';

/* ---------- 字幕下方的地面道具 ---------- */
const PROP_SVG = {
  grass: '<svg width="76" height="64" viewBox="0 0 76 64"><path d="M38 60 Q22 32 12 12 M38 60 Q38 28 40 6 M38 60 Q54 32 64 14" stroke="#7fae6a" stroke-width="8" fill="none" stroke-linecap="round"/></svg>',
  stone: '<svg width="96" height="56" viewBox="0 0 96 56"><ellipse cx="48" cy="34" rx="42" ry="18" fill="#c9b79a" stroke="#3b2a5e" stroke-width="4"/><ellipse cx="36" cy="28" rx="14" ry="6" fill="#fffaf0" opacity=".35"/></svg>',
  box: '<svg width="120" height="128" viewBox="0 0 120 128"><rect x="52" y="56" width="16" height="68" fill="#9a6a3a" stroke="#3b2a5e" stroke-width="4"/><rect x="14" y="14" width="92" height="56" rx="24" fill="#3d7bd9" stroke="#3b2a5e" stroke-width="5"/><rect x="32" y="34" width="56" height="11" rx="5.5" fill="#fffaf0"/></svg>',
};
const PROPS = [[150, 1322, 'grass'], [330, 1500, 'env'], [560, 1332, 'stone'], [770, 1490, 'box'], [940, 1322, 'grass'], [210, 1690, 'stone'], [620, 1730, 'env'], [880, 1670, 'grass'],
  [1500, 1322, 'grass'], [1680, 1500, 'env'], [1900, 1332, 'stone'], [2110, 1500, 'box'], [2350, 1322, 'grass'], [2600, 1490, 'stone'], [1800, 1710, 'env'], [2260, 1730, 'grass'],
  [2950, 1322, 'stone'], [3150, 1500, 'env'], [3400, 1332, 'grass'], [3650, 1490, 'stone'], [3900, 1322, 'grass'], [3300, 1710, 'stone'], [3760, 1730, 'env']];
const propEls = PROPS.map(([x, y, k], i) => {
  const d = document.createElement('div'); d.className = 'prop';
  d.innerHTML = k === 'env' ? K.envelope.svg('pe' + i, { scale: 0.95 }) : PROP_SVG[k];
  d.style.left = x + 'px'; d.style.top = y + 'px'; $('wprops').appendChild(d);
  const sh = document.createElement('div'); sh.className = 'pshadow'; sh.style.left = x + 'px'; sh.style.top = (y + (k === 'env' ? 78 : 56)) + 'px'; sh.style.width = (k === 'env' ? 130 : 96) + 'px';
  $('wprops').insertBefore(sh, d);
  if (k === 'env') K.envelope.pose(d.firstChild, { x: 0, y: 0, scale: 1, tag: '' });
  return { d, sh, x, y, k };
});

/* ---------- 远处的大城堡（网站） ---------- */
const farEl = mk('wfar', K.castle.svg('far', { kind: 'site', scale: 0.6 }));

/* ---------- 咖啡馆村 ---------- */
const fenceSvg = (id, w, fill, line) => {
  const n = Math.round(w / 40); let s = '<path d="M0 -44 H' + w + ' M0 -20 H' + w + '" stroke="' + (fill === C.yellowSoft ? C.yellow : C.sandDark) + '" stroke-width="8" stroke-linecap="round"/>';
  for (let i = 0; i <= n; i++) { const x = (w * i) / n; s += '<path d="M' + (x - 8) + ' 0 V-58 L' + x + ' -70 L' + (x + 8) + ' -58 V0 Z" fill="' + fill + '" stroke="' + line + '" stroke-width="3.5" stroke-linejoin="round"/>'; }
  return '<svg id="' + id + '" width="' + (w + 24) + '" height="82" viewBox="-12 -76 ' + (w + 24) + ' 82" style="overflow:visible;position:absolute;left:-12px;top:-76px">' + s + '</svg>';
};
const FENCE_X = 1520, FENCE_W = 1120, FENCE_SEG = 560;
const fenceEl = mk('wvillage', fenceSvg('fence', FENCE_SEG, C.sand, INK)), fenceEl2 = mk('wvillage', fenceSvg('fence2', FENCE_SEG, C.sand, INK));
const fenceHi = mk('wvillage', fenceSvg('fenceHi', FENCE_SEG, C.yellowSoft, C.yellow)), fenceHi2 = mk('wvillage', fenceSvg('fenceHi2', FENCE_SEG, C.yellowSoft, C.yellow));
const houseSvg = (id, plate) => '<svg id="' + id + '" width="200" height="250" viewBox="-100 -250 200 260" style="overflow:visible;position:absolute;left:-100px;top:-250px">' +
  '<rect x="-72" y="-142" width="144" height="142" fill="' + C.cream + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<path d="M-90 -140 L0 -228 L90 -140 Z" fill="' + C.warm + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<rect x="-24" y="-68" width="48" height="68" rx="8" fill="' + C.sandDark + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<rect x="44" y="-112" width="26" height="26" rx="5" fill="' + C.yellowSoft + '" stroke="' + INK + '" stroke-width="3.5"/>' +
  '<g data-part="hp" transform="translate(0,-176)"><rect data-part="hpr" x="-88" y="-22" width="176" height="44" rx="9" fill="' + C.blueSoft + '" stroke="' + C.blue + '" stroke-width="4"/>' +
  '<text data-part="hpt" x="0" y="9" text-anchor="middle" font-size="24" fill="' + C.blue + '" style="font-weight:900;font-variant-numeric:tabular-nums">' + plate + '</text></g></svg>';
const houseEls = [[1640, '192.168.0.12'], [1800, '192.168.0.47']].map(([x, p], i) => { const el = mk('wvillage', houseSvg('house' + i, p)); el.__x = x; return el; });
const gateEl = mk('wvillage', K.gate.svg('gate', { sign: false, guard: true, scale: 1.25 }));
shrinkKit(gateEl, [-200, -290, 285, 300], 1.25);
const bigPlate = mk('wvillage', plateSvg('bigplate', { w: 430, h: 112, fs: 58 }));
const noteEl = mk('wvillage', '<div id="note"><b></b><i></i><u></u></div>');
const drawerEl = mk('wvillage', '<svg id="drawer" width="120" height="96" viewBox="-60 -96 120 100" style="overflow:visible;position:absolute;left:-60px;top:-96px">' +
  '<rect x="-52" y="-84" width="104" height="84" rx="10" fill="' + C.warm + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<g data-part="drw"><rect x="-40" y="-70" width="80" height="30" rx="6" fill="' + C.sand + '" stroke="' + INK + '" stroke-width="4"/><rect x="-12" y="-60" width="24" height="9" rx="4.5" fill="' + INK + '"/></g>' +
  '<rect x="-40" y="-32" width="80" height="30" rx="6" fill="' + C.sand + '" stroke="' + INK + '" stroke-width="4"/><rect x="-12" y="-22" width="24" height="9" rx="4.5" fill="' + INK + '"/></svg>');

/* ---------- 岔路口：五扇门 + 五条路 ---------- */
const DOORS = [[3100, 1.15, -7], [3300, 1.35, -4], [3500, 1.45, 0], [3700, 1.35, 4], [3900, 1.15, 7]];
const doorEls = DOORS.map((d, i) => mk('wcross', K.gate.svg('door' + i, { sign: false, guard: false, scale: d[1] })));
const roadEls = DOORS.map((d, i) => mk('wprops', K.road.svg('road' + i, { width: 30 })));
doorEls.forEach((el, i) => shrinkKit(el, [-90, -300, 180, 310], DOORS[i][1]));

/* 门卫表演：递新门牌（镜 16）、摇头按牌（镜 18）、撕签换签记账（镜 19）、拍拍信封（镜 20） */
const GUARD_X = GATE_X - 150 * 1.25;
/* 把 kit 元件的 svg 外框收紧到实际绘制范围（原点位置不变），避免外框出框 */
function shrinkKit(el, box, s) { const [x0, y0, w, h] = box; el.setAttribute('viewBox', box.join(' ')); el.setAttribute('width', w * s); el.setAttribute('height', h * s); el.style.left = (x0 * s) + 'px'; el.style.top = (y0 * s) + 'px'; el.style.transformOrigin = (-x0 * s) + 'px ' + (-y0 * s) + 'px'; }
function guardPose(t) {
  const idle = K.idle(t, 7), g = { breath: idle.breath, blink: idle.blink, look: idle.look * 0.5, eyes: 'open', armRaise: 0, tagText: '', bob: 0, headTilt: 0 };
  const give = win(t, T.give0 - 0.25, T.give1 + 0.3, 0.3);
  const sh = R.local(t, T.shake, 0.75);
  if (sh != null) { const w = bump(sh); g.headTilt = 15 * Math.sin(sh * Math.PI * 6) * w; g.eyes = w > 0.25 ? 'closed' : 'open'; }
  const press = win(t, T.press - 0.18, S(19).start + 0.05, 0.25);
  const tear = win(t, T.tear - 0.18, T.swap + 0.15, 0.25);
  const pat = win(t, T.pat - 0.12, T.pat + 0.45, 0.2);
  g.armRaise = Math.max(give, press, tear, pat);
  if (give > 0.25) g.tagText = '192.168.0.31';
  if (tear > 0.25) g.tagText = t < T.swap ? '192.168.0.31' : '203.0.113.7';
  if (t >= S(18).start) g.look = -0.9;                       // 门卫在比特右边，转头看左边
  if (t >= T.note - 0.1 && t < S(20).start) { g.headTilt = 10; g.eyes = 'happy'; }
  return g;
}

/* 逐帧摆放：镜头外的元件直接隐藏 */
function renderWorld(t, c) {
  const vx = viewX(c), vy = viewY(c);
  propEls.forEach((p) => { const on = p.x - 75 >= vx[0] && p.x + 75 <= vx[1] && p.y - 20 >= vy[0] && p.y + 95 <= vy[1]; p.d.style.visibility = on ? '' : 'hidden'; p.sh.style.visibility = on ? '' : 'hidden'; });
  roadEls.forEach((el, i) => { const d = DOORS[i]; K.road.pose(el, { from: [CROSS_X, GROUND + 62], to: [d[0], GROUND - 4], bend: (i - 2) * 26, progress: 1, dash: t * 0.6, opacity: t >= S(21).start ? 1 : 0 }); });
  doorEls.forEach((el, i) => { const d = DOORS[i]; K.gate.pose(el, { x: d[0], y: GROUND, scale: 1, rot: d[2], opacity: t >= S(21).start ? 1 : 0, swing: 0, state: 'normal' }); });
  /* 远处大城堡：只在镜 7 出现 */
  const fo = win(t, T.farIn, S(7).end + 0.15, 0.35);
  farEl.style.display = fo > 0.01 ? '' : 'none';
  if (fo > 0.01) { K.castle.pose(farEl, { x: FAR_X, y: 1232, opacity: fo, state: 'gray', flagText: '网站', flagWave: t }); showAt(farEl, FAR_X, c, 200); K._.show(K._.q(farEl, 'flag'), safeX(FAR_X + 41, c, 40)); }
  /* 家村小城堡（镜 16 搬到咖啡馆村） */
  const cx = castleX(t), mIn = 0.5 + 0.5 * eback((t - T.morph0) / 0.45);   // 镜 3：手机变成小城堡
  K.castle.pose(castleEl, { x: cx, y: GROUND + castleHop(t), scale: t < T.morph0 + 0.5 ? mIn : 1, state: 'normal', gateOpen: 0, label: '' });
  showAt(castleEl, cx, c, 380);
  /* 咖啡馆村 */
  const vOn = vx[1] > FENCE_X - 100 && vx[0] < FENCE_X + FENCE_W + 100;
  const fg = win(t, T.fenceGlow, S(18).start + 0.2, 0.3);
  [[fenceEl, fenceHi, FENCE_X], [fenceEl2, fenceHi2, FENCE_X + FENCE_SEG]].forEach(([el, hi, fx]) => {
    const on = vOn && showIn(el, fx + FENCE_SEG / 2, FENCE_SEG / 2 + 12, c);
    el.style.display = on ? '' : 'none'; hi.style.display = on ? '' : 'none';
    el.style.transform = 'translate(' + fx + 'px,' + GROUND + 'px)'; hi.style.transform = el.style.transform; hi.style.opacity = fg.toFixed(3);
  });
  houseEls.forEach((el, i) => {
    el.style.display = vOn && showIn(el, el.__x, 105, c) ? '' : 'none';
    el.style.transform = 'translate(' + el.__x + 'px,' + GROUND + 'px) scale(' + (1 + 0.06 * bump(c01((t - T.houses - i * 0.12) / 0.4))).toFixed(3) + ')';
    const r = K._.q(el, 'hpr'), hot = t >= T.houses + i * 0.12;
    r.setAttribute('stroke', hot && t < S(18).start ? C.yellow : C.blue);
    K._.show(K._.q(el, 'hp'), safeX(el.__x, c, 120));          // 门牌文字出了安全框就收起
  });
  K.gate.pose(gateEl, { x: GATE_X, y: GROUND, state: 'normal', swing: 0, guard: guardPose(t) });
  showAt(gateEl, GATE_X, c, 100);
  /* 村口大门牌（镜 19 立起） */
  const bu = eback((t - T.bigUp) / 0.55), bOn = t >= T.bigUp - 0.02;
  platePose(bigPlate, { x: GATE_X, y: lerp(1210, 880, c01(bu)), text: '203.0.113.7', state: 'normal', opacity: bOn ? c01((t - T.bigUp) / 0.2) : 0, glow: 0.5 * win(t, T.bigUp, T.bigUp + 0.9, 0.25) });
  if (bOn) showAt(bigPlate, GATE_X, c, 60);
  /* 门卫的记账本（镜 19 记一笔） */
  const nk = c01((t - (T.note - 0.12)) / 0.22) * (1 - c01((t - S(20).start - 0.1) / 0.25));
  noteEl.style.display = nk > 0.01 && vOn ? '' : 'none';
  if (nk > 0.01) { noteEl.style.transform = 'translate(' + (GUARD_X - 96) + 'px,' + (GROUND - 250 + 20 * (1 - nk)).toFixed(1) + 'px) scale(' + (0.7 + 0.3 * nk).toFixed(3) + ')'; noteEl.style.opacity = nk.toFixed(3);
    const ln = c01((t - T.note) / 0.35); noteEl.children[1].style.width = (46 * ln).toFixed(1) + 'px'; noteEl.children[2].style.width = (52 * c01((t - T.note - 0.2) / 0.3)).toFixed(1) + 'px'; }
  drawerEl.style.display = showAt(drawerEl, GATE_X - 96, c, 80) ? '' : 'none';
  drawerEl.style.transform = 'translate(' + (GATE_X - 96) + 'px,' + GROUND + 'px)';
  const dr = K._.q(drawerEl, 'drw'), dk = c01((t - (T.give0 - 0.25)) / 0.3) * (1 - c01((t - T.give1) / 0.3));
  dr.setAttribute('transform', 'translate(0,' + (18 * dk).toFixed(1) + ')');
  /* 村外灰雾：只铺到画面右缘，避免出框 */
  const gx0 = Math.max(OUT_X, vx[0]), gw = vx[1] - gx0, g = $('wgray');
  g.hidden = !(gw > 1) || t < S(18).start - 0.3 || t >= S(21).start - 0.05;
  if (!g.hidden) { g.style.left = gx0.toFixed(1) + 'px'; g.style.top = vy[0].toFixed(1) + 'px'; g.style.width = gw.toFixed(1) + 'px'; g.style.height = (vy[1] - vy[0]).toFixed(1) + 'px'; }
}
const castleEl = mk('wcastle', K.castle.svg('castle', { kind: 'home', scale: 2.6 }));
castleEl.querySelector('[data-part="plate"]').style.display = 'none';   // 门牌只用我们自己的蓝牌
