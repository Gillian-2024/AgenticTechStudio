/* body A: shots 6-11. The five correct cards, executed one at a time from top to bottom. */
const STEP_T = [W(7, '一步'), W(8, '五张'), W(8, '五张') + 0.45, W(8, '五张') + 0.9, W(8, '五张') + 1.35];   // card i starts being executed
const STEP_D = 0.42;                                                                                      // and how long each step takes
const SAND_Y2 = GROUND - 96;                                                                              // top slice sits on the bottom one
/* the assembled sandwich is 144 wide and taller than bit's body: it is held in front of the belly, drawn above the body,
 * with the paws on its side walls (half of each paw shows outside) and the face left clear above its top edge */
const SAND_HOLD = { x: 390, y: GROUND - 30 };
const SAND_GRAB = { dx: 72, dy: 40 };
const sandHand = (sand, side) => [sand.x + (side === 'L' ? -SAND_GRAB.dx : SAND_GRAB.dx), sand.y - SAND_GRAB.dy];
const cardAt = (St, i) => St.cards[i];
function cardFly(c, k, from, to) {       // k: 0 = in the holder slot, 1 = on the done tray
  c.x = lerp(from.x, to.x, eio(k)); c.y = lerp(from.y, to.y, eio(k)) - 60 * bump(k);
  c.rot = lerp(0, to.rot, k); c.sc = lerp(1, to.sc, k);
}
/* the five correct cards + empty tray, props reset: start of the "correct cards" act */
function actCards(St) {
  St.cards.forEach((c, i) => { c.op = 1; c.st = 'idle'; Object.assign(c, slot(i)); });
  St.grays.forEach((g) => (g.op = 0)); St.vague.op = 0; St.c6.op = 0;
  St.jar.x = JAR_X; St.jar.y = GROUND; St.jar.lid = 0; St.jar.seal = true;
  St.b1 = { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 };
  St.b2 = { x: BREAD2_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 };
  St.smear.op = 0; St.sand.op = 0; St.knife = { x: KNIFE_X, y: GROUND + 16, rot: -4, sc: 1, op: 1 };
}
const doneCards = (St, n) => {            // first n cards are on the tray and marked done
  for (let i = 0; i < n; i++) { const c = St.cards[i]; c.st = 'done'; Object.assign(c, trayPos(i)); }
  if (n < 5) St.cards[n].st = 'cur';
};

function shot6(t, St) {
  const a = S(6).start, b = S(6).end;
  actCards(St);
  St.cam = camMix(camG(560, 1.15), camG(560, 1.3), eio(prog(t, a + 0.1, b)));
  St.bit.turn = 0.7; St.bit.tilt = -5;
  const fl = win(t, W(6, '写对') - 0.05, b + 0.2, 0.12);
  St.cards[0].st = fl > 0.3 ? 'cur' : 'idle';
  St.cards[0].sc = 1 + 0.06 * fl;
}
function shot7(t, St) {
  actCards(St);
  St.cam = camG(540, 1.1);
  St.bit.turn = 0.7; St.bit.tilt = -5;
  const k = prog(t, STEP_T[0], STEP_T[0] + 0.45);
  cardFly(St.cards[0], k, slot(0), trayPos(0));
  St.cards[0].st = k >= 1 ? 'done' : 'cur';
  const fl = win(t, W(7, '从上往下') - 0.05, S(7).end + 0.3, 0.12);
  St.cards[1].st = k >= 1 && fl > 0.3 ? 'cur' : 'idle';
  // bit reaches up to flip the card, then picks up the two slices
  const up = bump(prog(t, STEP_T[0] - 0.25, STEP_T[0] + 0.3));
  const grab = eo(prog(t, W(7, '从上往下') - 0.1, W(7, '往下') + 0.1));
  const lift = eo(prog(t, W(7, '往下') + 0.05, S(7).end));
  St.bit.hR = [lerp(lerp(REST_R[0], 600, up), BREAD2_X, grab), lerp(lerp(REST_R[1], 846, up), GROUND - 96 - lift * 60, grab)];
  St.bit.hL = [lerp(REST_L[0], BREAD1_X, grab), lerp(REST_L[1], GROUND - 96 - lift * 60, grab)];
  St.bit.turn = lerp(0.7, -0.6, grab); St.bit.tilt = lerp(-5, 4, grab);
  St.bit.jy = -26 * up; St.bit.sq = -0.1 * up;
  St.b1.y = GROUND - lift * 60; St.b2.y = GROUND - lift * 60;
}
/* the five steps of the sandwich, each tied to its own card: T = start time of each step, D = how long one step takes */
function runSteps(St, t, T, D) {
  const k = T.map((x) => prog(t, x, x + D));
  // 1 拿两片面包: both slices are lifted and set down as the base
  const up = bump(k[0]);
  St.b1.y = GROUND - 50 * up; St.b2.y = GROUND - 50 * up;
  // 2 拧开罐子: the lid pops off and lands on the bench in front of the bread
  St.jar.lid = eo(k[1]); St.jar.lidLift = -150; St.jar.lidX = -45; St.jar.lidRot = 0;
  // 3 用刀舀一勺 / 4 抹在面包上: the knife goes into the jar, then spreads on the slice
  St.knife.x = kf(t, [[T[2], KNIFE_X], [T[2] + D * 0.5, JAR_X - 10], [T[3], BREAD1_X + 20], [T[3] + D, BREAD1_X - 20]]);
  St.knife.y = kf(t, [[T[2], GROUND + 16], [T[2] + D * 0.5, GROUND - 120], [T[3], GROUND - 100]]);
  St.knife.rot = kf(t, [[T[2], -4], [T[2] + D * 0.5, -70], [T[3], -30], [T[3] + D, -8]]);
  // the peanut butter: a dollop rides the blade out of the jar, then the slab on the bread grows under the knife
  St.knife.dollop = c01((k[2] - 0.5) * 5) * (1 - 0.85 * eo(k[3]));
  St.smear.op = k[3] > 0.02 ? 1 : 0;
  St.smear.w = 0.2 + 0.8 * eo(k[3]);
  // 5 盖上另一片
  St.b2.x = lerp(BREAD2_X, BREAD1_X, eio(k[4])); St.b2.y = lerp(GROUND, SAND_Y2, eio(k[4])) - 40 * bump(k[4]);
  // hands: right hand lifts the slices, opens the lid, then works the knife; left hand steadies the jar, then carries the slice
  const toBread = eo(prog(t, T[0] - 0.1, T[0] + 0.1)) * (1 - eo(prog(t, T[1] - 0.15, T[1])));
  const toLid = eo(prog(t, T[1] - 0.12, T[1] + 0.12)) * (1 - eo(prog(t, T[2] - 0.15, T[2] + 0.05)));
  const toKnife = eo(prog(t, T[2] - 0.15, T[2] + 0.05));
  St.bit.hR = [lerp(lerp(lerp(REST_R[0], BREAD2_X, toBread), JAR_X + 40, toLid), St.knife.x + 40, toKnife),
    lerp(lerp(lerp(REST_R[1], St.b2.y - 96, toBread), GROUND - 160, toLid), St.knife.y - 10, toKnife)];
  St.bit.hL = [lerp(lerp(REST_L[0], BREAD1_X, toBread), JAR_X - 44, 1 - toBread), lerp(lerp(REST_L[1], St.b1.y - 96, toBread), GROUND - 100, 1 - toBread)];
  if (k[4] > 0) { St.bit.hL = [lerp(JAR_X - 44, St.b2.x, eio(k[4])), lerp(GROUND - 100, St.b2.y - 50, eio(k[4]))]; }
  // cards: yellow while its step runs, then it slides to the tray
  for (let i = 0; i < 5; i++) {
    const c = St.cards[i];
    cardFly(c, k[i], slot(i), trayPos(i));
    c.st = k[i] >= 1 ? 'done' : k[i] > 0 || (i === 1 && t >= T[0]) ? 'cur' : 'idle';
  }
  return k;
}
function shot8(t, St) {
  actCards(St);
  St.cam = camG(520, 1.15);
  St.bit.turn = -0.5; St.bit.tilt = 3;
  runSteps(St, t, STEP_T, STEP_D);
}
function shot9(t, St) {
  actCards(St); doneCards(St, 5);
  const a = S(9).start, b = S(9).end;
  St.cam = camMix(camG(520, 1.15), camG(540, 1.0), eio(prog(t, a + 0.1, b)));
  // the sandwich is assembled: swap the three pieces for one group, lift it, turn it half a circle
  St.b1.op = 0; St.b2.op = 0; St.smear.op = 0; St.knife = { x: BREAD1_X - 20, y: GROUND - 104, rot: -8, sc: 1, op: 1 };
  const up = eio(prog(t, a + 0.1, a + 0.55)), back2 = eio(prog(t, b - 0.35, b));
  const sx = lerp(BREAD1_X, SAND_HOLD.x, up), sy = lerp(GROUND, SAND_HOLD.y, up) - 150 * bump(prog(t, a + 0.1, a + 0.55));
  St.sand = { x: sx, y: sy, rot: 180 * eio(prog(t, a + 0.15, a + 0.75)), sc: 1, op: 1, green: eo(prog(t, a + 0.05, a + 0.3)) };
  St.bit.hL = sandHand(St.sand, 'L'); St.bit.hR = sandHand(St.sand, 'R');
  St.bit.turn = lerp(-0.5, 0, up); St.bit.tilt = lerp(3, -6, up);
  St.bit.jy = -20 * bump(prog(t, a + 0.1, a + 0.6));
  St.bit.ear = 26 * Math.sin(prog(t, a + 0.45, a + 0.95) * Math.PI * 4) * (prog(t, a + 0.45, a + 0.95) < 1 ? 1 : 0);
  St.bit.eyes = up > 0.5 ? 'happy' : 'open';
  // the done cards fly back to the holder as the camera pulls back
  for (let i = 0; i < 5; i++) cardFly(St.cards[i], back2, trayPos(i), slot(i));
  St.cards.forEach((c) => (c.st = back2 > 0.5 ? 'idle' : 'done'));
}
function shot10(t, St) {
  actCards(St);
  St.cam = camG(560, 1.3);
  St.b1.op = 0; St.b2.op = 0; St.smear.op = 0;
  St.sand = { x: SAND_HOLD.x, y: SAND_HOLD.y, rot: 0, sc: 1, op: 1, green: 1 };
  St.bit.hL = sandHand(St.sand, 'L'); St.bit.hR = sandHand(St.sand, 'R');
  St.bit.turn = 0.6; St.bit.tilt = -4;
  const k = back(prog(t, W(10, '菜谱') - 0.1, W(10, '菜谱') + 0.35));
  const st = prog(t, W(10, '程序') - 0.05, W(10, '程序') + 0.4);
  St.wc = { x: 480, y: 620, rot: -3, sc: k > 0.02 ? k : 0, op: k > 0.02 ? 1 : 0 };
  const bump2 = bump(prog(t, W(10, '程序') + 0.05, W(10, '程序') + 0.35));
  St.cards.forEach((c) => { c.sc = 1 + 0.05 * bump2; c.y += 10 * bump2; });
}
function shot11(t, St) {
  actCards(St);
  const a = S(11).start, b = S(11).end, k = eio(prog(t, a + 0.1, b - 0.1));
  St.cam = { cx: 578, cy: lerp(1000, 1070, k), s: 1.35 };
  St.b1.op = 0; St.b2.op = 0; St.smear.op = 0;
  St.sand = { x: SAND_HOLD.x, y: SAND_HOLD.y, rot: 0, sc: 1, op: 1, green: 1 };
  St.bit.hL = sandHand(St.sand, 'L'); St.bit.hR = sandHand(St.sand, 'R');
  St.bit.turn = 0.6;
  // one card at a time lights up, top to bottom
  const t0 = W(11, '一串'), span = (b - 0.15 - t0) / 5;
  St.cards.forEach((c, i) => { const f = win(t, t0 + i * span, t0 + (i + 1) * span + 0.08, 0.1); c.st = f > 0.3 ? 'cur' : 'idle'; c.sc = 1 + 0.05 * f; });
}
SHOTS.push({ a: S(6).start, b: S(6).end, f: shot6 }, { a: S(7).start, b: S(7).end, f: shot7 }, { a: S(8).start, b: S(8).end, f: shot8 },
  { a: S(9).start, b: S(9).end, f: shot9 }, { a: S(10).start, b: S(10).end, f: shot10 }, { a: S(11).start, b: S(11).end, f: shot11 });
SFX.click.push(STEP_T[0] + 0.45, STEP_T[1] + STEP_D, STEP_T[2] + STEP_D, STEP_T[3] + STEP_D, STEP_T[4] + STEP_D);
SFX.pop.push(W(7, '从上往下'), W(10, '菜谱'));
SFX.ding.push(S(9).start + 0.1);
