/* shots 15-21: the nine cards, the machine, and the tail shot. The card highlights land on the words. */
const LIT_T = [W(16, '程序'), W(16, '变量'), W(16, '条件'), W(16, '循环'), W(17, '函数'), W(17, 'Bug'), W(17, '调试'),
  W(18, '自己叫自己'), W(18, '带着本事走')];
/* which cards are lit by time t; the newest one is the bright one, the earlier ones keep a softer gold edge */
function litCards(t, St, keep) {
  const n = LIT_T.filter((x) => t >= x).length;
  St.lit = LIT_T.slice(0, n).map((_, i) => i + 1);
  St.cards.forEach((c, i) => { c.st = i < n - 1 || keep ? (i < n ? 'lit' : 'idle') : i === n - 1 ? 'cur' : 'idle'; });
  return n;
}

/* shot 15: back to the rack; the camera sweeps down the nine cards, each one pulses as it passes */
function shot15(t, St) {
  const a = S(15).start, b = S(15).end;
  /* sweep down the nine cards, then whip back to the top so the cut into shot 16 lands on the same framing */
  const cy = kf(t, [[a + 0.12, 430], [b - 0.5, 1100], [b - 0.4, 1100], [b - 0.02, 560]]);
  St.bit.x = BIT_AWAY;
  St.cam = { cx: RACK_X, cy: cy, s: 2.0 };
  litCards(t, St, false);
  St.cards.forEach((c, i) => { c.sc = 1 + 0.05 * bump(c01(1 - Math.abs(cy - slotY(i)) / 150)); });
}

/* shot 16: the first four cards light up one after another: 程序、变量、条件判断、循环 */
function shot16(t, St) {
  const a = S(16).start;
  St.bit.x = BIT_AWAY;
  St.cam = camMix({ cx: RACK_X, cy: 560, s: 2.0 }, { cx: RACK_X, cy: 585, s: 2.0 }, eio(prog(t, a, S(16).end)));   // 循环 stays clear of the subtitle bar
  const n = litCards(t, St, false);
  if (n > 0) St.cards[n - 1].sc = 1 + 0.06 * bump(prog(t, LIT_T[n - 1], LIT_T[n - 1] + 0.35));
}

/* shot 17: the camera moves down to cards five to seven: 函数、Bug、调试 */
function shot17(t, St) {
  const a = S(17).start;
  St.bit.x = BIT_AWAY;
  St.cam = camMix({ cx: RACK_X, cy: 585, s: 2.0 }, { cx: RACK_X, cy: 870, s: 2.0 }, eio(prog(t, a, a + 0.55)));
  const n = litCards(t, St, false);
  if (n > 4) St.cards[n - 1].sc = 1 + 0.06 * bump(prog(t, LIT_T[n - 1], LIT_T[n - 1] + 0.35));
}

/* shot 18: the last two: 递归 (doll icon) and 对象 (dog icon) */
function shot18(t, St) {
  const a = S(18).start;
  St.bit.x = BIT_AWAY;
  St.cam = camMix({ cx: RACK_X, cy: 870, s: 2.0 }, { cx: RACK_X, cy: 1095, s: 2.0 }, eio(prog(t, a, a + 0.55)));
  const n = litCards(t, St, false);
  if (n > 7) St.cards[n - 1].sc = 1 + 0.06 * bump(prog(t, LIT_T[n - 1], LIT_T[n - 1] + 0.35));
}

/* shot 19: the nine cards slide together into one stack, a small machine floats up above the rack and its gears turn */
const STACK_Y = slotY(4);
function shot19(t, St) {
  const a = S(19).start, tStack = W(19, '看完'), tMach = W(19, '程序'), tRun = W(19, '跑起来');
  St.bit.x = BIT_AWAY;
  St.cam = camMix({ cx: RACK_X, cy: 1095, s: 2.0 }, { cx: 800, cy: 640, s: 1.75 }, eio(prog(t, a, a + 0.85)));   // up to the machine, staying between the pegboard and the shelf
  litCards(t, St, true);
  const k = eio(prog(t, tStack, tStack + 0.55));
  St.cards.forEach((c, i) => { c.y = lerp(slotY(i), STACK_Y + i * 5, k); c.rot = lerp(0, (i % 2 ? 1.6 : -1.6) * (i / 8), k); c.txo = i === 8 ? 1 : 1 - c01(k * 1.6); });   // only the top card keeps its text
  const up = back(prog(t, tMach - 0.1, tMach + 0.4));
  St.machine.op = c01(up * 2.5); St.machine.sc = 0.8; St.machine.y = lerp(RACK_TOP + 60, RACK_TOP - 56, up);
  St.machine.spin = 150 * Math.max(0, t - tMach) + 60 * c01(prog(t, tRun - 0.1, tRun + 0.3));
}

/* shot 20: bit turns to the camera, the apron shakes, a paw points at the rack */
function shot20(t, St) {
  const a = S(20).start, tReady = W(20, '准备');
  St.cam = camMix({ cx: 610, cy: 960, s: 1.15 }, { cx: 615, cy: 965, s: 1.16 }, eio(prog(t, a, S(20).end)));   // frame edge at the rack's foot: the shelf stays out, the machine stays whole
  St.bit.x = BIT_HOME;
  const turn = eio(prog(t, a + 0.02, a + 0.3));
  St.bit.turn = lerp(0.7, 0.1, turn); St.bit.eyes = t >= tReady ? 'happy' : 'open';
  St.bit.sq = 0.14 * bump(prog(t, a + 0.05, a + 0.4)); St.bit.lean = 3 * bump(prog(t, a + 0.05, a + 0.45)) * Math.sin((t - a) * 26);
  const pt = eio(prog(t, tReady - 0.12, tReady + 0.25));
  St.bit.hR = [lerp(restR(BIT_HOME)[0], BIT_HOME + 150, pt), lerp(restR(BIT_HOME)[1], GROUND - 215, pt)];
  St.cards.forEach((c, i) => { c.y = STACK_Y + i * 5; c.rot = (i % 2 ? 1.6 : -1.6) * (i / 8); c.txo = i === 8 ? 1 : 0; });
  St.machine.op = 1; St.machine.sc = 0.8; St.machine.y = RACK_TOP - 56; St.machine.spin = 150 * (t - W(19, '程序'));
}

/* shot 21: the workshop door seen from the front; the lamp comes on and bit walks in, back to us */
function shot21(t, St) {
  const a = S(21).start, tLamp = W(21, '第一集');
  St.cam = camMix({ cx: SET_X, cy: 920, s: 1.45 }, { cx: SET_X, cy: 905, s: 1.55 }, eio(prog(t, a, S(21).end)));
  const w = prog(t, a + 0.05, S(21).end - 0.1);
  St.bit.x = SET_X - 30 + 30 * w; St.bit.y = GROUND + 40 - 120 * eo(w); St.bit.sc = 1 - 0.2 * eo(w);
  St.bit.back = true; St.bit.step = (t - a) * 13; St.bit.jy = -10 * Math.abs(Math.sin((t - a) * 6.5));
  St.bit.turn = 0; St.bit.tilt = 0;
  St.setLamp = eo(prog(t, tLamp - 0.08, tLamp + 0.25));
}
SHOTS.push({ a: S(15).start, b: S(15).end, f: shot15 }, { a: S(16).start, b: S(16).end, f: shot16 }, { a: S(17).start, b: S(17).end, f: shot17 },
  { a: S(18).start, b: S(18).end, f: shot18 }, { a: S(19).start, b: S(19).end, f: shot19 }, { a: S(20).start, b: S(20).end, f: shot20 },
  { a: S(21).start, b: S(21).end, f: shot21 });
SFX.click.push(W(19, '看完'));
SFX.pop.push(LIT_T[0], LIT_T[1], LIT_T[2], LIT_T[3], LIT_T[4], LIT_T[5], LIT_T[6], LIT_T[7], LIT_T[8], W(19, '程序'), W(20, '准备'), W(21, '第一集'));
SFX.ding.push(W(19, '跑起来'));
