/* 08-bit — 主角比特：钩子段站在桌上凑近日志本，正片站在工作台旁照卡执行、拿放大镜调试。 */
const bitEl = mountBit('charLayer', 'bit');
const bitShadow = mk('charLayer', '<div class="shadow"></div>');
const bitEars = bitEl.querySelector('[data-part="ears"]');
const DESK = { x: 430, gy: 1060 }, FLOOR = { x: 880, gy: GROUND }, SHELF = { x: -150, gy: GROUND };

function bitPose(t) {
  const p = R.compose({}, R.idleBreath(t, 11), R.blinkAt(t, 11));
  const add = (o) => { for (const k in o) { if (typeof o[k] === 'string') { if (o[k]) p[k] = o[k]; } else p[k] = (p[k] || 0) + o[k]; } };
  const loc = t < S(6).start ? DESK : t >= S(21).start ? SHELF : FLOOR;
  p.x = loc.x; p.opacity = t < T.bitIn3 ? 0 : 1; p.flip = 1;
  const hopAt = (a, d) => { const u = R.local(t, a, d); if (u != null) add({ y: -30 * Math.sin(Math.PI * u), squash: u < 0.2 ? 0.3 * (u / 0.2) : u > 0.85 ? 0.35 * ((u - 0.85) / 0.15) : -0.12 }); };
  /* 镜 3：凑近看旁注，眨两下眼 */
  if (t >= T.bitIn3 && t < S(4).start) { const k = eio((t - T.bitIn3) / 0.4); add({ lean: 5 * k, headTurn: 0.95 * k, headTilt: -5 * k, mouth: 'o', x: -30 * (1 - k) }); }
  [T.blink3a, T.blink3b].forEach((b) => { const u = R.local(t, b, 0.14); if (u != null) p.blink = Math.max(p.blink || 0, bump(u)); });
  /* 镜 4：抬头看墙上的旧纸页 */
  if (t >= S(4).start && t < S(5).start) add({ headTilt: -14, headTurn: 0.5, lean: -3 });
  /* 镜 5：伸手合上日志本 → 转头看向卡片夹 */
  if (t >= S(5).start && t < S(6).start) {
    const reach = win(t, T.close5 - 0.2, T.close5 + 0.55, 0.2);
    add({ handX: 96 * reach, handY: -36 * reach, lean: 7 * reach, headTurn: 0.8 });
    if (t >= T.turn5) { const k = eio((t - T.turn5) / 0.3); add({ headTurn: lerp(0.8, 1, k), headTilt: -9 * k, mouth: 'o', eyes: 'wide' }); }
  }
  /* 镜 6–7：特写卡片夹，比特不入画 */
  if (t >= S(6).start && t < S(8).start) { p.opacity = 0; return p; }
  /* 镜 8：照卡执行，每按一下看一眼盘子 */
  if (t >= S(8).start && t < S(9).start) {
    T.press8.forEach((x) => hopAt(x + 0.05, 0.3));
    add({ headTurn: 0.85, headTilt: -6 });
    if (t >= T.red8) add({ eyes: 'wide', mouth: 'o', headTilt: -12, lean: -4 });
  }
  /* 镜 9–10：盯着第四盘，耳朵竖起 */
  if (t >= S(9).start && t < S(11).start) {
    add({ headTurn: 0.9, headTilt: -8, eyes: 'wide', mouth: 'o' });
    add({ ears: eback(c01((t - T.ears10) / 0.3)) });
  }
  /* 镜 11：从围裙口袋掏出放大镜举起 */
  if (t >= S(11).start && t < S(12).start) {
    const k = eio((t - T.mag11a) / (T.mag11b - T.mag11a));
    add({ handX: 20 + 60 * k, handY: 6 - 156 * k, headTurn: 0.6 + 0.3 * k, headTilt: -8 * k });
    if (t >= T.point11) add({ headTurn: 1, headTilt: -10 });
  }
  /* 镜 12–15：举着放大镜看循环卡；镜 15 用镜柄点卡 */
  if (t >= S(12).start && t < S(16).start) {
    add({ handX: 100, handY: -232, headTurn: 0.95, headTilt: -10 });
    if (t >= T.magStop14) add({ eyes: 'wide', mouth: 'o' });
    if (t >= T.tap15) { const k = bump(c01((t - T.tap15) / 0.35)); add({ lean: 6 * k, handX: 34 * k, handY: 50 * k }); }
  }
  /* 镜 16：看着写卡的手改数 */
  if (t >= S(16).start && t < S(17).start) add({ headTurn: 0.95, headTilt: -10, handX: 20, handY: 0 });
  /* 镜 17：重跑，三盘正好 */
  if (t >= S(17).start && t < S(18).start) {
    T.press17.forEach((x) => hopAt(x + 0.05, 0.28));
    add({ headTurn: 0.85, headTilt: -6 });
    if (t >= T.ok17) add({ eyes: 'happy', mouth: 'smile', chestPuff: eio((t - T.ok17) / 0.3) });
  }
  /* 镜 18：拍拍围裙，看向墙 */
  if (t >= S(18).start && t < S(19).start) {
    const pt = win(t, T.pat18, T.pat18 + 0.7, 0.18);
    add({ handX: 10 * pt, handY: 14 * pt + 10 * pt * Math.sin((t - T.pat18) * 26), lean: -2 * pt });
    if (t >= T.look18) { const k = eio((t - T.look18) / 0.35); add({ headTilt: -16 * k, headTurn: 0.85 * k, eyes: 'happy' }); }
    else add({ headTurn: 0.5 });
  }
  /* 镜 19：把放大镜挂回墙上 */
  if (t >= S(19).start && t < S(20).start) {
    const k = win(t, T.hook19 - 0.15, T.hook19 + 0.6, 0.25);
    add({ handX: 40 + 90 * k, handY: -150 * k, headTurn: 0.9, headTilt: -14 * k });
  }
  /* 镜 21：从货架抽出小册子，翻开 */
  if (t >= S(21).start) {
    p.flip = -1;
    const pull = eio((t - T.pull21) / 0.45), hold = eio((t - T.open21) / 0.35);
    add({ handX: 60 + 170 * pull, handY: -58 * pull, headTurn: 0.5 + 0.4 * pull, headTilt: -8 * hold });
    if (t >= T.page21) add({ eyes: 'wide', mouth: 'o', headTilt: -12 });
  }
  p.gy = loc.gy;
  return p;
}

function renderBit(t, c) {
  const p = bitPose(t), s = BIT_S;
  const x0 = BIT_BOX[0] * s, x1 = (BIT_BOX[0] + BIT_BOX[2]) * s, y0 = BIT_BOX[1] * s, y1 = (BIT_BOX[1] + BIT_BOX[3]) * s;
  const lx = p.flip < 0 ? -x1 : x0, rx = p.flip < 0 ? -x0 : x1;
  const on = p.opacity > 0.01 && inFrame(p.x, p.gy, lx, rx, y0, y1, c);
  vis(bitEl, on); vis(bitShadow, on);
  if (!on) return;
  poseBit(bitEl, p);
  bitEars.setAttribute('transform', 'translate(0,' + (-12 * num(p.ears, 0)).toFixed(1) + ')');
  const air = 1 - Math.min(0.5, -(p.y || 0) / 300);
  bitShadow.style.transform = 'translate(' + (p.x + (p.flip < 0 ? 20 : -20)).toFixed(1) + 'px,' + (p.gy + 6).toFixed(1) + 'px) scale(' + air.toFixed(3) + ',' + air.toFixed(3) + ')';
  bitShadow.style.display = p.gy > 1100 ? 'none' : '';
}
