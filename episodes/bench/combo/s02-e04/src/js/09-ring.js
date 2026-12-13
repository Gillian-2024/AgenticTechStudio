/* 09-ring — 环形路线：地面上的椭圆轨道 + 三个站位 + 末端弯回第一张的箭头。 */
const RG = L.loop, RING_BOX = [-RG.rx - 30, -RG.ry - 30, 2 * RG.rx + 60, 2 * RG.ry + 60];
const RING_D = 'M' + (-RG.rx) + ' 0 A' + RG.rx + ' ' + RG.ry + ' 0 0 1 ' + RG.rx + ' 0 A' + RG.rx + ' ' + RG.ry + ' 0 0 1 ' + (-RG.rx) + ' 0';
const ringEl = mk('wring',
  '<svg id="ring" viewBox="' + RING_BOX.join(' ') + '" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<path data-part="base" pathLength="1" d="' + RING_D + '" fill="none" stroke="' + C.sandDark + '" stroke-width="18" stroke-linecap="round"/>' +
  '<path data-part="flow" pathLength="1" d="' + RING_D + '" fill="none" stroke="' + C.yellow + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.05 0.05"/>' +
  '<g data-part="arrow" transform="translate(' + f1(-0.34 * RG.rx) + ',' + f1(0.94 * RG.ry) + ') rotate(-172)">' +
  '<path d="M-30 -24 L26 0 L-30 24 L-18 0 Z" fill="' + C.yellow + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/></g>' +
  [180, 270, 360].map((phi) => { const p = ringPt(phi), x = p.x - RG.cx, y = p.y - RG.cy; return '<ellipse data-part="dot" cx="' + f1(x) + '" cy="' + f1(y) + '" rx="20" ry="9" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>'; }).join('') +
  '</svg>');
shrink(ringEl, RING_BOX, 1);
const RING = { base: ringEl.querySelector('[data-part="base"]'), flow: ringEl.querySelector('[data-part="flow"]'), arrow: ringEl.querySelector('[data-part="arrow"]'), dots: [...ringEl.querySelectorAll('[data-part="dot"]')] };

/* 环路状态：画出进度、亮度（暗 / 亮 / 灰 / 灭）、箭头是否出现 */
function ringState(t) {
  const s = { show: t >= T.ringDraw0 && t < S(18).start, prog: 1, glow: 0, gray: false, arrow: 0, x: RG.cx, y: RG.cy, sc: 1, op: 1 };
  if (t < S(13).start) {
    s.prog = t < T.ringDraw0 ? 0 : eio((t - T.ringDraw0) / (T.ringDraw1 - T.ringDraw0));
    s.arrow = t >= T.arrowBack ? eback((t - T.arrowBack) / 0.35) : 0;
    s.glow = t >= T.arrowOn && t < T.stop ? Math.min(1, 0.55 + 0.45 * c01((t - T.arrowOn) / 2.5)) : (t >= T.arrowBack && t < T.arrowOn ? 0.3 : 0);
    s.gray = t >= T.stop;
  } else if (t < S(14).start) {                          // 镜 13：连同三张卡折进两行代码
    const k = eio((t - T.fold0) / (T.fold1 - T.fold0));
    s.x = lerp(RG.cx, L.codeX, k); s.y = lerp(RG.cy, 610, k); s.sc = lerp(1, 0.2, k); s.op = 1 - c01((k - 0.6) / 0.4); s.gray = true;
    if (t >= T.gather) s.sc *= lerp(1, 0.9, eio((t - T.gather) / 0.5));
  } else if (t < S(17).start) {                          // 镜 14–16：回来；镜 15 箭头灭，镜 16 重新亮起
    s.prog = eio((t - T.unfold) / 0.55);
    s.arrow = s.prog > 0.9 ? 1 : 0;
    s.gray = (t >= T.gray15 && t < S(16).start);
    s.glow = (t >= T.unfold && t < T.gray15) ? 0.6 : (t >= S(16).start ? 0.9 : 0);
  } else {                                               // 镜 17：收拢到右上方，和计数器、代码卡并排，亮绿光
    const k = eio((t - T.recap) / 0.7);
    s.x = lerp(RG.cx, LOOP_X + 900, k); s.y = lerp(RG.cy, 640, k); s.sc = lerp(1, 0.42, k);
    s.glow = 0; s.green = true;
  }
  return s;
}
function renderRing(t, c) {
  const s = ringState(t);
  const vis = s.show && s.op > 0.02 && showIn(ringEl, s.x, RG.rx * s.sc + 30, c);
  ringEl.style.visibility = vis ? '' : 'hidden';
  if (!vis) return;
  ringEl.style.opacity = f3(s.op);
  RING.base.setAttribute('stroke-dasharray', f3(Math.max(0.001, s.prog)) + ' 1');
  RING.base.setAttribute('stroke', s.green ? C.green : (s.gray ? C.grayLine : C.sandDark));
  const fl = s.green ? 1 : s.glow;
  RING.flow.setAttribute('opacity', f3(fl));
  RING.flow.setAttribute('stroke', s.green ? C.greenSoft : C.yellow);
  if (s.green) RING.flow.setAttribute('stroke-dasharray', '1 0');
  else { RING.flow.setAttribute('stroke-dasharray', '0.06 0.06'); RING.flow.setAttribute('stroke-dashoffset', f3(-((t * 0.45) % 1))); }
  RING.arrow.setAttribute('opacity', f3(s.gray ? 0.35 : (s.arrow > 0.02 ? 1 : 0)));
  RING.arrow.setAttribute('transform', 'translate(' + f1(-0.34 * RG.rx) + ',' + f1(0.94 * RG.ry) + ') rotate(-172) scale(' + f3(Math.max(0.02, s.arrow) * (s.green ? 0.9 : 1)) + ')');
  RING.dots.forEach((d, i) => d.setAttribute('opacity', f3(s.prog > [0.02, 0.35, 0.68][i] ? 1 : 0)));
  put(ringEl, s.x, s.y, ' scale(' + f3(s.sc) + ')');
}
