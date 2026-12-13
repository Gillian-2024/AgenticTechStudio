/* ending: shots 17-18. Bit turns and walks out through the door, the apron it left on the wall swings once, then the
 * lamps go out one by one and only the evening light through the window is left. */
function shot17(t, St) {
  const a = S(17).start, b = S(17).end, B = St.bit;
  const tWalk = a + 0.35;                                           // one beat of turning, then it goes
  const k = eio(prog(t, tWalk, b - 0.05));
  B.apronOn = false;                                               // the apron is on its peg, not on bit
  St.cam = camMix(camG(540, 1.0), camG(500, 1.06), eio(prog(t, a + 0.1, b)));
  B.x = lerp(X_BACK, -260, k);
  const step = (X_BACK - B.x) * 0.1208;                            // one stride every 52 px
  B.step = step; B.jy = -8 * Math.abs(Math.sin(step));
  B.lean = -6 * c01(k * 6);
  B.turn = lerp(0.4, -0.75, eio(prog(t, a + 0.08, a + 0.4)));
  B.tilt = lerp(3, -4, eio(prog(t, a + 0.08, a + 0.4)));
  St.cover = 0; St.flips = [1, 1, 1];
  /* the apron stays on its peg and swings once as bit brushes past it */
  const tPass = tWalk + 0.42 * (b - 0.05 - tWalk);
  St.apron = apronHang(t > tPass ? 9 * Math.sin((t - tPass) * 9) * Math.exp(-(t - tPass) * 2.2) : 0);
}

function shot18(t, St) {
  const a = S(18).start, b = S(18).end, B = St.bit;
  St.cam = camMix(camG(500, 1.06), camG(500, 1.03), eio(prog(t, a, b)));
  B.x = -260; B.op = 0; B.apronOn = false;                          // already out of the door
  St.cover = 0; St.flips = [1, 1, 1];
  for (let i = 0; i < 3; i++) St.lamps[i] = 1 - eio(prog(t, a + 0.08 + i * 0.22, a + 0.2 + i * 0.22));   // one by one
  const dusk = eio(prog(t, a + 0.1, a + 0.75));
  St.sun = dusk; St.dark = 0.42 * dusk;
  const tPass = S(17).start + 0.35 + 0.42 * (S(17).end - 0.05 - S(17).start - 0.35);
  St.apron = apronHang(9 * Math.sin((t - tPass) * 9) * Math.exp(-(t - tPass) * 2.2));   // still settling
}

SHOTS.push({ a: S(17).start, b: S(17).end, f: shot17 }, { a: S(18).start, b: S(18).end + 0.01, f: shot18 });
SFX.click.push(S(17).start + 0.35);
