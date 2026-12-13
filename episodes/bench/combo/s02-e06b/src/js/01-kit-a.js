/* 01-kit-a — S02 作坊角色与道具（上）：比特（系围裙）、蓝签盒、订单木牌、三明治盘、放大镜。
   坐标约定同 S01Kit：原点 = 落地点（底边中点），y 负向上，1 单位 = scale 1 时的 1px。 */
const { root, place, q, attr, text, show, f, num, esc, FONT, eyesMarkup, poseEyes } = K._;
const PURPLE = '#7b52d9';                                   // 本季专用：指令卡上的字 / 画面里的代码
const CODE = 'font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-weight:800';
const WOOD = '#c98f5c', WOOD_D = '#a8703f', PAPER = '#fffaf0', GRAYBOX = '#c9c6d2', FUR = '#d6a373';
const stl = (n) => K.STATE[n] || K.STATE.normal;

/* ---------- 比特：小老鼠 + 围裙（卸下 S01 的信封） ---------- */
const BIT_S = 1.5;
const BIT_BOX = [-115, -235, 195, 245];                     // viewBox：尾巴尖 → 右手 / 耳尖 → 脚下
const BIT_TAIL = 'M-52 -36 C-84 -30 -92 -66 -108 -62';      // 短尾巴，镜头推近时整只不出框
const MAG_MARKUP = '<rect x="-8" y="-56" width="16" height="56" rx="8" fill="#9a6a3a" stroke="' + INK + '" stroke-width="4"/>' +
  '<circle cx="0" cy="-104" r="48" fill="rgba(219,232,251,.45)" stroke="' + INK + '" stroke-width="8"/>' +
  '<path d="M-26 -128 q10 -14 26 -14" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>';
function bitSvg(id, o) {
  o = Object.assign({ sign: false, scale: BIT_S, body: '#c7bfd6' }, o || {});
  let s = R.svg(id, o).replace('d="M-52 -36 C-110 -26 -120 -96 -152 -84"', 'd="' + BIT_TAIL + '"')
    /* 闭眼改成微微下弯的弧线：一条直线在逐帧审计里会被当成「细线残影」 */
    .replace('d="M-29 -5 h18 M11 -5 h18"', 'd="M-29 -5 q9 5 18 0 M11 -5 q9 5 18 0"');
  const apron = '<g data-part="apron"><path d="M-52 -106 Q0 -90 52 -106 L56 -40 Q0 -16 -56 -40 Z" fill="#e8a04a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-52 -106 Q0 -124 52 -106" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
    '<rect data-part="pocket" x="-22" y="-82" width="44" height="28" rx="5" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="3"/></g>';
  const tool = '<g data-part="tool" opacity="0" transform="translate(0,-78)">' + MAG_MARKUP + '</g>';
  const arm = '<path data-part="reach" d="M0 -70 L0 -78" stroke="' + o.body + '" stroke-width="17" stroke-linecap="round" fill="none"/>';
  s = s.replace('<g data-part="head">', arm + '<g data-part="head">').replace('<circle data-part="hand"', apron + '<circle data-part="hand"').replace('</svg>', tool + '</svg>');
  return s.replace('data-rig="mouse"', 'data-rig="mouse" data-kit="bit2"');
}
function mountBit(host, id) {
  const el = mk(host, bitSvg(id, { scale: BIT_S }));
  el.setAttribute('viewBox', BIT_BOX.join(' '));
  el.setAttribute('width', BIT_BOX[2] * BIT_S); el.setAttribute('height', BIT_BOX[3] * BIT_S);
  return el;
}
/* p：MouseRig 全部姿态键（y = 离地高度）+ gy（脚底所在的世界 y）+ flip（-1 朝左） + handX/handY（手相对身体，px） */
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
  const tl = q(el, 'tool'), on = c01(num(p.tool, 0));
  show(tl, on > 0.01);
  if (on > 0.01) tl.setAttribute('transform', 'translate(' + f(hx + num(p.toolX, 0), 1) + ',' + f(-78 + hy + num(p.toolY, 0) + 60 * (1 - on), 1) + ') rotate(' + f(num(p.toolRot, 20)) + ') scale(' + f(0.5 + 0.5 * on, 3) + ')');
  return true;
}

/* ---------- 蓝签盒（变量）：灰盒身 + 蓝名签 + 窗口里的值 ---------- */
const BOX_MARKUP = '<rect data-part="bBody" x="-75" y="-120" width="150" height="120" rx="10" fill="' + GRAYBOX + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="-52" y="-112" width="104" height="38" rx="8" fill="' + C.blueSoft + '" stroke="' + C.blue + '" stroke-width="4"/>' +
  '<text data-part="bName" x="0" y="-83" text-anchor="middle" font-size="26" fill="' + C.blue + '" style="' + FONT + '">n</text>' +
  '<rect data-part="bWin" x="-42" y="-64" width="84" height="52" rx="8" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<text data-part="bVal" x="0" y="-24" text-anchor="middle" font-size="40" fill="' + INK + '" style="' + FONT + ';font-variant-numeric:tabular-nums">0</text>';
const boxEl = (id, s) => root(id, 'box', [-78, -124, 156, 128], s || 1, BOX_MARKUP);
function poseBox(el, p) {
  p = p || {}; if (!place(el, p)) return;
  text(q(el, 'bVal'), p.val == null ? '0' : p.val);
  const st = stl(p.state);
  attr(q(el, 'bWin'), 'stroke', p.state === 'bad' ? C.red : p.state === 'ok' ? C.green : INK);
  attr(q(el, 'bWin'), 'fill', p.state === 'bad' ? C.redSoft : p.state === 'ok' ? C.greenSoft : PAPER);
  attr(q(el, 'bBody'), 'stroke', st.line);
  const pop = num(p.pop, 0); attr(q(el, 'bWin'), 'transform', 'translate(0,' + f(-10 * pop, 1) + ')');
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
  const bad = num(p.bad, 0), ok = c01(num(p.ok, 0)), hint = c01(num(p.hint, 0));
  attr(q(el, 'sRect'), 'fill', bad > 0.5 ? C.redSoft : hint > 0.5 ? C.greenSoft : PAPER);
  attr(q(el, 'sRect'), 'stroke', bad > 0.5 ? C.red : hint > 0.5 || ok > 0.5 ? C.green : INK);
  attr(q(el, 'sText'), 'fill', bad > 0.5 ? C.red : INK);
  show(q(el, 'sCheck'), ok > 0.02);
  attr(q(el, 'sCheck'), 'transform', 'translate(72,-232) scale(' + f(Math.max(0.02, eback(ok)), 3) + ')');
}

/* ---------- 三明治盘 + 第四盘上方的红灯 ---------- */
const PLATE_MARKUP = '<ellipse cx="0" cy="-10" rx="52" ry="15" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<path d="M-36 -14 v-24 q36 -18 72 0 v24 Z" fill="#f0c078" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
  '<path d="M-34 -30 h68" stroke="' + C.green + '" stroke-width="6" stroke-linecap="round"/>' +
  '<path d="M-34 -22 h68" stroke="' + C.red + '" stroke-width="5" stroke-linecap="round"/>';
const plateEl = (id, s) => root(id, 'plate', [-56, -56, 112, 62], s || 1, PLATE_MARKUP);
const LAMP_MARKUP = '<g data-part="lamp"><path d="M0 0 v-40" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
  '<circle data-part="bulb" cx="0" cy="-58" r="24" fill="' + C.red + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<circle data-part="glow" cx="0" cy="-58" r="40" fill="' + C.red + '" opacity="0"/></g>';
const lampEl = (id, s) => root(id, 'lamp', [-44, -102, 88, 106], s || 1, LAMP_MARKUP);
function poseLamp(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const on = c01(num(p.on, 0));
  attr(q(el, 'glow'), 'opacity', f(0.45 * on, 3));
  attr(q(el, 'bulb'), 'fill', on > 0.3 ? C.red : C.graySoft);
}

/* ---------- 放大镜（独立元件：墙上挂钩 / recap 用） ---------- */
const magEl = (id, s) => root(id, 'mag', [-52, -156, 104, 160], s || 1, MAG_MARKUP);
