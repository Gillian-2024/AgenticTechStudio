/* props A: card, rack, box, shelf, frog, deck. Every prop is an SVG with a 1x1 box (overflow visible) placed by transform,
 * so nothing but its text is ever audited for going off-frame. Origins sit at the foot of the object unless noted. */
function svgWrap(id, inner) { return '<svg id="' + id + '" class="z" width="1" height="1">' + inner + '</svg>'; }
function setT(el, x, y, rot, sc) { el.style.transform = 'translate(' + f1(x) + 'px,' + f1(y) + 'px) rotate(' + f2(rot || 0) + 'deg) scale(' + f2(sc == null ? 1 : sc) + ')'; }
function setOp(el, op) { const o = num(op, 1); if (o < 0.01) { el.style.display = 'none'; return false; } el.style.display = ''; el.style.opacity = o < 1 ? f2(o) : ''; return true; }
function qp(el, n) { return el.__q || (el.__q = {}), el.__q[n] || (el.__q[n] = el.querySelector('[data-part="' + n + '"]')); }
const TXL = (t, x, y, s, fill) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="900" fill="' + (fill || C.ink) + '" style="font-family:inherit">' + t + '</text>';   // left-anchored
const TX = (t, x, y, s, w, fill) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + s + '" font-weight="900" fill="' + (fill || C.ink) + '" style="font-family:inherit">' + t + '</text>';

/* ---------- card (HTML div: needs real text). Origin = card centre ---------- */
const ICON = {
  doll: '<svg class="ic" viewBox="-20 -26 40 52"><path d="M-16 0 C-16 16 -8 22 0 22 C8 22 16 16 16 0 C16 -10 9 -12 9 -18 C9 -24 4 -26 0 -26 C-4 -26 -9 -24 -9 -18 C-9 -12 -16 -10 -16 0Z" fill="#e8a56a" stroke="#3b2a5e" stroke-width="3"/><circle cx="-5" cy="-15" r="2.2" fill="#3b2a5e"/><circle cx="5" cy="-15" r="2.2" fill="#3b2a5e"/><path d="M-16 4 h32" stroke="#3b2a5e" stroke-width="2.5"/></svg>',
  dog: '<svg class="ic" viewBox="-24 -26 48 52"><path d="M-18 -18 Q-24 -8 -18 0 M18 -18 Q24 -8 18 0" fill="#c98a5a" stroke="#3b2a5e" stroke-width="3" stroke-linejoin="round"/><rect x="-16" y="-18" width="32" height="34" rx="10" fill="#fbf3e4" stroke="#3b2a5e" stroke-width="3"/><circle cx="-6" cy="-8" r="2.4" fill="#3b2a5e"/><circle cx="6" cy="-8" r="2.4" fill="#3b2a5e"/><rect x="-9" y="2" width="18" height="9" rx="3" fill="#2f6fd6" stroke="#3b2a5e" stroke-width="2"/></svg>',
};
function cardHtml(id, txt, icon) { return '<div class="card" id="' + id + '"><span>' + txt + '</span>' + (icon ? ICON[icon] : '') + '</div>'; }
/* p: x,y(centre) rot sc op st('idle'|'cur'|'dim') flip(-1..1, vertical flip about the centre) */
function cardPose(el, p) {
  if (!setOp(el, p.op)) return;
  const fl = num(p.flip, 1), sy = Math.abs(fl) < 0.1 ? 0.1 : Math.abs(fl);   // edge-on for a frame or two, never a hairline
  el.style.transform = 'translate(' + f1(p.x - CARD_W / 2) + 'px,' + f1(p.y - CARD_H / 2) + 'px) rotate(' + f2(p.rot || 0) + 'deg) scale(' + f2(p.sc == null ? 1 : p.sc) + ',' + f2(sy) + ')';
  const st = p.st || 'idle', cls = 'card' + (st === 'idle' ? '' : ' ' + st);
  if (el.className !== cls) el.className = cls;
  const txo = f2(c01(num(p.txo, 1)));
  for (const ch of el.children) ch.style.opacity = txo;   // the card itself stays: the stack shows only its edges
}

/* ---------- rack (卡片夹): origin = base centre; nine slots, rails between the cards ---------- */
function rackHtml() {
  let rails = '';
  for (let i = 0; i <= 8; i++) rails += '<rect x="-214" y="' + (-(46 + SLOT_DY * i) - 49) + '" width="428" height="9" rx="4" fill="#c99e66" stroke="' + C.ink + '" stroke-width="3"/>';
  return svgWrap('rack',
    '<rect x="-230" y="-924" width="460" height="924" rx="18" fill="#d9a86c" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="-208" y="-902" width="416" height="880" rx="12" fill="#f0d2a4"/>' + rails +
    '<rect x="-74" y="-952" width="148" height="46" rx="12" fill="#cfd4dc" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-26" y="-938" width="52" height="16" rx="7" fill="#9aa1ad"/>' +
    '<rect x="-262" y="-20" width="524" height="40" rx="10" fill="#a06c3c" stroke="' + C.ink + '" stroke-width="5"/>');
}

/* ---------- box (变量): grey body, blue name tag, a slot window with the value card. Origin = base centre ---------- */
function boxHtml(id, tag) {
  return svgWrap(id,
    '<rect x="-95" y="-160" width="190" height="160" rx="14" fill="#c6bfce" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-85" y="-150" width="170" height="10" rx="5" fill="#a8a1b3" opacity=".55"/>' +
    '<rect x="-62" y="-84" width="124" height="76" rx="10" fill="#6f6880" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<g data-part="val"><rect x="-40" y="-77" width="80" height="62" rx="10" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>' + TX('3', 0, -32, 40) + '</g>' +
    '<g data-part="lid"><rect x="-103" y="-172" width="206" height="24" rx="8" fill="#a8a1b3" stroke="' + C.ink + '" stroke-width="5"/></g>' +
    '<rect data-part="tagGlow" x="-55" y="-143" width="110" height="54" rx="14" fill="none" stroke="' + C.gold + '" stroke-width="8" opacity="0"/>' +
    '<rect data-part="tag" x="-48" y="-136" width="96" height="40" rx="8" fill="' + C.blue + '" stroke="' + C.ink + '" stroke-width="4"/>' + TX(tag, 0, -106, 30, C.paper));
}
/* p: x,y sc op lid(0..1) val(0..1 值卡浮出) glow(0..1 名签描金) */
function boxPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const lid = c01(num(p.lid, 0)), v = c01(num(p.val, 0));
  qp(el, 'lid').setAttribute('transform', 'translate(-103,-160) rotate(' + f2(-38 * lid) + ') translate(103,160)');
  qp(el, 'val').setAttribute('transform', 'translate(0,' + f1(26 * (1 - v)) + ')');
  qp(el, 'val').setAttribute('opacity', v > 0.02 ? f2(Math.min(1, v * 1.6)) : 0);
  qp(el, 'tagGlow').setAttribute('opacity', c01(num(p.glow, 0)) > 0.02 ? f2(c01(num(p.glow, 0))) : 0);
}

/* ---------- shelf (货架): three tiers, origin = base centre. The hero box stands on the middle plank ---------- */
const SHELF_MID = GROUND - 486;                          // world y of the middle plank's top
function shelfHtml() {
  const jar = (x, y, c) => '<rect x="' + (x - 34) + '" y="' + (y - 96) + '" width="68" height="96" rx="14" fill="#f7ead0" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<rect x="' + (x - 28) + '" y="' + (y - 58) + '" width="56" height="50" rx="8" fill="' + c + '"/><rect x="' + (x - 38) + '" y="' + (y - 112) + '" width="76" height="20" rx="7" fill="#8a6a48" stroke="' + C.ink + '" stroke-width="4"/>';
  return svgWrap('shelf',
    '<rect x="-250" y="-700" width="500" height="700" rx="16" fill="#e3bd8c" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="-230" y="-680" width="460" height="660" rx="10" fill="#f6e2c0"/>' +
    jar(-150, -700, '#c98a4b') + jar(-70, -700, '#d9a86c') +
    '<rect x="60" y="-790" width="120" height="90" rx="12" fill="#b9b3c4" stroke="' + C.ink + '" stroke-width="4"/><rect x="86" y="-760" width="68" height="26" rx="6" fill="' + C.blue + '" stroke="' + C.ink + '" stroke-width="3"/>' +
    '<rect x="-264" y="-486" width="528" height="24" rx="8" fill="#c99e66" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-264" y="-246" width="528" height="24" rx="8" fill="#c99e66" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M-190 -246 Q-214 -360 -150 -390 Q-96 -400 -80 -340 Q-70 -290 -80 -246 Z" fill="#efe2c6" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M-176 -330 q30 -20 60 -4" fill="none" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<rect x="40" y="-380" width="170" height="134" rx="12" fill="#c99763" stroke="' + C.ink + '" stroke-width="5"/><path d="M40 -330 h170 M40 -290 h170" stroke="' + C.ink + '" stroke-width="4"/>');
}

/* ---------- frog (条件判断): two flags, green 「是」 on its right, grey 「否」 on its left. Origin = feet centre ---------- */
const FROG_STICK = 138, FROG_PIVOT = 70;
function frogHtml() {
  const arm = (side, fill, ch) => '<g data-part="arm' + side + '" transform="translate(' + (side === 'R' ? FROG_PIVOT : -FROG_PIVOT) + ',-152)">' +
    '<rect x="-7" y="-' + FROG_STICK + '" width="14" height="' + FROG_STICK + '" rx="7" fill="#8f6234" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<circle cx="0" cy="-6" r="16" fill="#6fbf73" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<g data-part="flag' + side + '" transform="translate(0,-' + FROG_STICK + ')"><rect x="-62" y="-86" width="124" height="86" rx="14" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="6"/>' + TX(ch, 0, -18, 60, '#fffaf0') + '</g></g>';
  const eye = (s) => '<g transform="translate(' + (s * 42) + ',-246)"><circle r="32" fill="#6fbf73" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<g data-part="feye' + s + '"><circle r="21" fill="#fffaf0"/><circle r="10" fill="' + C.ink + '"/></g></g>';
  return svgWrap('frog', arm('L', C.grayL, '否') + arm('R', C.green, '是') +
    '<g data-part="fbody"><ellipse cx="-50" cy="-8" rx="36" ry="13" fill="#4f8f55" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<ellipse cx="50" cy="-8" rx="36" ry="13" fill="#4f8f55" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<ellipse cx="0" cy="-92" rx="96" ry="88" fill="#6fbf73" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<ellipse cx="0" cy="-78" rx="62" ry="54" fill="#d8efd0"/>' +
    '<g data-part="fhead"><ellipse cx="0" cy="-196" rx="88" ry="60" fill="#6fbf73" stroke="' + C.ink + '" stroke-width="6"/>' + eye(-1) + eye(1) +
    '<path d="M-40 -186 Q0 -166 40 -186" stroke="' + C.ink + '" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>');
}
/* p: x,y sc op n(0..1 灰旗举起) y2(0..1 绿旗举起) t(时间，用于呼吸/眨眼/旗面飘) */
function frogPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const t = num(p.t, 0), a = lerp(168, 26, c01(num(p.n, 0))), b = lerp(168, 26, c01(num(p.y2, 0)));
  qp(el, 'armL').setAttribute('transform', 'translate(' + (-FROG_PIVOT) + ',-152) rotate(' + f2(-a) + ')');
  qp(el, 'armR').setAttribute('transform', 'translate(' + FROG_PIVOT + ',-152) rotate(' + f2(b) + ')');
  qp(el, 'flagL').setAttribute('transform', 'translate(0,-' + FROG_STICK + ') rotate(' + f2(4 * Math.sin(t * 2.6 + 1.1)) + ')');
  qp(el, 'flagR').setAttribute('transform', 'translate(0,-' + FROG_STICK + ') rotate(' + f2(4 * Math.sin(t * 2.3 + 2.7)) + ')');
  const br = Math.sin(t * 2.0 + 0.6);
  qp(el, 'fbody').setAttribute('transform', 'scale(' + f2(1 + 0.012 * br) + ',' + f2(1 - 0.02 * br) + ')');
  qp(el, 'fhead').setAttribute('transform', 'translate(0,' + f2(-2.5 * Math.sin(t * 2.0 + 1.4)) + ') rotate(' + f2(1.6 * Math.sin(t * 1.3 + 0.4)) + ' 0 -150)');
  const per = 3.4, ph = ((t + 1.1) % per + per) % per, bl = ph < 0.14 ? Math.sin(Math.PI * ph / 0.14) : 0, ey = f2(1 - 0.9 * bl);
  qp(el, 'feye-1').setAttribute('transform', 'scale(1,' + ey + ')'); qp(el, 'feye1').setAttribute('transform', 'scale(1,' + ey + ')');
}

/* ---------- deck (岔口的两叠卡): three cards in a tray, fanning out when that branch opens. Origin = base centre ---------- */
function deckHtml(id, col) {
  let s = '';
  for (let i = 0; i < 3; i++) s += '<g data-part="dc' + i + '"><rect x="-90" y="-150" width="180" height="150" rx="14" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M-90 -136 Q-90 -150 -76 -150 L76 -150 Q90 -150 90 -136 L90 -112 L-90 -112 Z" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M-62 -84 h124 M-62 -58 h84" stroke="' + C.purple + '" stroke-width="7" stroke-linecap="round" opacity=".75"/></g>';
  return svgWrap(id, s + '<rect x="-110" y="-18" width="220" height="36" rx="10" fill="#c99e66" stroke="' + C.ink + '" stroke-width="5"/>');
}
/* p: x,y sc op open(0..1) */
function deckPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const o = c01(num(p.open, 0));
  for (let i = 0; i < 3; i++) qp(el, 'dc' + i).setAttribute('transform', 'translate(' + f1(-o * 12 * i) + ',' + f1(-o * 34 * i) + ') rotate(' + f2(-o * 4 * i) + ' 0 0)');
}
