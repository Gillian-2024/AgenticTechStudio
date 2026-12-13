/* 06-bench — 工作台：订单木牌、四盘三明治、第四盘红灯、盘子架、计数松鼠、流程指示灯、主轴绿灯。 */
const SIGN = { x: 1310, y: 520 };
const PLATES = [{ x: 1420, y: 1010 }, { x: 1560, y: 1010 }, { x: 1390, y: 1060 }, { x: 1530, y: 1060 }];
const RACK_PLATE = { x: 1665, y: 1060 };                       // 多出来的空盘推回盘子架
const LAMP = { x: 1530, y: 990 };
const SQ = { x: 1830, y: GROUND };
/* 面板位置与宽度不动（左边是卡片夹，右边是文字安全框，两头都退不动）；四个灯改小到 38 并重排，第四个灯右缘到「完成」框留 25px */
const FLOW = { x: 1360, y: 680, w: 340, h: 150 }, FLOW_LX = [8, 59, 110, 161];
const SHAFT_BULB = { x: 438, y: 618 }, SHAFT_LABEL = { x: 520, y: 612 }, GEAR = { x: 460, y: 300 };
const signElm = mk('wallLayer', signEl('order', 1));
const plateEls = PLATES.map((p, i) => mk('benchLayer', plateEl('plate' + i, 1)));
const lampElm = mk('benchLayer', lampEl('lamp', 1));
const ring12El = mk('labLayer', ringEl('ring12', 1));
const sqElm = mk('charLayer', sqEl('squirrel'));
const sqShadow = mk('charLayer', '<div class="shadow"></div>');
const gearElm = mk('wallLayer', gearEl('gear', 1));
const bulbEl = mk('wallLayer', '<div class="bulb"></div>');
const shaftLabelEl = mk('wallLayer', '<div class="shaftlamp"><div class="plate"><span>运转正常</span></div></div>');
const flowEl = mk('wallLayer', '<div class="flow">' + FLOW_LX.map((x) => '<div class="lamp" style="left:' + x + 'px"></div>').join('') + '<div class="done"><span>完成</span></div></div>');
const flowLamps = [...flowEl.querySelectorAll('.lamp')], flowDone = flowEl.querySelector('.done'), flowDoneText = flowDone.firstChild;

/* 桌上此刻有几盘三明治（业务状态，__state 用）；镜 15 起重跑只做 3 盘，第 4 盘空着 */
function platesAt(t) {
  const out = [];
  for (let i = 0; i < 4; i++) {
    if (t < T.press9[i] + 0.1) continue;
    if (t >= S(15).start && (i === 3 || t < T.rerun15[i] + 0.1)) continue;
    out.push(i + 1);
  }
  return out;
}
function pressesAt(t) { return T.press9.filter((x) => t >= x).length; }
function platePos(i, t) {
  if (i !== 3 || t < T.push16) return PLATES[i];
  const k = eio((t - T.push16) / 0.4);
  return { x: lerp(PLATES[3].x, RACK_PLATE.x, k), y: PLATES[3].y };
}

function renderBench(t, c) {
  /* 订单木牌：镜 7 入场并被指到；镜 12「3」高亮；镜 15 打绿勾 */
  const sIn = t >= S(7).start + 0.1;
  const sOn = sIn && inFrame(SIGN.x, SIGN.y, -82, 82, -240, 4, c) && safeX(SIGN.x, c, 72) && safeY(SIGN.y - 180, c, 70);
  vis(signElm, sOn);
  if (sOn) {
    const k = eback(c01((t - S(7).start - 0.1) / 0.35));
    const hi = win(t, T.sign7, T.sign7 + 0.7, 0.15) + win(t, T.sign12, T.sign12 + 0.7, 0.15);
    poseSign(signElm, { hi: hi > 0.5 ? 1 : 0, ok: t >= T.ok15 ? c01((t - T.ok15) / 0.3) : 0 });
    signElm.style.transform = 'translate(' + SIGN.x + 'px,' + (SIGN.y - 40 * (1 - k)).toFixed(1) + 'px) scale(' + Math.max(0.05, k).toFixed(3) + ')';
  }
  /* 四盘三明治：镜 9 每按一下出一盘；镜 15 起重跑只做 3 盘，第 4 盘空着 */
  plateEls.forEach((el, i) => {
    const p = platePos(i, t), t0 = T.press9[i] + 0.1;
    const on = t >= t0 && inFrame(p.x, p.y, -56, 56, -76, 6, c);
    vis(el, on); if (!on) return;
    const born = c01((t - t0) / 0.28), re = i < 3 ? bump(c01((t - T.rerun15[i] - 0.1) / 0.3)) : 0;
    const food = t < S(15).start ? 1 : (i < 3 ? (t >= T.rerun15[i] + 0.1 ? 1 : 0) : 0);
    posePlate(el, { food, tick: i < 3 && t >= T.rerun15[i] + 0.1 ? c01((t - T.rerun15[i] - 0.1) / 0.3) : 0 });
    el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + (p.y - 30 * bump(born) - 22 * re).toFixed(1) + 'px) scale(' + (0.5 + 0.5 * eback(born)).toFixed(3) + ')';
  });
  /* 第四盘上方的红灯（镜 9 亮，镜 15 修好后熄灭） */
  const lOn = t >= T.red9 && t < S(15).start && inFrame(LAMP.x, LAMP.y, -44, 44, -102, 4, c);
  vis(lampElm, lOn);
  if (lOn) { poseLamp(lampElm, { on: 0.75 + 0.25 * Math.sin(t * 9) }); lampElm.style.transform = 'translate(' + LAMP.x + 'px,' + LAMP.y + 'px)'; }
  /* 镜 12：红圈落在多出来的第 4 盘 */
  const r12 = t >= T.circle12 && t < S(13).start && inFrame(PLATES[3].x, PLATES[3].y - 30, -100, 100, -100, 100, c);
  vis(ring12El, r12);
  if (r12) { poseRing(ring12El, { x: PLATES[3].x, y: PLATES[3].y - 30, rx: 78, ry: 62, sw: 10, rot: -100, progress: c01((t - T.circle12) / 0.32) }); ring12El.style.transform = 'translate(' + PLATES[3].x + 'px,' + (PLATES[3].y - 30) + 'px)'; }
  /* 计数松鼠：每做完一轮按一下计数器；镜 10 看看计数器又看看订单牌；镜 13 把计数器翻给比特看；镜 16 收起 */
  const qOn = t >= S(9).start && inFrame(SQ.x, SQ.y, -137, 146, -254, 12, c);
  vis(sqElm, qOn); vis(sqShadow, qOn);
  if (qOn) {
    const pr = T.press9.map((x) => bump(c01((t - x) / 0.16))).reduce((a, b) => Math.max(a, b), 0);
    const hop = T.press9.map((x) => bump(c01((t - x - 0.1) / 0.3))).reduce((a, b) => Math.max(a, b), 0);
    const id = K.idle(t, 23);
    let look = 0.2, tilt = 0, eyes = 'open';
    if (t >= T.look10a && t < T.look10b) { look = -0.3; tilt = 10; }              // 看计数器
    else if (t >= T.look10b && t < S(11).start) { look = -0.9; tilt = -12; eyes = 'wide'; }   // 看订单牌
    else if (t >= S(11).start && t < S(15).start) { look = -0.7; tilt = -6; }
    else if (t >= S(15).start && t < S(16).start) { look = -0.5; tilt = -4; }
    else if (t >= S(16).start) { look = -0.2; tilt = 0; }
    const show = t >= T.show13 && t < S(14).start ? eio((t - T.show13) / 0.3) : 0;
    const tuck = t >= T.tuck16 ? eio((t - T.tuck16) / 0.4) : 0;
    poseSq(sqElm, { mirror: 1, press: pr, cnt: pressesAt(t), look, headTilt: tilt, breath: id.breath, blink: Math.min(id.blink, 0.5),
      tail: 8 * Math.sin(t * 2.3) + 14 * pr, hop, eyes, show, tuck });
    sqElm.style.transform = 'translate(' + SQ.x + 'px,' + SQ.y + 'px) scaleX(-1)';
    sqShadow.style.transform = 'translate(' + (SQ.x - 20) + 'px,' + (GROUND + 6) + 'px) scale(' + (1 - 0.3 * hop).toFixed(3) + ',' + (1 - 0.3 * hop).toFixed(3) + ')';
  }
  /* 流程指示灯：一路走到绿「完成」，没有任何红色报错 */
  const fOn = t >= S(6).start && inFrame(FLOW.x, FLOW.y, 0, FLOW.w, 0, FLOW.h, c);
  vis(flowEl, fOn);
  if (fOn) {
    flowEl.style.left = FLOW.x + 'px'; flowEl.style.top = FLOW.y + 'px';
    flowLamps.forEach((el, i) => { const on = t >= T.flow11[i]; el.style.background = on ? C.green : C.graySoft; });
    const dn = t >= T.flowDone;
    flowDone.style.background = dn ? C.greenSoft : C.graySoft; flowDone.style.borderColor = dn ? C.green : INK;
    flowDoneText.style.color = dn ? '#2f7a48' : '#9a94a6';
    vis(flowDoneText, safeX(FLOW.x + 278, c, 50) && safeY(FLOW.y + 77, c, 32));
  }
  /* 主轴：齿轮一直慢慢转，绿灯「运转正常」一直亮着 */
  const gOn = inFrame(GEAR.x, GEAR.y, -62, 62, -62, 62, c);
  vis(gearElm, gOn);
  if (gOn) { gearElm.style.transform = 'translate(' + GEAR.x + 'px,' + GEAR.y + 'px) rotate(' + ((t * 40) % 360).toFixed(1) + 'deg)'; }
  const bOn = inFrame(SHAFT_BULB.x, SHAFT_BULB.y, 0, 44, 0, 44, c);
  vis(bulbEl, bOn);
  if (bOn) {
    const pulse = 0.55 + 0.2 * Math.sin(t * 2.6) + 0.45 * bump(c01((t - T.lamp6) / 0.6));
    bulbEl.style.left = SHAFT_BULB.x + 'px'; bulbEl.style.top = SHAFT_BULB.y + 'px';
    bulbEl.style.boxShadow = '0 0 ' + (26 * pulse).toFixed(0) + 'px rgba(63,154,95,' + (0.85 * pulse).toFixed(2) + ')';
  }
  const lbOn = inFrame(SHAFT_LABEL.x, SHAFT_LABEL.y, 0, 180, 0, 56, c) && safeX(SHAFT_LABEL.x + 90, c, 92) && safeY(SHAFT_LABEL.y + 28, c, 30);
  vis(shaftLabelEl, lbOn);
  if (lbOn) { shaftLabelEl.style.left = SHAFT_LABEL.x + 'px'; shaftLabelEl.style.top = SHAFT_LABEL.y + 'px'; }
}
