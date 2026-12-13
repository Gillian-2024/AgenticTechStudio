/* body C: shots 19-24. The writer splits the vague card back into five; bit gets it right; fast-forward; recap; next question. */
const T20 = [W(20, '它') + 0.02, W(20, '照着') + 0.1, W(20, '新') + 0.1, W(20, '卡') + 0.1, W(20, '做') + 0.05];
const D20 = 0.3;

function shot19(t, St) {
  actVague(St);
  St.grays.forEach((g) => (g.op = 1));
  St.cam = camG(537, 1.15);
  St.bit.turn = 0.9; St.bit.tilt = -5;
  // the hand pinches the vague card and pulls it away to the right
  const out = eio(prog(t, W(19, '把') - 0.05, W(19, '拆') + 0.05));
  St.vague.x = lerp(570, 1150, out); St.vague.y = SLOT_Y(0) - 30 * bump(out); St.vague.rot = -8 * out; St.vague.op = out < 0.98 ? 1 : 0;
  St.hand = { x: St.vague.x + 250, y: SLOT_Y(0) + 40, rot: -6 * out, sc: 1, op: 1 };
  // then the five clear cards go back into the holder, one after another
  const t0 = W(19, '拆') + 0.05, gap = (S(19).end - 0.12 - t0) / 5;
  St.grays.forEach((g, i) => { g.op = 1 - c01(prog(t, t0 + i * gap, t0 + i * gap + 0.12)); });
  for (let i = 0; i < 5; i++) {
    const k = eio(prog(t, t0 + i * gap, t0 + i * gap + 0.3)), c = St.cards[i];
    cardFly(c, k, trayPos(i), slot(i));
    c.st = k >= 1 ? 'idle' : 'gray';
    c.sc = lerp(TRAY.sc, 1, k) * (1 + 0.06 * bump(prog(t, t0 + i * gap + 0.3, t0 + i * gap + 0.5)));
  }
}
function shot20(t, St) {
  actCards(St);
  St.cam = camG(510, 1.1);
  St.bit.turn = -0.5; St.bit.tilt = 3;
  const k = runSteps(St, t, T20, D20);
  const done = t >= T20[4] + D20;
  if (done) { St.b1.op = 0; St.b2.op = 0; St.smear.op = 0; St.sand = { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, op: 1, green: eo(prog(t, T20[4] + D20, T20[4] + D20 + 0.25)) }; }
  St.bit.eyes = done ? 'happy' : 'open';
}
function shot21(t, St) {
  actCards(St); doneCards(St, 5);
  const a = S(21).start, b = S(21).end;
  St.cam = camMix(camG(510, 1.1), camG(540, 1.0), eio(prog(t, a + 0.15, b)));
  St.b1.op = 0; St.b2.op = 0; St.smear.op = 0;
  const up = eio(prog(t, a, a + 0.45));
  const sx = lerp(BREAD1_X, SAND_HOLD.x, up), sy = lerp(GROUND, SAND_HOLD.y, up) - 150 * bump(prog(t, a, a + 0.45));
  St.sand = { x: sx, y: sy, rot: 0, sc: 1, op: 1, green: 1 };
  St.bit.hL = sandHand(St.sand, 'L'); St.bit.hR = sandHand(St.sand, 'R');
  St.bit.turn = lerp(-0.4, 0.7, eio(prog(t, a + 0.45, a + 0.8)));
  St.bit.tilt = -6 + 12 * bump(prog(t, a + 0.6, a + 0.95));     // a nod towards the holder
  St.bit.eyes = 'happy';
}
function shot22(t, St) {
  actCards(St);
  St.cam = camG(540, 1.0);
  const a = S(22).start, b = S(22).end, n = 3, cyc = (b - a) / n;
  const u = ((t - a) % cyc) / cyc, idx = Math.min(n - 1, Math.floor((t - a) / cyc));
  // fast-forward: five cards flip in a blur, a sandwich appears and is whisked off to the left
  for (let i = 0; i < 5; i++) {
    const c = St.cards[i], k = c01(u * 5 - i);
    cardFly(c, c01(k * 1.15), slot(i), trayPos(i));
    c.st = k >= 1 ? 'done' : 'cur';
    if (u > 0.93) { Object.assign(c, slot(i)); c.st = 'idle'; }
  }
  const made = c01((u - 0.55) / 0.15), gone = eio(c01((u - 0.78) / 0.18));
  St.b1.op = 0; St.b2.op = 0; St.smear.op = 0;
  St.sand = { x: lerp(BREAD1_X, -160, gone), y: GROUND, rot: 0, sc: 1, op: u > 0.55 ? 1 : 0, green: made };
  St.jar.lid = 1; St.jar.lidLift = -150; St.jar.lidX = -45;
  St.knife = { x: lerp(BREAD1_X - 20, JAR_X - 10, bump(u * 2)), y: GROUND - 110, rot: -30, sc: 1, op: 1, dollop: 1 - 0.85 * c01((u - 0.3) / 0.2) };
  St.bit.hL = [lerp(JAR_X - 44, BREAD1_X, bump(u * 3)), GROUND - 110];
  St.bit.hR = [lerp(BREAD1_X + 30, JAR_X + 20, bump(u * 3)), GROUND - 150];
  St.bit.turn = -0.4; St.bit.sq = -0.06 * Math.sin(u * 18);
  if (u < 0.5) { St.b1 = { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 }; St.b2 = { x: BREAD2_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 }; St.smear.op = u > 0.3 ? 1 : 0; St.smear.w = 0.2 + 0.8 * c01((u - 0.3) / 0.2); }
}
function shot23(t, St) {
  actCards(St);
  St.cam = camG(620, 1.35);
  St.bit.turn = 0.8; St.bit.tilt = -4;
  St.b1.op = 0; St.b2.op = 0; St.smear.op = 0;
  St.sand = { x: SAND_HOLD.x, y: SAND_HOLD.y, rot: 0, sc: 1, op: 1, green: 1 };
  St.bit.hL = sandHand(St.sand, 'L'); St.bit.hR = sandHand(St.sand, 'R');
  // the holder closes: the five cards gather into one stack and the summary card lands on top
  const close = eio(prog(t, S(23).start + 0.05, W(23, '程序') + 0.1));
  for (let i = 0; i < 5; i++) { const c = St.cards[i]; c.y = lerp(SLOT_Y(i), SLOT_Y(0) + i * 7, close); c.op = 1 - close; c.st = 'idle'; }
  const land = back(prog(t, W(23, '程序') - 0.05, W(23, '程序') + 0.35));
  St.c6 = { x: CARD_X, y: SLOT_Y(0) - 6, rot: 0, sc: land > 0.02 ? land : 0, st: 'idle', op: land > 0.02 ? 1 : 0 };
  const w = back(prog(t, W(23, '程序') + 0.15, W(23, '程序') + 0.5));
  St.wc = { x: 480, y: 620, rot: -3, sc: w > 0.02 ? w : 0, op: w > 0.02 ? 1 : 0 };
  const st = prog(t, W(23, '没有') - 0.05, W(23, '歧义') + 0.15);
  St.seal = { x: 545, y: 1000, rot: -8, sc: st > 0 ? lerp(1.9, 1, eo(st)) : 0, op: st > 0 ? c01(st * 4) : 0 };
}
function shot24(t, St) {
  actCards(St);
  const a = S(24).start, b = S(24).end;
  const push = eio(prog(t, W(24, '记住') - 0.1, b - 0.6));
  St.cam = camMix(camG(540, 1.1), { cx: 330, cy: 1040, s: 1.85 }, push);
  St.cards.forEach((c) => (c.op = 1 - c01(push * 8)));   // the cards leave the frame as we push in on the face
  // bit stops in the middle of the job: three slices are left on the bench
  St.b1 = { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 };
  St.b2 = { x: BREAD1_X, y: GROUND - 96, rot: 3, sc: 1, sq: 0, op: 1 };
  St.b3 = { x: BREAD1_X + 6, y: GROUND - 192, rot: -4, sc: 1, sq: 0, op: 1 };
  St.jar.lid = 1; St.jar.lidLift = -150; St.jar.lidX = -45;
  const down = eio(prog(t, a + 0.1, W(24, '一半')));
  St.bit.turn = lerp(0.3, -0.55, down); St.bit.tilt = lerp(0, 12, down);
  // the paw taps the bench three times, counting
  const taps = [W(24, '面包'), W(24, '已经'), W(24, '拿')];
  const tap = Math.max(...taps.map((x) => bump(prog(t, x - 0.1, x + 0.16))));
  St.bit.hR = [lerp(REST_R[0], BREAD1_X + 90, down), lerp(REST_R[1], GROUND - 150 + 46 * tap, down)];
  St.bit.hL = [lerp(REST_L[0], BREAD1_X - 30, down), lerp(REST_L[1], GROUND - 110, down)];
  St.bit.sq = 0.05 * tap;
  const confused = t > W(24, '几');
  St.bit.eyes = confused ? 'wide' : 'open'; St.bit.mouth = confused ? 'o' : 'flat';
  St.bit.tilt += confused ? -8 * eo(prog(t, W(24, '几'), W(24, '几') + 0.25)) : 0;
  St.qm = { x: 390, y: 830, rot: 0, sc: back(prog(t, W(24, '几') + 0.05, W(24, '几') + 0.4)), op: t > W(24, '几') + 0.05 ? 1 : 0 };
}
SHOTS.push({ a: S(19).start, b: S(19).end, f: shot19 }, { a: S(20).start, b: S(20).end, f: shot20 }, { a: S(21).start, b: S(21).end, f: shot21 },
  { a: S(22).start, b: S(22).end, f: shot22 }, { a: S(23).start, b: S(23).end, f: shot23 }, { a: S(24).start, b: S(24).end, f: shot24 });
SFX.pop.push(W(19, '把'), W(23, '程序'), W(23, '歧义'));
SFX.click.push(T20[1] + D20, T20[2] + D20, T20[3] + D20, T20[4] + D20);
SFX.ding.push(T20[4] + D20 + 0.05);
SFX.click.push(S(22).start + 0.9, S(22).start + 1.9, S(22).start + 2.9);
