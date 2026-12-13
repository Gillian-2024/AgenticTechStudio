/* 10-end: shots 24-25 — every contact row can grow into one of these; recap + 对象 card */
let flyBox = null, flyBook = null, chkEl = null;
const FLY0 = S(25).start + 0.15, FLY1 = W(25, '本事') + 0.25, CLOSE = W(25, '就是') - 0.2, CHK = W(25, '对象') + 0.08;

function buildEnd() {
  flyBox = mk('div', 'fly', $('fx'), propBox(92, 84));
  flyBook = mk('div', 'fly', $('fx'), propBook(66, 82));
  chkEl = mk('div', 'chk', $('hud'), '✓');
}
function endShots(t, c) {
  const s24 = S(24), s25 = S(25);
  if (t < s25.start) {          // ---- shot 24: the contact list, every row a dog ----
    const y = lerp(214, 132, eio((t - s24.start - 0.1) / (s24.end - s24.start - 0.25)));
    const t0 = W(24, '每一行');
    renderPhone({ x: 240, y, s: 2.0, rot: 0, on: 1, k: [1, 1, 1, 1], paws: true,
      btn: [0, 1, 2, 3].map((i) => win(t, t0 + i * 0.22, t0 + i * 0.22 + 0.6, 0.2)) });
    dogPose(dogA, { vis: false }); dogPose(dogB, { vis: false });
    return { bp: null, arm: null };
  }
  // ---- shot 25: box + booklet slide into the belly, hatch closes, 对象 card, green check, fade ----
  const m = eio((t - FLY0) / (FLY1 - FLY0));
  const inside = 1 - eio((t - CLOSE) / 0.3);   // the hatch closes over them: they must not sit on top of it
  const fly = (el, x0, x1, y0, y1, sc0, sc1) => {
    const x = lerp(x0, x1, m), y = lerp(y0, y1, m) - 90 * Math.sin(Math.PI * m), sc = lerp(sc0, sc1, m);
    const vis = inside > 0.01 && inFrame(c, x - 60, y - 60, x + 60, y + 60, 4);
    show(el, vis); el.style.opacity = inside.toFixed(3);
    el.style.transform = 'translate(' + (x - el.offsetWidth / 2).toFixed(1) + 'px,' + (y - el.offsetHeight / 2).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ') rotate(' + (12 * (1 - m)).toFixed(1) + 'deg)';
  };
  fly(flyBox, 130, 488, 800, 1102, 1.05, 0.78);
  fly(flyBook, 960, 592, 800, 1102, 1.05, 0.85);
  const hatch = 1 - eio((t - CLOSE) / 0.35), happy = t >= CHK;
  dogA.fbox.forEach((g) => g.setAttribute('visibility', 'hidden'));
  dogPose(dogA, { x: 540, y: FEET, vis: true, turn: 0, hatch, tail: happy ? 30 * Math.sin((t - CHK) * 14) : 12 * Math.sin(t * 2.3),
    squash: happy ? -0.06 * Math.abs(Math.sin((t - CHK) * 7)) : -0.03 * Math.sin(t * 2.1), eyes: happy ? 'happy' : 'open', blink: blinkAt2(t, 5), boxes: [] });
  dogPose(dogB, { vis: false });
  const lw = eio((t - W(25, '就是') + 0.12) / 0.3), lo = $('labO');
  lo.style.opacity = lw.toFixed(3); show(lo, lw > 0.001);
  lo.style.transform = 'translate(' + (540 - lo.offsetWidth / 2).toFixed(1) + 'px,' + (296 + (1 - eo(lw)) * 40).toFixed(1) + 'px)';
  const ck = eback((t - CHK) / 0.35);
  show(chkEl, t >= CHK);
  chkEl.style.transform = 'translate(742px,668px) scale(' + Math.max(0.05, ck).toFixed(3) + ') rotate(' + (-14 * (1 - eo(c01((t - CHK) / 0.4)))).toFixed(1) + 'deg)';
  $('fade').style.opacity = c01((t - (TOTAL - 0.42)) / 0.38).toFixed(3);
  return { bp: null, arm: null };
}
