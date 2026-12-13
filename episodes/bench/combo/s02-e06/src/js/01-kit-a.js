/* 01-kit-a — S02 作坊角色与道具（上）：比特（系围裙）、订单木牌、三明治盘、红灯、红圈、主轴齿轮。
   坐标约定同 S01Kit：原点 = 落地点（底边中点），y 负向上，1 单位 = scale 1 时的 1px。 */
const { root, place, q, attr, text, show, f, num, FONT } = K._;
const PURPLE = '#7b52d9';                                   // 本季专用：指令卡上的字 / 画面里的代码
const WOOD = '#c98f5c', WOOD_D = '#a8703f', PAPER = '#fffaf0', FUR = '#d6a373';

/* ---------- 比特：小老鼠 + 围裙 ---------- */
const BIT_S = 1.5;
const BIT_BOX = [-115, -235, 195, 245];                     // viewBox：尾巴尖 → 右手 / 耳尖 → 脚下
const BIT_TAIL = 'M-52 -36 C-84 -30 -92 -66 -108 -62';      // 短尾巴，镜头推近时整只不出框
function bitSvg(id, o) {
  o = Object.assign({ sign: false, scale: BIT_S, body: '#c7bfd6' }, o || {});
  let s = R.svg(id, o).replace('d="M-52 -36 C-110 -26 -120 -96 -152 -84"', 'd="' + BIT_TAIL + '"');
  const apron = '<g data-part="apron"><path d="M-52 -106 Q0 -90 52 -106 L56 -40 Q0 -16 -56 -40 Z" fill="#e8a04a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-52 -106 Q0 -124 52 -106" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
    '<rect data-part="pocket" x="-22" y="-82" width="44" height="28" rx="5" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="3"/></g>';
  const arm = '<path data-part="reach" d="M0 -70 L0 -78" stroke="' + o.body + '" stroke-width="17" stroke-linecap="round" fill="none"/>';
  s = s.replace('<g data-part="head">', arm + '<g data-part="head">').replace('<circle data-part="hand"', apron + '<circle data-part="hand"');
  return s.replace('data-rig="mouse"', 'data-rig="mouse" data-kit="bit2"');
}
function mountBit(host, id) {
  const el = mk(host, bitSvg(id, { scale: BIT_S }));
  el.setAttribute('viewBox', BIT_BOX.join(' '));
  el.setAttribute('width', BIT_BOX[2] * BIT_S); el.setAttribute('height', BIT_BOX[3] * BIT_S);
  return el;
}
/* p：MouseRig 全部姿态键（y = 离地高度）+ gy（脚底所在的世界 y）+ flip（-1 朝左）+ handX/handY（手相对身体，px） */
function poseBit(el, p) {
  const s = BIT_S;
  if (num(p.opacity, 1) < 0.01) { el.style.visibility = 'hidden'; return false; }
  el.style.visibility = '';
  if (p.blink > 0.6) p.blink = 0.6;          // 眼睛不全闭，避免塌成一条细线
  R.pose(el, p);
  el.style.transform = 'translate(' + f(p.x + BIT_BOX[0] * s, 1) + 'px,' + f(num(p.gy, 0) + BIT_BOX[1] * s, 1) + 'px) scaleX(' + (p.flip || 1) + ')';
  el.style.transformOrigin = f(-BIT_BOX[0] * s, 1) + 'px ' + f(-BIT_BOX[1] * s, 1) + 'px';
  const hx = num(p.handX, 0), hy = num(p.handY, 0);
  q(el, 'hand').setAttribute('transform', 'translate(' + f(hx, 1) + ',' + f(hy, 1) + ')');
  const far = Math.hypot(hx, hy) > 30;
  const arm = q(el, 'reach');
  show(arm, far);
  if (far) arm.setAttribute('d', 'M0 -70 L' + f(hx, 1) + ' ' + f(-78 + hy, 1));
  return true;
}

/* ---------- 订单木牌：「3 个」 + 绿勾 ---------- */
const SIGN_MARKUP = '<rect x="-7" y="-120" width="14" height="120" fill="' + WOOD_D + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<rect data-part="sRect" x="-78" y="-236" width="156" height="116" rx="12" fill="#f0d3a4" stroke="' + INK + '" stroke-width="5"/>' +
  '<text data-part="sText" x="0" y="-166" text-anchor="middle" font-size="44" fill="' + INK + '" style="' + FONT + '">3 个</text>' +
  '<g data-part="sCheck" opacity="0" transform="translate(72,-232)"><circle r="27" fill="' + C.green + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<path d="M-12 0 l9 11 l17 -22" stroke="' + PAPER + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
const signEl = (id, s) => root(id, 'sign', [-82, -240, 164, 244], s || 1, SIGN_MARKUP);
function poseSign(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const hi = c01(num(p.hi, 0)), ok = c01(num(p.ok, 0));
  attr(q(el, 'sRect'), 'fill', hi > 0.5 ? C.yellowSoft : ok > 0.5 ? C.greenSoft : '#f0d3a4');
  attr(q(el, 'sRect'), 'stroke', ok > 0.5 ? C.green : hi > 0.5 ? C.yellow : INK);
  attr(q(el, 'sText'), 'fill', hi > 0.5 ? '#a8703f' : INK);
  show(q(el, 'sCheck'), ok > 0.02);
  attr(q(el, 'sCheck'), 'transform', 'translate(72,-232) scale(' + f(Math.max(0.02, eback(ok)), 3) + ')');
}

/* ---------- 三明治盘（可空盘） ---------- */
const PLATE_MARKUP = '<ellipse cx="0" cy="-10" rx="52" ry="15" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<g data-part="food"><path d="M-36 -14 v-24 q36 -18 72 0 v24 Z" fill="#f0c078" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
  '<path d="M-34 -30 h68" stroke="' + C.green + '" stroke-width="6" stroke-linecap="round"/>' +
  '<path d="M-34 -22 h68" stroke="' + C.red + '" stroke-width="5" stroke-linecap="round"/></g>' +
  '<g data-part="tick" opacity="0" transform="translate(34,-52)"><circle r="20" fill="' + C.green + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<path d="M-9 0 l7 8 l13 -16" stroke="' + PAPER + '" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
const plateEl = (id, s) => root(id, 'plate', [-56, -76, 112, 82], s || 1, PLATE_MARKUP);
/* p: food(0 空盘 / 1 有三明治) / tick(0..1 绿勾) */
function posePlate(el, p) {
  p = p || {}; if (!place(el, p)) return;
  show(q(el, 'food'), num(p.food, 1) > 0.5);
  const k = c01(num(p.tick, 0));
  show(q(el, 'tick'), k > 0.02);
  attr(q(el, 'tick'), 'transform', 'translate(34,-52) scale(' + f(Math.max(0.02, eback(k)), 3) + ')');
}

/* ---------- 第四盘上方的红灯 ---------- */
const LAMP_MARKUP = '<g data-part="lamp"><path d="M0 0 v-40" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
  '<circle data-part="glow" cx="0" cy="-58" r="40" fill="' + C.red + '" opacity="0"/>' +
  '<circle data-part="bulb" cx="0" cy="-58" r="24" fill="' + C.red + '" stroke="' + INK + '" stroke-width="5"/></g>';
const lampEl = (id, s) => root(id, 'lamp', [-44, -102, 88, 106], s || 1, LAMP_MARKUP);
function poseLamp(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const on = c01(num(p.on, 0));
  attr(q(el, 'glow'), 'opacity', f(0.45 * on, 3));
  attr(q(el, 'bulb'), 'fill', on > 0.3 ? C.red : C.graySoft);
}

/* ---------- 红圈（先指再动）：椭圆描边按 progress 画出来 ---------- */
const ringEl = (id, s) => root(id, 'ring', [-100, -100, 200, 200], s || 1,
  '<ellipse data-part="ringPath" cx="0" cy="0" rx="80" ry="60" fill="none" stroke="' + C.red + '" stroke-width="9" stroke-linecap="round"/>');
function poseRing(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const pr = c01(num(p.progress, 0)), rx = num(p.rx, 80), ry = num(p.ry, 60), sw = num(p.sw, 9);
  const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))) + 4;   // 椭圆周长近似
  const e = q(el, 'ringPath');
  attr(e, 'rx', f(rx, 1)); attr(e, 'ry', f(ry, 1)); attr(e, 'stroke-width', f(sw, 1));
  attr(e, 'stroke-dasharray', f(len, 1) + ' ' + f(len, 1));
  attr(e, 'stroke-dashoffset', f(len * (1 - pr), 1));
  attr(e, 'transform', 'rotate(' + f(num(p.rot, -100)) + ')');
}

/* ---------- 主轴齿轮（环境动效：一直慢慢转） ---------- */
const gearEl = (id, s) => root(id, 'gear', [-62, -62, 124, 124], s || 1, (() => {
  let d = '';
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), sn = Math.sin(a); d += 'M' + f(46 * c, 1) + ' ' + f(46 * sn, 1) + ' L' + f(58 * c, 1) + ' ' + f(58 * sn, 1) + ' '; }
  return '<circle cx="0" cy="0" r="46" fill="#b9b3c4" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="' + d + '" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/>' +
    '<circle cx="0" cy="0" r="16" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="5"/>';
})());
