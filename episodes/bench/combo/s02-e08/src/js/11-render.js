/* 11-render: camera table, per-shot dispatch, subtitles, seek / __state / __sfx */
let dogA = null, dogB = null;
CAM[1] = [[S(1).start, 1.0, 540, 960], [S(1).end - 0.1, 1.45, 440, 1085]];
CAM[2] = [[S(2).start, 1.0, 540, 960]];
CAM[3] = [[S(3).start, 1.0, 540, 960]];
CAM[4] = [[S(4).start, 1.6, 390, 1120]];
CAM[5] = [[S(5).start, 1.0, 540, 960], [S(5).end - 0.05, 1.05, 560, 980]];
CAM[6] = [[S(6).start, 1.05, 560, 980], [S(6).end - 0.1, 1.25, 600, 1000]];
CAM[7] = [[S(7).start, 1.25, 600, 1000], [S(7).end - 0.15, 2.0, 800, 1100]];
CAM[8] = [[S(8).start, 2.0, 800, 1100], [W(8, '名字') - 0.1, 2.2, 748, 1100], [W(8, '饿') - 0.2, 2.2, 852, 1100], [S(8).end - 0.1, 2.2, 852, 1100]];
CAM[9] = [[S(9).start, 2.2, 852, 1100], [S(9).start + 0.9, 1.15, 620, 1010]];
CAM[10] = [[S(10).start, 1.15, 620, 1010], [S(10).start + 1.0, 1.28, 615, 1040]];
CAM[11] = [[S(11).start, 1.28, 615, 1040], [S(11).start + 0.8, 1.2, 620, 1020]];
CAM[12] = [[S(12).start, 1.2, 620, 1020], [S(12).start + 0.8, 1.9, 848, 1150]];
CAM[13] = [[S(13).start, 1.9, 848, 1150], [S(13).start + 0.55, 1.15, 640, 1000]];
CAM[14] = [[S(14).start, 1.15, 640, 1000], [S(14).start + 0.8, 1.7, 800, 1080]];
CAM[15] = [[S(15).start, 1.0, 540, 960]];
CAM[16] = [[S(16).start, 1.0, 540, 960]];
CAM[17] = [[S(17).start, 1.0, 540, 960], [S(17).start + 0.7, 1.3, 740, 1120]];
CAM[18] = [[S(18).start, 1.3, 740, 1120], [S(18).start + 0.6, 1.15, 685, 1030]];
CAM[19] = [[S(19).start, 1.15, 685, 1030], [S(19).start + 0.9, 1.0, 540, 900]];
for (const n of [20, 21, 22, 23, 24]) CAM[n] = [[S(n).start, 1.0, 540, 900]];
CAM[25] = [[S(25).start, 1.0, 540, 960]];

function hideAll() {
  ['labA', 'labM', 'labO', 'code', 'out', 'fade'].forEach((id) => show($(id), false));
  [divEl, bkEl, bkLink, codeLink, peekEl, flyBox, flyBook, phEl, armSvg, bubEl, chkEl].concat(frameEls).forEach((e) => show(e, false));
  dogA.fbox.forEach((g) => g.setAttribute('visibility', 'visible'));
  dogA.bbox.forEach((g) => g.setAttribute('visibility', 'visible'));
  $('fade').style.opacity = 0;
}
function render(t) {
  t = clamp(t, 0, TOTAL);
  const sh = shotAt(t), c = camAt(t);
  applyCam(c); sceneAt(t, c); hideAll();
  let bp = null, arm = null;
  if (t < S(6).start) {
    bp = hookShots(t, c);
    dogPose(dogA, { x: DOG_X, y: FEET, vis: inFrame(c, DOG_X - 165, FEET - 545, DOG_X + 185, FEET + 20, 4), turn: 1,
      tail: 9 * Math.sin(t * 2.2), squash: -0.03 * Math.sin(t * 2.1), blink: blinkAt2(t, 5), boxes: boxesFor(t, '豆豆', { val: '饿', rim: 0 }) });
    dogPose(dogB, { vis: false });
    if (t >= S(2).start && t < S(5).start) dogPose(dogA, { vis: false });
  } else if (t < S(10).start) {
    bp = bellyShots(t, c); dogPose(dogB, { vis: false }); renderPhone({ vis: false });
    if (t >= S(9).start) { const k = eio((t - TAP + 0.2) / 0.2) * (1 - eio((t - TAP - 0.35) / 0.25)); arm = { sx: bp.x + 34, sy: bp.y - 118, tx: DOG_X - 52, ty: 1056, k }; }
  } else if (t < S(15).start) {
    const r = backShots(t, c); bp = r.bp; arm = r.arm; dogPose(dogB, { vis: false }); renderPhone({ vis: false });
  } else if (t < S(20).start) {
    const r = pairShots(t, c); bp = r.bp; arm = r.arm; renderPhone({ vis: false });
  } else if (t < S(24).start) {
    const r = codeShots(t, c); bp = r.bp; renderPhone({ vis: false });
  } else {
    const r = endShots(t, c); bp = r.bp; arm = r.arm;
  }
  if (bp) { const f = bitFade(bp, t); bp._vis = f > 0.001; bp._op = (bp._op == null ? 1 : bp._op) * f; applyBit(bp); } else { show(bitEl, false); show(bitSh, false); }
  if (arm) armAt(arm.sx, arm.sy, arm.tx, arm.ty, arm.k); else show(armSvg, false);
  // subtitle: only the timeline's own cards, one line, inside the voice window
  let line = '', sw = 0;
  for (const s of TL.shots) for (const cd of (s.subs || [])) if (t >= cd.t0 && t < cd.t1) { line = cd.text; sw = Math.min(c01((t - cd.t0) / 0.08), c01((cd.t1 - t) / 0.08)); }
  const sub = $('sub'); sub.textContent = line; sub.hidden = !line; sub.style.opacity = Math.max(sw, 0.02).toFixed(3);
  sub.style.transform = 'translateX(-50%)';
  $('bar').style.width = (t / TOTAL * 1080).toFixed(1) + 'px';
}
window.__sfx = () => ({ click: [W(3, '小狗'), PRESS, SWAP1E, PRESS2, SWAP2E, FLY1, CHK], ding: [CHK] });
window.__state = (t) => { t = clamp(Number(t) || 0, 0, TOTAL); return { shot: shotAt(t).shot, order: [{ name: '豆豆', hungry: hungryA(t).val === '饿' }, { name: '球球', hungry: true }] }; };
let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = function (t) { stopped = true; render(Number(t) || 0); };
mountBit(); dogA = mkDog($('dogs'), 'dogA', DOG_DS); dogB = mkDog($('dogs'), 'dogB', DOG_DS);
buildPhone(); buildHook(); buildBack(); buildTwo(); buildCode(); buildEnd();
cutsInit();   // the camera table is complete only now
render(0); requestAnimationFrame(loop);
