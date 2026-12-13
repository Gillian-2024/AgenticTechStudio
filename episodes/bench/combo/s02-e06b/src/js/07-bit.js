/* 07-bit — 主角比特：全程站在卡片夹前拿放大镜；镜 21 走到货架前抽小册子。 */
const bitEl = mountBit('charLayer', 'bit');
const bitShadow = mk('charLayer', '<div class="shadow"></div>');
const bitEars = bitEl.querySelector('[data-part="ears"]');
const FLOOR = { x: 1060, gy: GROUND }, SHELF = { x: -150, gy: GROUND };

/* 比特的身体前倾角（度）。放大镜握在手里时要跟着手一起转，05-cards 用它做补偿。 */
function bitLeanAt(t) {
  if (t >= S(21).start) return 0;
  if (t >= T.ear3 && t < T.shake3) return 6 * eio((t - T.ear3) / 0.35);
  if (t >= T.shake3 && t < S(4).start) return 6 * (1 - eio((t - T.shake3) / 0.3));
  if (t >= T.lean14 && t < S(15).start) return -5 * eio((t - T.lean14) / 0.4);
  if (t >= T.tap15 && t < S(16).start) return 5 * bump(c01((t - T.tap15) / 0.35));
  if (t >= T.pat18 && t < S(19).start) return -2 * win(t, T.pat18, T.pat18 + 0.7, 0.18);
  return 0;
}

function bitPose(t) {
  const ti = t >= T.freeze15 && t < S(16).start ? T.freeze15 : t;      // 镜 15 定格一拍
  const p = R.compose({}, R.idleBreath(ti, 11), R.blinkAt(ti, 11));
  const add = (o) => { for (const k in o) { if (typeof o[k] === 'string') { if (o[k]) p[k] = o[k]; } else p[k] = (p[k] || 0) + o[k]; } };
  const loc = t >= S(21).start ? SHELF : FLOOR;
  p.x = loc.x; p.gy = loc.gy; p.flip = t >= S(21).start ? -1 : 1;
  /* 镜 5 镜头推近第一张卡：比特淡出画外（卡片夹的特写里没有比特） */
  p.opacity = t >= S(5).start && t < S(6).start ? 1 - eio((t - S(5).start) / 0.35) : 1;
  add({ lean: bitLeanAt(t) });
  /* 手：握着放大镜（跟着镜片走）；镜 18 放下之后去拍围裙 */
  if (magHeld(t)) {
    const m = magAt(t);
    p.handX = (m.x - loc.x) / (1.5 * p.flip); p.handY = (m.y - loc.gy) / 1.5 + 78;
  } else if (t >= T.pat18 && t < S(19).start) {
    const pt = win(t, T.pat18, T.pat18 + 0.7, 0.18);
    add({ handX: 10 * pt, handY: 14 * pt + 10 * pt * Math.sin((t - T.pat18) * 26) });
  }
  /* 镜 1：抬头盯着第一张卡 */
  if (t < S(3).start) { add({ headTurn: 0.75, headTilt: -8 }); if (t >= T.look1) add({ headTilt: -6 * eio((t - T.look1) / 0.3), eyes: 'wide' }); }
  /* 镜 3：把耳朵贴到卡片夹上听 → 直起身摇头 */
  else if (t < S(4).start) {
    if (t < T.shake3) { const k = eio((t - T.ear3) / 0.35); add({ headTurn: 0.95, headTilt: 10 * k, eyes: 'closed', mouth: 'flat' }); }
    else { const u = R.local(t, T.shake3, 0.95); if (u != null) add(R.shakeHead(u, 3)); add({ headTurn: 0.6 }); }
  }
  /* 镜 4–5：举起放大镜看第一张卡 */
  else if (t < S(6).start) { add({ headTurn: 0.9, headTilt: -10 }); if (t >= T.focus4) add({ eyes: 'wide', mouth: 'o' }); }
  /* 镜 6：举起放大镜看循环卡 */
  else if (t < S(7).start) { add({ headTurn: 0.85, headTilt: -9 }); }
  /* 镜 7–9：镜片跟着 n 盒走，每对上一次点一下头 */
  else if (t < S(10).start) {
    add({ headTurn: 0.9, headTilt: -12 });
    [T.ok7, T.ok8].forEach((x) => add({ headTilt: 9 * bump(c01((t - x) / 0.35)), eyes: 'happy' }));
    if (t >= T.look9 && t < T.press10) add({ headTurn: 0.1, headTilt: -8 });
  }
  /* 镜 10：第四轮，愣住 */
  else if (t < S(11).start) { add({ headTurn: 0.6, headTilt: -6 }); if (t >= T.red10) add({ eyes: 'wide', mouth: 'o', ears: eback(c01((t - T.red10) / 0.3)) }); }
  /* 镜 11：屏住呼吸 */
  else if (t < S(12).start) { add({ headTurn: 0.8, headTilt: -14, eyes: 'wide', mouth: 'o', chestPuff: 0.3 * eio((t - S(11).start) / 0.3) }); }
  /* 镜 12：顺着这一轮追到循环卡 */
  else if (t < S(13).start) { add({ headTurn: 0.95, headTilt: -10 }); if (t >= T.frame12) add({ eyes: 'wide', mouth: 'o' }); }
  /* 镜 13–14：盯着 range(4) 的 4，凑近 */
  else if (t < S(15).start) { add({ headTurn: 1, headTilt: -8 - 6 * eio(c01((t - T.lean14) / 0.4)), eyes: 'wide', mouth: 'o' }); }
  /* 镜 15：用镜柄点卡 */
  else if (t < S(16).start) { add({ headTurn: 0.95, headTilt: -10 }); }
  /* 镜 16：看着写卡的手改数 */
  else if (t < S(17).start) { add({ headTurn: 1, headTilt: -10 }); }
  /* 镜 17：重跑，三轮正好 */
  else if (t < S(18).start) { add({ headTurn: 0.85, headTilt: -6 }); if (t >= T.ok17) add({ eyes: 'happy', mouth: 'smile', chestPuff: eio((t - T.ok17) / 0.3) }); }
  /* 镜 18：放下放大镜，拍拍围裙，看向松鼠 */
  else if (t < S(19).start) { add({ headTurn: 0.5 }); if (t >= T.zero18) add({ headTurn: 0.5 * eio((t - T.zero18) / 0.25), eyes: 'happy' }); }
  /* 镜 19–20：recap（遮罩下） */
  else if (t < S(21).start) { add({ headTurn: 0.6 }); }
  /* 镜 21：从货架抽出小册子，翻开 */
  else {
    const pull = eio((t - T.pull21) / 0.45), hold = eio((t - T.open21) / 0.35);
    add({ handX: 60 + 170 * pull, handY: -58 * pull, headTurn: 0.5 + 0.4 * pull, headTilt: -8 * hold });
    if (t >= T.page21) add({ eyes: 'wide', mouth: 'o', headTilt: -12 });
  }
  return p;
}

/* 比特整只在画里吗（05-cards 用它决定握着的放大镜画不画） */
function bitInFrame(t, c) {
  const loc = t >= S(21).start ? SHELF : FLOOR, s = BIT_S;
  const x0 = BIT_BOX[0] * s, x1 = (BIT_BOX[0] + BIT_BOX[2]) * s;
  if (t >= S(5).start && t < S(6).start && t >= S(5).start + 0.35) return false;
  return inFrame(loc.x, loc.gy, t >= S(21).start ? -x1 : x0, t >= S(21).start ? -x0 : x1, BIT_BOX[1] * s, (BIT_BOX[1] + BIT_BOX[3]) * s, c);
}

function renderBit(t, c) {
  const p = bitPose(t), s = BIT_S;
  const x0 = BIT_BOX[0] * s, x1 = (BIT_BOX[0] + BIT_BOX[2]) * s, y0 = BIT_BOX[1] * s, y1 = (BIT_BOX[1] + BIT_BOX[3]) * s;
  const lx = p.flip < 0 ? -x1 : x0, rx = p.flip < 0 ? -x0 : x1;
  const on = p.opacity > 0.01 && inFrame(p.x, p.gy, lx, rx, y0, y1, c);
  vis(bitEl, on);
  vis(bitShadow, on && inFrame(p.x, p.gy + 6, -95, 95, -13, 13, c));      // 影子被画面底边切到就不画
  if (!on) return;
  poseBit(bitEl, p);
  bitEars.setAttribute('transform', 'translate(0,' + (-12 * num(p.ears, 0)).toFixed(1) + ')');
  bitShadow.style.transform = 'translate(' + (p.x + (p.flip < 0 ? 20 : -20)).toFixed(1) + 'px,' + (p.gy + 6).toFixed(1) + 'px) scale(1,1)';
}
