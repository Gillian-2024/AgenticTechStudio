/* shots 6-14: one sweep across the stations, then one prop each. Every action time comes from the voice track. */
/* the corridor state carried over from the hook: the envelope lies on the floor, the giant card is on bit's back */
function corridor(St) {
  St.big.op = 1; St.big.x = COR; St.big.rise = 1; St.big.lines = 4;
  St.bit.turn = -0.3; St.bit.lookY = 0.6;
}

/* shot 6: the camera sweeps across the stations; each one lights up as it passes the middle of the frame */
const PAN6 = { a: S(6).start + 0.08, b: S(6).end - 0.12, x0: 1000, x1: 2900, s: 0.55 };
const GLOW6 = [RACK_X, SHELF_X, FROG_X, SQ_X, BOOK_X].map((x) => (x <= PAN6.x0 ? PAN6.a : x >= PAN6.x1 ? PAN6.b - 0.08 : panAt(PAN6.a, PAN6.b, PAN6.x0, PAN6.x1, x)));
function shot6(t, St) {
  corridor(St);
  const out = prog(t, S(6).start, S(6).start + 0.25);
  St.title = { op: 1 - out, y: -40 * out, sc: 1 };
  St.cam = camG(lerp(PAN6.x0, PAN6.x1, panK(t, PAN6.a, PAN6.b, PAN6.x0, PAN6.x1)), PAN6.s);
  const g = (i) => win(t, GLOW6[i] - 0.14, GLOW6[i] + 0.34, 0.12);
  St.cards[0].st = g(0) > 0.3 ? 'cur' : 'idle';
  St.box.glow = g(1);
  St.frog.y2 = 0.8 * g(2); St.frog.n = 0.45 * g(2);
  St.sq.hop = g(3);
  St.book.glow = g(4);
}

/* shot 7: the card stack flips from the top down and the camera follows; 「程序」 is the card that lights up */
function shot7(t, St) {
  corridor(St); St.bit.x = BIT_AWAY;
  const a = S(7).start, fl = [W(7, '手边'), W(7, '一叠'), W(7, '卡'), W(7, '是')], tProg = W(7, '程序');
  St.cam = camMix({ cx: RACK_X, cy: 400, s: 2.0 }, { cx: RACK_X, cy: 555, s: 2.0 }, eio(prog(t, a + 0.1, tProg)));
  fl.forEach((tf, i) => { const u = prog(t, tf - 0.02, tf + 0.32); if (u > 0 && u < 1) { const b = bump(u); St.cards[i].flip = 1 - 0.97 * b; St.cards[i].sc = 1 + 0.05 * b; St.cards[i].y -= 8 * b; } });
  St.cards[0].st = t >= tProg ? 'cur' : 'idle';
}

/* shot 8: the grey box slides out of the shelf, its blue name tag lights, the lid lifts and a 「3」 rises */
function shot8(t, St) {
  corridor(St);
  const a = S(8).start, tOut = W(8, '贴蓝'), tTag = W(8, '名签'), tLid = W(8, '盒子'), tVar = W(8, '变量');
  St.cam = camMix({ cx: SHELF_X - 20, cy: 860, s: 2.0 }, { cx: SHELF_X - 10, cy: 850, s: 2.15 }, eio(prog(t, a, S(8).end)));
  const out = eio(prog(t, tOut - 0.12, tOut + 0.36));
  St.box.x = SHELF_X - 40 + 60 * out; St.box.sc = 1 + 0.12 * out;
  St.box.lid = eo(prog(t, tLid - 0.05, tLid + 0.35));
  St.box.val = eo(prog(t, tLid + 0.15, tLid + 0.5));
  const hop = bump(prog(t, tVar - 0.05, tVar + 0.3));
  St.box.y = SHELF_MID - 14 * hop;
  St.box.glow = Math.max(win(t, tTag - 0.05, tTag + 0.5, 0.15), hop);
}

/* shot 9: the frog raises the green 「是」 flag, then the grey 「否」 flag; the two decks take turns to open */
function shot9(t, St) {
  corridor(St);
  const a = S(9).start, tY = W(9, '举旗'), tN = W(9, '青蛙'), tC = W(9, '条件'), tJ = W(9, '判断');
  St.cam = camMix({ cx: FROG_X, cy: 1120, s: 1.7 }, { cx: FROG_X, cy: 1110, s: 1.78 }, eio(prog(t, a, S(9).end)));
  St.frog.y2 = eo(prog(t, tY - 0.05, tY + 0.32));
  St.frog.n = eo(prog(t, tN - 0.05, tN + 0.32));
  const close = eio(prog(t, tJ - 0.05, tJ + 0.35));
  St.deckR.open = eio(prog(t, tC - 0.05, tC + 0.35)) * (1 - close);
  St.deckL.open = close;
}

/* shot 10: every press of the squirrel's counter draws one more loop behind bit */
const PRESS10 = [W(10, '按'), W(10, '松鼠'), W(10, '循环')];
function shot10(t, St) {
  const a = S(10).start;
  St.bit.x = BIT_SQ; St.bit.turn = 0.55;
  St.cam = camMix({ cx: 2470, cy: 1000, s: 1.25 }, { cx: 2470, cy: 990, s: 1.32 }, eio(prog(t, a, S(10).end)));
  let n = 0, k = 0, bob = 0;
  PRESS10.forEach((tp) => { if (t >= tp) { n++; k = n - 1 + eo(prog(t, tp, tp + 0.45)); bob = Math.max(bob, bump(prog(t, tp, tp + 0.35))); } });
  St.sq.press = Math.max.apply(null, PRESS10.map((tp) => bump(prog(t, tp - 0.07, tp + 0.25))));
  St.sq.cnt = n; St.sq.look = -0.5;
  St.ring.op = 1; St.ring.x = BIT_SQ; St.ring.y = GROUND - 230; St.ring.loops = k; St.ring.spin = 360 * k;
  St.bit.sq = 0.09 * bob;
}

/* shot 11: the booklet is pulled out, opened (the step cards fan out), closed again and its blue name tag lights */
function shot11(t, St) {
  const a = S(11).start, tPull = W(11, '小册子'), tFn = W(11, '函数');
  St.bit.x = BIT_SQ;
  St.cam = camMix({ cx: BOOK_X + 60, cy: 930, s: 1.85 }, { cx: BOOK_X + 80, cy: 920, s: 1.95 }, eio(prog(t, a, S(11).end)));
  const pull = eio(prog(t, tPull - 0.05, tPull + 0.35)), shut = eio(prog(t, tFn - 0.05, tFn + 0.3));
  St.book.x = BOOK_HOME.x + 150 * pull; St.book.sc = 1 + 0.12 * pull;
  St.book.open = eio(prog(t, tPull + 0.4, tPull + 0.75)) * (1 - shut);
  St.book.fan = eio(prog(t, tPull + 0.5, tPull + 0.9)) * (1 - shut);
  St.book.glow = win(t, tFn - 0.02, tFn + 0.62, 0.15);
}

/* shot 12: half a wing pokes out of the card gap, bit frowns, a magnifier slides into the corner */
function shot12(t, St) {
  const a = S(12).start, tGap = W(12, '卡缝'), tMoth = W(12, '飞蛾'), tBug = W(12, 'Bug');
  St.bit.x = BIT_HOME; St.bit.turn = 0.6; St.bit.lookY = 0.5;
  St.cam = camMix({ cx: 587, cy: 900, s: 1.05 }, { cx: 592, cy: 890, s: 1.08 }, eio(prog(t, a, S(12).end)));   // whole rack + bit; the entrance wall and the shelf both stay out of frame
  const open = eo(prog(t, tGap - 0.05, tGap + 0.3)), peek = eo(prog(t, tMoth - 0.05, tMoth + 0.3));
  St.moth.op = 1; St.moth.sc = 1.35; St.moth.flap = 1 - 0.7 * open + 0.2 * open * Math.sin(t * 21); St.moth.peek = peek;
  St.moth.x = RACK_X - 190 - 26 * peek;
  St.bit.brow = eo(prog(t, tMoth - 0.05, tMoth + 0.25));
  St.bit.mouth = t >= tMoth ? 'flat' : 'smile'; St.bit.eyes = t >= tMoth ? 'wide' : 'open';
  const mg = eo(prog(t, tBug - 0.15, tBug + 0.3));
  St.mag.op = c01(mg * 3); St.mag.x = lerp(1000, 880, mg); St.mag.y = lerp(1640, 1480, mg); St.mag.sc = 1.2;
}

/* shot 13: five dolls in a row; they hop in a wave, then the smallest one wobbles (it cannot be opened) */
function shot13(t, St) {
  const a = S(13).start, tSet = W(13, '一套'), tRec = W(13, '递归');
  St.bit.x = BIT_HOME;
  St.cam = camMix({ cx: DOLL_X, cy: 1100, s: 1.34 }, { cx: DOLL_X, cy: 1090, s: 1.4 }, eio(prog(t, a, S(13).end)));
  St.dolls.forEach((d, k) => { d.y = GROUND - 30 * bump(prog(t, tSet - 0.05 + k * 0.07, tSet + 0.3 + k * 0.07)); });
  St.dolls[4].rot = 9 * win(t, tRec - 0.05, tRec + 0.75, 0.12) * Math.sin((t - tRec) * 16);
}

/* shot 14: the toy dog hops in, its tail presses the button on its back and the number in its belly jumps */
function shot14(t, St) {
  const a = S(14).start, tDog = W(14, '小狗'), tObj = W(14, '对象');
  St.bit.x = BIT_HOME;
  St.cam = camMix({ cx: DOG_X, cy: 1070, s: 1.72 }, { cx: DOG_X, cy: 1060, s: 1.8 }, eio(prog(t, a, S(14).end)));
  const inn = prog(t, a + 0.05, tDog - 0.05), pr = eio(prog(t, tDog + 0.12, tDog + 0.34)), jump = prog(t, tDog + 0.36, tDog + 0.66);
  St.dog.x = DOG_X + 520 * (1 - eo(inn)); St.dog.dy = -90 * bump(inn) - 26 * bump(jump);
  St.dog.sq = Math.max(0.5 * bump(prog(t, tDog - 0.05, tDog + 0.22)), 0.4 * bump(prog(t, tObj - 0.05, tObj + 0.3)));
  St.dog.press = pr; St.dog.glow = c01(pr * 1.5);
  St.dog.val = t >= tDog + 0.36 ? 4 : 3;
}
SHOTS.push({ a: S(6).start, b: S(6).end, f: shot6 }, { a: S(7).start, b: S(7).end, f: shot7 }, { a: S(8).start, b: S(8).end, f: shot8 },
  { a: S(9).start, b: S(9).end, f: shot9 }, { a: S(10).start, b: S(10).end, f: shot10 }, { a: S(11).start, b: S(11).end, f: shot11 },
  { a: S(12).start, b: S(12).end, f: shot12 }, { a: S(13).start, b: S(13).end, f: shot13 }, { a: S(14).start, b: S(14).end, f: shot14 });
SFX.click.push(W(7, '手边'), W(7, '一叠'), W(7, '卡'), W(7, '是'), W(8, '盒子'), W(10, '按'), W(10, '松鼠'), W(10, '循环'), W(11, '小册子'), W(14, '小狗') + 0.36);
SFX.pop.push(GLOW6[1], GLOW6[2], GLOW6[3], GLOW6[4], W(8, '变量'), W(9, '条件'), W(9, '判断'), W(11, '函数'), W(12, '飞蛾'), W(13, '递归'), W(14, '小狗') + 0.3);
SFX.ding.push(W(7, '程序'));
