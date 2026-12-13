/* 05-hook: shots 1-5 (交代 / 抛问 / 揭晓 / 反应 / 收口) */
const BIT_X1 = 330, DOG_X = 790, DOG_DS = 1.0;
let peekEl = null;
function buildHook() {
  peekEl = mk('div', '', $('cards'), rowDogSVG());
  peekEl.style.cssText = 'position:absolute;left:0;top:0;width:256px;height:120px;transform-origin:0 0';
  $('cards').insertBefore(peekEl, $('phone'));
}
function phoneHook(t, c) {
  if (t < S(2).start) { const p = toScreen(417, 980, c); return { x: p.x, y: p.y, s: 0.42 * c.s, rot: 0, on: 1, k: [0, 0, 0, 0], paws: true }; }
  if (t < S(4).start) {
    const t3 = S(3).start, k0 = W(3, '其实') + 0.05;
    const k = [0, 1, 2, 3].map((i) => c01((t - (k0 + i * 0.16)) / 0.85));
    const gl = W(3, '小狗');
    const btn = [0, 1, 2, 3].map((i) => win(t, gl + i * 0.07, gl + i * 0.07 + 0.75, 0.2));
    const sc = t < t3 ? [1 + 0.08 * eio((t - S(2).start - 0.15) / 0.8), 1, 1, 1] : [1, 1, 1, 1];
    return { x: 240, y: 180, s: 2.0, rot: 0, on: 1, k, btn, rowSc: sc, paws: true,
      refl: t < t3 ? 0.75 * c01((t - S(2).start) / 0.3) : 0.75 * (1 - c01((t - t3) / 0.25)), reflTilt: t < t3 ? 8 * eio((t - W(2, '高深') + 0.1) / 0.3) : 0, reflY: t < t3 ? 150 : 150 };
  }
  if (t < S(5).start) {
    const gl = W(4, '按钮');
    return { x: 556, y: 520, s: 1.08, rot: 0, on: 1, k: [1, 1, 1, 1], btn: [win(t, gl, gl + 0.7, 0.2), 0, 0, 0], paws: true };   // s<=1.08 keeps every row label inside x<=890
  }
  const m = eio((t - S(5).start - 0.1) / 0.55);
  // put down: it drops to the bench and tips flat (sy squashes it towards a top view)
  return { x: lerp(417, 120, m), y: lerp(980, 1196, m), s: lerp(0.42, 0.45, m), sy: lerp(1, 0.4, m), rot: -14 * m, on: m < 0.85 ? 1 : 0, k: [1, 1, 1, 1], paws: m < 0.2 };
}
function hookShots(t, c) {
  const s1 = S(1), s2 = S(2), s4 = S(4), s5 = S(5), s6 = S(6);
  // --- phone (screen space) ---
  const ph = phoneHook(t, c);
  renderPhone(ph);
  // --- peek dog (shot 4): rises out of the phone's top edge, tail wags twice ---
  // it only appears once the phone is in its shot-4 place: at s4.start-0.05 the phone is still the big shot-3 one
  // and the dog would stick out of its right edge
  const pk = t >= s4.start && t < s5.start;
  show(peekEl, pk);
  if (pk) {
    const up = eback((t - s4.start - 0.12) / 0.4), wag = Math.sin((t - W(4, '它')) * 13) * (t > W(4, '它') && t < W(4, '按钮') + 0.2 ? 1 : 0.25);
    // 376 = the whole dog clears the phone's top edge (520): a half-hidden dog behind the bezel reads as a clipped sprite,
    // and its tail (the thing that wags) has to be out in the open. The eback overshoot is a small hop above the edge.
    peekEl.style.transform = 'translate(566px,' + (376 + (1 - up) * 190).toFixed(1) + 'px) scale(1.2)';
    const tl = peekEl.querySelector('path'); tl.setAttribute('transform', 'rotate(' + (wag * 16).toFixed(1) + ' 248 74)');
    peekEl.querySelector('[data-part="glow"]').setAttribute('opacity', win(t, W(4, '按钮'), W(4, '按钮') + 0.7, 0.2).toFixed(3));
    // its labels sit behind the phone until the dog has risen clear of the bezel: don't leave them in the text layer there
    peekEl.querySelectorAll('text').forEach((x) => x.setAttribute('opacity', c01((up - 0.6) / 0.3).toFixed(3)));
  }
  // --- Bit ---
  const inHook = t < s6.start;
  let bp = null;
  if (inHook) {
    const look = t < s5.start ? 0.55 : lerp(0.55, 0.95, eio((t - W(5, '能') + 0.35) / 0.4));
    bp = R.compose({ x: BIT_X1, y: FEET }, R.idleBreath(t, 3), R.blinkAt(t, 3),
      { headTurn: look, headTilt: 5 + 3 * Math.sin(t * 1.4), eyes: t >= W(1, '对象') - 0.05 && t < s2.start ? 'wide' : (t >= W(5, '吗') - 0.1 ? 'wide' : 'open'), mouth: t >= W(5, '吗') - 0.1 ? 'o' : 'smile' });
    if (t >= W(1, '对象') - 0.05 && t < s2.start) { const u = c01((t - W(1, '对象') + 0.05) / 0.3); bp.headTilt = 5 + 9 * bump(u); }
  }
  return bp;
}
