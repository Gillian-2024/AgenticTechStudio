/* 01-scene: workshop wall decorations + bench props (all text-free, breathing) */
const DECO = [];
function propBox(w, h, tag) {   // grey box with a blank blue name tag
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="overflow:visible">' +
    '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="12" fill="#dcd8d2" stroke="' + INK + '" stroke-width="6"/>' +
    '<rect x="' + (w * 0.18) + '" y="4" width="' + (w * 0.64) + '" height="' + (h * 0.3) + '" rx="8" fill="' + BLUE + '"/></svg>';
}
function propBook(w, h) {       // blue-cover booklet
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="overflow:visible">' +
    '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="8" fill="#fdf6ea" stroke="' + INK + '" stroke-width="6"/>' +
    '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="8" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="6"/>' +
    '<rect x="' + (w * 0.2) + '" y="' + (h * 0.22) + '" width="' + (w * 0.6) + '" height="' + (h * 0.2) + '" rx="6" fill="#fdf6ea"/></svg>';
}
function cardSVG(w, h) {       // stack of instruction cards
  let s = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="overflow:visible">';
  for (let i = 2; i >= 0; i--) s += '<rect x="' + (6 + i * 5) + '" y="' + (6 + i * 7) + '" width="' + (w - 16) + '" height="' + (h - 22) + '" rx="10" fill="#fdf6ea" stroke="' + INK + '" stroke-width="5"/>';
  return s + '<rect x="' + (w * 0.2) + '" y="' + (h * 0.36) + '" width="' + (w * 0.5) + '" height="8" rx="4" fill="' + PURPLE + '"/></svg>';
}
function lampSVG() {
  return '<svg width="260" height="330" viewBox="-130 0 260 330" style="overflow:visible">' +
    '<line x1="0" y1="0" x2="0" y2="150" stroke="' + INK + '" stroke-width="6"/>' +
    '<path d="M-70 220 L-34 150 L34 150 L70 220 Z" fill="#8d8a86" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
    '<ellipse cx="0" cy="222" rx="70" ry="12" fill="#fff6dc" stroke="' + INK + '" stroke-width="5"/>' +
    '<ellipse cx="0" cy="250" rx="120" ry="60" fill="#fff3d6" opacity=".55"/></svg>';
}
function plankSVG(w) { return '<svg width="' + w + '" height="26" viewBox="0 0 ' + w + ' 26"><rect x="3" y="3" width="' + (w - 6) + '" height="20" rx="6" fill="#c98a5a" stroke="' + INK + '" stroke-width="6"/></svg>'; }

(function buildScene() {
  const host = $('world');   // straight into the world layer: a wrapper div here would be a zero-height box
  const add = (svg, x, y, w, h, kind, seed) => { const d = mk('div', 'deco', host, svg); d.style.left = x + 'px'; d.style.top = y + 'px'; DECO.push({ el: d, x0: x, y0: y, x1: x + w, y1: y + h, kind, seed }); return d; };
  // wall: lamp + two shelves (kept above the action band y<700)
  add(lampSVG(), 410, 0, 260, 330, 'lamp', 1);
  add(plankSVG(400), 80, 420, 400, 26, 'still', 2);
  add(propBox(96, 78), 110, 342, 96, 78, 'sway', 3);
  add(propBox(84, 62), 224, 358, 84, 62, 'sway', 4);
  add(propBook(70, 88), 330, 332, 70, 88, 'sway', 5);
  add(plankSVG(380), 620, 600, 380, 26, 'still', 6);
  add(propBook(74, 92), 650, 508, 74, 92, 'sway', 7);
  add(propBox(92, 74), 744, 526, 92, 74, 'sway', 8);
  add(cardSVG(96, 96), 856, 504, 96, 96, 'sway', 9);
  // bench shelf props, below the subtitle band (y 1500-1780)
  add(propBox(120, 96), 96, 1650, 120, 96, 'still', 10);
  add(propBook(92, 116), 286, 1632, 92, 116, 'still', 11);
  add(propBox(110, 88), 452, 1660, 110, 88, 'still', 12);
  add(cardSVG(118, 112), 634, 1638, 118, 112, 'still', 13);
  add(propBook(96, 120), 820, 1630, 96, 120, 'still', 14);
})();

function sceneAt(t, c) {
  for (const d of DECO) {
    const f = gateFade(t, d.x0, d.y0, d.x1, d.y1, 0);   // fades at the frame edge instead of popping when a push/pull carries it across
    show(d.el, f > 0.001); if (f <= 0.001) continue;
    if (d.kind === 'lamp') { const k = 0.5 + 0.5 * Math.sin(t * 1.9 + d.seed); d.el.style.opacity = ((0.86 + 0.14 * k) * f).toFixed(3); d.el.style.transform = 'translate(' + (Math.sin(t * 0.9) * 5).toFixed(1) + 'px,0)'; }
    else { d.el.style.opacity = f.toFixed(3); if (d.kind === 'sway') d.el.style.transform = 'rotate(' + (Math.sin(t * 1.3 + d.seed * 2.1) * 1.6).toFixed(2) + 'deg)'; }
  }
}
