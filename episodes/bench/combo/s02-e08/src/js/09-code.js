/* 09-code: shots 20-23 — the same thing written as code; the blueprint (class) makes two dogs */
const CODE = ['class Dog:', '    def __init__(self, name):', '        self.name = name', '        self.hungry = True', '',
  '    def feed(self):', '        self.hungry = False', '', 'a = Dog("豆豆")', 'b = Dog("球球")', 'a.feed()',
  'print(a.name, a.hungry)', 'print(b.name, b.hungry)'];
const CODE_T0 = W(20, '写成'), CODE_T1 = W(20, '这样') + 0.15;
const RIM3 = W(22, '喂') + 0.45;
let codeEls = [], outEl = null, codeLink = null;

function buildCode() {
  const c = $('code');
  c.innerHTML = CODE.map((s) => '<div class="ln"><i></i>' + (s.replace(/ /g, '&nbsp;') || '&nbsp;') + '</div>').join('');
  codeEls = [...c.children].map((d) => ({ el: d, hl: d.querySelector('i') }));
  outEl = $('out'); outEl.innerHTML = '<b>输出</b><span>豆豆 False</span><span>球球 True</span>';
  const wrap = mk('div', '', $('hud'), '<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">' +
    '<path d="" fill="none" stroke="' + PURPLE + '" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>' +
    '<path d="" fill="none" stroke="' + PURPLE + '" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/></svg>');
  codeLink = wrap.firstChild; $('hud').appendChild(codeLink); wrap.remove();   // no zero-height wrapper left behind
}
function codeShots(t, c) {
  const s20 = S(20), s21 = S(21), s22 = S(22), s23 = S(23);
  const cw = eio((t - s20.start - 0.02) / 0.35);
  const card = $('code'); show(card, cw > 0.001); card.style.opacity = cw.toFixed(3);
  card.style.transform = 'scale(' + (0.9 + 0.1 * eo(cw)).toFixed(3) + ')'; card.style.transformOrigin = '346px 480px';
  const glow = (1 - c01((t - s23.start) / 0.8)) * (t >= W(21, '图纸') - 0.1 ? 1 : 0);
  card.style.boxShadow = '0 0 0 ' + (8 * glow).toFixed(1) + 'px rgba(122,74,214,' + (0.22 * glow).toFixed(3) + ')';
  const strong = { 0: win(t, W(21, '图纸') - 0.05, W(21, '造出') - 0.02, 0.2), 8: win(t, W(21, '造出') - 0.05, s21.end - 0.05, 0.2),
    9: win(t, W(21, '两只') - 0.05, s21.end - 0.05, 0.2), 10: win(t, W(22, '喂') - 0.05, s22.end - 0.02, 0.2),
    11: win(t, RIM3 - 0.05, s23.end, 0.2), 12: win(t, W(22, '另') - 0.05, s23.end, 0.2) };
  codeEls.forEach((o, i) => {
    const ti = CODE_T0 + i * (CODE_T1 - CODE_T0) / 12, rev = eio((t - ti) / 0.22);
    o.el.style.opacity = (0.18 + 0.82 * rev).toFixed(3);
    const h = Math.max(bump(c01((t - ti) / 0.55)) * 0.7, strong[i] || 0);
    o.hl.style.opacity = h.toFixed(3); o.hl.style.background = strong[i] > 0.02 ? 'rgba(255,201,60,.55)' : 'rgba(122,74,214,.16)';
  });
  // output panel
  const ow = eio((t - RIM3 + 0.1) / 0.25);
  show(outEl, ow > 0.001); outEl.style.opacity = ow.toFixed(3);
  outEl.style.transform = 'translate(' + ((1 - eo(ow)) * 30).toFixed(1) + 'px,0)';
  const sp = outEl.querySelectorAll('span');
  sp[0].style.opacity = eio((t - RIM3) / 0.2).toFixed(3);
  sp[1].style.opacity = eio((t - W(22, '另') + 0.05) / 0.2).toFixed(3);
  // links from the blueprint to the two dogs
  const hy = 960 + (FEET - 380 - c.cy) * c.s, hxA = 540 + (DA_X - c.cx) * c.s, hxB = 540 + (DB_X - c.cx) * c.s;
  const l1 = win(t, W(21, '图纸') - 0.05, W(21, '造出') - 0.02, 0.25), l2 = win(t, W(21, '造出') - 0.05, s21.end - 0.05, 0.25);
  const ps = codeLink.querySelectorAll('path');
  const draw = (p, x0, x1, k) => { p.setAttribute('d', 'M' + x0 + ' 756 Q' + ((x0 + x1) / 2).toFixed(1) + ' ' + (760 + (hy - 760) * 0.4).toFixed(1) + ' ' + x1.toFixed(1) + ' ' + hy.toFixed(1)); p.setAttribute('opacity', k.toFixed(3)); };
  draw(ps[0], 330, hxA, Math.max(l1, l2)); draw(ps[1], 430, hxB, Math.max(l1, l2));
  show(codeLink, l1 > 0.001 || l2 > 0.001);
  // ---- dogs (front view, belly open) + Bit looking up at the board ----
  const turn = 1 - eio((t - s20.start - 0.02) / 0.42);
  const A = boxesFor(t, '豆豆', hungryA(t)), B = boxesFor(t, '球球', { val: '饿', rim: 0 });
  const look = eio((t - s20.start - 0.3) / 0.4), bl = t >= s23.start + 0.15 && t < s23.start + 0.4 ? bump((t - s23.start - 0.15) / 0.25) : 0;
  dogPose(dogA, { x: DA_X, y: FEET, sc: DSC, vis: inFrame(c, DA_X - 190 * DSC, FEET - 545 * DSC, DA_X + 190 * DSC, FEET + 20, 4), turn, hatch: 1, xray: 0,
    tail: 11 * Math.sin(t * 2.4 + 1.2), squash: -0.03 * Math.sin(t * 2.1), headTilt: -6 * look, headTurn: -0.5 * look, blink: Math.max(bl, blinkAt2(t, 5)), boxes: A });
  dogPose(dogB, { x: DB_X, y: FEET, sc: DSC, vis: inFrame(c, DB_X - 190 * DSC, FEET - 545 * DSC, DB_X + 190 * DSC, FEET + 20, 4), turn, hatch: 1, xray: 0,
    tail: 11 * Math.sin(t * 2.9 + 2.6), squash: -0.03 * Math.sin(t * 2.6 + 1), headTilt: -6 * look, headTurn: -0.7 * look, blink: Math.max(bl, blinkAt2(t, 9)), boxes: B });
  let bp = null;
  if (t >= s20.start) bp = R.compose({ x: BIT_X2, y: FEET }, R.idleBreath(t, 3), R.blinkAt(t, 3), { headTurn: 0.55, headTilt: -9, eyes: 'open', mouth: 'smile' });
  return { bp, arm: null };
}
