/* body B: shots 12-18. The card writer's hand swaps the five clear cards for one vague card; bit obeys the letter. */
function actVague(St) {               // fresh attempt: sealed jar, two slices, vague card on top, grey fillers below
  St.grays.forEach((g, i) => { g.op = 1; Object.assign(g, slot(i + 1)); });
  St.vague.op = 1; St.vague.st = 'idle'; Object.assign(St.vague, slot(0)); St.vague.blur = 0; St.vague.chars = null;
  St.cards.forEach((c, i) => { c.op = 1; c.st = 'idle'; Object.assign(c, slot(i)); });
  St.jar = { x: JAR_X, y: GROUND, rot: 0, sc: 1, lid: 0, lidLift: 0, lidX: 0, lidRot: 0, seal: true, op: 1 };
  St.b1 = { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 };
  St.b2 = { x: BREAD2_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 };
  St.smear.op = 0; St.sand.op = 0; St.knife = { x: KNIFE_X, y: GROUND + 16, rot: -4, sc: 1, op: 1 };
  St.qm.op = 0; St.wc.op = 0; St.seal.op = 0;
}
const fiveOnTray = (St, k) => {       // k: 0 = all five still in the holder, 1 = all five stacked aside and grey
  for (let i = 0; i < 5; i++) { const c = St.cards[i], kk = c01(k * 1.6 - i * 0.15); cardFly(c, kk, slot(i), trayPos(i)); c.st = kk >= 1 ? 'gray' : 'idle'; }
};

function shot12(t, St) {
  actVague(St);
  const a = S(12).start, b = S(12).end;
  St.cam = camMix(camG(572, 1.25), camG(572, 1.4), eio(prog(t, a + 0.1, b)));
  St.grays.forEach((g) => (g.op = 0));
  St.bit.turn = 1; St.bit.tilt = -6; St.bit.eyes = t > W(12, '要是') ? 'wide' : 'open';
  // the hand comes in from the right holding the vague card above the holder; its purple text starts to blur
  const k = eio(prog(t, W(12, '要是') - 0.25, W(12, '一张') + 0.1));
  St.vague.x = lerp(1090, 570, k); St.vague.y = SLOT_Y(0) - 110; St.vague.rot = lerp(-8, 0, k);
  St.hand = { x: St.vague.x + 250, y: SLOT_Y(0) - 70, rot: lerp(-10, 0, k), sc: 1, op: 1 };
  St.vague.blur = 5 * eio(prog(t, W(12, '只'), b));
  St.cards.forEach((c) => (c.st = 'idle'));
}
function shot13(t, St) {
  actVague(St);
  St.cam = camG(537, 1.15);
  St.grays.forEach((g) => (g.op = 0));
  St.bit.turn = 1; St.bit.tilt = -6; St.bit.eyes = 'wide';
  // the five clear cards slide out first, then the vague card drops into the top slot
  const put = eio(prog(t, W(13, '它') - 0.1, W(13, '写成') + 0.15));
  St.vague.y = SLOT_Y(0) - 110 * (1 - put); St.vague.rot = -6 * (1 - put);
  St.vague.blur = 5 * (1 - eo(prog(t, S(13).start, W(13, '把'))));
  St.hand = { x: lerp(820, 900, eio(prog(t, W(13, '写成'), S(13).end))), y: SLOT_Y(0) - 70 + 110 * put, rot: 0, sc: 1, op: 1 };
  fiveOnTray(St, prog(t, W(13, '把') - 0.25, W(13, '它') + 0.1));
  St.grays.forEach((g, i) => { g.op = c01(prog(t, W(13, '写成') + i * 0.08, W(13, '写成') + 0.25 + i * 0.08)); });
  St.vague.sc = 1 + 0.08 * bump(prog(t, W(13, '五个字') - 0.05, W(13, '五个字') + 0.4));
}
function shot14(t, St) {
  actVague(St);
  St.grays.forEach((g) => (g.op = 1));
  fiveOnTray(St, 1);
  St.cam = camG(537, 1.15);          // same bench-side framing as the hook, but wide enough to keep the card in view
  const tGrab = W(14, '做') + 0.1, tLift = W(14, '整罐'), tSlam = W(14, '扣');
  St.bit.turn = lerp(1, -0.6, eo(prog(t, S(14).start, tGrab))); St.bit.tilt = lerp(-6, 4, eo(prog(t, S(14).start, tGrab)));
  St.bit.eyes = t > tSlam ? 'wide' : 'open';
  const reach = eo(prog(t, tGrab - 0.1, tGrab + 0.22));
  const lift = kf(t, [[tLift - 0.15, 0], [tLift + 0.22, 180], [tSlam - 0.16, 185], [tSlam, 0]]);
  const jx = kf(t, [[tLift - 0.15, JAR_X], [tLift + 0.22, 240], [tSlam - 0.16, 240], [tSlam, BREAD1_X]]);
  const hit = t >= tSlam;
  St.jar.x = jx; St.jar.y = hit ? JAR_ON_BREAD : GROUND - lift;
  if (reach > 0.02) {
    St.bit.hL = [lerp(REST_L[0], jarHand(St.jar, 'L')[0], reach), lerp(REST_L[1], jarHand(St.jar, 'L')[1], reach)];
    St.bit.hR = [lerp(REST_R[0], jarHand(St.jar, 'R')[0], reach), lerp(REST_R[1], jarHand(St.jar, 'R')[1], reach)];
  }
  St.bit.lean = -10 * c01(lift / 180) + (hit ? -4 : 0);
  St.bit.sq = -0.12 * c01(lift / 180) + (hit ? 0.22 * (1 - eo(prog(t, tSlam, tSlam + 0.35))) : 0);
  St.b1.sq = hit ? SQUASH : 0;
  St.shake = hit ? 1 - eo(prog(t, tSlam, tSlam + 0.32)) : 0;
}
function shot15(t, St) {
  actVague(St);
  St.grays.forEach((g) => (g.op = 1));
  fiveOnTray(St, 1);
  const a = S(15).start, b = S(15).end;
  St.cam = { cx: 537, cy: lerp(1002, 1060, eio(prog(t, a + 0.25, b))), s: 1.15 };   // drifts down towards the jar lid
  St.jar.x = BREAD1_X; St.jar.y = JAR_ON_BREAD; St.b1.sq = SQUASH;
  gripJar(St);
  St.bit.turn = -0.4; St.bit.tilt = 5; St.bit.eyes = 'wide';
  St.bit.blink = Math.max(bump(prog(t, a + 0.2, a + 0.36)), bump(prog(t, a + 0.62, a + 0.78)));
  const q = back(prog(t, a + 0.45, a + 0.8));
  St.qm = { x: 430, y: 830, rot: 6 * Math.sin(t * 5), sc: q, op: q > 0.02 ? 1 : 0 };
}
function shot16(t, St) {
  actVague(St);
  St.grays.forEach((g) => (g.op = 1));
  fiveOnTray(St, 1);
  St.cards.forEach((c) => (c.op = 0));          // the tray is out of this close-up
  St.cam = { cx: 600, cy: 930, s: 1.55 };
  St.jar.x = BREAD1_X; St.jar.y = JAR_ON_BREAD; St.b1.sq = SQUASH;
  // the jar and the paws are both outside this close-up: bit stays put so the frame keeps its face
  St.bit.turn = 0.85; St.bit.tilt = -3; St.bit.eyes = 'open';
  St.qm = { x: 430, y: 830, rot: 0, sc: 1, op: 1 - eo(prog(t, S(16).start, S(16).start + 0.25)) };
  // the five characters light up one by one; nothing ever appears after them
  const t0 = W(16, '没有') - 0.05, step = (S(16).end - 0.15 - t0) / 5;
  St.vague.chars = [0, 1, 2, 3, 4].map((i) => 0.25 + 0.75 * eo(prog(t, t0 + i * step, t0 + i * step + 0.14)));
  St.vague.st = 'cur';
}
function shot17(t, St) {
  actVague(St);
  St.grays.forEach((g) => (g.op = 1));
  fiveOnTray(St, 1);
  const a = S(17).start, b = S(17).end, k = eio(prog(t, a + 0.1, b - 0.1));
  St.cam = camMix({ cx: 520, cy: 1010, s: 1.05 }, { cx: 560, cy: 980, s: 1.1 }, k);
  St.jar.x = BREAD1_X; St.jar.y = JAR_ON_BREAD; St.b1.sq = SQUASH;
  // the hand hovers above the jar, not knowing where to go; the eyes go card -> hand -> card
  const hov = eo(prog(t, a, a + 0.3));
  St.bit.hR = [lerp(REST_R[0], BREAD1_X + 20, hov), lerp(REST_R[1], JAR_ON_BREAD - 210 + 10 * Math.sin(t * 9), hov)];
  St.bit.hL = [lerp(REST_L[0], BREAD1_X - 60, hov), lerp(REST_L[1], JAR_ON_BREAD - 150, hov)];
  const look = kf(t, [[a, 0.9], [W(17, '什么') + 0.1, 0.9], [W(17, '它') + 0.15, -0.7], [b - 0.35, -0.7], [b, 0.9]]);
  St.bit.turn = look; St.bit.tilt = -5 * Math.abs(look);
  St.vague.st = 'cur';
}
function shot18(t, St) {
  actVague(St);
  St.grays.forEach((g) => (g.op = 1));
  fiveOnTray(St, 1);
  const a = S(18).start, b = S(18).end;
  St.cam = camMix(camG(537, 1.1), camG(537, 1.15), eio(prog(t, a + 0.1, b)));
  St.jar.x = BREAD1_X; St.jar.y = JAR_ON_BREAD; St.b1.sq = SQUASH;
  gripJar(St);
  St.bit.turn = 0.5; St.bit.tilt = -4;
  // the vague card sits dim in the holder; the five clear cards come back as a small reference set
  St.vague.st = 'gray'; St.vague.op = 0.55;
  const t0 = W(18, '没有') - 0.05, step = (b - 0.2 - t0) / 5;
  St.cards.forEach((c, i) => {
    const f = eo(prog(t, t0 + i * step, t0 + i * step + 0.25));
    c.st = f > 0.5 ? 'idle' : 'gray';
    c.sc = TRAY.sc * lerp(1, 0.82, f); c.op = lerp(0.7, 1, f);
  });
}
SHOTS.push({ a: S(12).start, b: S(12).end, f: shot12 }, { a: S(13).start, b: S(13).end, f: shot13 }, { a: S(14).start, b: S(14).end, f: shot14 },
  { a: S(15).start, b: S(15).end, f: shot15 }, { a: S(16).start, b: S(16).end, f: shot16 }, { a: S(17).start, b: S(17).end, f: shot17 },
  { a: S(18).start, b: S(18).end, f: shot18 });
SFX.pop.push(W(13, '把'));
SFX.click.push(W(14, '扣'));
SFX.pop.push(S(15).start + 0.45);
