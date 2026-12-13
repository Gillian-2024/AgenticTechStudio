/* 02-bit: Bit the mouse (S01 rig + apron) and the reaching paw overlay */
const BS = 1.5;                                   // Bit scale → about 300 px tall on screen
const BIT_BOX = { x: -156.5, y: -215, w: 250, h: 225 };   // left edge = the tail's ink (156.5 rig units), so the box never leaves the frame before the ink does   // left edge = the tail's ink, so the element box never leaves the frame before the ink does
const BIT_INK = { l: -236, r: 116, t: -302, b: 14 };     // Bit's ink box relative to his feet (tail reaches 228 px left)
const bitVis = (p, c) => inFrame(c, p.x + BIT_INK.l, p.y + BIT_INK.t, p.x + BIT_INK.r, p.y + BIT_INK.b, 4);
const bitFade = (p, t) => gateFade(t, p.x + BIT_INK.l, p.y + BIT_INK.t, p.x + BIT_INK.r, p.y + BIT_INK.b, 4);   // 0..1, fades when a push/pull carries him across the frame edge
const R = MouseRig;
let bitEl = null, bitSh = null, armSvg = null, armLine = null, armLine2 = null, armPaw = null;

function mountBit() {
  const host = $('bit');
  const w = mk('div', '', host);
  w.innerHTML = R.svg('bitSvg', { body: '#c7bfd6', sign: false, scale: BS });   // not 'bit': #bit is already the layer div
  bitEl = w.firstChild;
  bitEl.setAttribute('viewBox', BIT_BOX.x + ' ' + BIT_BOX.y + ' ' + BIT_BOX.w + ' ' + BIT_BOX.h);
  bitEl.setAttribute('width', BIT_BOX.w * BS); bitEl.setAttribute('height', BIT_BOX.h * BS);
  // apron: cream bib + neck strap + waist tie + pocket, drawn on the chest so it follows the rig
  const chest = bitEl.querySelector('[data-part="chest"]');
  chest.insertAdjacentHTML('beforeend',
    '<path d="M-30 -112 L-16 -96 M30 -112 L16 -96" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M-26 -98 L26 -98 L38 -30 Q0 -18 -38 -30 Z" fill="#fff4e4" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M-36 -62 L-66 -56 M36 -62 L66 -56" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="-16" y="-60" width="32" height="20" rx="6" fill="#f3e3c8" stroke="' + INK + '" stroke-width="4"/>');
  bitSh = mk('div', 'shadow', host);
  // reaching paw (screen-independent world overlay, sized to its own bbox)
  // no viewBox: the path below is written in world px, so user units must stay 1:1 with px
  armSvg = mk('div', '', $('arm'), '<svg width="10" height="10" style="overflow:visible;position:absolute;left:0;top:0">' +
    '<path d="" stroke="' + INK + '" stroke-width="26" stroke-linecap="round" fill="none"/>' +
    '<path d="" stroke="#c7bfd6" stroke-width="16" stroke-linecap="round" fill="none"/>' +
    '<circle r="20" fill="#c7bfd6" stroke="' + INK + '" stroke-width="6"/></svg>');
  armSvg = armSvg.firstChild;
  const ps = armSvg.querySelectorAll('path'); armLine = ps[0]; armLine2 = ps[1]; armPaw = armSvg.querySelector('circle');
}
function applyBit(p) {
  // the rig's own y is the height above the floor line in rig units (negative = airborne); this film keeps
  // p.y in world px, so hand the rig the relative value and park the element on the floor line instead
  const yr = (p.y - FEET) / BS;
  R.pose(bitEl, Object.assign({}, p, { y: yr, blink: Math.min(p.blink || 0, 0.78) }));   // 0.78 = the lid never closes to a sliver
  bitEl.style.transform = 'translate(' + (p.x + BIT_BOX.x * BS).toFixed(1) + 'px,' + (FEET + BIT_BOX.y * BS).toFixed(1) + 'px)';
  const s = R.shadow(Object.assign({}, p, { y: yr }));
  bitSh.style.left = p.x.toFixed(1) + 'px'; bitSh.style.top = FEET + 'px';
  bitSh.style.transform = 'scale(' + (s.scaleX * 0.9).toFixed(3) + ',' + s.scaleY.toFixed(3) + ')';
  bitSh.style.opacity = (p._op == null ? 1 : p._op) * s.opacity;
  bitEl.style.opacity = (p._op == null ? 1 : p._op).toFixed(3);
  show(bitEl, p._vis !== false); show(bitSh, p._vis !== false);
}
// paw reaching from (sx,sy) to (tx,ty); k = 0..1 extension. Hidden when k<=0.
function armAt(sx, sy, tx, ty, k) {
  if (k <= 0.001) { show(armSvg, false); return; }
  const ex = lerp(sx, tx, k), ey = lerp(sy, ty, k);
  const x0 = Math.min(sx, ex) - 22, y0 = Math.min(sy, ey) - 22, w = Math.abs(ex - sx) + 44, h = Math.abs(ey - sy) + 44;
  armSvg.style.left = x0.toFixed(1) + 'px'; armSvg.style.top = y0.toFixed(1) + 'px';
  armSvg.setAttribute('width', w.toFixed(1)); armSvg.setAttribute('height', h.toFixed(1));
  const d = 'M' + (sx - x0).toFixed(1) + ' ' + (sy - y0).toFixed(1) + ' Q' + ((sx + ex) / 2 - x0).toFixed(1) + ' ' + (Math.min(sy, ey) - 26 - y0).toFixed(1) + ' ' + (ex - x0).toFixed(1) + ' ' + (ey - y0).toFixed(1);
  armLine.setAttribute('d', d); armLine2.setAttribute('d', d);
  armPaw.setAttribute('cx', (ex - x0).toFixed(1)); armPaw.setAttribute('cy', (ey - y0).toFixed(1));
  show(armSvg, true);
}
