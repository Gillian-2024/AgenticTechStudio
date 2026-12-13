/* 07-bit — 主角比特：镜 6 起站在工作台旁照卡执行；镜 16 把多出来的空盘推回盘子架。 */
const bitEl = mountBit('charLayer', 'bit');
const bitShadow = mk('charLayer', '<div class="shadow"></div>');
const bitEars = bitEl.querySelector('[data-part="ears"]');
const FLOOR = { x: 880, gy: GROUND };

function bitPose(t) {
  const p = R.compose({}, R.idleBreath(t, 11), R.blinkAt(t, 11));
  const add = (o) => { for (const k in o) { if (typeof o[k] === 'string') { if (o[k]) p[k] = o[k]; } else p[k] = (p[k] || 0) + o[k]; } };
  const hopAt = (a, d) => { const u = R.local(t, a, d); if (u != null) add({ y: -30 * Math.sin(Math.PI * u), squash: u < 0.2 ? 0.3 * (u / 0.2) : u > 0.85 ? 0.35 * ((u - 0.85) / 0.15) : -0.12 }); };
  p.x = FLOOR.x; p.gy = FLOOR.gy; p.flip = 1; p.opacity = t < S(6).start ? 0 : 1;
  /* 镜 15 末尾 → 镜 16：走到盘子架旁（跨镜连续，不在切点跳位） */
  const walk0 = T.ok15 + 0.25, walk1 = T.walk16 + 0.45;
  if (t >= walk0 && t < S(17).start) {
    const u = c01((t - walk0) / (walk1 - walk0)), pk = eio((t - T.push16) / 0.4);
    p.x = lerp(FLOOR.x, 1330, eio(u)) + 110 * pk;
    if (u < 1) add({ y: -16 * Math.sin(Math.PI * u), lean: 6 });
  }
  const nod = (a) => { const u = R.local(t, a, 0.3); if (u != null) add({ headTilt: 12 * bump(u) }); };
  /* 镜 6：拍拍胸脯 → 摇头 → 摊手指向写卡的手 */
  if (t >= S(6).start && t < S(7).start) {
    const pat = win(t, T.pat6[0] - 0.05, T.pat6[1] + 0.3, 0.12);
    add({ handX: 12 * pat, handY: -14 * pat + 9 * pat * Math.sin((t - T.pat6[0]) * 32), chestPuff: 0.6 * pat, lean: -2 * pat });
    const su = R.local(t, T.shake6, 0.85);
    if (su != null) { const d = R.shakeHead(su, 3); add({ headTilt: d.headTilt, headTurn: d.headTurn }); p.eyes = d.eyes; p.mouth = d.mouth; }
    if (t >= T.spread6) { const k = eio((t - T.spread6) / 0.3); add({ handX: 150 * k, handY: -40 * k, headTurn: 0.9 * k, headTilt: -8 * k, lean: 4 * k }); }
  }
  /* 镜 7：看一眼订单牌，点头 */
  if (t >= S(7).start && t < S(8).start) {
    const k = eio((t - T.look7) / 0.3);
    add({ headTurn: 0.9 * k, headTilt: -10 * k });
    nod(T.nod7[0]); nod(T.nod7[1]);
    if (t >= T.nod7[0]) { p.eyes = 'happy'; p.mouth = 'smile'; }
  }
  /* 镜 9：照卡执行，每按一下看一眼盘子；第 4 盘亮红灯 */
  if (t >= S(9).start && t < S(10).start) {
    T.press9.forEach((x) => hopAt(x + 0.05, 0.3));
    add({ headTurn: 0.85, headTilt: -6 });
    if (t >= T.red9) add({ eyes: 'wide', mouth: 'o', headTilt: -12, lean: -4 });
  }
  /* 镜 10：盯着第 4 盘，耳朵竖起 */
  if (t >= S(10).start && t < S(11).start) {
    add({ headTurn: 0.9, headTilt: -8, eyes: 'wide', mouth: 'o' });
    add({ ears: eback(c01((t - T.ears10) / 0.3)) });
  }
  /* 镜 13：来回看订单牌和 4 盘，挠头 */
  if (t >= S(13).start && t < S(14).start) {
    const a = t < T.look13b ? 0.95 : 0.6, b = t < T.look13b ? -14 : -2;
    add({ headTurn: a, headTilt: b, eyes: 'wide', mouth: 'flat' });
    const sc = win(t, T.scratch13, T.scratch13 + 0.55, 0.12);
    add({ handX: 34 * sc, handY: -150 * sc + 7 * sc * Math.sin((t - T.scratch13) * 34), headTilt: 5 * sc });
  }
  /* 镜 15：重跑，3 盘正好 */
  if (t >= S(15).start && t < S(16).start) {
    T.rerun15.forEach((x) => hopAt(x + 0.05, 0.26));
    add({ headTurn: 0.85, headTilt: -6 });
    if (t >= T.ok15) { const k = eio((t - T.ok15) / 0.3); add({ eyes: 'happy', mouth: 'smile', chestPuff: k, lean: -3 * k }); }
  }
  /* 镜 16：把多出来的空盘推回盘子架，拍拍围裙 */
  if (t >= S(16).start && t < S(17).start) {
    add({ headTurn: 0.85, headTilt: -6 });
    const reach = win(t, T.push16 - 0.12, T.push16 + 0.42, 0.12);
    add({ handX: 170 * reach, handY: -12 * reach, lean: 7 * reach });
    const pt = win(t, T.pat16, T.pat16 + 0.5, 0.14);
    add({ handX: 10 * pt, handY: 14 * pt + 9 * pt * Math.sin((t - T.pat16) * 30), lean: -2 * pt, eyes: pt > 0.5 ? 'happy' : '' });
  }
  /* 镜 17：指向写卡的那只手 */
  if (t >= S(17).start && t < S(18).start) {
    add({ headTurn: 0.6, headTilt: -6 });
    if (t >= T.point17) { const k = eio((t - T.point17) / 0.3); add({ handX: 150 * k, handY: -52 * k, headTurn: 0.35 * k, headTilt: -12 * k, lean: 4 * k }); }
  }
  /* 镜 18：站直，看向镜头 */
  if (t >= S(18).start) {
    const k = eio((t - T.stand18) / 0.35), lk = eio((t - T.look18) / 0.3);
    add({ squash: -0.06 * k, chestPuff: 0.5 * k, headTilt: -6 * (1 - lk), headTurn: 0.3 * (1 - lk) });
    if (t >= T.look18) { p.eyes = 'happy'; p.mouth = 'smile'; }
  }
  return p;
}

function renderBit(t, c) {
  const p = bitPose(t), s = BIT_S;
  const x0 = BIT_BOX[0] * s, x1 = (BIT_BOX[0] + BIT_BOX[2]) * s, y0 = BIT_BOX[1] * s, y1 = (BIT_BOX[1] + BIT_BOX[3]) * s;
  const on = p.opacity > 0.01 && inFrame(p.x, p.gy, x0, x1, y0, y1, c);
  vis(bitEl, on); vis(bitShadow, on);
  if (!on) return;
  poseBit(bitEl, p);
  bitEars.setAttribute('transform', 'translate(0,' + (-12 * num(p.ears, 0)).toFixed(1) + ')');
  const air = 1 - Math.min(0.5, -(p.y || 0) / 300);
  bitShadow.style.transform = 'translate(' + (p.x - 20).toFixed(1) + 'px,' + (p.gy + 6).toFixed(1) + 'px) scale(' + air.toFixed(3) + ',' + air.toFixed(3) + ')';
}
