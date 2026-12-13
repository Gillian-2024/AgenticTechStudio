/* 04-frog — 青蛙判官：只举两面小旗（绿「是」/ 灰「否」），不干活、不表态。带呼吸、眨眼、旗面飘动。 */
const FROG_X = 540, FROG_Y = GROUND - 300, FROG_S = 1.15, STICK = 138, PIVOT = 70;
/* 旗上文字在旗面里的外框：宽 68、高 96，中心在旗面 y=-37（字基线 y=-18，字号 60）。
   旗子转到侧面时这个外框会跟着转，安全框和避让都要按转完的实际外框算。 */
const FT = { hw: 34, hh: 48, off: 37 };
$('frogwrap').innerHTML = '<div class="podium" style="left:' + (FROG_X - 120) + 'px;top:' + FROG_Y + 'px;width:240px;height:300px"></div>' +
  '<div id="frog" style="left:' + FROG_X + 'px;top:' + FROG_Y + 'px;transform:scale(' + FROG_S + ');transform-origin:0 0"></div>';
const arm = (side, fill, ch) => '<g data-part="arm' + side + '" transform="translate(' + (side === 'R' ? PIVOT : -PIVOT) + ',-152)">' +
  '<rect x="-7" y="-' + STICK + '" width="14" height="' + STICK + '" rx="7" fill="#8f6234" stroke="' + INK + '" stroke-width="4"/>' +
  '<circle cx="0" cy="-6" r="16" fill="#6fbf73" stroke="' + INK + '" stroke-width="4"/>' +
  '<g data-part="flag' + side + '" transform="translate(0,-' + STICK + ')"><rect x="-62" y="-86" width="124" height="86" rx="14" fill="' + fill + '" stroke="' + INK + '" stroke-width="6"/>' +
  '<text data-part="ft' + side + '" x="0" y="-18" text-anchor="middle" font-size="60" font-weight="900" fill="#fffaf0">' + ch + '</text></g></g>';
const frogEye = (s) => '<g transform="translate(' + (s * 42) + ',-246)"><circle r="32" fill="#6fbf73" stroke="' + INK + '" stroke-width="6"/>' +
  '<g data-part="feye' + s + '"><circle r="21" fill="#fffaf0"/><circle data-part="fpup' + s + '" r="10" fill="' + INK + '"/></g></g>';
$('frog').innerHTML = '<svg width="400" height="420" viewBox="-200 -340 400 420" style="overflow:visible;position:absolute;left:-200px;top:-340px">' +
  arm('L', GRAY, '否') + arm('R', GREEN, '是') +
  '<g data-part="fbody">' +
  '<ellipse cx="-50" cy="-8" rx="36" ry="13" fill="#5aa860" stroke="' + INK + '" stroke-width="5"/>' +
  '<ellipse cx="50" cy="-8" rx="36" ry="13" fill="#5aa860" stroke="' + INK + '" stroke-width="5"/>' +
  '<ellipse cx="0" cy="-92" rx="96" ry="88" fill="#6fbf73" stroke="' + INK + '" stroke-width="6"/>' +
  '<ellipse cx="0" cy="-78" rx="62" ry="54" fill="#d8efd0"/>' +
  '<g data-part="fhead"><ellipse cx="0" cy="-196" rx="88" ry="60" fill="#6fbf73" stroke="' + INK + '" stroke-width="6"/>' +
  frogEye(-1) + frogEye(1) +
  '<path d="M-40 -186 Q0 -166 40 -186" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
  '</g></svg>';
const fq = (n) => $('frog').querySelector('[data-part="' + n + '"]');
const FR = { L: fq('armL'), R: fq('armR'), tL: fq('ftL'), tR: fq('ftR'), flagL: fq('flagL'), flagR: fq('flagR'),
  body: fq('fbody'), head: fq('fhead'), eyeL: fq('feye-1'), eyeR: fq('feye1'), pupL: fq('fpup-1'), pupR: fq('fpup1') };
/* 旗上文字的实际外框（世界坐标）：按手臂转角算，含旋转后的轴对齐外框 */
const flagBox = (side, ang) => {
  const s = side === 'R' ? 1 : -1, a = ang * Math.PI / 180, r = STICK + FT.off;
  return {
    cx: FROG_X + FROG_S * s * (PIVOT + r * Math.sin(a)),
    cy: FROG_Y + FROG_S * (-152 - r * Math.cos(a)),
    hw: FROG_S * (FT.hw * Math.abs(Math.cos(a)) + FT.hh * Math.abs(Math.sin(a))),
    hh: FROG_S * (FT.hw * Math.abs(Math.sin(a)) + FT.hh * Math.abs(Math.cos(a))),
  };
};
/* 待机微动：呼吸、眨眼、旗面飘、瞳孔游移。幅度都小，只让画面有生命感，不抢戏、不改节拍。
   amb（0..1）是镜 21–22 的加成：那一段青蛙和比特都站着不动，微动要更明显才看得出画面是活的。 */
function frogIdle(t, amb) {
  const a = amb || 0;
  const br = Math.sin(t * 2.0 + 0.6), per = 3.4, ph = ((t + 1.1) % per + per) % per;
  return {
    sx: 1 + (0.010 + 0.020 * a) * br, sy: 1 - (0.018 + 0.030 * a) * br,
    headY: -(2.2 + 4.5 * a) * Math.sin(t * 2.0 + 1.4), headR: (1.5 + 3.0 * a) * Math.sin(t * 1.3 + 0.4),
    blink: ph < 0.14 ? Math.sin(Math.PI * ph / 0.14) : 0,
    swayL: (4 + 7 * a) * Math.sin(t * 2.6 + 1.1) + 5 * a * Math.sin(t * 4.7 + 0.2),
    swayR: (4 + 7 * a) * Math.sin(t * 2.3 + 2.7) + 5 * a * Math.sin(t * 4.1 + 1.4),
    pupX: (2.2 + 2.4 * a) * Math.sin(t * 0.9 + 0.3), pupY: (1.5 + 1.6 * a) * Math.sin(t * 1.1 + 1.9),
  };
}
/* raise ∈[0,1]：0 = 旗子垂下，1 = 举到头顶外侧。obstacles：牌上文字的世界矩形，旗上的字扫到就藏起来 */
function renderFrog(t, raiseN, raiseY, c, obstacles, amb) {
  const a = lerp(175, 26, c01(raiseN)), b = lerp(175, 26, c01(raiseY)), id = frogIdle(t, amb);
  FR.L.setAttribute('transform', 'translate(' + (-PIVOT) + ',-152) rotate(' + (-a).toFixed(2) + ')');
  FR.R.setAttribute('transform', 'translate(' + PIVOT + ',-152) rotate(' + b.toFixed(2) + ')');
  FR.flagL.setAttribute('transform', 'translate(0,-' + STICK + ') rotate(' + id.swayL.toFixed(2) + ')');
  FR.flagR.setAttribute('transform', 'translate(0,-' + STICK + ') rotate(' + id.swayR.toFixed(2) + ')');
  FR.body.setAttribute('transform', 'scale(' + id.sx.toFixed(4) + ',' + id.sy.toFixed(4) + ')');
  FR.head.setAttribute('transform', 'translate(0,' + id.headY.toFixed(2) + ') rotate(' + id.headR.toFixed(2) + ' 0 -150)');
  const ey = (1 - 0.9 * id.blink).toFixed(3), pt = 'translate(' + id.pupX.toFixed(2) + ',' + id.pupY.toFixed(2) + ')';
  FR.eyeL.setAttribute('transform', 'scale(1,' + ey + ')'); FR.eyeR.setAttribute('transform', 'scale(1,' + ey + ')');
  FR.pupL.setAttribute('transform', pt); FR.pupR.setAttribute('transform', pt);
  if (!c) return;
  [[FR.tL, 'L', a], [FR.tR, 'R', b]].forEach(([el, side, ang]) => {
    const bx = flagBox(side, ang);
    let on = safeBox(bx.cx, bx.cy, bx.hw, bx.hh, c);
    if (on) for (const o of obstacles || []) if (bx.cx + bx.hw > o[0] && bx.cx - bx.hw < o[2] && bx.cy + bx.hh > o[1] && bx.cy - bx.hh < o[3]) { on = false; break; }
    el.style.visibility = on ? '' : 'hidden';
  });
}
