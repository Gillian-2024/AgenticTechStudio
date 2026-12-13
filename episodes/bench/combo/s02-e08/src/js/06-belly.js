/* 06-belly: shots 6-9 — the dog turns to face us, the belly hatch opens, two blue-tag boxes (属性) */
const BOX_A = [{ tag: '名字', val: '豆豆' }, { tag: '饿不饿', val: '饿' }];
const HATCH_OPEN = W(7, '肚子') + 0.05, HATCH_D = 0.5;
const TAP = W(9, '盒子') + 0.12;

function boxesA(t, extra) {
  const wob = (t - TAP - 0.05) / 0.55;
  const w = wob > 0 && wob < 1 ? Math.sin(wob * Math.PI * 5) * 9 * (1 - wob) : 0;
  return [Object.assign({ tag: BOX_A[0].tag, val: BOX_A[0].val, wob: w }, extra && extra[0]),
          Object.assign({ tag: BOX_A[1].tag, val: BOX_A[1].val }, extra && extra[1])];
}
function bellyShots(t, c) {
  const s6 = S(6), s7 = S(7), s9 = S(9);
  // ---- dog A (front view) ----
  const turn = 1 - eio((t - s6.start - 0.05) / 0.45);
  const hop = (t - W(6, '小狗')) / 0.45;
  const seam = win(t, W(7, '先看') - 0.05, HATCH_OPEN + 0.2, 0.22);
  const hatch = eio((t - HATCH_OPEN) / HATCH_D);
  const pop = (t - W(8, '名字')) / 0.35, pop2 = (t - W(8, '饿')) / 0.35;
  const b1 = pop > 0 && pop < 1 ? 1 + 0.1 * bump(pop) : 1, b2 = pop2 > 0 && pop2 < 1 ? 1 + 0.1 * bump(pop2) : 1;
  const boxes = boxesA(t);
  boxes[0].wob = boxes[0].wob || 0;
  dogPose(dogA, {
    x: DOG_X, y: FEET, DS: DOG_DS, vis: inFrame(c, DOG_X - 165, FEET - 545, DOG_X + 185, FEET + 20, 4),
    turn, tail: 10 * Math.sin(t * 2.2) + (hop > 0 && hop < 1 ? 22 * Math.sin(hop * 12) : 0),
    squash: hop > 0 && hop < 1 ? -0.12 * bump(hop) : -0.03 * Math.sin(t * 2.1),
    dy: hop > 0 && hop < 1 ? -26 * bump(hop) : 0,
    headTilt: 4 * Math.sin(t * 1.1), blink: blinkAt2(t, 5), eyes: 'open', mouth: 'smile',
    seam, hatch, boxes, antOn: (t - W(6, '小狗')) > 0 && (t - W(6, '小狗')) < 0.6,
  });
  // ---- Bit walks over and crouches (shot 6), taps the box lid (shot 9) ----
  let bp = null;
  if (t >= s6.start && t < S(10).start) {
    const w = eio((t - s6.start - 0.15) / 0.6), hops = Math.abs(Math.sin(w * Math.PI * 2));
    const cr = eio((t - W(6, '小狗') + 0.1) / 0.3) * (1 - eio((t - s7.start - 0.1) / 0.3));
    const x = lerp(BIT_X1, 470, w), y = FEET - 26 * hops * (1 - w) - 22 * bump(c01((t - s9.start - 0.05) / 0.45));
    bp = R.compose({ x, y }, R.idleBreath(t, 3), R.blinkAt(t, 3), { headTurn: 0.7, headTilt: 6, eyes: 'open', mouth: 'smile' },
      { squash: 0.4 * cr + (w < 1 ? -0.12 * hops : 0), lean: 5 * cr });
    if (t >= s9.start && t < S(10).start) { bp.headTurn = 0.85; bp.eyes = 'open'; }
  }
  // ---- 属性 card ----
  const lw = win(t, W(9, '叫') - 0.05, s9.end - 0.02, 0.28);
  const la = $('labA'); la.style.opacity = lw.toFixed(3); show(la, lw > 0.001);
  la.style.transform = 'translate(' + (722 - la.offsetWidth / 2).toFixed(1) + 'px,' + (1168 + (1 - eo(lw)) * 40).toFixed(1) + 'px)';
  return bp;
}
function blinkAt2(t, seed) { const p = 3.1 + (seed % 3) * 0.4, ph = ((t + seed * 0.7) % p + p) % p; return ph < 0.14 ? bump(ph / 0.14) : 0; }
