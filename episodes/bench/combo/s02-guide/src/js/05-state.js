/* state model: one plain object per frame, produced by the shot functions and written to the DOM here.
 * Nothing here remembers the previous frame. */
function baseState(t) {
  const B = Object.assign({}, BIT_DEF, { x: BIT_COR });   // the corridor shots switch the satchel on and the apron off
  return {
    cam: camG(420, 0.45), shake: 0,
    bit: B,
    env: { x: BIT_COR + 118, y: GROUND - 40, rot: -6, sc: 1.3, op: 0 },   // shots 1-2 switch it on; it is gone from shot 3 on
    big: { x: BIT_COR, y: GROUND - 90, rot: 0, sc: 1, op: 0, rise: 0, lines: 0 },
    cards: CARD_TXT.map((_, i) => ({ x: RACK_X, y: slotY(i), rot: 0, sc: 1, op: 1, st: 'idle', flip: 1 })),
    moth: { x: RACK_X - 236, y: slotY(4) + 48, sc: 1, rot: 0, op: 0, flap: 1, peek: 0 },
    box: { x: SHELF_X - 40, y: SHELF_MID, rot: 0, sc: 1, op: 1, lid: 0, val: 0, glow: 0 },
    frog: { x: FROG_X, y: GROUND, rot: 0, sc: 1, op: 1, n: 0, y2: 0, t: t },
    deckL: { x: DECK_L, y: GROUND, rot: 0, sc: 1, op: 1, open: 0 },
    deckR: { x: DECK_R, y: GROUND, rot: 0, sc: 1, op: 1, open: 0 },
    sq: { x: SQ_X, y: GROUND, rot: 0, sc: 1.25, op: 1, press: 0, cnt: 0, hop: 0, t: t, look: 0 },
    ring: { x: BIT_SQ, y: GROUND - 230, rot: 0, sc: 1, op: 0, loops: 0, spin: 0 },
    book: { x: BOOK_HOME.x, y: BOOK_HOME.y, rot: 0, sc: 1, op: 1, open: 0, fan: 0, glow: 0 },
    dolls: DOLL_H.map((h, k) => ({ x: DOLL_X - 372 + DOLL_W.reduce((a, w, j) => a + (j < k ? 2 * w + 12 : 0), 0) + DOLL_W[k], y: GROUND, rot: 0, sc: 1, op: 1 })),
    dog: { x: DOG_X, y: GROUND, rot: 0, sc: 0.9, op: 1, sq: 0, press: 0, glow: 0, val: 3, dy: 0 },
    machine: { x: RACK_X, y: RACK_TOP - 26, rot: 0, sc: 1, op: 0, spin: 0 },
    mag: { x: 1500, y: 1900, rot: 0, sc: 1, op: 0 },
    title: { op: 0, y: 0, sc: 1 }, setLamp: 0,
    lit: [],          // 1-based indices of the episode cards already lit, in the order they were lit
  };
}

/* hide whatever is completely outside the frame (and anything faded out), so nothing is drawn off-screen */
function onScreen(cam, b) {
  const x0 = (b[0] - cam.cx) * cam.s + SCX, x1 = (b[2] - cam.cx) * cam.s + SCX, y0 = (b[1] - cam.cy) * cam.s + SCY, y1 = (b[3] - cam.cy) * cam.s + SCY;
  return x1 > -20 && x0 < 1100 && y1 > -20 && y0 < 1940;
}
function show(el, cam, box, op) {
  const o = num(op, 1);
  if (o < 0.01 || !onScreen(cam, box)) { el.style.display = 'none'; return false; }
  el.style.display = ''; el.style.opacity = o < 1 ? f2(o) : '';
  return true;
}

function apply(S, t) {
  const cam = S.cam, sh = S.shake || 0;
  const sx = sh ? 14 * sh * Math.sin(t * 71) : 0, sy = sh ? 10 * sh * Math.cos(t * 63) : 0;
  world.style.transform = 'translate(' + (SCX - cam.cx * cam.s + sx).toFixed(2) + 'px,' + (SCY - cam.cy * cam.s + sy).toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')';
  decor(t, cam, S);
  /* the big static layers are always on: they are far larger than any frame */
  const B = S.bit;
  if (show(envEl, cam, [S.env.x - 120, S.env.y - 200, S.env.x + 120, S.env.y + 30], S.env.op)) setT(envEl, S.env.x, S.env.y, S.env.rot, S.env.sc);
  if (show(bigCardEl, cam, [S.big.x - 240, S.big.y - 740, S.big.x + 240, S.big.y + 30], S.big.op)) bigCardPose(bigCardEl, S.big);
  if (show(mothEl, cam, [S.moth.x - 110, S.moth.y - 90, S.moth.x + 110, S.moth.y + 70], S.moth.op)) mothPose(mothEl, S.moth);
  /* a card's name is text: it fades out where the platform UI would cover it (x 60-890, y 200-1460), and the shot's own
     txo (buried in the stack) multiplies in */
  S.cards.forEach((c, i) => {
    if (!show(cardEls[i], cam, [c.x - 230, c.y - 70, c.x + 230, c.y + 70], c.op)) return;
    const tw = (CARD_TXT[i].length * 46 + (i > 6 ? 68 : 0)) / 2, k = cam.s * num(c.sc, 1);
    const x0 = (c.x - tw * num(c.sc, 1) - cam.cx) * cam.s + SCX, x1 = (c.x + tw * num(c.sc, 1) - cam.cx) * cam.s + SCX;
    const y0 = (c.y - 30 - cam.cy) * cam.s + SCY, y1 = (c.y + 30 - cam.cy) * cam.s + SCY;
    /* ... and it steps aside before it would sit behind the subtitle bar (screen y 1352-1440): no name is ever half-covered */
    const safe = Math.min(c01((x0 - 30) / 30), c01((920 - x1) / 30), c01((y0 - 170) / 30), c01((1490 - y1) / 30), c01((1335 - y1) / 30));
    cardPose(cardEls[i], Object.assign({}, c, { txo: num(c.txo, 1) * safe }));
  });
  if (show(boxEl, cam, [S.box.x - 140, S.box.y - 220, S.box.x + 140, S.box.y + 30], S.box.op)) boxPose(boxEl, S.box);
  if (show(frogEl, cam, [S.frog.x - 240, S.frog.y - 420, S.frog.x + 240, S.frog.y + 30], S.frog.op)) frogPose(frogEl, S.frog);
  if (show(deckLEl, cam, [S.deckL.x - 220, S.deckL.y - 240, S.deckL.x + 150, S.deckL.y + 40], S.deckL.op)) deckPose(deckLEl, S.deckL);
  if (show(deckREl, cam, [S.deckR.x - 220, S.deckR.y - 240, S.deckR.x + 150, S.deckR.y + 40], S.deckR.op)) deckPose(deckREl, S.deckR);
  if (show(sqEl, cam, [S.sq.x - 160, S.sq.y - 230, S.sq.x + 180, S.sq.y + 30], S.sq.op)) squirrelPose(sqEl, S.sq);
  if (show(ringEl, cam, [S.ring.x - 220, S.ring.y - 220, S.ring.x + 220, S.ring.y + 220], S.ring.op)) ringPose(ringEl, S.ring);
  if (show(bookEl, cam, [S.book.x - 320, S.book.y - 300, S.book.x + 160, S.book.y + 40], S.book.op)) bookletPose(bookEl, S.book);
  S.dolls.forEach((d, k) => { if (show(dollEls[k], cam, [d.x - DOLL_W[k] - 30, d.y - DOLL_H[k] - 40, d.x + DOLL_W[k] + 30, d.y + 30], d.op)) setT(dollEls[k], d.x, d.y, d.rot, d.sc); });
  if (show(dogEl, cam, [S.dog.x - 220, S.dog.y - 560, S.dog.x + 220, S.dog.y + 40], S.dog.op)) dogPose(dogEl, S.dog);
  if (show(machineEl, cam, [S.machine.x - 180, S.machine.y - 290, S.machine.x + 240, S.machine.y + 30], S.machine.op)) machinePose(machineEl, S.machine);
  if (show(magEl, cam, [S.mag.x - 160, S.mag.y - 160, S.mag.x + 240, S.mag.y + 240], S.mag.op)) setT(magEl, S.mag.x, S.mag.y, S.mag.rot, S.mag.sc);
  /* bit's box also covers its hands, so a paw can stay in frame while the body is out */
  const bb = [B.x - 210, B.y + B.jy - 470, B.x + 210, B.y + 40];
  [B.hL, B.hR].forEach((h) => { if (h) { bb[0] = Math.min(bb[0], h[0] - 30); bb[1] = Math.min(bb[1], h[1] - 30); bb[2] = Math.max(bb[2], h[0] + 30); bb[3] = Math.max(bb[3], h[1] + 30); } });
  if (show(bitEl, cam, bb, B.op)) BitRigPose(bitEl, B);
  /* the title card is screen-space: it only shows where the platform UI does not cover it */
  const tt = $('title');
  if (S.title.op < 0.01) tt.hidden = true;
  else { tt.hidden = false; tt.style.opacity = f2(S.title.op); tt.style.transform = 'translate(-50%,' + f1(S.title.y) + 'px) scale(' + f2(S.title.sc) + ')'; }
}
