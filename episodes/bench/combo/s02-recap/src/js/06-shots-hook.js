/* hook: shots 1-4. Bit takes off the apron and hangs it on the wall peg, the empty card holder opens page after blank
 * page, nine icons flash across the last page, bit lifts the first page. Shot functions take (t, St). */
const X_REACH = 470, X_BACK = 490, X_BOARD = 600;                 // where bit stands: at the peg / stepped back / at the holder
const restL = (x) => [x - 58 * BIT_SC, GROUND - 22 * BIT_SC], restR = (x) => [x + 58 * BIT_SC, GROUND - 22 * BIT_SC];

/* the apron hanging on the peg, swinging by `rot` degrees about the peg (the pivot is the neck loop, not the foot) */
function apronHang(rot) {
  const sc = BIT_SC, th = (rot * Math.PI) / 180;
  return { x: PEG.x - APRON_TOP * sc * Math.sin(th), y: PEG.y + APRON_TOP * sc * Math.cos(th), rot, sc, sx: 0.8, sy: 1, op: 1 };
}
const HANG0 = apronHang(0);
/* the paw that carries the apron: from the bib (untie) to the neck loop (carry), then back to its side */
function apronHand(B, top, grip, rel) {
  const bib = [B.x - 20 * BIT_SC, B.y - 100 * BIT_SC], r = restL(B.x);
  return [lerp(lerp(bib[0], top[0], grip), r[0], rel), lerp(lerp(bib[1], top[1], grip), r[1], rel)];
}

function shot1(t, St) {
  const a = S(1).start, b = S(1).end, B = St.bit;
  const tOff = W(1, '活') - 0.2;                                  // the apron comes off just before 「活」
  const tHang = W(1, '干完');                                     // ... and lands on the peg as 「干完」 is spoken
  St.bitZ = 20;                                                   // the apron is carried in front of the body, under the paws
  St.cam = camMix(camG(540, 1.0), camG(540, 1.05), eio(prog(t, a + 0.1, b)));
  const back = eio(prog(t, tHang + 0.12, tHang + 0.52));          // a step back once it is up
  B.x = lerp(X_REACH, X_BACK, back);
  B.jy = -12 * bump(prog(t, tHang + 0.12, tHang + 0.52));
  const look = eio(prog(t, tHang + 0.05, tHang + 0.5));
  B.turn = lerp(-0.65, 0.4, look); B.tilt = lerp(-5, 3, look);
  B.eyes = t > tHang + 0.15 ? 'happy' : 'open';
  const bib = [B.x, B.y - 100 * BIT_SC];
  if (t < tOff) {
    B.apronOn = true;
    const up = eio(prog(t, a + 0.1, tOff - 0.06));
    B.hL = [lerp(restL(B.x)[0], bib[0] - 20 * BIT_SC, up), lerp(restL(B.x)[1], bib[1], up)];
    B.hR = [lerp(restR(B.x)[0], bib[0] + 20 * BIT_SC, up), lerp(restR(B.x)[1], bib[1], up)];
    return;
  }
  B.apronOn = false;
  if (t < tHang) {                                                // carried: an arc from the body to the peg
    const k = eio(prog(t, tOff, tHang)), A = apronOnBit(B);
    St.apron = { x: lerp(A.x, HANG0.x, k), y: lerp(A.y, HANG0.y, k) - 46 * bump(k), rot: lerp(A.rot, 0, k) - 9 * bump(k),
      sc: BIT_SC, sx: lerp(A.sx, HANG0.sx, k), sy: lerp(A.sy, 1, k), op: 1 };
  } else St.apron = apronHang(7 * Math.sin((t - tHang) * 9) * Math.exp(-(t - tHang) * 2.4));   // hung: it swings and settles
  const grip = eo(prog(t, tOff, tOff + 0.2)), rel = eio(prog(t, tHang, tHang + 0.35));
  B.hL = apronHand(B, apronTop(St.apron), grip, rel);
  const r2 = eio(prog(t, tOff, tOff + 0.3));                      // the other paw drops back to its side
  B.hR = [lerp(bib[0] + 20 * BIT_SC, restR(B.x)[0], r2), lerp(bib[1], restR(B.x)[1], r2)];
}

function shot2(t, St) {
  const a = S(2).start, b = S(2).end, B = St.bit;
  B.x = X_BACK; B.turn = 0.55; B.tilt = -4; B.apronOn = false; St.apron = HANG0;
  const push = eio(prog(t, a, a + 0.42)), pan = eio(prog(t, a + 0.35, b));   // push in on the holder, then sweep down the page
  St.cam = camMix(camG(540, 1.05), { cx: 900, cy: lerp(1040, 890, pan), s: 2.2 }, push);
  St.cover = 1 - eio(prog(t, a + 0.12, a + 0.42));                // the cover turns up ...
  St.flips[0] = eio(prog(t, a + 0.48, a + 0.78));                 // ... then page after blank page
  St.flips[1] = eio(prog(t, a + 0.82, a + 1.12));
}

function shot3(t, St) {
  const a = S(3).start, b = S(3).end, B = St.bit;
  B.x = X_BACK; B.apronOn = false; St.apron = HANG0;
  St.cam = camMix({ cx: 900, cy: 890, s: 2.2 }, { cx: 900, cy: 900, s: 2.32 }, eio(prog(t, a, b)));
  St.cover = 0; St.flips[0] = 1; St.flips[1] = 1;
  for (let i = 0; i < 9; i++) {                                   // the nine icons flash across the page and are gone
    const t0 = a + 0.06 + i * 0.075;
    St.icons[i].op = win(t, t0, t0 + 0.34, 0.07);
    St.icons[i].sc = 0.6 + 0.5 * eo(prog(t, t0, t0 + 0.18));
  }
}

function shot4(t, St) {
  const a = S(4).start, b = S(4).end, B = St.bit;
  const tLift = W(4, '翻');                                       // the page turns as 「翻」 is spoken
  B.x = X_BOARD; B.turn = 0.6; B.tilt = -5; B.apronOn = false; St.apron = HANG0;
  St.cover = 0; St.flips[0] = 1; St.flips[1] = 1;
  St.cam = camMix({ cx: 740, cy: 1020, s: 1.45 }, { cx: 900, cy: 960, s: 3.8 }, eio(prog(t, tLift, b)));   // whip in on the page
  St.flips[2] = eio(prog(t, tLift, tLift + 0.32));
  const reach = eio(prog(t, a + 0.1, a + 0.45)), lift = eo(prog(t, tLift - 0.05, tLift + 0.25)), rel = eio(prog(t, tLift + 0.22, tLift + 0.42));
  const px = PAGE.x + 12, py = 1150 - 70 * lift, r = restR(B.x);
  B.hR = [lerp(lerp(r[0], px, reach), r[0], rel), lerp(lerp(r[1], py, reach), r[1], rel)];   // the paw takes the page edge
}

SHOTS.push({ a: S(1).start, b: S(1).end, f: shot1 }, { a: S(2).start, b: S(2).end, f: shot2 },
  { a: S(3).start, b: S(3).end, f: shot3 }, { a: S(4).start, b: S(4).end, f: shot4 });
SFX.pop.push(W(1, '干完'));
SFX.click.push(S(2).start + 0.14, S(2).start + 0.5, S(2).start + 0.84, W(4, '翻'));
