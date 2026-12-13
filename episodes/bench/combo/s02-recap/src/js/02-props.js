/* workshop props: markup + pose appliers. Every prop is an SVG with a 1x1 box (overflow visible) placed by transform,
 * so nothing but its text is ever audited for going off-frame. Origins sit at the foot of the object unless noted. */
function svgWrap(id, inner) { return '<svg id="' + id + '" class="z" width="1" height="1">' + inner + '</svg>'; }
function setT(el, x, y, rot, sc) { el.style.transform = 'translate(' + f1(x) + 'px,' + f1(y) + 'px) rotate(' + f2(rot || 0) + 'deg) scale(' + f2(sc == null ? 1 : sc) + ')'; }
function setOp(el, op) { const o = num(op, 1); if (o < 0.01) { el.style.display = 'none'; return false; } el.style.display = ''; el.style.opacity = o < 1 ? f2(o) : ''; return true; }
function qp(el, n) { return el.__q || (el.__q = {}), el.__q[n] || (el.__q[n] = el.querySelector('[data-part="' + n + '"]')); }
/* scale a part about a pivot (used by the page flips) */
function flipAbout(el, n, px, py, k, sk) {
  const g = qp(el, n); if (!g) return;
  g.setAttribute('transform', 'translate(' + f1(px) + ',' + f1(py) + ') skewX(' + f2(sk || 0) + ') scale(1,' + f2(Math.max(k, 0.001)) + ') translate(' + f1(-px) + ',' + f1(-py) + ')');
  g.setAttribute('opacity', k < 0.02 ? 0 : 1);
}

/* ---------- the apron as a prop (worn: drawn by the rig; carried / hung: this element) ---------- */
function apronHtml() { return svgWrap('apron', '<g data-part="ap">' + apronInner({ apron: '#d69a5c', apronDark: '#b0773d', ink: C.ink }) + '</g>'); }
/* world position of the apron's neck loop (where a paw holds it, where the peg takes it) */
function apronTop(a) { return [a.x + APRON_TOP * a.sc * a.sy * Math.sin((a.rot * Math.PI) / 180), a.y - APRON_TOP * a.sc * a.sy * Math.cos((a.rot * Math.PI) / 180)]; }

/* ---------- wall: peg board, window, door, lamps, clock, shelf ---------- */
function pegHtml() {
  return svgWrap('peg', '<rect x="' + (PEG.x - 70) + '" y="960" width="150" height="62" rx="12" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<circle cx="' + PEG.x + '" cy="' + PEG.y + '" r="13" fill="' + C.ink + '"/><circle cx="' + (PEG.x + 66) + '" cy="' + PEG.y + '" r="13" fill="' + C.ink + '"/>');
}
function winHtml() {
  const x = WIN.x, y = WIN.y, w = WIN.w, h = WIN.h, m = 8;
  return svgWrap('win', '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + C.sky + '" stroke="' + C.ink + '" stroke-width="7"/>' +
    '<circle data-part="sun" cx="' + (x + w * 0.7) + '" cy="' + (y + h * 0.3) + '" r="30" fill="' + C.orange + '" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<path d="M' + (x + w / 2) + ' ' + y + ' V' + (y + h) + ' M' + x + ' ' + (y + h / 2) + ' H' + (x + w) + '" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="' + (x - m) + '" y="' + (y + h) + '" width="' + (w + 2 * m) + '" height="18" rx="6" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="5"/>');
}
function doorHtml() {
  const x = DOOR.x, y = DOOR.y, w = DOOR.w, h = DOOR.h;
  return svgWrap('door', '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#ffd9a8" stroke="' + C.ink + '" stroke-width="7"/>' +
    '<path d="M' + (x + 40) + ' ' + (y + 60) + ' h' + (w - 110) + ' v' + (h - 140) + ' h' + (-(w - 110)) + ' Z" fill="none" stroke="' + C.ink + '" stroke-width="4" opacity=".35"/>' +
    '<circle cx="' + (x + w - 36) + '" cy="' + (y + h * 0.55) + '" r="12" fill="' + C.ink + '"/>');
}
function lampHtml(i) {
  return svgWrap('lamp' + i, '<path d="M0 -700 V0" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<path d="M-70 60 Q-60 0 0 0 Q60 0 70 60 Z" fill="' + C.gold + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse data-part="bulb" cx="0" cy="62" rx="46" ry="12" fill="#fff6d6" stroke="' + C.ink + '" stroke-width="4"/>');
}
function clockHtml() {
  return svgWrap('clock', '<circle cx="0" cy="0" r="62" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="6"/><path d="M0 -44 V0 L28 16" stroke="' + C.ink + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<g data-part="pend"><path d="M0 62 V150" stroke="' + C.ink + '" stroke-width="5"/><circle cx="0" cy="158" r="16" fill="' + C.gold + '" stroke="' + C.ink + '" stroke-width="5"/></g>');
}
function shelfHtml() {
  return svgWrap('shelf', '<rect x="0" y="150" width="260" height="20" rx="8" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="4"/>' +
    '<rect x="20" y="66" width="62" height="84" rx="12" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/><rect x="26" y="98" width="50" height="46" rx="8" fill="' + C.orange + '"/>' +
    '<rect x="100" y="88" width="56" height="62" rx="12" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/><rect x="106" y="112" width="44" height="32" rx="8" fill="' + C.blue + '" opacity=".75"/>' +
    '<rect x="172" y="56" width="70" height="94" rx="10" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="4"/><path d="M172 96 h70" stroke="' + C.ink + '" stroke-width="4"/>');
}

/* ---------- the empty card holder (卡片夹): frame, blank pages that flip up, a cover ---------- */
function boardHtml() {
  const b = BOARD, p = PAGE;
  const page = (n, fill, extra) => '<g data-part="page' + n + '"><rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="4"/>' + (extra || '') + '</g>';
  return svgWrap('board',
    '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="18" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="6"/>' +
    '<rect x="' + (b.x + b.w / 2 - 64) + '" y="' + (b.y - 34) + '" width="128" height="44" rx="10" fill="#cfd4dc" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="' + (b.x + b.w / 2 - 20) + '" y="' + (b.y - 22) + '" width="40" height="14" rx="6" fill="#9aa1ad"/>' +
    page(4, C.cream, '') + page(3, C.cream, '') + page(2, '#fdf6ea', ruled(p)) + page(1, '#fffaf0', ruled(p)) +
    '<g data-part="cover"><rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="8" fill="' + C.blue + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="' + (p.x + 60) + '" y="' + (p.y + 190) + '" width="180" height="76" rx="12" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<path d="M' + (p.x + 90) + ' ' + (p.y + 228) + ' h120" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round"/></g>');
}
function ruled(p) { return '<path d="M' + (p.x + 40) + ' ' + (p.y + 130) + ' h' + (p.w - 80) + ' M' + (p.x + 40) + ' ' + (p.y + 260) + ' h' + (p.w - 80) + ' M' + (p.x + 40) + ' ' + (p.y + 390) + ' h' + (p.w - 80) + '" stroke="' + C.grayL + '" stroke-width="5" stroke-linecap="round"/>'; }

/* ---------- the nine icons that flash across the blank page (卡 盒 青蛙 松鼠 小册子 飞蛾 放大镜 套娃 小狗) ---------- */
const ICONS = [
  '<rect x="-30" y="-20" width="60" height="40" rx="8" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M-16 0 h32" stroke="#7a35c9" stroke-width="6" stroke-linecap="round"/>',
  '<rect x="-28" y="-14" width="56" height="42" rx="6" fill="#cfc6dc" stroke="#3b2a5e" stroke-width="5"/><rect x="-16" y="-28" width="32" height="17" rx="5" fill="#2f6fd6" stroke="#3b2a5e" stroke-width="4"/>',
  '<ellipse cx="0" cy="8" rx="30" ry="21" fill="#5a8f5a" stroke="#3b2a5e" stroke-width="5"/><circle cx="-16" cy="-14" r="12" fill="#5a8f5a" stroke="#3b2a5e" stroke-width="5"/><circle cx="16" cy="-14" r="12" fill="#5a8f5a" stroke="#3b2a5e" stroke-width="5"/><circle cx="-16" cy="-14" r="4" fill="#3b2a5e"/><circle cx="16" cy="-14" r="4" fill="#3b2a5e"/>',
  '<path d="M10 26 C42 26 46 -20 20 -24 C32 -8 26 8 8 10 Z" fill="#e39a5c" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-8" cy="4" rx="19" ry="22" fill="#e39a5c" stroke="#3b2a5e" stroke-width="5"/><path d="M-24 -10 l-6 -16 l14 6 Z" fill="#e39a5c" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/><circle cx="-13" cy="-1" r="3.5" fill="#3b2a5e"/>',
  '<rect x="-22" y="-30" width="46" height="60" rx="6" fill="#2f6fd6" stroke="#3b2a5e" stroke-width="5"/><rect x="-12" y="-18" width="26" height="14" rx="4" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3.5"/><path d="M-22 -22 h-8 v44 h8" fill="none" stroke="#3b2a5e" stroke-width="5"/>',
  '<path d="M0 -8 C-34 -30 -40 10 -6 8 Z" fill="#ffc79e" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M0 -8 C34 -30 40 10 6 8 Z" fill="#ffc79e" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="6" ry="16" fill="#3b2a5e"/><path d="M-4 -16 l-8 -12 M4 -16 l8 -12" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/>',
  '<path d="M8 8 L28 28" stroke="#3b2a5e" stroke-width="11" stroke-linecap="round"/><circle cx="-8" cy="-8" r="22" fill="#cfe6f7" stroke="#3b2a5e" stroke-width="6"/>',
  '<path d="M0 -30 C16 -30 20 -14 14 -6 C26 4 28 30 0 30 C-28 30 -26 4 -14 -6 C-20 -14 -16 -30 0 -30 Z" fill="#ffc79e" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><circle cx="-7" cy="-16" r="3" fill="#3b2a5e"/><circle cx="7" cy="-16" r="3" fill="#3b2a5e"/><path d="M-10 12 q10 8 20 0" stroke="#3b2a5e" stroke-width="4" fill="none" stroke-linecap="round"/>',
  '<path d="M-28 -18 l-8 -24 l22 10 Z M28 -18 l8 -24 l-22 10 Z" fill="#c9a27a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="2" rx="30" ry="25" fill="#fff4e4" stroke="#3b2a5e" stroke-width="5"/><circle cx="-11" cy="-4" r="4" fill="#3b2a5e"/><circle cx="11" cy="-4" r="4" fill="#3b2a5e"/><ellipse cx="0" cy="8" rx="7" ry="5" fill="#3b2a5e"/><rect x="-11" y="22" width="22" height="13" rx="6" fill="#2f6fd6" stroke="#3b2a5e" stroke-width="4"/>',
];
function iconHtml(i) { return svgWrap('icon' + i, ICONS[i]); }

/* ---------- gears (the machine of shot 14) ---------- */
function gearPath(n, r1, r2) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, da = (Math.PI * 2) / n;
    const p = (r, a) => f1(r * Math.cos(a)) + ' ' + f1(r * Math.sin(a));
    d += (i ? 'L' : 'M') + p(r1, a0) + ' L' + p(r1, a0 + da * 0.2) + ' L' + p(r2, a0 + da * 0.3) + ' L' + p(r2, a0 + da * 0.7) + ' L' + p(r1, a0 + da * 0.8) + ' ';
  }
  return d + 'Z';
}
function gearHtml(i, n, r1, r2, fill) {
  return svgWrap('gear' + i, '<path d="' + gearPath(n, r1, r2) + '" fill="' + fill + '" stroke="' + C.ink + '" stroke-width="6" stroke-linejoin="round"/>' +
    '<circle cx="0" cy="0" r="' + f1(r2 * 0.42) + '" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="6"/>');
}
