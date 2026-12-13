/* flashback: shots 5-13. One photo card per episode (the frame grabbed from that episode's page), cut on the shot
 * boundary — the moment 「第 N 页」 is spoken — with a slow push-in while it holds so the frame is never still.
 * The desk, the page dots and bit fade in over the page the camera has just pushed into (no pop at the cut). */
function shotsFlash(t, St) {
  St.mode = 'album';
  const first = S(5).start, end = S(13).end;
  const fin = eo(prog(t, first, first + 0.35)), fout = c01((end - t) / 0.16);
  St.deskOp = fin;
  let cur = 0, best = -1;
  for (let i = 0; i < 9; i++) {
    const s = S(5 + i), c = St.cards[i], a = s.start, b = s.end, last = i === 8;
    const op = Math.min(c01((t - a) / 0.2), last ? c01((b - t) / 0.16) : c01((b + 0.12 - t) / 0.14));   // cross-fade at the cut
    const inn = eo(prog(t, a, a + 0.26)), out = ei(prog(t, b - 0.02, b + (last ? 0 : 0.12)));
    c.op = op;
    c.x = ACARD.x + 70 * (1 - inn) - 50 * out;                     // slides in from the right, leaves to the left
    c.y = ACARD.y;
    c.rot = -1.5 + 2.5 * (1 - inn) - 2 * out;
    c.sc = 1 + 0.04 * prog(t, a, b);                               // slow push-in for the whole hold
    if (op > best) { best = op; cur = i; }
  }
  const ca = S(5 + cur).start;                                     // the cut that brought this page in
  St.pill.n = cur; St.pill.op = fin * fout; St.pill.sc = 1 + 0.1 * bump(prog(t, ca, ca + 0.3));
  for (let i = 0; i < 9; i++) { St.dots[i].op = fin * fout; St.dots[i].cur = i === cur ? 1 : 0; St.dots[i].done = i < cur ? 1 : 0; }
  const B = St.bit2;                                               // bit looks up at the page and reacts to every turn
  B.op = fin * fout; B.turn = 0.7; B.tilt = -8;
  B.jy = -12 * bump(prog(t, ca, ca + 0.28));
  B.ear = 14 * bump(prog(t, ca, ca + 0.35));
}

SHOTS.push({ a: S(5).start, b: S(13).end, f: shotsFlash });
for (let i = 0; i < 9; i++) SFX.pop.push(S(5 + i).start + 0.02);
