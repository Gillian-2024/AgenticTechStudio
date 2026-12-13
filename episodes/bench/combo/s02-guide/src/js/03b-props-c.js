/* props C: dolls, dog, machine, big card, envelope, corridor letters, entrance wall, tail-shot set. */
const DOLL_H = [300, 240, 185, 140, 100], DOLL_W = DOLL_H.map((h) => h * 0.36);
const DOLL_COL = ['#e8a56a', '#e39a63', '#dd8f5c', '#d68455', '#cf7a4e'];
function dollHtml(k) {
  const h = DOLL_H[k], w = DOLL_W[k], col = DOLL_COL[k], solid = k === 4, ey = -0.8 * h, er = Math.max(3, 0.06 * w), sy = -0.42 * h;
  const body = 'M' + (-w) + ' ' + (-0.38 * h) + ' C' + (-w) + ' ' + (-0.05 * h) + ' ' + (-0.6 * w) + ' 0 0 0 C' + (0.6 * w) + ' 0 ' + w + ' ' + (-0.05 * h) + ' ' + w + ' ' + (-0.38 * h) +
    ' C' + w + ' ' + (-0.62 * h) + ' ' + (0.52 * w) + ' ' + (-0.66 * h) + ' ' + (0.52 * w) + ' ' + (-0.78 * h) + ' C' + (0.52 * w) + ' ' + (-0.95 * h) + ' ' + (0.3 * w) + ' ' + (-h) + ' 0 ' + (-h) +
    ' C' + (-0.3 * w) + ' ' + (-h) + ' ' + (-0.52 * w) + ' ' + (-0.95 * h) + ' ' + (-0.52 * w) + ' ' + (-0.78 * h) + ' C' + (-0.52 * w) + ' ' + (-0.66 * h) + ' ' + (-w) + ' ' + (-0.62 * h) + ' ' + (-w) + ' ' + (-0.38 * h) + ' Z';
  return svgWrap('doll' + k, '<g data-part="d">' +
    '<path d="' + body + '" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<circle cx="' + (-0.2 * w) + '" cy="' + (ey - 0.02 * h) + '" r="' + er + '" fill="' + C.ink + '"/><circle cx="' + (0.2 * w) + '" cy="' + (ey - 0.02 * h) + '" r="' + er + '" fill="' + C.ink + '"/>' +
    '<circle cx="' + (-0.32 * w) + '" cy="' + (ey + 0.05 * h) + '" r="' + (0.1 * w) + '" fill="#f08aa6" opacity=".5"/><circle cx="' + (0.32 * w) + '" cy="' + (ey + 0.05 * h) + '" r="' + (0.1 * w) + '" fill="#f08aa6" opacity=".5"/>' +
    '<path d="M' + (-0.1 * w) + ' ' + (ey + 0.06 * h) + ' q' + (0.1 * w) + ' ' + (0.07 * h) + ' ' + (0.2 * w) + ' 0" stroke="' + C.ink + '" stroke-width="' + Math.max(2.5, 0.03 * h) + '" fill="none" stroke-linecap="round"/>' +
    '<path d="M' + (-w) + ' ' + sy + ' H' + w + '" stroke="' + C.ink + '" stroke-width="' + (solid ? 2 : 5) + '"' + (solid ? ' stroke-dasharray="10 9" opacity=".7"' : '') + '/>' +
    (solid ? '' : '<circle cx="0" cy="' + (-h - 0.05 * w) + '" r="' + (0.11 * w) + '" fill="' + col + '" stroke="' + C.ink + '" stroke-width="4"/>') + '</g>');
}

/* ---------- dog (对象), seen from behind: buttons on the back, boxes in the belly. Origin = feet centre ---------- */
const DOG_BTN = [['喂食', -72], ['散步', 0], ['改名', 72]];
function dogHtml() {
  const btn = (i, x, nm) => '<g data-part="btn' + i + '" transform="translate(' + x + ',-262)"><rect data-part="bg' + i + '" x="-39" y="-26" width="78" height="52" rx="16" fill="' + C.orange + '" opacity="0"/>' +
    '<rect data-part="br' + i + '" x="-33" y="-20" width="66" height="40" rx="12" fill="#fdf6ea" stroke="' + C.ink + '" stroke-width="5"/>' + TX(nm, 0, 8, 21) + '</g>';
  const box = (x, tag, val) => '<g transform="translate(' + x + ',-86)"><rect x="-46" y="-42" width="92" height="84" rx="12" fill="#dcd8d2" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M-46 -28 Q-46 -42 -32 -42 L32 -42 Q46 -42 46 -28 L46 -14 L-46 -14 Z" fill="' + C.blue + '"/>' + TX(tag, 0, -20, 20, '#fff') +
    '<text data-part="bv" x="0" y="26" text-anchor="middle" font-size="30" font-weight="900" fill="' + C.ink + '" style="font-family:inherit;font-variant-numeric:tabular-nums">' + val + '</text></g>';
  return svgWrap('dog', '<g data-part="root">' +
    '<g data-part="tail"><path d="M-128 -150 C-170 -160 -178 -230 -158 -262" stroke="' + C.ink + '" stroke-width="20" fill="none" stroke-linecap="round"/>' +
    '<path d="M-128 -150 C-170 -160 -178 -230 -158 -262" stroke="#c98a5a" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="-158" cy="-268" r="15" fill="' + C.pink + '" stroke="' + C.ink + '" stroke-width="5"/></g>' +
    '<ellipse cx="-62" cy="-12" rx="38" ry="15" fill="#e9e4dc" stroke="' + C.ink + '" stroke-width="5"/><ellipse cx="62" cy="-12" rx="38" ry="15" fill="#e9e4dc" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-130" y="-300" width="260" height="282" rx="62" fill="#fbf3e4" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="-116" y="-288" width="232" height="258" rx="36" fill="#f0e0c4" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-106" y="-218" width="212" height="184" rx="22" fill="#4a3a2e"/>' +
    '<path d="M-72 -240 L-72 -206 M0 -240 L0 -206 M72 -240 L72 -206" stroke="#fdf6ea" stroke-width="5" stroke-linecap="round"/>' +
    box(-52, '饿', '3') + box(52, '名', '豆') +
    DOG_BTN.map((b, i) => btn(i, b[1], b[0])).join('') +
    '<g data-part="head"><path d="M-96 -432 Q-152 -420 -144 -338 Q-120 -318 -92 -350 Z" fill="#c98a5a" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M96 -432 Q152 -420 144 -338 Q120 -318 92 -350 Z" fill="#c98a5a" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse cx="0" cy="-390" rx="112" ry="92" fill="#fbf3e4" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<path d="M-70 -390 Q0 -420 70 -390" stroke="' + C.ink + '" stroke-width="4" fill="none" opacity=".35"/>' +
    '<line x1="0" y1="-482" x2="0" y2="-512" stroke="' + C.ink + '" stroke-width="5"/><circle data-part="ant" cx="0" cy="-520" r="11" fill="' + C.pink + '" stroke="' + C.ink + '" stroke-width="5"/></g>' +
    '</g>');
}
/* p: x,y sc op sq press(0..1 尾巴按下喂食键) glow(0..1) val(肚子里的数字) dy(跳起) */
function dogPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const sq = clamp(num(p.sq, 0), -1, 1), sy = 1 - 0.22 * sq, sx = Math.pow(sy, -0.5), pr = c01(num(p.press, 0));
  qp(el, 'root').setAttribute('transform', 'translate(0,' + f1(num(p.dy, 0)) + ') scale(' + f2(sx) + ',' + f2(sy) + ')');
  qp(el, 'tail').setAttribute('transform', 'rotate(' + f2(41 * pr) + ' -128 -150)');
  qp(el, 'bg0').setAttribute('opacity', f2(c01(num(p.glow, 0))));
  qp(el, 'br0').setAttribute('transform', 'translate(0,' + f1(5 * pr) + ')');
  qp(el, 'bv').textContent = String(num(p.val, 3));
  qp(el, 'ant').setAttribute('fill', c01(num(p.glow, 0)) > 0.3 ? C.orange : C.pink);
}

/* ---------- machine (程序跑起来): origin = base centre ---------- */
function gearPath(r, n) { let d = ''; for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n; d += 'M' + f1(r * Math.cos(a)) + ' ' + f1(r * Math.sin(a)) + ' L' + f1((r + 12) * Math.cos(a)) + ' ' + f1((r + 12) * Math.sin(a)) + ' '; } return d; }
function machineHtml() {
  const gear = (id, r, n, col) => '<g data-part="' + id + '"><circle r="' + r + '" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5"/><path d="' + gearPath(r, n) + '" stroke="' + C.ink + '" stroke-width="11" stroke-linecap="round"/><circle r="' + (r * 0.34) + '" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/></g>';
  return svgWrap('machine',
    '<path d="M-60 -200 L-30 -250 L30 -250 L60 -200 Z" fill="#cfd4dc" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect x="-140" y="-200" width="280" height="200" rx="22" fill="#cfc6dc" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="-120" y="-180" width="240" height="160" rx="14" fill="#f3ecf8"/>' +
    '<g transform="translate(-46,-104)">' + gear('g1', 46, 8, C.orange) + '</g>' +
    '<g transform="translate(46,-76)">' + gear('g2', 30, 6, C.green) + '</g>' +
    '<rect x="150" y="-70" width="60" height="34" rx="8" fill="#cfd4dc" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<circle data-part="lamp" cx="96" cy="-168" r="15" fill="' + C.gold + '" stroke="' + C.ink + '" stroke-width="4"/>');
}
/* p: x,y sc op spin(度) */
function machinePose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const sp = num(p.spin, 0);
  qp(el, 'g1').setAttribute('transform', 'rotate(' + f2(sp) + ')'); qp(el, 'g2').setAttribute('transform', 'rotate(' + f2(-sp * 46 / 30 + 20) + ')');
}

/* ---------- the giant instruction card bit carries out of the corridor (shot 3). Origin = bottom centre ---------- */
const BIG_TXT = ['拿两片面包', '拧开罐子', '舀一勺花生酱', '抹在面包上'];
function bigCardHtml() {
  let lines = '';
  for (let i = 0; i < BIG_TXT.length; i++) lines += '<g data-part="ln' + i + '"><rect x="-170" y="-34" width="44" height="44" rx="9" fill="' + C.purple + '"/>' + TX(String(i + 1), -148, 0, 28, C.paper) + TXL(BIG_TXT[i], -106, 0, 40, C.purple) + '</g>';
  return svgWrap('bigcard', '<g data-part="bc"><rect x="-210" y="-700" width="420" height="700" rx="26" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="8"/>' +
    '<rect x="-176" y="-676" width="352" height="652" rx="16" fill="none" stroke="' + C.purple + '" stroke-width="4" stroke-dasharray="12 12" opacity=".45"/>' + lines + '</g>');
}
/* p: x,y sc rot op rise(0..1 从背后升起) lines(0..4 已写出的行数) */
function bigCardPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const r = c01(num(p.rise, 1));
  qp(el, 'bc').setAttribute('transform', 'scale(1,' + f2(Math.max(0.02, r)) + ')');
  const ln = num(p.lines, 4);
  for (let i = 0; i < BIG_TXT.length; i++) { const k = c01(ln - i); qp(el, 'ln' + i).setAttribute('opacity', k > 0.02 ? f2(k) : 0); qp(el, 'ln' + i).setAttribute('transform', 'translate(' + f1(-18 * (1 - k)) + ',' + (-640 + 90 * i) + ')'); }
}

/* ---------- envelope (S01 的挎包信封) and the corridor letters ---------- */
function envHtml() {
  return svgWrap('env', '<g data-part="e"><path d="M-60 -80 L0 -128 L60 -80 Z" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="-60" y="-80" width="120" height="80" rx="6" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<path d="M-60 -78 L0 -40 L60 -78 L60 -6 Q60 0 54 0 L-54 0 Q-60 0 -60 -6 Z" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="-48" y="-34" width="96" height="28" rx="6" fill="#dbe8fb" stroke="' + C.blue + '" stroke-width="3.5"/>' + TX('收件人', 0, -13, 18, C.blue) + '</g>');
}
function lettersHtml() {
  let s = '';
  for (let i = 0; i < 22; i++) {
    const x = -1480 + hash(i * 3 + 1) * 1380, y = GROUND - 8 + hash(i * 5 + 2) * 70, r = -24 + hash(i * 7 + 3) * 48, sc = 0.8 + hash(i * 11 + 4) * 0.5;
    s += '<g transform="translate(' + f1(x) + ',' + f1(y) + ') rotate(' + f1(r) + ') scale(' + f2(sc) + ')"><rect x="-48" y="-34" width="96" height="68" rx="6" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>' +
      '<path d="M-36 -16 h44 M-36 -2 h56 M-36 12 h34" stroke="' + C.grayL + '" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="-14" r="11" fill="' + C.orange + '" stroke="' + C.ink + '" stroke-width="3"/></g>';
  }
  return svgWrap('letters', s);
}

/* ---------- entrance wall between the corridor and the workshop (origin = floor, x = 0) + its lamp ---------- */
function wallHtml() {
  return svgWrap('part', '<rect x="-56" y="-1700" width="112" height="1230" fill="#e3bd8c" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="-72" y="-490" width="144" height="34" rx="10" fill="#c99e66" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M-56 -456 V0 M56 -456 V0" stroke="' + C.ink + '" stroke-width="6" stroke-dasharray="16 14" opacity=".35"/>');
}
function lampHtml(id) {
  return svgWrap(id, '<path d="M0 -1600 V0" stroke="' + C.ink + '" stroke-width="6"/><path d="M-64 56 Q-56 0 0 0 Q56 0 64 56 Z" fill="' + C.gold + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse data-part="bulb" cx="0" cy="58" rx="42" ry="11" fill="#fff6d6" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<ellipse data-part="glow" cx="0" cy="120" rx="300" ry="230" fill="url(#lglow)" opacity="0"/>' +
    '<defs><radialGradient id="lglow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>');
}
/* p: x,y rot on(0..1) */
function lampPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  qp(el, 'glow').setAttribute('opacity', f2(num(p.g, 0.3) * c01(num(p.on, 0))));
  qp(el, 'bulb').setAttribute('fill', c01(num(p.on, 0)) > 0.3 ? '#fffbe6' : '#fff6d6');
}

/* ---------- tail shot: the workshop door seen from the front (origin = floor, x = SET_X) ---------- */
function setHtml() {
  return svgWrap('set',
    '<path d="M-210 0 V-430 A210 210 0 0 1 210 -430 V0 Z" fill="#ffd9a8"/>' +
    '<g opacity=".4"><rect x="-170" y="-250" width="100" height="250" rx="8" fill="#c99e66"/><rect x="-170" y="-140" width="100" height="16" fill="#a06c3c"/>' +
    '<rect x="60" y="-380" width="110" height="380" rx="8" fill="#c99e66"/><rect x="74" y="-340" width="82" height="60" rx="6" fill="#fffaf0"/><rect x="74" y="-260" width="82" height="60" rx="6" fill="#fffaf0"/></g>' +
    '<path d="M-210 0 V-430 A210 210 0 0 1 210 -430 V0" fill="none" stroke="' + C.ink + '" stroke-width="18" stroke-linejoin="round"/>' +
    '<path d="M-236 0 V-436 A236 236 0 0 1 236 -436 V0" fill="none" stroke="#c99e66" stroke-width="14"/>' +
    '<path d="M-330 0 L-210 0 M210 0 L330 0" stroke="' + C.ink + '" stroke-width="8" stroke-linecap="round"/>' +
    '<ellipse cx="0" cy="40" rx="250" ry="34" fill="#c99e66" stroke="' + C.ink + '" stroke-width="5"/>');
}
