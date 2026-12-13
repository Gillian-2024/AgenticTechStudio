/* props: markup + pose appliers. Every prop is an SVG with a 1x1 box (overflow visible) placed by transform,
 * so nothing but its text is ever audited for going off-frame. Origins sit at the foot of the object. */
function svgWrap(id, inner) { return '<svg id="' + id + '" class="z" width="1" height="1">' + inner + '</svg>'; }
function setT(el, x, y, rot, sc) { el.style.transform = 'translate(' + f1(x) + 'px,' + f1(y) + 'px) rotate(' + f2(rot || 0) + 'deg) scale(' + f2(sc == null ? 1 : sc) + ')'; }
function setOp(el, op) { const o = num(op, 1); if (o < 0.01) { el.style.display = 'none'; return false; } el.style.display = ''; el.style.opacity = o < 1 ? f2(o) : ''; return true; }
function qp(el, n) { return el.__q || (el.__q = {}), el.__q[n] || (el.__q[n] = el.querySelector('[data-part="' + n + '"]')); }

/* ---------- card (HTML div: needs real text) ---------- */
function cardHtml(id, txt, vague) {
  const inner = vague ? txt.split('').map((ch) => '<b>' + ch + '</b>').join('') : txt;
  return '<div class="card' + (vague ? ' vague' : '') + '" id="' + id + '"><span>' + inner + '</span>' + (vague ? '<i></i>' : '') + '</div>';
}
function cardPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const st = p.st || 'idle', cls = 'card' + (p.vague ? ' vague' : '') + (st === 'idle' ? '' : ' ' + st);
  if (el.className !== cls) el.className = cls;
  const sp = el.firstChild, bl = p.blur || 0;
  sp.style.filter = bl > 0.2 ? 'blur(' + f1(bl) + 'px)' : '';
  if (p.chars) { const bs = sp.children; for (let i = 0; i < bs.length; i++) bs[i].style.opacity = f2(num(p.chars[i], 1)); }
}

/* ---------- card holder (卡片夹) ---------- */
function holderHtml() {
  return svgWrap('holder',
    '<rect x="-150" y="-512" width="300" height="580" rx="16" fill="#b98553" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-136" y="-498" width="272" height="552" rx="10" fill="#c99763"/>' +
    '<rect x="-176" y="-16" width="352" height="16" rx="7" fill="#8a5f38" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<rect x="-64" y="-532" width="128" height="38" rx="10" fill="#cfd4dc" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<rect x="-20" y="-520" width="40" height="14" rx="6" fill="#9aa1ad"/>');
}

/* ---------- done tray (已做完): origin = top of the shelf plank, cards stand on it without overlapping ---------- */
function trayHtml() {
  return svgWrap('tray',
    '<rect x="-150" y="-290" width="300" height="300" rx="14" fill="#d9b98a" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-166" y="0" width="332" height="24" rx="8" fill="#a06c3c" stroke="' + C.ink + '" stroke-width="4"/>');
}

/* ---------- peanut butter jar: origin bottom centre ---------- */
function jarHtml() {
  return svgWrap('jar',
    '<g data-part="jb"><rect x="-46" y="-140" width="92" height="140" rx="18" fill="#f7ead0" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-40" y="-100" width="80" height="94" rx="12" fill="#c98a4b"/>' +
    '<rect x="-30" y="-76" width="60" height="38" rx="7" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="3.5"/>' +
    '<path d="M-18 -57 h36" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M-30 -122 q10 -8 20 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g>' +
    '<g data-part="lid"><rect x="-50" y="-162" width="100" height="28" rx="9" fill="#8a6a48" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect data-part="seal" x="-50" y="-140" width="100" height="12" rx="5" fill="#9a94a6" stroke="' + C.ink + '" stroke-width="3.5"/></g>');
}
function jarPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const lid = qp(el, 'lid'), seal = qp(el, 'seal'), o = c01(num(p.lid, 0));
  lid.setAttribute('transform', 'translate(' + f1(num(p.lidX, 0)) + ',' + f1(-o * num(p.lidLift, 0)) + ') rotate(' + f2(num(p.lidRot, 0) * o) + ' -50 -148)');
  seal.setAttribute('opacity', p.seal === false ? 0 : 1);
}

/* ---------- bread slice: origin bottom centre ---------- */
function breadHtml(id) {
  return svgWrap(id,
    '<g data-part="b"><path d="M-54 -84 Q-60 -100 -40 -100 L40 -100 Q60 -100 54 -84 L50 -10 Q50 0 40 0 L-40 0 Q-50 0 -50 -10 Z" fill="#f7e2b4" stroke="#b9814a" stroke-width="8" stroke-linejoin="round"/>' +
    '<path d="M-30 -78 q10 -8 20 0 M6 -70 q10 -8 20 0 M-22 -46 q10 -8 20 0 M14 -40 q10 -8 20 0" stroke="#e6c88c" stroke-width="5" fill="none" stroke-linecap="round"/></g>');
}
function breadPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
  const sq = clamp(num(p.sq, 0), 0, 0.8);
  qp(el, 'b').setAttribute('transform', 'scale(' + f2(1 + sq * 0.45) + ',' + f2(1 - sq) + ')');
}

/* ---------- peanut butter smear + green outline + knife ---------- */
/* the smear is a rounded slab whose width is driven by w (0..1): it grows out from under the knife instead of popping in */
function smearHtml() {
  return svgWrap('smear', '<rect data-part="sr" x="-46" y="-10" width="92" height="30" rx="14" fill="#c98a4b" stroke="' + C.ink + '" stroke-width="4"/>');
}
function smearPose(el, p) {
  const w = c01(num(p.w, 1));
  if (w < 0.04 || !setOp(el, p.op)) { el.style.display = 'none'; return; }
  setT(el, p.x, p.y, p.rot, p.sc);
  qp(el, 'sr').setAttribute('x', f1(-46 * w)); qp(el, 'sr').setAttribute('width', f1(92 * w));
}
function greenHtml() {
  return svgWrap('green', '<rect x="-72" y="-196" width="144" height="206" rx="22" fill="none" stroke="' + C.green + '" stroke-width="9"/>');
}
function knifeHtml() {
  return svgWrap('knife',
    '<path d="M-74 -20 L24 -28 L24 -6 L-74 -8 Z" fill="#e3e7ee" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path data-part="dollop" d="M-52 -14 q-4 -13 10 -13 q16 0 16 11 q0 11 -14 11 q-12 0 -12 -9Z" fill="#c98a4b" stroke="' + C.ink + '" stroke-width="3.5"/>' +
    '<rect x="24" y="-26" width="56" height="20" rx="8" fill="#8a6a48" stroke="' + C.ink + '" stroke-width="4"/>');
}

/* ---------- assembled sandwich: one group so it can be lifted and turned as a unit ---------- */
function sandHtml() {
  return svgWrap('sand',
    '<rect data-part="sg" x="-72" y="-200" width="144" height="210" rx="22" fill="none" stroke="' + C.green + '" stroke-width="9"/>' +
    '<g transform="translate(0,0)">' + breadInner() + '</g>' +
    '<path d="M-46 -96 Q-52 -112 -30 -112 L30 -112 Q52 -112 46 -96 Q40 -88 0 -88 Q-40 -88 -46 -96 Z" fill="#c98a4b" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<g transform="translate(0,-96)">' + breadInner() + '</g>');
}
function breadInner() {
  return '<path d="M-54 -84 Q-60 -100 -40 -100 L40 -100 Q60 -100 54 -84 L50 -10 Q50 0 40 0 L-40 0 Q-50 0 -50 -10 Z" fill="#f7e2b4" stroke="#b9814a" stroke-width="8" stroke-linejoin="round"/>' +
    '<path d="M-30 -78 q10 -8 20 0 M6 -70 q10 -8 20 0 M-22 -46 q10 -8 20 0 M14 -40 q10 -8 20 0" stroke="#e6c88c" stroke-width="5" fill="none" stroke-linecap="round"/>';
}
function sandPose(el, p) {
  if (!setOp(el, p.op)) return;
  // the sandwich turns about its own middle (local y -100), so a flip spins in place instead of swinging through the bench
  el.style.transform = 'translate(' + f1(p.x) + 'px,' + f1(p.y - 100) + 'px) rotate(' + f2(p.rot || 0) + 'deg) scale(' + f2(p.sc == null ? 1 : p.sc) + ') translate(0,100px)';
  qp(el, 'sg').setAttribute('opacity', num(p.green, 0) > 0.02 ? f2(p.green) : 0);
}

/* ---------- the card writer's hand: origin = fingertips (pinch point), sleeve runs off to the right ---------- */
function handHtml() {
  return svgWrap('hand',
    '<rect x="150" y="-52" width="2400" height="104" rx="20" fill="#7d6652" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="128" y="-58" width="52" height="116" rx="14" fill="#f3e3c0" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<ellipse cx="84" cy="0" rx="52" ry="46" fill="#f5d7b5" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="0" y="-30" width="60" height="24" rx="12" fill="#f5d7b5" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="6" y="6" width="58" height="24" rx="12" fill="#f5d7b5" stroke="' + C.ink + '" stroke-width="5"/>');
}

/* ---------- question mark / word card / seal are plain divs in the world (see css.txt) ---------- */
function labPose(el, p) {
  if (!setOp(el, p.op)) return;
  setT(el, p.x, p.y, p.rot, p.sc);
}
