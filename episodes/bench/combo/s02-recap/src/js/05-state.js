/* state model: one plain object per frame, produced by the shot functions and written to the DOM here.
 * Nothing here remembers the previous frame. */
function baseState(t) {
  return {
    mode: 'world', bitZ: 30, bitSc: BIT_SC,
    cam: camG(540, 1), shake: 0,
    bit: Object.assign({}, BIT_DEF, { x: BIT_X }),
    apron: { x: 0, y: 0, rot: 0, sc: BIT_SC, sx: 1, sy: 1, op: 0 },
    cover: 1, flips: [0, 0, 0],              // card holder: cover closed = 1; flips[i] = how far page i has been turned
    icons: EPS.map(() => ({ op: 0, sc: 0.6 })),
    lamps: [1, 1, 1], sun: 0, dark: 0,
    /* album layer */
    deskOp: 1,
    cards: EPS.map(() => ({ x: ACARD.x, y: ACARD.y, rot: 0, sc: 1, op: 0 })),
    pill: { x: 190, y: 205, op: 0, sc: 1, n: 0 },
    dots: EPS.map(() => ({ op: 0, cur: 0, done: 0 })),
    bit2: Object.assign({}, BIT_DEF, { x: BIT2.x, y: BIT2.y, op: 0, apronOn: false, tailK: BIT2.tailK }),   // the apron hangs in the workshop now
    cells: EPS.map((_, i) => { const p = cellPos(i); return { x: p.x, y: p.y, sc: 1, op: 0 }; }),
    gears: GEARS.map(() => ({ x: 0, y: 0, rot: 0, op: 0, sc: 1 })),
    gframe: 0, glow: 0, save: { x: 690, y: 1338, op: 0, sc: 1 },
  };
}

/* the same maths as BitRigPose for the worn apron, so the prop can take over from the rig without a jump */
function apronOnBit(B) {
  const sq = clamp(num(B.sq, 0), -1, 1), sy = 1 - 0.3 * sq, sx = Math.pow(sy, -0.5);
  return { x: B.x, y: B.y + num(B.jy, 0), rot: num(B.lean, 0), sc: BIT_SC, sx, sy, op: 1 };
}

function apply(S, t) {
  const alb = S.mode === 'album';
  world.style.display = alb ? 'none' : '';
  album.style.display = alb ? '' : 'none';
  if (alb) { applyAlbum(S, t); return; }
  const cam = S.cam, sh = S.shake || 0;
  const sx = sh ? 14 * sh * Math.sin(t * 71) : 0, sy = sh ? 10 * sh * Math.cos(t * 63) : 0;
  world.style.transform = 'translate(' + (SCX - cam.cx * cam.s + sx).toFixed(2) + 'px,' + (SCY - cam.cy * cam.s + sy).toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')';
  decor(t);
  /* card holder: cover and two ruled pages turn up over the top edge, leaving the plain cream page */
  flipAbout(boardEl, 'cover', PAGE.x, PAGE.y, S.cover, -14 * bump(1 - S.cover));
  flipAbout(boardEl, 'page1', PAGE.x, PAGE.y, 1 - S.flips[0], -14 * bump(S.flips[0]));
  flipAbout(boardEl, 'page2', PAGE.x, PAGE.y, 1 - S.flips[1], -14 * bump(S.flips[1]));
  flipAbout(boardEl, 'page3', PAGE.x, PAGE.y, 1 - S.flips[2], -14 * bump(S.flips[2]));
  S.icons.forEach((ic, i) => { if (setOp(iconEls[i], ic.op)) setT(iconEls[i], ICON_POS(i).x, ICON_POS(i).y, 0, ic.sc); });
  /* bit + arms (the wrappers carry the z, so bit can step in front of the hanging apron) */
  bitEl.parentNode.style.zIndex = S.bitZ; bitArmsEl.parentNode.style.zIndex = S.bitZ + 1;
  poseBit([bitEl, bitArmsEl], S.bit);
  /* apron prop */
  const a = S.apron;
  if (setOp(apronEl, a.op)) apronEl.style.transform = 'translate(' + f1(a.x) + 'px,' + f1(a.y) + 'px) rotate(' + f2(a.rot) + 'deg) scale(' + f2(a.sc * a.sx) + ',' + f2(a.sc * a.sy) + ')';
  /* light: lamps, sunbeam, sunset window, room darkening */
  S.lamps.forEach((lv, i) => { setOp(glowEls[i], lv * 0.9); qp(lampEls[i], 'bulb').setAttribute('fill', lv > 0.5 ? '#fff6d6' : '#b9b3c4'); });
  const bm = qp(beamEl, 'bm'), sun = c01(S.sun);
  bm.setAttribute('fill', sun > 0.02 ? '#ff9a4a' : C.orange);
  beamEl.style.opacity = f2(0.26 + 0.34 * sun);
  setOp(sunsetEl, sun);
  setOp(darkEl, S.dark);
}

function applyAlbum(S, t) {
  albumMotes(t);
  setOp(deskEl, S.deskOp);
  S.cards.forEach((c, i) => { if (setOp(fcardEls[i], c.op)) setT(fcardEls[i], c.x, c.y, c.rot, c.sc); });
  S.cells.forEach((c, i) => {
    if (!setOp(cellEls[i], c.op)) return;
    setT(cellEls[i], c.x, c.y, 0, c.sc);
    const f = S.glow > 0.01 ? 'brightness(' + f2(S.glow) + ')' : '';
    if (cellEls[i].__f !== f) { cellEls[i].style.filter = f; cellEls[i].__f = f; }
  });
  S.gears.forEach((g, i) => { if (setOp(gearEls[i], g.op)) setT(gearEls[i], g.x, g.y, g.rot, g.sc); });
  const p = S.pill;
  if (setOp(pillEl, p.op)) {
    setT(pillEl, p.x, p.y, 0, p.sc);
    const h = '<i>第 ' + (p.n + 1) + ' 集</i>' + EPS[p.n][0];
    if (pillEl.__h !== h) { pillEl.innerHTML = h; pillEl.__h = h; }
  }
  S.dots.forEach((d, i) => {
    if (!setOp(dotEls[i], d.op)) return;
    setT(dotEls[i], 948, 470 + i * 52, 0, d.cur > 0.5 ? 1.25 : 1);
    const c = 'dot' + (d.cur > 0.5 ? ' cur' : d.done > 0.5 ? ' done' : '');
    if (dotEls[i].className !== c) dotEls[i].className = c;
  });
  if (setOp(saveEl, S.save.op)) setT(saveEl, S.save.x, S.save.y, 0, S.save.sc);
  /* gold border: traced around the grid (dash offset), hidden when not started */
  const gf = qp(gframeEl, 'gf'), per = 2 * (GF.w + GF.h);
  gf.setAttribute('stroke-dasharray', per); gf.setAttribute('stroke-dashoffset', f1(per * (1 - c01(S.gframe))));
  gframeEl.style.display = S.gframe > 0.002 ? '' : 'none';
  gframeEl.style.opacity = f2(num(S.glow, 1));
  poseBit([bit2El, bit2ArmsEl], S.bit2);
}
