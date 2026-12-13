/* 06-bench — 工作台：蓝签 n 盒、订单木牌、三明治盘、第四盘红灯、计数松鼠。 */
const NBOX = { x: 1130, y: 520 }, SIGN = { x: 1310, y: 520 };
const PLATES = [{ x: 1440, y: 1030 }, { x: 1540, y: 1030 }, { x: 1410, y: 1060 }, { x: 1510, y: 1060 }];
const SQ = { x: 1620, y: GROUND };
const nBoxEl = mk('wallLayer', boxEl('nbox', 1));
const signElm = mk('wallLayer', signEl('order', 1));
const plateEls = PLATES.map((p, i) => mk('benchLayer', plateEl('plate' + i, 1)));
const lampElm = mk('benchLayer', lampEl('lamp', 1));
const sqElm = mk('charLayer', sqEl('squirrel'));
const sqShadow = mk('charLayer', '<div class="shadow"></div>');

/* n 盒里的值：钩子段是「已经端出四盘」的现场（4）；镜 6 起从头重放四轮；镜 17 改对后三轮 */
function nAt(t) {
  if (t < T.plateOut) return 4;
  if (t < T.reset17) return ROUNDS.filter((x) => t >= x + 0.1).length;
  return PRESS17.filter((x) => t >= x + 0.1).length;
}
/* 每一盘出现的时间：钩子段四盘早已在桌上（-10），之后跟着按计数器的时刻 */
function plateTimes(t) {
  if (t < T.plateOut) return [-10, -10, -10, -10];
  if (t < T.reset17) return ROUNDS;
  return PRESS17;
}
/* 桌上此刻有几盘（业务状态，__state 用） */
function platesAt(t) { return Array.from({ length: nAt(t) }, (_, i) => i + 1); }
function pressesAt(t) { return t < T.plateOut ? 0 : plateTimes(t).filter((x) => t >= x).length; }
/* 镜 11：n 盒 4 与订单牌 3 红光交替闪 */
const altOn = (t, k) => t >= T.flash11 && t < S(12).start && Math.floor((t - T.flash11) / 0.28) % 2 === k;

function renderBench(t, c) {
  const n = nAt(t), times = plateTimes(t);
  /* 蓝签 n 盒 */
  const nOn = !RECAP_ON && inFrame(NBOX.x, NBOX.y, -78, 78, -124, 4, c) && safeY(NBOX.y - 60, c, 110) && safeX(NBOX.x, c, 60);
  vis(nBoxEl, nOn);
  if (nOn) {
    const last = times.filter((x) => t >= x + 0.1).pop();
    const bad = n === 4 && ((t >= T.red10 && t < S(11).start) || (t >= S(12).start && t < T.reset17)) || altOn(t, 0);
    poseBox(nBoxEl, { val: n, state: bad ? 'bad' : t >= T.ok17 ? 'ok' : 'normal', pop: last == null ? 0 : bump(c01((t - last - 0.1) / 0.3)) });
    nBoxEl.style.transform = 'translate(' + NBOX.x + 'px,' + NBOX.y + 'px)';
  }
  /* 订单木牌：镜 2 / 镜 9 亮一下，镜 10 起闪红，镜 17 打绿勾 */
  const sOn = !RECAP_ON && inFrame(SIGN.x, SIGN.y, -82, 82, -240, 4, c) && safeY(SIGN.y - 180, c, 70) && safeX(SIGN.x, c, 70);
  vis(signElm, sOn);
  if (sOn) {
    const bad = (t >= T.red10 && t < S(11).start) || (t >= S(12).start && t < T.reset17) || altOn(t, 1);
    const hint = Math.max(win(t, T.order2, T.order2 + 0.5, 0.12), win(t, T.want6, T.want6 + 0.5, 0.12), win(t, T.look9, T.look9 + 0.5, 0.12));
    poseSign(signElm, { bad: bad ? 1 : 0, ok: t >= T.ok17 ? 1 : 0, hint });
    signElm.style.transform = 'translate(' + SIGN.x + 'px,' + SIGN.y + 'px) scale(' + (1 + 0.06 * hint).toFixed(3) + ')';
  }
  /* 三明治盘：每按一下出一盘；镜 6 开场时把四盘收走（从头重放） */
  const out = t >= T.plateOut && t < T.plateOut + 0.25 ? 1 - eio((t - T.plateOut) / 0.25) : 1;
  plateEls.forEach((el, i) => {
    const p = PLATES[i], t0 = times[i];
    const on = t0 != null && t >= t0 + 0.1 && out > 0.02 && inFrame(p.x, p.y, -56, 56, -56, 6, c);
    vis(el, on);
    if (!on) return;
    const k = c01((t - t0 - 0.1) / 0.28);
    el.style.transform = 'translate(' + p.x + 'px,' + (p.y - 30 * bump(k)).toFixed(1) + 'px) scale(' + ((0.5 + 0.5 * eback(k)) * out).toFixed(3) + ')';
  });
  /* 第四盘上方的红灯：钩子段镜 2「端出四个」亮起，镜 6 收走；重放时第四轮再亮 */
  const lOn = ((t >= T.red2 && t < T.plateOut + 0.25) || (t >= T.press10 + 0.1 && t < T.reset17)) && inFrame(PLATES[3].x, 1010, -44, 44, -102, 4, c);
  vis(lampElm, lOn);
  if (lOn) { poseLamp(lampElm, { on: 1 }); lampElm.style.transform = 'translate(' + PLATES[3].x + 'px,1010px) scale(' + out.toFixed(3) + ')'; }
  /* 计数松鼠：每做完一轮按一下计数器；镜 9 手悬在第四下、回头看订单牌；镜 18 归零 */
  const qOn = !RECAP_ON && inFrame(SQ.x, SQ.y, -137, 146, -254, 14, c) && safeX(SQ.x - 77, c, 40);
  vis(sqElm, qOn); vis(sqShadow, qOn && inFrame(SQ.x, GROUND + 6, -95, 95, -13, 13, c));
  if (qOn) {
    const zero = t >= T.zero18;
    const pr = Math.max(times.map((x) => bump(c01((t - x) / 0.16))).reduce((a, b) => Math.max(a, b), 0),
      0.45 * win(t, T.hover9, T.press10, 0.12), bump(c01((t - T.zero18) / 0.16)));
    const hop = times.map((x) => bump(c01((t - x - 0.1) / 0.3))).reduce((a, b) => Math.max(a, b), 0);
    const lk = t >= T.look9 && t < T.press10 ? 1 : t >= S(10).start && t < S(11).start ? 0.6 : 0.75;
    const id = K.idle(t, 23);
    poseSq(sqElm, { mirror: 1, press: pr, cnt: zero ? 0 : pressesAt(t), look: lk, breath: id.breath, blink: Math.min(id.blink, 0.5), tail: 8 * Math.sin(t * 2.3) + 14 * pr, hop, eyes: t >= T.hover9 && t < S(11).start ? 'wide' : t >= T.ok17 ? 'happy' : 'open' });
    sqElm.style.transform = 'translate(' + SQ.x + 'px,' + SQ.y + 'px) scaleX(-1)';
    sqShadow.style.transform = 'translate(' + (SQ.x - 20) + 'px,' + (GROUND + 6) + 'px) scale(' + (1 - 0.3 * hop).toFixed(3) + ',' + (1 - 0.3 * hop).toFixed(3) + ')';
  }
}
