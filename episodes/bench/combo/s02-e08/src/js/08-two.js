/* 08-two: shots 15-19 — a second dog from the same blueprint; each keeps its own copy of the data */
const DA_X = 514, DB_X = 800, BIT_X2 = 240, DSC = 0.8;   // 0.8 is what lets Bit + both dogs (tails included) sit inside x<=890
const SWAP2 = W(16, '喂') + 0.2, SWAP2E = W(16, '不') + 0.25, RIM2 = W(16, '饿');
const PRESS2 = W(16, '喂') + 0.05;
let bubEl = null, divEl = null, frameEls = [];

function buildTwo() {
  bubEl = mk('div', 'bub', $('hud'), '咕');
  divEl = mk('div', 'divider', $('fx'));
  for (let i = 0; i < 2; i++) frameEls.push(mk('div', 'frame', $('fx')));
}
function pairShots(t, c) {
  const s15 = S(15), s16 = S(16), s17 = S(17), s18 = S(18), s19 = S(19);
  // ---- dog B slides in from the right ----
  const in2 = eo((t - s15.start - 0.25) / 0.8);
  const bx = lerp(1420, DB_X, in2);
  const bounce = (t - W(15, '一模一样')) / 0.4, bb = bounce > 0 && bounce < 1 ? bump(bounce) : 0;
  const xray = t < s15.start ? 0 : eio((t - s16.start - 0.05) / 0.35);
  const press = win(t, PRESS2 - 0.05, PRESS2 + 0.7, 0.2);
  const look = t >= W(17, '呢') - 0.1 && t < s18.start ? eio((t - W(17, '呢') + 0.1) / 0.3) : 0;
  const wob = (t - W(17, '还')) / 0.6;
  const wobA = wob > 0 && wob < 1 ? Math.sin(wob * Math.PI * 6) * 8 * (1 - wob) : 0;
  const A = boxesFor(t, '豆豆', hungryA(t));
  const B = boxesFor(t, '球球', { val: '饿', rim: 0 });
  B[1].wob = wobA;
  const hB = hungryB(t);
  if (hB) B[1] = Object.assign({ tag: '饿不饿' }, hB);
  dogPose(dogA, {
    x: DA_X, y: FEET, sc: DSC, vis: inFrame(c, DA_X - 190 * DSC, FEET - 545 * DSC, DA_X + 160 * DSC, FEET + 20, 4), turn: 1,
    tail: 12 * Math.sin(t * 2.4 + 1.2) + 26 * bb, dy: -18 * bb, squash: -0.04 * Math.sin(t * 2.1) - 0.1 * bb,
    headTilt: 3 * Math.sin(t * 1.3), blink: blinkAt2(t, 5), xray, btnGlow: [press, 0, 0], boxes: A,
  });
  dogPose(dogB, {
    x: bx, y: FEET, sc: DSC, vis: touchesFrame(c, bx - 190 * DSC, FEET - 545 * DSC, bx + 160 * DSC, FEET + 20), turn: 1,   // slides in from the right: visible while still partly off-frame
    tail: 12 * Math.sin(t * 2.9 + 2.6) + 26 * bb, dy: -18 * bb, squash: -0.04 * Math.sin(t * 2.6 + 1) - 0.1 * bb,
    headTilt: 3 * Math.sin(t * 1.1 + 2) - 10 * look, headTurn: -0.8 * look, blink: blinkAt2(t, 9), xray, boxes: B,
  });
  // ---- 「咕」 bubble (shot 17) ----
  const bw = win(t, W(17, '还') - 0.02, s17.end - 0.05, 0.2);
  bubEl.style.opacity = bw.toFixed(3); show(bubEl, bw > 0.001);
  bubEl.style.transform = 'translate(' + (600 + (1 - eo(bw)) * 30).toFixed(1) + 'px,' + (500 - 16 * Math.abs(Math.sin(t * 9))).toFixed(1) + 'px)';   // above dog B's head, clear of its labels
  // ---- divider + per-dog frames (shots 18-19) ----
  const dw = win(t, s18.start + 0.05, s19.start + 0.5, 0.3);
  show(divEl, dw > 0.001);
  if (dw > 0.001) { divEl.style.opacity = (dw * 0.85).toFixed(3); divEl.style.transform = 'translate(654px,760px)'; divEl.style.height = (490 * eo(dw)).toFixed(1) + 'px'; }
  const fw = t >= s19.start ? eio((t - W(19, '各') + 0.05) / 0.35) : 0;
  [DA_X, DB_X].forEach((x, i) => {
    const f = frameEls[i]; show(f, fw > 0.001);
    f.style.opacity = fw.toFixed(3);
    f.style.transform = 'translate(' + (x - 86).toFixed(1) + 'px,' + (FEET - 110).toFixed(1) + 'px) scale(' + (0.9 + 0.1 * eo(fw)).toFixed(3) + ')';
    f.style.width = '172px'; f.style.height = '83px';
  });
  // ---- Bit: presses dog A's 喂食 in shot 16 ----
  let bp = null, arm = null;
  if (t >= s15.start && t < S(20).start) {
    const vis = inFrame(c, BIT_X2 - 236, FEET - 302, BIT_X2 + 116, FEET + 14, 4);
    bp = R.compose({ x: BIT_X2, y: FEET }, R.idleBreath(t, 3), R.blinkAt(t, 3), { headTurn: 0.8, headTilt: 5, eyes: t >= W(16, '喂') - 0.1 && t < s17.start ? 'wide' : 'open', mouth: 'smile' });
    bp._vis = vis;
    if (t >= s16.start - 0.1 && t < s17.start) {
      const k = eio((t - PRESS2 + 0.25) / 0.25) * (1 - eio((t - PRESS2 - 0.55) / 0.25));
      arm = { sx: BIT_X2 + 34, sy: FEET - 118, tx: DA_X - 72 * DSC, ty: FEET - 262 * DSC, k };
    }
  }
  return { bp, arm };
}
function hungryB(t) { return null; }   // dog B is never fed in this film
