/* machine + grid: shots 14-16. The nine knowledge cards drop into a 3x3 grid, four gears mesh behind it and the whole
 * thing turns; the camera pushes in on the grid; the border is traced in gold and a 截图保存 badge floats up. */
const GBASE = [[230, 470], [190, 720], [230, 271], [160, 947]];       // gear centres while the grid is small
const GMESH = [[0, 1], [0, 2], [1, 3]];
const CELL_ORDER = [6, 7, 8, 3, 4, 5, 0, 1, 2];                        // bottom row lands first                               // which gears bite into which
const GC0 = [GRID.cx, GRID.cy], GC_SMALL = [580, GRID.cy], G_SMALL = 0.8;   // the grid sits right of centre while the gears are out
/* a gear that bites into gear `a` (teeth n0, centre c0, angle rot0): its angle follows from the tooth that meets */
function meshRot(rot0, c0, c1, n0, n1) {
  const phi = (Math.atan2(c1[1] - c0[1], c1[0] - c0[0]) * 180) / Math.PI, p0 = 360 / n0, p1 = 360 / n1;
  return phi + 180 - p1 * 0.5 + (p1 * (phi - rot0)) / p0;
}

function shotsMachine(t, St) {
  St.mode = 'album';
  const a = S(14).start, tG = S(15).start, tGold = S(16).start;
  const tMach = W(14, '机器');                                       // the machine starts turning as 「机器」 is spoken
  const push = eio(prog(t, tG + 0.05, tG + 0.9)), g = lerp(G_SMALL, 1, push);
  const gc = [lerp(GC_SMALL[0], GC0[0], push), GRID.cy];
  const spin = eio(prog(t, tMach - 0.15, tMach + 0.3));
  St.deskOp = 1;
  St.pill.op = 0; St.dots.forEach((d) => (d.op = 0));
  St.bit2.op = 1 - eo(prog(t, a, a + 0.3));                          // bit steps out of the way of the machine
  /* the nine cards drop into the grid bottom row first: a falling card only ever crosses empty space above it, so no
   * card ever passes over (or under) a card that has already landed, and no label is covered on the way */
  CELL_ORDER.forEach((i, n) => {
    const t0 = a + 0.1 + n * 0.085, k = eio(prog(t, t0, t0 + 0.36)), p = cellPos(i), c = St.cells[i];
    c.x = gc[0] + (p.x - GC0[0]) * g;
    c.y = gc[1] + (p.y - GC0[1]) * g - 120 * (1 - k) + 4 * Math.sin(t * 3 + i * 0.7) * spin;
    c.sc = g; c.op = c01(k * 3);
  });
  /* gears: they turn from the start, mesh tooth to tooth, and slide out of frame as the camera pushes in */
  const rot = [40 * (t - a), 0, 0, 0];
  GMESH.forEach(([x, y]) => { rot[y] = meshRot(rot[x], GBASE[x], GBASE[y], GEARS[x].n, GEARS[y].n); });
  const gk = (g / G_SMALL) * (1 + 0.7 * push);
  for (let i = 0; i < 4; i++) {
    const q = St.gears[i];
    q.x = gc[0] + (GBASE[i][0] - GC_SMALL[0]) * gk; q.y = gc[1] + (GBASE[i][1] - GC_SMALL[1]) * gk;
    q.rot = rot[i]; q.sc = g / G_SMALL * (1 - 0.25 * push);
    q.op = eio(prog(t, a + 0.45, a + 0.8)) * (1 - 0.92 * push);
  }
  /* shot 16: the grid lights up once, the gold border is traced round it, the badge floats up */
  St.gframe = eio(prog(t, tGold + 0.05, tGold + 0.7));
  St.glow = 1 + 0.35 * bump(prog(t, tGold, tGold + 0.5));
  const sv = eo(prog(t, tGold + 0.35, tGold + 0.75));
  St.save.op = sv; St.save.y = 1400 - 62 * sv; St.save.sc = 0.8 + 0.2 * back(prog(t, tGold + 0.35, tGold + 0.75));
}

SHOTS.push({ a: S(14).start, b: S(16).end, f: shotsMachine });
SFX.click.push(S(14).start + 0.52, S(14).start + 0.94, S(14).start + 1.36);
SFX.ding.push(W(14, '机器'), S(16).start + 0.1);
