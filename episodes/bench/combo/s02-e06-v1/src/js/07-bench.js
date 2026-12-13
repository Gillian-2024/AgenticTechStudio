/* 07-bench — 工作台：蓝签 n 盒、订单木牌、四盘三明治、第四盘红灯、计数松鼠。 */
const NBOX = { x: 1130, y: 520 }, SIGN = { x: 1310, y: 520 };
const PLATES = [{ x: 1440, y: 1030 }, { x: 1540, y: 1030 }, { x: 1410, y: 1060 }, { x: 1510, y: 1060 }];
const SQ = { x: 1750, y: GROUND };
const nBoxEl = mk('wallLayer', boxEl('nbox', 1));
const signElm = mk('wallLayer', signEl('order', 1));
const plateEls = PLATES.map((p, i) => mk('benchLayer', plateEl('plate' + i, 1)));
const lampElm = mk('benchLayer', lampEl('lamp', 1));
const sqElm = mk('charLayer', sqEl('squirrel'));
const sqShadow = mk('charLayer', '<div class="shadow"></div>');

const ROUNDS = [T.round1, T.round2, T.round3, T.round4];        // 调试时重放的四轮
/* n 盒里的值：镜 8 四下 → 镜 11 归零重放 → 镜 17 改对后三下 */
function nAt(t) {
  if (t < T.press8[0] + 0.1) return 0;
  if (t < S(11).start + 0.1) return T.press8.filter((x) => t >= x + 0.1).length;
  if (t < T.round1 + 0.1) return 0;
  if (t < T.reset17) return ROUNDS.filter((x) => t >= x + 0.1).length;
  return T.press17.filter((x) => t >= x + 0.1).length;
}
function plateTimes(t) {
  if (t < S(11).start + 0.1) return T.press8;
  if (t < T.reset17) return ROUNDS;
  return T.press17;
}
/* 桌上此刻有几盘（业务状态，__state 用） */
function platesAt(t) { const n = nAt(t); return Array.from({ length: n }, (_, i) => i + 1); }
function pressesAt(t) { return plateTimes(t).filter((x) => t >= x).length; }

function renderBench(t, c) {
  const n = nAt(t), times = plateTimes(t);
  /* 蓝签 n 盒 */
  const nOn = t >= S(6).start && inFrame(NBOX.x, NBOX.y, -78, 78, -124, 4, c) && safeY(NBOX.y - 60, c, 110) && safeX(NBOX.x, c, 60);
  vis(nBoxEl, nOn);
  if (nOn) {
    const last = times.filter((x) => t >= x + 0.1).pop();
    poseBox(nBoxEl, { val: n, state: n === 4 ? 'bad' : t >= T.ok17 ? 'ok' : 'normal', pop: last == null ? 0 : bump(c01((t - last - 0.1) / 0.3)) });
    nBoxEl.style.transform = 'translate(' + NBOX.x + 'px,' + NBOX.y + 'px)';
  }
  /* 订单木牌：镜 14「3」闪红，镜 17 打绿勾 */
  const sOn = t >= S(6).start && inFrame(SIGN.x, SIGN.y, -82, 82, -240, 4, c) && safeY(SIGN.y - 180, c, 70) && safeX(SIGN.x, c, 70);
  vis(signElm, sOn);
  if (sOn) {
    const bad = (t >= T.red14 && t < T.ok17) || (t >= T.red8 && t < S(9).start && false) ? 1 : 0;
    poseSign(signElm, { bad, ok: t >= T.ok17 ? 1 : 0 });
    signElm.style.transform = 'translate(' + SIGN.x + 'px,' + SIGN.y + 'px)';
  }
  /* 四盘三明治：每按一下出一盘 */
  plateEls.forEach((el, i) => {
    const p = PLATES[i], t0 = times[i];
    const on = t0 != null && t >= t0 + 0.1 && inFrame(p.x, p.y, -56, 56, -56, 6, c);
    vis(el, on);
    if (!on) return;
    const k = c01((t - t0 - 0.1) / 0.28);
    el.style.transform = 'translate(' + p.x + 'px,' + (p.y - 30 * bump(k)).toFixed(1) + 'px) scale(' + (0.5 + 0.5 * eback(k)).toFixed(3) + ')';
  });
  /* 第四盘上方的红灯（镜 8「却端出四个」） */
  const lOn = t >= T.red8 && t < T.reset17 && inFrame(PLATES[3].x, 1010, -44, 44, -102, 4, c);
  vis(lampElm, lOn);
  if (lOn) { poseLamp(lampElm, { on: 1 }); lampElm.style.transform = 'translate(' + PLATES[3].x + 'px,1010px)'; }
  /* 计数松鼠：每做完一轮按一下计数器 */
  const qOn = t >= S(8).start && inFrame(SQ.x, SQ.y, -137, 146, -254, 14, c) && safeX(SQ.x - 77, c, 40);
  vis(sqElm, qOn); vis(sqShadow, qOn);
  if (qOn) {
    const pr = times.map((x) => bump(c01((t - x) / 0.16))).reduce((a, b) => Math.max(a, b), 0);
    const lk = t >= T.look10a && t < T.look10b ? -0.9 : t >= T.look10b && t < S(11).start ? 0.9 : t >= S(11).start && t < S(17).start ? -0.7 : 0.2;
    const hop = times.map((x) => bump(c01((t - x - 0.1) / 0.3))).reduce((a, b) => Math.max(a, b), 0);
    const id = K.idle(t, 23);
    poseSq(sqElm, { mirror: 1, press: pr, cnt: pressesAt(t), look: lk, breath: id.breath, blink: Math.min(id.blink, 0.5), tail: 8 * Math.sin(t * 2.3) + 14 * pr, hop, eyes: t >= T.look10b && t < S(11).start ? 'wide' : 'open' });
    sqElm.style.transform = 'translate(' + SQ.x + 'px,' + SQ.y + 'px) scaleX(-1)';
    sqShadow.style.transform = 'translate(' + (SQ.x + 20) + 'px,' + (GROUND + 6) + 'px) scale(' + (1 - 0.3 * hop).toFixed(3) + ',' + (1 - 0.3 * hop).toFixed(3) + ')';
  }
}
