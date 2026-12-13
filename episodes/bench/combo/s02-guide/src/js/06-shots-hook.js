/* hook: shots 1-5. Bit hands in the envelope, ties on the apron, gets the giant instruction card on its back,
 * and the camera whips from the corridor into the workshop.
 * Shot functions take (t, St): St is the mutable frame state, S(n) is the timeline shot getter. */
const COR = BIT_COR;
const ENV_HIP = [COR + 118, GROUND - 40], ENV_FLOOR = [COR + 250, GROUND];
const PANO = camG(420, 0.45);                       // the workshop panorama: corridor end, entrance, bit, rack, shelf
const S4 = S(4).start, S4_END = S(4).end;
const CUT1 = S4 + 0.22, CUT2 = S4 + 0.48, CUT3 = S4 + 0.74;   // the three quick detail cuts inside the silent shot

function shot1(t, St) {
  const a = S(1).start, b = S(1).end, k = eio(prog(t, a + 0.12, b));
  St.cam = camMix({ cx: COR + 30, cy: 1010, s: 1.0 }, { cx: COR + 110, cy: 1130, s: 1.8 }, k);   // push in on the envelope
  St.bit.turn = 0.45; St.bit.tilt = -3; St.bit.strap = 1; St.bit.apron = 0; St.env.op = 1;   // S01's satchel is still on, the apron is not
}
function shot2(t, St) {
  const a = S(2).start, tOff = W(2, '季'), tApron = W(2, '自己'), tTie = W(2, '打工');
  St.cam = camMix({ cx: COR - 10, cy: 1060, s: 1.5 }, { cx: COR + 10, cy: 1050, s: 1.56 }, eio(prog(t, a, S(2).end)));
  /* the envelope comes off the hip, is tossed aside and lands on the floor */
  const off = eio(prog(t, tOff - 0.08, tOff + 0.42));
  St.env.x = lerp(ENV_HIP[0], ENV_FLOOR[0], off); St.env.y = lerp(ENV_HIP[1], ENV_FLOOR[1], off) - 70 * bump(off);
  St.env.rot = lerp(-6, 9, off); St.env.op = 1;
  St.bit.strap = 1 - c01(off * 2.2);
  /* the paw goes behind the waist, pulls the apron out and ties it */
  const back = eio(prog(t, tApron - 0.14, tApron + 0.08)), up = eio(prog(t, tApron + 0.04, tApron + 0.4)), rel = eio(prog(t, tTie + 0.08, tTie + 0.4));
  St.bit.apron = eo(prog(t, tApron + 0.04, tApron + 0.42));
  const p1 = [lerp(ENV_HIP[0], COR + 120, c01(off * 2.5)), lerp(ENV_HIP[1] - 30, GROUND - 76, c01(off * 2.5))];
  const p2 = [COR + 104, GROUND - 118], p3 = [COR + 56, GROUND - 166], p4 = restR(COR);
  let h = [lerp(p1[0], p2[0], back), lerp(p1[1], p2[1], back)];
  h = [lerp(h[0], p3[0], up), lerp(h[1], p3[1], up)];
  h = [lerp(h[0], p4[0], rel), lerp(h[1], p4[1], rel)];
  St.bit.hR = h;
  St.bit.puff = win(t, tTie - 0.02, tTie + 0.75, 0.18);
  St.bit.sq = -0.1 * bump(prog(t, tTie - 0.05, tTie + 0.3));
  St.bit.eyes = t >= tTie ? 'happy' : 'open';
  St.bit.turn = 0.35;
}
function shot3(t, St) {
  const a = S(3).start, tLines = W(3, '程序'), tLook = W(3, '照着'), tDo = W(3, '做');
  St.cam = camMix({ cx: COR + 10, cy: 1050, s: 1.56 }, { cx: COR + 10, cy: 860, s: 0.95 }, eio(prog(t, a, a + 0.9)));
  /* 「信不见了」: the envelope slides away and fades before the camera pulls back */
  const gone = eo(prog(t, a, a + 0.25));
  St.env.x = ENV_FLOOR[0] + 70 * gone; St.env.y = ENV_FLOOR[1]; St.env.rot = 9 + 10 * gone; St.env.op = 1 - gone;
  St.big.op = 1; St.big.x = COR;
  St.big.rise = eo(prog(t, a + 0.05, a + 0.55));                 // the card rises from behind bit's back
  St.big.lines = 4 * prog(t, tLines - 0.35, tLines + 0.45);      // the purple lines are written on as 「每一行程序」 is spoken
  const look = eio(prog(t, tLook - 0.15, tLook + 0.2));
  St.bit.turn = lerp(0.3, -0.2, look); St.bit.tilt = lerp(0, -7, look); St.bit.lookY = look;
  St.bit.eyes = look > 0.5 ? 'wide' : 'open';
  St.bit.puff = win(t, tDo - 0.05, tDo + 0.5, 0.15);
  St.bit.sq = -0.08 * bump(prog(t, tDo - 0.05, tDo + 0.25));
}
function shot4(t, St) {
  St.big.op = 1; St.big.x = COR; St.big.rise = 1; St.big.lines = 4;
  St.bit.turn = -0.3; St.bit.lookY = 0.6;
  if (t < CUT1) St.cam = camMix({ cx: COR + 10, cy: 860, s: 0.95 }, PANO, eo(prog(t, S4, CUT1)));       // whip into the workshop
  else if (t < CUT2) St.cam = camMix({ cx: RACK_X, cy: 940, s: 1.3 }, { cx: RACK_X, cy: 930, s: 1.36 }, prog(t, CUT1, CUT2));   // 卡片夹
  else if (t < CUT3) St.cam = camMix({ cx: SHELF_X - 40, cy: 880, s: 1.8 }, { cx: SHELF_X - 40, cy: 880, s: 1.9 }, prog(t, CUT2, CUT3));   // 货架盒子
  else St.cam = camMix({ cx: FROG_X, cy: 1040, s: 1.55 }, { cx: FROG_X, cy: 1040, s: 1.64 }, prog(t, CUT3, S4_END));   // 青蛙
  St.frog.y2 = 0.5 * bump(prog(t, CUT3, S4_END)); St.frog.n = 0.5 * bump(prog(t, CUT3, S4_END));
  St.box.glow = 0.8 * bump(prog(t, CUT2, CUT3));
  St.cards[0].st = t >= CUT1 && t < CUT2 ? 'cur' : 'idle';
}
function shot5(t, St) {
  const a = S(5).start, b = S(5).end;
  St.cam = camMix(PANO, camG(420, 0.47), eio(prog(t, a, b)));
  St.big.op = 1; St.big.x = COR; St.big.rise = 1; St.big.lines = 4;
  St.bit.turn = -0.3; St.bit.lookY = 0.6;
  const k = back(prog(t, a + 0.08, a + 0.45));
  St.title = { op: c01(prog(t, a + 0.08, a + 0.28)), y: 70 * (1 - k), sc: 0.9 + 0.1 * k };
}
SHOTS.push({ a: S(1).start, b: S(1).end, f: shot1 }, { a: S(2).start, b: S(2).end, f: shot2 }, { a: S(3).start, b: S(3).end, f: shot3 },
  { a: S(4).start, b: S(4).end, f: shot4 }, { a: S(5).start, b: S(5).end, f: shot5 });
SFX.click.push(W(2, '季') + 0.42, CUT1, CUT2, CUT3);
SFX.pop.push(W(2, '打工'), S(3).start + 0.1);
