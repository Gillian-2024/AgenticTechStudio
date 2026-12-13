/* BitRig — 比特（S02 版）：S01 的小老鼠，摘掉信封挎包、系上围裙。纯姿态求值：pose(el, p) 只依赖 p。
 * 坐标：原点在两脚之间的落地点；本地单位 = world px / scale，y 负向上。
 * pose 键：x,y(脚的世界坐标) jy(离地高度，负=跳起) sq(挤压) lean tilt turn eyes blink mouth puff ear tail
 *          hL/hR(两只手的世界坐标 [wx,wy]，null=垂在身侧) op(整体透明度)
 *          strap(0..1 挎包带) apron(0..1 围裙展开) brow(0..1 皱眉) back(true=背影) step(走路相位) lookY(-1..1 抬头/低头) sc(整体缩放，走远时用) */
function BitRigSvg(id, o) {
  o = Object.assign({ scale: 1.9, body: C.fur, ear: C.pink, belly: '#fff4e4', feet: '#e9a5b8', tail: '#e69aae',
    apron: '#e8a04a', apronDark: '#c07a2c', ink: C.ink }, o || {});
  const k = o.ink, c = o.body;
  const apron = '<g data-part="apron"><path d="M-32 -118 L32 -118 L54 -36 Q56 -20 40 -20 L-40 -20 Q-56 -20 -54 -36 Z" fill="' + o.apron + '" stroke="' + k + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M-28 -118 L-20 -136 M28 -118 L20 -136" stroke="' + o.apronDark + '" stroke-width="8" stroke-linecap="round"/>' +
    '<rect x="-26" y="-72" width="52" height="34" rx="9" fill="' + o.apronDark + '" stroke="' + k + '" stroke-width="4"/>' +
    '<path d="M-48 -46 h96" stroke="' + k + '" stroke-width="3" opacity=".35"/></g>';
  /* seen from behind: the apron's straps cross on the back and tie in a bow at the waist */
  const backApron = '<g data-part="backApron"><path d="M-30 -134 L34 -66 M30 -134 L-34 -66" stroke="' + o.apronDark + '" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M-54 -62 h108" stroke="' + o.apron + '" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M0 -62 q-26 -22 -34 -4 q10 14 34 4 q24 10 34 -4 q-8 -18 -34 4Z" fill="' + o.apron + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-6 -58 l-12 26 M6 -58 l12 26" stroke="' + o.apronDark + '" stroke-width="7" stroke-linecap="round"/></g>';
  return '<svg id="' + id + '" class="bit-rig" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0;transform-origin:0 0" data-scale="' + o.scale + '">' +
    '<g data-part="body">' +
    '<g data-part="tail"><path d="M-52 -36 C-110 -26 -120 -96 -152 -84" stroke="' + o.tail + '" stroke-width="9" fill="none" stroke-linecap="round"/></g>' +
    '<g data-part="footL"><ellipse cx="-28" cy="-6" rx="20" ry="9" fill="' + o.feet + '" stroke="' + k + '" stroke-width="4"/></g>' +
    '<g data-part="footR"><ellipse cx="28" cy="-6" rx="20" ry="9" fill="' + o.feet + '" stroke="' + k + '" stroke-width="4"/></g>' +
    '<g data-part="chest"><ellipse cx="0" cy="-62" rx="66" ry="56" fill="' + c + '" stroke="' + k + '" stroke-width="5"/>' +
    '<ellipse cx="0" cy="-52" rx="40" ry="32" fill="' + o.belly + '" opacity=".65"/></g>' +
    '<g data-part="strap"><path d="M-46 -118 Q8 -100 52 -70" stroke="#d6b896" stroke-width="9" fill="none" stroke-linecap="round"/></g>' +
    apron + backApron +
    '<g data-part="head">' +
    '<g data-part="earL"><circle cx="-46" cy="-40" r="30" fill="' + c + '" stroke="' + k + '" stroke-width="5"/><circle cx="-46" cy="-40" r="15" fill="' + o.ear + '"/></g>' +
    '<g data-part="earR"><circle cx="46" cy="-40" r="30" fill="' + c + '" stroke="' + k + '" stroke-width="5"/><circle cx="46" cy="-40" r="15" fill="' + o.ear + '"/></g>' +
    '<ellipse cx="0" cy="0" rx="56" ry="47" fill="' + c + '" stroke="' + k + '" stroke-width="5"/>' +
    '<g data-part="face">' +
    '<g data-part="eyes">' +
    '<g data-eye="open"><circle cx="-20" cy="-6" r="8" fill="' + k + '"/><circle cx="20" cy="-6" r="8" fill="' + k + '"/><circle cx="-17" cy="-9" r="2.6" fill="#fffaf0"/><circle cx="23" cy="-9" r="2.6" fill="#fffaf0"/></g>' +
    '<g data-eye="wide"><circle cx="-20" cy="-7" r="11" fill="#fffaf0" stroke="' + k + '" stroke-width="3"/><circle cx="20" cy="-7" r="11" fill="#fffaf0" stroke="' + k + '" stroke-width="3"/><circle cx="-20" cy="-7" r="5" fill="' + k + '"/><circle cx="20" cy="-7" r="5" fill="' + k + '"/></g>' +
    '<g data-eye="happy"><path d="M-30 -4 q10 -12 20 0 M10 -4 q10 -12 20 0" stroke="' + k + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
    '<g data-eye="closed"><path d="M-29 -5 h18 M11 -5 h18" stroke="' + k + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
    '</g>' +
    '<g data-part="brow"><path d="M-32 -22 l16 7 M32 -22 l-16 7" stroke="' + k + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
    '<circle cx="-34" cy="14" r="9" fill="#f08aa6" opacity=".45"/><circle cx="34" cy="14" r="9" fill="#f08aa6" opacity=".45"/>' +
    '<circle cx="0" cy="12" r="8" fill="#e5708f"/>' +
    '<g data-part="mouth">' +
    '<path data-mouth="smile" d="M-9 24 q9 8 18 0" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '<ellipse data-mouth="o" cx="0" cy="27" rx="6" ry="7" fill="' + k + '"/>' +
    '<path data-mouth="flat" d="M-8 26 h16" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M-24 14 l-34 -5 M-24 20 l-34 6 M24 14 l34 -5 M24 20 l34 6" stroke="' + k + '" stroke-width="3" stroke-linecap="round"/>' +
    '</g></g>' +
    '<g data-part="tailB"><path d="M-52 -36 C-110 -26 -120 -96 -152 -84" stroke="' + o.tail + '" stroke-width="9" fill="none" stroke-linecap="round"/></g>' +
    '</g>' +
    '<g data-part="arms">' +
    '<path data-part="armL" fill="none" stroke="' + k + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path data-part="armLf" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle data-part="handL" r="12" fill="' + c + '" stroke="' + k + '" stroke-width="4"/>' +
    '<path data-part="armR" fill="none" stroke="' + k + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path data-part="armRf" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle data-part="handR" r="12" fill="' + c + '" stroke="' + k + '" stroke-width="4"/>' +
    '</g></svg>';
}

function BitRigParts(el) {
  if (el.__bp) return el.__bp;
  const q = (n) => el.querySelector('[data-part="' + n + '"]');
  const p = { body: q('body'), tail: q('tail'), tailB: q('tailB'), footL: q('footL'), footR: q('footR'), chest: q('chest'), apron: q('apron'),
    backApron: q('backApron'), strap: q('strap'), brow: q('brow'), head: q('head'), face: q('face'), eyes: q('eyes'), mouth: q('mouth'),
    earL: q('earL'), earR: q('earR'), armL: q('armL'), armLf: q('armLf'), handL: q('handL'), armR: q('armR'), armRf: q('armRf'), handR: q('handR'),
    eye: {}, mouthV: {} };
  el.querySelectorAll('[data-eye]').forEach((g) => (p.eye[g.getAttribute('data-eye')] = g));
  el.querySelectorAll('[data-mouth]').forEach((g) => (p.mouthV[g.getAttribute('data-mouth')] = g));
  el.__bp = p; return p;
}

const BIT_DEF = { x: BIT_COR, y: GROUND, jy: 0, sq: 0, lean: 0, tilt: 0, turn: 0, eyes: 'open', blink: 0, mouth: 'smile',
  puff: 0, ear: 0, tail: 0, hL: null, hR: null, op: 1, strap: 0, apron: 1, brow: 0, back: false, step: 0, lookY: 0, sc: 1 };
const SHOULDER = { L: [-34, -74], R: [34, -74] };
/* arm length in local units: the hanging arm (shoulder -> resting hand) is ARM_REST; it may stretch to ARM_MAX = 1.3x and no further */
const ARM_REST = 57.3, ARM_MAX = ARM_REST * 1.3;

function BitRigPose(el, pIn) {
  const p = Object.assign({}, BIT_DEF, pIn || {}), P = BitRigParts(el), s = (Number(el.getAttribute('data-scale')) || 1) * num(p.sc, 1);
  if (num(p.op, 1) < 0.01) { el.style.display = 'none'; return; }
  el.style.display = ''; el.style.opacity = num(p.op, 1) < 1 ? f2(p.op) : '';
  el.style.transform = 'translate(' + f1(p.x) + 'px,' + f1(p.y) + 'px) scale(' + s + ')';
  const sq = clamp(p.sq, -1, 1), sy = 1 - 0.3 * sq, sx = Math.pow(sy, -0.5), jy = p.jy / s;
  P.body.setAttribute('transform', 'translate(0,' + f1(jy) + ') rotate(' + f2(p.lean) + ') scale(' + f2(sx) + ',' + f2(sy) + ')');
  const puff = c01(p.puff), turn = clamp(p.turn, -1, 1), back = !!p.back;
  P.head.setAttribute('transform', 'translate(' + f1(turn * 7) + ',' + f1(-128 - puff * 10) + ') rotate(' + f2(p.tilt - puff * 6) + ')');
  P.face.setAttribute('transform', 'translate(' + f1(turn * 7) + ',' + f1(-9 * clamp(num(p.lookY, 0), -1, 1)) + ')');
  P.face.setAttribute('opacity', back ? 0 : 1);
  P.chest.setAttribute('transform', 'translate(0,-62) scale(' + f2(1 + 0.16 * puff) + ',' + f2(1 + 0.1 * puff) + ') translate(0,62)');
  const eyes = p.eyes in P.eye ? p.eyes : 'open';
  for (const k in P.eye) P.eye[k].setAttribute('opacity', k === eyes ? 1 : 0);
  const b = c01(p.blink), ey = eyes === 'closed' || eyes === 'happy' ? 1 : Math.max(0.22, 1 - b);
  P.eyes.setAttribute('transform', 'translate(0,-6) scale(1,' + f2(ey) + ') translate(0,6)');
  P.brow.setAttribute('opacity', c01(p.brow) > 0.02 ? f2(c01(p.brow)) : 0);
  const mouth = p.mouth in P.mouthV ? p.mouth : 'smile';
  for (const k in P.mouthV) P.mouthV[k].setAttribute('opacity', k === mouth ? 1 : 0);
  const e = clamp(p.ear, -30, 30);
  P.earL.setAttribute('transform', 'rotate(' + f2(-e) + ' -46 -40)');
  P.earR.setAttribute('transform', 'rotate(' + f2(e) + ' 46 -40)');
  const tl = 'rotate(' + f2(clamp(p.tail, -50, 50)) + ' -52 -36)';
  P.tail.setAttribute('transform', tl); P.tailB.setAttribute('transform', tl);
  P.tail.setAttribute('opacity', back ? 0 : 1); P.tailB.setAttribute('opacity', back ? 1 : 0);
  P.strap.setAttribute('opacity', c01(p.strap) > 0.02 ? f2(c01(p.strap)) : 0);
  /* the apron unfurls from the waist upwards: scaleY about the hem, and it is only drawn from the front */
  const ap = c01(p.apron);
  P.apron.setAttribute('opacity', !back && ap > 0.02 ? 1 : 0);
  P.apron.setAttribute('transform', 'translate(0,-20) scale(1,' + f2(Math.max(0.02, ap)) + ') translate(0,20)');
  P.backApron.setAttribute('opacity', back && ap > 0.02 ? 1 : 0);
  /* walking: the feet alternate, the body bobs */
  const st = num(p.step, 0);
  P.footL.setAttribute('transform', 'translate(0,' + f1(-7 * Math.max(0, Math.sin(st))) + ')');
  P.footR.setAttribute('transform', 'translate(0,' + f1(-7 * Math.max(0, Math.sin(st + Math.PI))) + ')');
  // arms: shoulders follow the body transform, hands are given in world px.
  // Two segments joined at an elbow; the arm never stretches past ARM_MAX (fitReach moves the body first).
  const th = (p.lean * Math.PI) / 180, cs = Math.cos(th), sn = Math.sin(th);
  ['L', 'R'].forEach((side) => {
    const sh = SHOULDER[side], bx = sh[0] * sx, by = sh[1] * sy;
    const sxw = bx * cs - by * sn, syw = bx * sn + by * cs + jy;
    const h = p['h' + side], arm = P['arm' + side], armF = P['arm' + side + 'f'], hand = P['hand' + side];
    let hx = h ? (h[0] - p.x) / s : sh[0] * 1.7, hy = h ? (h[1] - p.y) / s : -22;
    let dx = hx - sxw, dy = hy - syw, L = Math.hypot(dx, dy) || 1;
    if (L > ARM_MAX) { hx = sxw + (dx / L) * ARM_MAX; hy = syw + (dy / L) * ARM_MAX; dx = hx - sxw; dy = hy - syw; L = ARM_MAX; }
    // elbow: droops below the shoulder-hand line, or points away from the body when the arm hangs straight
    let nx = -dy / L, ny = dx / L;
    if (ny < 0 || (Math.abs(ny) < 0.25 && nx * sh[0] < 0)) { nx = -nx; ny = -ny; }
    const bend = clamp(L * 0.17, 4, 13);
    const ex = (sxw + hx) / 2 + nx * bend, ey = (syw + hy) / 2 + ny * bend;
    const d = 'M' + f1(sxw) + ' ' + f1(syw) + ' L' + f1(ex) + ' ' + f1(ey) + ' L' + f1(hx) + ' ' + f1(hy);
    arm.setAttribute('d', d); armF.setAttribute('d', d);
    hand.setAttribute('cx', f1(hx)); hand.setAttribute('cy', f1(hy));
  });
}

/* world position of a shoulder for a given pose (same maths as BitRigPose, no DOM) */
function bitShoulder(p, side) {
  const s = BIT_SC, sq = clamp(p.sq, -1, 1), sy = 1 - 0.3 * sq, sx = Math.pow(sy, -0.5), jy = (p.jy || 0) / s;
  const th = (p.lean * Math.PI) / 180, cs = Math.cos(th), sn = Math.sin(th), sh = SHOULDER[side];
  const bx = sh[0] * sx, by = sh[1] * sy;
  return [p.x + (bx * cs - by * sn) * s, p.y + (bx * sn + by * cs + jy) * s];
}
/* signed horizontal distance the shoulders still have to cover before every hand is within ARM_MAX */
function reachExcess(B) {
  const max = ARM_MAX * BIT_SC;
  let worst = 0;
  for (const side of ['L', 'R']) {
    const h = B['h' + side]; if (!h) continue;
    const s = bitShoulder(B, side), dx = h[0] - s[0], dy = h[1] - s[1];
    const room = Math.sqrt(Math.max(0, max * max - dy * dy));
    if (Math.abs(dx) > room) { const ex = Math.abs(dx) - room; if (ex > Math.abs(worst)) worst = Math.sign(dx) * ex; }
  }
  return worst;
}
/* reach assist: the shots give the hands in world px. Rather than stretching the arms like rubber bands, the body
 * hops (only for a hand above the head), leans and steps towards them until both arms are within ARM_MAX. */
const REACH_LEAN = 8, LEAN_CAP = 22;
function fitReach(St) {
  const B = St.bit; if (!B.hL && !B.hR) return;
  const max = ARM_MAX * BIT_SC;
  let hopped = false;
  for (const side of ['L', 'R']) {
    const h = B['h' + side]; if (!h) continue;
    const dy = h[1] - bitShoulder(B, side)[1];
    if (dy < -max * 0.8) { B.jy += dy + max * 0.8; hopped = true; }   // hop up to meet a hand above the head
  }
  for (let it = 0; it < 3; it++) {
    const w = reachExcess(B);
    if (Math.abs(w) < 0.5) break;
    if (it === 0 && !hopped) B.lean = clamp(B.lean + clamp(w / 2.2, -REACH_LEAN, REACH_LEAN), -LEAN_CAP, LEAN_CAP);
    B.x += reachExcess(B);                                          // step: whatever the lean did not cover
  }
}

/* head position in world px (for the camera targets) */
function bitHead(pIn) {
  const p = Object.assign({}, BIT_DEF, pIn || {}), s = BIT_SC;
  return { x: p.x + p.turn * 7 * s, y: p.y + p.jy - (128 + 50) * s * (1 - 0.3 * clamp(p.sq, -1, 1)) };
}
