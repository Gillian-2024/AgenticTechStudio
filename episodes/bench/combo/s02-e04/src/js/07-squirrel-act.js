/* 07-squirrel-act — 松鼠的表演与计数器的摆放：按一下、抬手指回开头、点头、搁下计数器、打瞌睡。 */
function sqState(t) {
  const hook = t < S(6).start;
  const x = hook ? L.hook.sq : L.loop.sq, y = 1262;
  const s = { x, y, hop: 0, squash: 0, lean: 0, headTilt: 0, headTurn: 0, eyes: 'open', blink: 0, mouth: 'smile', tail: 6 * Math.sin(t * 2.1), arm: 0, paws: 0 };
  const br = Math.sin(t * 2.3 + 1.2);
  s.squash += -0.04 * br;
  const idle = ((t + 1.7) % 3.4);
  if (idle < 0.12) s.blink = bump(idle / 0.12);
  if (hook) {                                             // 钩子：看着卡堆；计数器翻到一百万时低头看它
    s.headTurn = -0.7; s.headTilt = -6;
    if (t >= T.count1M) { const k = eback((t - T.count1M) / 0.35); s.headTilt = 12 * c01(k); s.headTurn = -0.2; s.hop = -18 * bump(c01((t - T.count1M) / 0.35)); s.eyes = 'wide'; }
  } else {
    s.headTurn = 0.6;                                      // 循环场景：朝右看着环路
    const pk = pressK(t);                                  // 每按一下：身体一沉
    s.squash += 0.22 * pk; s.headTilt += 8 * pk;
    if (t >= T.point - 0.25 && t < T.back0 + 0.3) { const k = eback((t - T.point + 0.25) / 0.35) * (1 - c01((t - T.back0) / 0.3)); s.arm = c01(k); s.headTurn = 0.9; }
    const nd = R.local(t, T.nod, 0.5); if (nd != null) { const b = bump(nd); s.headTilt += 14 * b; s.squash += 0.14 * b; s.eyes = b > 0.3 ? 'happy' : 'open'; }
    if (t >= T.aside && t < T.aside + 0.6) { const k = eio((t - T.aside) / 0.5); s.paws = k; s.lean = 8 * bump(k); s.headTilt += 10 * bump(k); }
    if (t >= T.aside + 0.6) s.paws = 1;
    if (t >= T.frogIn && t < S(16).start) { s.headTurn = 1; s.headTilt = -8; }
    if (t >= S(16).start && t < S(17).start) {             // 镜 16：忘了按，打瞌睡
      s.eyes = 'closed'; s.mouth = 'flat'; s.headTilt = 16 + 6 * Math.sin(t * 2.2); s.headTurn = 0.3; s.squash += 0.1;
    }
    if (t >= S(17).start) { s.headTurn = 0.7; s.headTilt = -10; s.eyes = t < S(18).start ? 'happy' : 'open'; }
  }
  return s;
}
/* 计数器：抱在胸前；镜 14 搁到脚边；镜 17 收到右上方和环路、代码卡并排 */
function cntState(t) {
  const s = sqState(t);
  let x = s.x, y = s.y - 50, rot = 0, sc = 1, drop = 0;
  if (t >= T.aside && t < S(17).start) { const k = eio((t - T.aside) / 0.5); drop = k; x = s.x - 26 * k; y = s.y - 50 + 22 * k; rot = -6 * k; }
  if (t >= T.recap) { const k = eio((t - T.recap) / 0.7); x = lerp(s.x - 26, LOOP_X + 200, k); y = lerp(s.y - 28, 640, k); sc = lerp(1, 0.55, k); rot = lerp(-6, 0, k); }
  return { x, y, rot, sc, drop };
}
function renderSq(t, c) {
  const s = sqState(t), cs = cntState(t);
  s.blink = Math.min(s.blink, 0.62);                           // 眨眼只压到 38%，不把眼睛压成一条线
  const on = showIn(sqEl, s.x, 165, c) && s.y > viewY(c)[0] - 20;   // 抱着计数器时两只爪子各伸出 165px
  sqEl.style.visibility = on ? '' : 'hidden'; sqShadow.style.visibility = on ? '' : 'hidden';
  cntEl.style.visibility = showIn(cntEl, cs.x + 10, 150, c) && cs.y > viewY(c)[0] - 20 ? '' : 'hidden';
  if (!on) { cntEl.style.visibility = 'hidden'; return; }
  const sy = 1 - 0.3 * clamp(s.squash, -1, 1), sx = Math.pow(sy, -0.5);
  SQ.body.setAttribute('transform', 'translate(0,' + f1(s.hop) + ') rotate(' + f2(s.lean) + ') scale(' + f3(sx) + ',' + f3(sy) + ')');
  SQ.head.setAttribute('transform', 'translate(' + f1(s.headTurn * 7) + ',-205) rotate(' + f2(s.headTilt) + ')');
  SQ.face.setAttribute('transform', 'translate(' + f1(s.headTurn * 7) + ',0)');
  SQ.tail.setAttribute('transform', 'rotate(' + f2(clamp(s.tail, -30, 30)) + ' -24 -36)');
  for (const k in sqEye) sqEye[k].setAttribute('opacity', k === s.eyes ? 1 : 0);
  const ey = s.eyes === 'closed' || s.eyes === 'happy' ? 1 : Math.max(0.08, 1 - s.blink);
  SQ.eyes.setAttribute('transform', 'translate(0,-6) scale(1,' + f3(ey) + ') translate(0,6)');
  for (const k in sqMouth) sqMouth[k].setAttribute('opacity', k === s.mouth ? 1 : 0);
  /* 两只爪子：抱着计数器（爪子跟着计数器上沿两角走）/ 搁下后收回来 / 抬手指向环路开头 */
  const gx = (cs.x - s.x) / SQ_S, gy = (cs.y - 56 - s.y) / SQ_S;      // 计数器上沿在松鼠本地坐标里的位置
  const px = lerp(gx + 118, 62, s.paws), py = lerp(gy, -62, s.paws);
  const hx = lerp(px, 150, s.arm), hy = lerp(py, -175, s.arm);
  SQ.pawL.setAttribute('cx', f1(-px)); SQ.pawL.setAttribute('cy', f1(py));
  SQ.pawR.setAttribute('cx', f1(hx)); SQ.pawR.setAttribute('cy', f1(hy));
  const arm = 'M46 -150 Q' + f1(90 + 30 * s.arm) + ' ' + f1(-150 - 20 * s.arm) + ' ' + f1(hx) + ' ' + f1(hy);
  const arm2 = 'M-46 -150 Q' + f1(-90 - 30 * s.arm) + ' ' + f1(-150 - 20 * s.arm) + ' ' + f1(-px) + ' ' + f1(py);
  SQ.armL.setAttribute('d', arm); SQ.armL2.setAttribute('d', arm); SQ.armR.setAttribute('d', arm2); SQ.armR2.setAttribute('d', arm2);
  const armOn = s.arm > 0.02 || s.paws < 0.98;
  show(SQ.armL, armOn); show(SQ.armL2, armOn); show(SQ.armR, armOn); show(SQ.armR2, armOn);
  put(sqEl, s.x, s.y);
  sqShadow.style.left = f1(s.x) + 'px'; sqShadow.style.top = f1(s.y + 8) + 'px'; sqShadow.style.opacity = f3(0.9 - 0.3 * clamp(-s.hop / 60, 0, 1));
  /* 计数器 */
  const n = countAt(t), txt = n.toLocaleString('en-US');
  setT(CNT.num, txt);
  CNT.num.setAttribute('font-size', f1(Math.min(64, 200 / (txt.length * 0.62))));
  CNT.needle.setAttribute('transform', 'translate(0,-56) rotate(' + f1(-90 + 18 * Math.min(10, n)) + ')');
  CNT.btn.setAttribute('transform', 'translate(0,' + f1(9 * pressK(t)) + ')');
  const tOn = (t >= T.target && t < T.aside) || t >= T.recap;
  const tk = tOn ? (t >= T.recap ? 1 : eback((t - T.target) / 0.4)) : 0;
  CNT.target.setAttribute('opacity', tOn ? 1 : 0);
  CNT.target.setAttribute('transform', 'translate(108,-175) scale(' + f3(Math.max(0.02, tk)) + ') translate(-108,175)');
  const hit = t >= T.hit10 && t < T.zero;                 // 到数：目标牌亮绿
  CNT.trect.setAttribute('fill', hit ? C.greenSoft : C.paper); CNT.trect.setAttribute('stroke', hit ? C.green : C.ink);
  const red = t >= T.stuck0 && t < S(17).start && Math.floor((t - T.stuck0) * 5) % 2 === 0;   // 镜 16：卡住闪红
  CNT.box.setAttribute('stroke', red ? C.red : C.ink); CNT.win.setAttribute('fill', red ? C.redSoft : C.cream);
  put(cntEl, cs.x, cs.y, ' rotate(' + f2(cs.rot) + 'deg) scale(' + f3(cs.sc) + ')');
}
