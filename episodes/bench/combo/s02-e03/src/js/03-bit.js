/* 03-bit — 比特（沿用 S01 老鼠形象，卸下信封，系一条围裙）。纯姿态函数，无状态。 */
const BIT_S = 1.8;
$('bitwrap').innerHTML = '<div id="bit" style="position:absolute;left:0;top:0"></div><div class="shadow" id="bitShadow"></div>';
$('bit').innerHTML = R.svg('bitRig', { scale: BIT_S, sign: false });
/* 围裙：挂在 chest 组里，跟着身体的挤压一起动 */
(function () {
  const chest = $('bitRig').querySelector('[data-part="chest"]');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('data-part', 'apron');
  g.innerHTML = '<path d="M-30 -100 L-46 -112 M30 -100 L46 -112" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M-32 -84 L32 -84 L40 -22 Q0 -8 -40 -22 Z" fill="#d8b48a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="-15" y="-56" width="30" height="22" rx="5" fill="#c79f72" stroke="' + INK + '" stroke-width="3"/>';
  chest.appendChild(g);
})();
const BIT = { el: $('bitRig'), sh: $('bitShadow'), wrap: $('bit'), ears: $('bitRig').querySelector('[data-part="ears"]') };

/* 走路：x 走 eio，y 是小碎步的弧线，落脚处挤压、起步处拉伸 */
function bitWalk(u, from, to) {
  if (u <= 0) return { x: from, y: 0, squash: 0, lean: 0 };
  if (u >= 1) return { x: to, y: 0, squash: 0, lean: 0 };
  const dir = Math.sign(to - from) || 1, steps = Math.max(2, Math.round(Math.abs(to - from) / 90));
  const q = eio(u), ph = (u * steps) % 1;
  return {
    x: lerp(from, to, q),
    y: -22 * Math.sin(Math.PI * ph) * (0.55 + 0.45 * bump(u)),
    squash: ph < 0.14 ? 0.5 * (1 - ph / 0.14) : ph > 0.86 ? 0.55 * ((ph - 0.86) / 0.14) : -0.22 * Math.sin(Math.PI * ph),
    lean: 7 * dir * bump(u),
  };
}
/* 转身：先向反方向蓄一点，再转过去（headTurn 从 a 到 b） */
function bitTurn(u, a, b) { const e = eio(u); return { headTurn: lerp(a, b, e), headTilt: 5 * bump(u) * Math.sign(b - a || 1) }; }
/* 点头 */
function bitNod(u, n) { const k = u * (n || 2); return { headTilt: 12 * Math.abs(Math.sin(Math.PI * k)) * bump(u) }; }

/* st: {x, y, squash, lean, headTurn, headTilt, eyes, mouth, blink, puff, tail, ear}
   tail / ear 是待机加成的尾巴摆角和耳朵抖动倍数（镜 21–22 用），缺省不改变原有动作 */
function renderBit(t, st) {
  /* pose 的 y 是 SVG 用户单位（未乘缩放），换算成世界像素要除以 BIT_S */
  const gy = GROUND / BIT_S;
  const p = R.compose(
    { x: 0, y: 0, squash: 0, lean: 0, headTurn: 0, headTilt: 0, eyes: 'open', mouth: 'smile', chestPuff: 0 },
    R.idleBreath(t, 3), R.blinkAt(t, 3),
    { x: st.x || 0, y: gy + (st.y || 0), squash: st.squash || 0, lean: st.lean || 0, headTurn: st.headTurn || 0, headTilt: st.headTilt || 0,
      chestPuff: st.puff || 0, tailPhase: st.tail || 0 },
    st.eyes ? { eyes: st.eyes } : null, st.mouth ? { mouth: st.mouth } : null,
    st.blink ? { blink: st.blink } : null);
  p.x = 0; p.y = 0; p.blink = Math.min(0.7, p.blink || 0);
  R.pose(BIT.el, p);
  /* 耳朵每隔 2.9 秒抖一下（站着不动时也有活气） */
  const eph = ((t + 0.7) % 2.9 + 2.9) % 2.9, tw = eph < 0.2 ? Math.sin(Math.PI * eph / 0.2) : 0;
  const ek = 1 + 1.3 * (st.ear || 0);
  BIT.ears.setAttribute('transform', 'translate(0,' + (-3.5 * ek * tw).toFixed(2) + ') rotate(' + (5 * ek * tw).toFixed(2) + ')');
  BIT.wrap.style.transform = 'translate(' + (st.x || 0).toFixed(1) + 'px,' + (GROUND + (st.y || 0)).toFixed(1) + 'px)';
  const air = st.y || 0, h = 1 - Math.min(0.5, -air / 300);
  const sx2 = h * Math.pow(1 - 0.3 * clamp(st.squash || 0, -1, 1), -0.5);
  BIT.sh.style.transform = 'translate(' + (st.x || 0).toFixed(1) + 'px,' + GROUND + 'px) scale(' + sx2.toFixed(3) + ',' + h.toFixed(3) + ')';
  BIT.sh.style.opacity = (0.4 + 0.6 * h).toFixed(3);
}
