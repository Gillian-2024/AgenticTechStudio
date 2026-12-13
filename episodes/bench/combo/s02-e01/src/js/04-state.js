/* state model: one plain object per frame, produced by the shot functions and written to the DOM here.
 * Nothing here remembers the previous frame. */
function baseState(t) {
  return {
    cam: camG(540, 1), shake: 0,
    bit: { x: BIT_X, y: GROUND, jy: 0, sq: 0, lean: 0, tilt: 0, turn: 0, eyes: 'open', blink: 0, mouth: 'smile',
      puff: 0, ear: 0, tail: 0, hL: null, hR: null, op: 1 },
    jar: { x: JAR_X, y: GROUND, rot: 0, sc: 1, lid: 0, lidLift: 0, lidX: 0, lidRot: 0, seal: true, op: 1 },
    b1: { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 },
    b2: { x: BREAD2_X, y: GROUND, rot: 0, sc: 1, sq: 0, op: 1 },
    b3: { x: BREAD1_X, y: GROUND - 96, rot: 0, sc: 1, sq: 0, op: 0 },
    smear: { x: BREAD1_X, y: GROUND - 88, rot: 0, sc: 1, op: 0 },
    green: { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, op: 0 },
    sand: { x: BREAD1_X, y: GROUND, rot: 0, sc: 1, op: 0, green: 0 },
    knife: { x: KNIFE_X, y: GROUND + 16, rot: -4, sc: 1, op: 1 },
    cards: [0, 1, 2, 3, 4].map((i) => Object.assign(slot(i), { st: 'idle', op: 0, blur: 0 })),   // the five correct cards appear from shot 6
    vague: Object.assign(slot(0), { st: 'idle', op: 1, blur: 0 }),
    grays: [0, 1, 2, 3].map((i) => Object.assign(slot(i + 1), { st: 'gray', op: 1 })),
    c6: Object.assign(slot(0), { st: 'idle', op: 0 }),
    hand: { x: 1400, y: 900, rot: 0, sc: 1, op: 0 },
    qm: { x: 0, y: 0, rot: 0, sc: 1, op: 0 },
    wc: { x: 0, y: 0, rot: 0, sc: 1, op: 0 },
    seal: { x: 0, y: 0, rot: 0, sc: 1, op: 0 },
    trayLab: { x: 140, y: 500, rot: 0, sc: 1, op: 1 },
    holderOp: 1,
  };
}

/* world boxes used only to hide objects that are completely outside the frame */
const BOX = { holder: [520, 720, 900, 1300], tray: [40, 550, 400, 890], front: [40, 1320, 1040, 1930], peg: [80, 250, 430, 500],
  shelf: [630, 290, 1050, 480], lamp: [460, -420, 620, 400], clock: [850, 390, 1010, 660], glow: [0, 260, 1080, 1540] };
function onScreen(cam, b) {
  const x0 = (b[0] - cam.cx) * cam.s + SCX, x1 = (b[2] - cam.cx) * cam.s + SCX;
  const y0 = (b[1] - cam.cy) * cam.s + SCY, y1 = (b[3] - cam.cy) * cam.s + SCY;
  return x1 > -10 && x0 < 1090 && y1 > -10 && y0 < 1930;
}
function placeBox(el, cam, box, op) {
  const vis = num(op, 1) > 0.01 && onScreen(cam, box);
  if (!vis) { el.style.display = 'none'; return false; }
  el.style.display = ''; el.style.opacity = num(op, 1) < 1 ? f2(op) : '';
  return true;
}

function apply(S, t) {
  const cam = S.cam, sh = S.shake || 0;
  const sx = sh ? 14 * sh * Math.sin(t * 71) : 0, sy = sh ? 10 * sh * Math.cos(t * 63) : 0;
  world.style.transform = 'translate(' + (SCX - cam.cx * cam.s + sx).toFixed(2) + 'px,' + (SCY - cam.cy * cam.s + sy).toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')';
  decor(t, cam);
  placeBox(bgEl, cam, [-900, -700, 1980, 1300], 1); placeBox(floorEl, cam, [-900, 1236, 1980, 2640], 1);
  placeBox(frontEl, cam, BOX.front, 1); placeBox(pegEl, cam, BOX.peg, 1); placeBox(shelfEl, cam, BOX.shelf, 1);
  placeBox(lampEl, cam, BOX.lamp, 1); placeBox(clockEl, cam, BOX.clock, 1); placeBox(glowEl, cam, BOX.glow, 1);
  placeBox(holderEl, cam, BOX.holder, S.holderOp); placeBox(trayEl, cam, BOX.tray, 1);
  DUST.forEach((d, i) => { if (!onScreen(cam, [200, 500, 900, 1300])) d.style.display = 'none'; });
  /* props */
  const B = S.bit;
  if (placeBox(knifeEl, cam, [S.knife.x - 90, S.knife.y - 60, S.knife.x + 100, S.knife.y + 20], S.knife.op)) knifePose(knifeEl, S.knife);
  if (placeBox(b1El, cam, [S.b1.x - 80, S.b1.y - 120, S.b1.x + 80, S.b1.y + 20], S.b1.op)) breadPose(b1El, S.b1);
  if (placeBox(b2El, cam, [S.b2.x - 80, S.b2.y - 120, S.b2.x + 80, S.b2.y + 20], S.b2.op)) breadPose(b2El, S.b2);
  if (placeBox(b3El, cam, [S.b3.x - 80, S.b3.y - 120, S.b3.x + 80, S.b3.y + 20], S.b3.op)) breadPose(b3El, S.b3);
  if (placeBox(smearEl, cam, [S.smear.x - 70, S.smear.y - 40, S.smear.x + 70, S.smear.y + 20], S.smear.op)) smearPose(smearEl, S.smear);
  if (placeBox(greenEl, cam, [S.green.x - 90, S.green.y - 210, S.green.x + 90, S.green.y + 20], S.green.op)) setT(greenEl, S.green.x, S.green.y, S.green.rot, S.green.sc);
  if (placeBox(sandEl, cam, [S.sand.x - 110, S.sand.y - 230, S.sand.x + 110, S.sand.y + 30], S.sand.op)) sandPose(sandEl, S.sand);
  if (placeBox(jarEl, cam, [S.jar.x - 70, S.jar.y - 190, S.jar.x + 70, S.jar.y + 20], S.jar.op)) jarPose(jarEl, S.jar);
  /* cards */
  const cardBox = (c) => [c.x - 20, c.y - 20, c.x + (CARD_W + 20) * (c.sc || 1), c.y + (CARD_H + 20) * (c.sc || 1)];
  S.grays.forEach((g, i) => { if (placeBox(grayEls[i], cam, cardBox(g), g.op)) cardPose(grayEls[i], g); });
  S.cards.forEach((c, i) => { if (placeBox(cardEls[i], cam, cardBox(c), c.op)) cardPose(cardEls[i], c); });
  if (placeBox(c6El, cam, cardBox(S.c6), S.c6.op)) cardPose(c6El, S.c6);
  if (placeBox(vagueEl, cam, cardBox(S.vague), S.vague.op)) cardPose(vagueEl, S.vague);
  /* bit + hand + labels (the bit's box also covers its hands, so a paw can stay in frame while the body is out) */
  const bb = [B.x - 200, B.y + B.jy - 460, B.x + 200, B.y + 30];
  [B.hL, B.hR].forEach((h) => { if (h) { bb[0] = Math.min(bb[0], h[0] - 30); bb[1] = Math.min(bb[1], h[1] - 30); bb[2] = Math.max(bb[2], h[0] + 30); bb[3] = Math.max(bb[3], h[1] + 30); } });
  if (placeBox(bitEl, cam, bb, B.op)) BitRigPose(bitEl, B);
  if (placeBox(handEl, cam, [S.hand.x - 30, S.hand.y - 70, S.hand.x + 300, S.hand.y + 70], S.hand.op)) setT(handEl, S.hand.x, S.hand.y, S.hand.rot, S.hand.sc);
  labPose(qmEl, S.qm); labPose(wcEl, S.wc); labPose(sealEl, S.seal);
  if (placeBox(trayLabEl, cam, [S.trayLab.x, S.trayLab.y, S.trayLab.x + 200, S.trayLab.y + 52], S.trayLab.op * safeLab(cam, S.trayLab, 200, 52))) setT(trayLabEl, S.trayLab.x, S.trayLab.y, 0, 1);
  /* a label that would land under the platform UI is hidden rather than cropped */
  [[qmEl, S.qm, 90, 90], [wcEl, S.wc, 330, 104], [sealEl, S.seal, 300, 92]].forEach(([el, p, w, h]) => { if (p.op > 0.01 && !safeLab(cam, p, w, h)) el.style.display = 'none'; });
}
/* 1 when the label's screen box (top-left at p.x,p.y, grown by m for rotation) stays inside the text safe box */
function safeLab(cam, p, w, h) {
  const sc = p.sc || 1, m = 14 * sc;
  const x0 = (p.x - m - cam.cx) * cam.s + SCX, x1 = (p.x + w * sc + m - cam.cx) * cam.s + SCX;
  const y0 = (p.y - m - cam.cy) * cam.s + SCY, y1 = (p.y + h * sc + m - cam.cy) * cam.s + SCY;
  return x0 >= 58 && x1 <= 892 && y0 >= 198 && y1 <= 1462 ? 1 : 0;
}
function knifePose(el, p) {
  setT(el, p.x, p.y, p.rot, p.sc);
  qp(el, 'dollop').setAttribute('opacity', num(p.dollop, 0) > 0.02 ? f2(p.dollop) : 0);
}
