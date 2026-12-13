/* props B: squirrel + counter, loop ring, booklet + its shelf, moth, magnifier. Origins at the foot unless noted. */
const SQ_FUR = '#d6a373';
function squirrelHtml() {
  return svgWrap('sq', '<g data-part="sq">' +
    '<path data-part="sqTail" d="M-36 -24 C-96 -16 -112 -110 -62 -132 C-34 -142 -18 -110 -34 -84 Z" fill="#c98a5a" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse cx="0" cy="-64" rx="50" ry="58" fill="' + SQ_FUR + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<ellipse cx="8" cy="-58" rx="30" ry="38" fill="#fff4e4"/>' +
    '<g data-part="sqHead" transform="translate(0,-136)">' +
    '<path d="M-34 -26 l-6 -28 l24 10 Z M34 -26 l6 -28 l-24 10 Z" fill="' + SQ_FUR + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<ellipse rx="46" ry="40" fill="' + SQ_FUR + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<g data-part="sqEyes"><circle cx="-17" cy="-4" r="6" fill="' + C.ink + '"/><circle cx="17" cy="-4" r="6" fill="' + C.ink + '"/></g>' +
    '<circle cx="-28" cy="12" r="8" fill="#f08aa6" opacity=".45"/><circle cx="28" cy="12" r="8" fill="#f08aa6" opacity=".45"/>' +
    '<circle cx="0" cy="8" r="5" fill="' + C.ink + '"/><path d="M-8 18 q8 6 16 0" stroke="' + C.ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>' +
    '<g data-part="sqArm" transform="translate(34,-78)"><path d="M0 0 L24 -8" stroke="' + SQ_FUR + '" stroke-width="18" stroke-linecap="round"/>' +
    '<g data-part="counter" transform="translate(30,-26)"><rect x="-36" y="-28" width="72" height="56" rx="10" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<text data-part="cnt" x="0" y="12" text-anchor="middle" font-size="32" font-weight="900" fill="' + C.ink + '" style="font-family:inherit;font-variant-numeric:tabular-nums">0</text>' +
    '<circle data-part="btn" cx="0" cy="-38" r="13" fill="' + C.red + '" stroke="' + C.ink + '" stroke-width="4"/></g>' +
    '<circle cx="24" cy="-8" r="11" fill="' + SQ_FUR + '" stroke="' + C.ink + '" stroke-width="4"/></g></g>');
}
/* p: x,y sc op press(0..1) cnt(读数) hop(0..1) t(时间) look(-1..1) */
function squirrelPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const t = num(p.t, 0), hop = c01(num(p.hop, 0)), pr = c01(num(p.press, 0)), br = Math.sin(t * 2.3 + 0.9);
  qp(el, 'sq').setAttribute('transform', 'translate(0,' + f1(-26 * Math.sin(Math.PI * hop)) + ') scale(' + f2(1 + 0.012 * br) + ',' + f2(1 - 0.016 * br) + ')');
  qp(el, 'sqHead').setAttribute('transform', 'translate(' + f1(num(p.look, 0) * 9) + ',-136) rotate(' + f2(3 * Math.sin(t * 1.6)) + ')');
  qp(el, 'sqTail').setAttribute('transform', 'rotate(' + f2(7 * Math.sin(t * 2.1 + 0.4)) + ' -36 -24)');
  qp(el, 'sqArm').setAttribute('transform', 'translate(34,-78) rotate(' + f2(16 * pr) + ')');
  qp(el, 'btn').setAttribute('cy', f1(-38 + 9 * pr));
  qp(el, 'cnt').textContent = String(num(p.cnt, 0));
  const per = 3.1, ph = ((t + 0.4) % per + per) % per, bl = ph < 0.14 ? Math.sin(Math.PI * ph / 0.14) : 0;
  qp(el, 'sqEyes').setAttribute('transform', 'translate(0,-4) scale(1,' + f2(Math.max(0.2, 1 - bl)) + ') translate(0,4)');
}

/* ---------- loop ring (循环): behind bit; each press draws one more loop. Origin = centre ---------- */
const RING_R = [120, 152, 184];
function ringHtml() {
  let s = '';
  for (let i = 0; i < 3; i++) s += '<circle data-part="lp' + i + '" cx="0" cy="0" r="' + RING_R[i] + '" fill="none" stroke="' + C.green + '" stroke-width="13" stroke-linecap="round" opacity="0"/>';
  let g = '';
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g += 'M' + f1(40 * Math.cos(a)) + ' ' + f1(40 * Math.sin(a)) + ' L' + f1(52 * Math.cos(a)) + ' ' + f1(52 * Math.sin(a)) + ' '; }
  return svgWrap('ring', s +
    '<g data-part="gear"><circle r="40" fill="#cfc6dc" stroke="' + C.ink + '" stroke-width="5"/><path d="' + g + '" stroke="' + C.ink + '" stroke-width="11" stroke-linecap="round"/><circle r="14" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/></g>' +
    '<g data-part="head"><path d="M0 -26 l-24 -16 l0 32 Z" fill="' + C.green + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/></g>');
}
/* p: x,y sc op loops(0..3 已画出的圈数，可为小数) spin(度) */
function ringPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const lp = clamp(num(p.loops, 0), 0, 3), spin = num(p.spin, 0);
  for (let i = 0; i < 3; i++) {
    const k = c01(lp - i), e = qp(el, 'lp' + i), len = 2 * Math.PI * RING_R[i];
    e.setAttribute('opacity', k > 0.01 ? 1 : 0);
    e.setAttribute('stroke-dasharray', f1(len) + ' ' + f1(len));
    e.setAttribute('stroke-dashoffset', f1(len * (1 - k)));
  }
  const r = RING_R[Math.min(2, Math.max(0, Math.ceil(lp - 0.001) - 1))];
  qp(el, 'head').setAttribute('transform', 'rotate(' + f2(spin) + ') translate(0,' + f1(-r) + ')');
  qp(el, 'head').setAttribute('opacity', lp > 0.02 ? 1 : 0);
  qp(el, 'gear').setAttribute('transform', 'translate(152,-152) rotate(' + f2(spin * 0.5) + ')');
}

/* ---------- booklet (函数): blue cover with a name tag, step cards inside. Origin = base centre ---------- */
function bookletHtml(id, name, hero) {
  let steps = '';
  for (let i = 0; i < 5; i++) steps += '<g data-part="st' + i + '"><rect x="-78" y="' + (-222 + i * 42) + '" width="156" height="32" rx="7" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<path d="M-62 ' + (-206 + i * 42) + ' h88" stroke="' + C.purple + '" stroke-width="7" stroke-linecap="round"/></g>';
  return svgWrap(id,
    '<g data-part="pages"><rect x="-100" y="-240" width="200" height="240" rx="10" fill="#fff4e4" stroke="' + C.ink + '" stroke-width="5"/>' + steps + '</g>' +
    '<g data-part="cover"><rect x="-100" y="-240" width="200" height="240" rx="10" fill="' + C.blue + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<g data-part="front"><rect data-part="tagGlow" x="-74" y="-208" width="148" height="62" rx="14" fill="none" stroke="' + C.gold + '" stroke-width="8" opacity="0"/>' +
    '<rect x="-64" y="-198" width="128" height="44" rx="8" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>' + TX(name, 0, -166, 26) + '</g>' +
    '<path d="M-70 -110 h140 M-70 -80 h100" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" opacity=".55"/></g>');
}
/* p: x,y sc rot op open(0..1 封面翻开) fan(0..1 步骤卡滑出) glow(0..1 名签描金) */
function bookletPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const o = c01(num(p.open, 0)), fan = c01(num(p.fan, 0)), k = lerp(1, -0.92, o);
  qp(el, 'cover').setAttribute('transform', 'translate(-100,0) scale(' + f2(Math.abs(k) < 0.03 ? 0.03 : k) + ',1) translate(100,0)');
  qp(el, 'front').setAttribute('opacity', k > 0.15 ? 1 : 0);
  qp(el, 'tagGlow').setAttribute('opacity', c01(num(p.glow, 0)) > 0.02 ? f2(c01(num(p.glow, 0))) : 0);
  for (let i = 0; i < 5; i++) { const u = c01(fan * 5 - i); qp(el, 'st' + i).setAttribute('transform', 'translate(' + f1(18 * u) + ',' + f1(-10 * u) + ')'); }
}
function bookShelfHtml() {
  const bk = (x, y, col, nm) => '<g transform="translate(' + x + ',' + y + ')"><rect x="-80" y="-190" width="160" height="190" rx="9" fill="' + col + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-52" y="-160" width="104" height="36" rx="7" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="3.5"/>' + TX(nm, 0, -134, 22) + '</g>';
  return svgWrap('bshelf',
    '<rect x="-230" y="-560" width="460" height="560" rx="16" fill="#e3bd8c" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="-210" y="-540" width="420" height="520" rx="10" fill="#f6e2c0"/>' +
    bk(-110, -300, '#8a6a48', '擦桌子') + bk(110, -300, '#8a6a48', '烧水') +
    '<rect x="-244" y="-300" width="488" height="24" rx="8" fill="#c99e66" stroke="' + C.ink + '" stroke-width="5"/>');
}
const BOOK_HOME = { x: BOOK_X, y: GROUND };   // the hero booklet stands in the lower compartment, on the floor

/* ---------- moth (Bug): origin = body centre ---------- */
function mothHtml() {
  const wing = (s) => '<g data-part="w' + (s < 0 ? 'L' : 'R') + '"><path d="M0 -6 C' + (26 * s) + ' -46 ' + (74 * s) + ' -40 ' + (70 * s) + ' 0 C' + (66 * s) + ' 26 ' + (26 * s) + ' 20 0 -6 Z" fill="#c2ab8e" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/><circle cx="' + (42 * s) + '" cy="-8" r="7" fill="#8f7a60"/></g>';
  return svgWrap('moth', '<g data-part="moth">' + wing(-1) + wing(1) +
    '<ellipse cx="0" cy="2" rx="10" ry="24" fill="#7a6a58" stroke="' + C.ink + '" stroke-width="3.5"/>' +
    '<g data-part="mHead"><circle cx="0" cy="-22" r="11" fill="#7a6a58" stroke="' + C.ink + '" stroke-width="3.5"/><circle cx="-4" cy="-24" r="2.6" fill="' + C.ink + '"/><circle cx="4" cy="-24" r="2.6" fill="' + C.ink + '"/>' +
    '<path d="M-5 -31 q-10 -16 -18 -12 M5 -31 q10 -16 18 -12" stroke="' + C.ink + '" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>');
}
/* p: x,y sc rot op flap(0..1 收翅) peek(0..1 探头) */
function mothPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const fl = c01(num(p.flap, 0)), sx = f2(Math.max(0.25, 1 - 0.7 * fl));
  qp(el, 'wL').setAttribute('transform', 'scale(' + sx + ',1)'); qp(el, 'wR').setAttribute('transform', 'scale(' + sx + ',1)');
  qp(el, 'mHead').setAttribute('transform', 'translate(0,' + f1(-8 * c01(num(p.peek, 0))) + ')');
}

/* ---------- magnifier (调试): origin = lens centre ---------- */
function magHtml() {
  return svgWrap('mag', '<path d="M96 96 L200 200" stroke="' + C.ink + '" stroke-width="34" stroke-linecap="round"/><path d="M96 96 L200 200" stroke="#8a6a48" stroke-width="20" stroke-linecap="round"/>' +
    '<circle r="118" fill="rgba(207,230,247,.55)" stroke="' + C.ink + '" stroke-width="16"/><circle r="118" fill="none" stroke="#cfd4dc" stroke-width="7"/>' +
    '<path d="M-70 -40 q16 -34 52 -42" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/>');
}
