/* 07-back: shots 10-14 — the back: three buttons, each wired to a blue-cover booklet (方法) */
const XRAY_IN = W(10, '各'), PRESS = W(11, '喂食'), BKFLY = W(11, '翻开') - 0.1, BKOPEN = W(11, '翻开') + 0.3;
const SWAP1 = W(12, '换'), SWAP1E = W(12, '不饿', 1) + 0.18, RIM1 = W(12, '饿', 2);
const BK_HANG = { x: DOG_X - 72, y: FEET - 173 }, BK_OPEN = { x: 540, y: 820 };
let bkEl = null, bkLink = null;

function buildBack() {
  bkEl = mk('div', '', $('fx'), '<svg width="220" height="120" viewBox="0 0 220 120" style="overflow:visible;position:absolute;left:0;top:0">' +
    '<rect x="2" y="2" width="216" height="116" rx="10" fill="#fdf6ea" stroke="' + INK + '" stroke-width="5"/>' +
    '<g data-part="pg" opacity="0"><text x="164" y="54" font-size="20" font-weight="800" fill="' + PURPLE + '" text-anchor="middle">把饿不饿</text>' +
    '<text x="164" y="86" font-size="20" font-weight="800" fill="' + PURPLE + '" text-anchor="middle">换成不饿</text></g>' +
    '<g data-part="cv"><rect x="0" y="2" width="108" height="116" rx="10" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<rect x="16" y="42" width="76" height="30" rx="8" fill="#fdf6ea"/><text x="54" y="65" font-size="22" font-weight="800" fill="' + INK + '" text-anchor="middle">喂食</text></g>' +
    '</svg>');
  bkEl.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0';
  bkLink = mk('div', '', $('fx'), '<svg width="10" height="10" style="overflow:visible;position:absolute;left:0;top:0"><path d="" fill="none" stroke="' + YELLOW + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 16"/></svg>').firstChild;
}
function linkAt(el, a, b, col, w) {
  const x0 = Math.min(a.x, b.x) - 20, y0 = Math.min(a.y, b.y) - 20, w2 = Math.abs(b.x - a.x) + 40, h2 = Math.abs(b.y - a.y) + 40;
  el.style.left = x0.toFixed(1) + 'px'; el.style.top = y0.toFixed(1) + 'px'; el.setAttribute('width', w2.toFixed(1)); el.setAttribute('height', h2.toFixed(1));
  const p = el.firstChild; p.setAttribute('d', 'M' + (a.x - x0).toFixed(1) + ' ' + (a.y - y0).toFixed(1) + ' L' + (b.x - x0).toFixed(1) + ' ' + (b.y - y0).toFixed(1));
  p.setAttribute('stroke', col); p.setAttribute('stroke-width', w);
}
/* dog A's 饿不饿 box over the whole film: fed in shot 12, reset (hidden) for the pair in shot 15, fed again in shot 16 */
function hungryA(t) {
  if (t < SWAP1) return { val: '饿', rim: 0 };
  if (t < S(15).start) { const k = c01((t - SWAP1) / (SWAP1E - SWAP1)); return { val: '不饿', old: '饿', k, rim: 0.9 * eio((t - RIM1) / 0.3) }; }
  if (t < SWAP2) return { val: '饿', rim: 0 };
  const k = c01((t - SWAP2) / (SWAP2E - SWAP2));
  return { val: '不饿', old: '饿', k, rim: 0.9 * Math.max(eio((t - SWAP2E + 0.1) / 0.3), eio((t - RIM2) / 0.3), eio((t - RIM3) / 0.3)) };
}
function boxesFor(t, name, hungry) {
  return [{ tag: '名字', val: name }, Object.assign({ tag: '饿不饿' }, hungry)];
}
function backShots(t, c) {
  const s10 = S(10), s11 = S(11), s13 = S(13), s14 = S(14);
  // ---- open booklet (shot 11 → flies back at the start of shot 13) ----
  const fly = eio((t - BKFLY) / 0.45), back = eio((t - s13.start - 0.05) / 0.5), m = fly * (1 - back);
  const op = eio((t - BKOPEN) / 0.3) * (1 - back);
  const bx = lerp(BK_HANG.x, BK_OPEN.x, m), by = lerp(BK_HANG.y, BK_OPEN.y, m), bs = lerp(0.26, 1, m);
  const bvis = m > 0.01 && inFrame(c, bx - 112 * bs, by - 60 * bs, bx + 112 * bs, by + 60 * bs, 4);
  show(bkEl, bvis);
  if (bvis) {
    bkEl.style.transform = 'translate(' + (bx - 110 * bs).toFixed(1) + 'px,' + (by - 60 * bs).toFixed(1) + 'px) scale(' + bs.toFixed(3) + ')';
    bkEl.querySelector('[data-part="cv"]').setAttribute('transform', 'translate(' + lerp(56, 0, op).toFixed(1) + ',0)');
    bkEl.querySelector('[data-part="pg"]').setAttribute('opacity', op.toFixed(3));
    bkEl.style.opacity = c01((m - 0.2) / 0.3).toFixed(3);   // fades into the booklet already hanging in the belly on the way back
  }
  const lvis = m > 0.01 && inFrame(c, Math.min(bx, DOG_X - 72) - 10, Math.min(by, FEET - 262) - 10, Math.max(bx, DOG_X - 72) + 60, Math.max(by, FEET - 262) + 60, 4);
  show(bkLink, lvis);
  if (lvis) linkAt(bkLink, { x: DOG_X - 72, y: FEET - 240 }, { x: bx + 46 * bs, y: by + 58 * bs }, YELLOW, 7);
  // ---- dog A ----
  const turn = t < s13.start ? eio((t - s10.start - 0.05) / 0.45) : t < s14.start ? 1 - eio((t - s13.start - 0.02) / 0.42) : eio((t - s14.start - 0.02) / 0.42);
  const xray = t < s13.start ? eio((t - XRAY_IN) / 0.4) : t < s14.start ? 0 : eio((t - s14.start - 0.3) / 0.3);
  const bkOp = [0, 1, 2].map((i) => (t < s13.start ? c01((t - (W(10, '连') + i * 0.14)) / 0.25) : 1) * (1 - (i === 0 ? m : 0)));
  const lnOp = [0, 1, 2].map((i) => (t < s13.start ? c01((t - (XRAY_IN + i * 0.1)) / 0.25) : 1));
  const hot = t >= W(14, '本事') - 0.05 && t < S(15).start;
  const press = win(t, PRESS - 0.05, PRESS + 0.75, 0.2);
  const happy = t >= s13.start + 0.35 && t < s14.start;
  const wag = happy ? 34 * Math.sin((t - s13.start) * 15) : 9 * Math.sin(t * 2.2);
  const bk = t >= W(14, '方法') - 0.05 && t < W(14, '方法') + 0.45 ? 1 + 0.18 * bump((t - W(14, '方法') + 0.05) / 0.45) : 1;
  dogPose(dogA, {
    x: DOG_X, y: FEET, DS: DOG_DS, vis: inFrame(c, DOG_X - 165, FEET - 545, DOG_X + 185, FEET + 20, 4),
    turn, tail: wag, squash: happy ? -0.05 * Math.abs(Math.sin((t - s13.start) * 7.5)) : -0.03 * Math.sin(t * 2.1),
    dy: happy ? -14 * Math.abs(Math.sin((t - s13.start) * 7.5)) : 0, eyes: happy ? 'happy' : 'open', mouth: happy ? 'smile' : 'smile',
    blink: blinkAt2(t, 5), hatch: t < s13.start ? 1 : 1 - eio((t - s13.start - 0.5) / 0.4), xray,
    btnGlow: [press, 0, 0], bkOp, lnOp, lnHot: [hot, hot, hot], fglow: happy ? win(t, s13.start + 0.45, s13.end - 0.02, 0.3) * 0.95 : 0,
    boxes: boxesFor(t, '豆豆', hungryA(t)),
  });
  const sc = dogA.bk[0]; sc.setAttribute('transform', 'translate(-72,-173) scale(' + bk.toFixed(3) + ')');
  // ---- Bit stays with the dog for the whole back sequence: one step back as the dog turns (shot 10), he presses
  //      喂食 himself (shot 11), walks over and pats the dog (shot 13), and is still there when shot 14 pulls in ----
  let bp = null, arm = null;
  if (t >= s10.start && t < S(15).start) {
    const back = eio((t - s10.start - 0.05) / 0.4), walk = eio((t - s13.start - 0.08) / 0.42);
    const x = 470 - 20 * back + 110 * walk;
    const hopA = bump(c01((t - s10.start - 0.05) / 0.4)), hopB = walk > 0 && walk < 1 ? Math.abs(Math.sin(walk * Math.PI * 2)) : 0;
    const pat = c01((t - s13.start - 0.5) / 0.55), up = bump(pat);
    const y = FEET - 18 * hopA - 16 * hopB - 46 * up;
    bp = R.compose({ x, y }, R.idleBreath(t, 3), R.blinkAt(t, 3),
      { headTurn: 0.8, headTilt: 5, eyes: t >= s13.start + 0.3 && t < s14.start ? 'happy' : 'open', mouth: 'smile',
        squash: pat > 0 && pat < 1 ? (pat < 0.15 ? 0.25 * (pat / 0.15) : -0.08 * up) : 0 });
    if (t >= s11.start - 0.1 && t < S(12).start) {          // his own paw presses 喂食
      const k = eio((t - PRESS + 0.28) / 0.22) * (1 - eio((t - PRESS - 0.5) / 0.25));
      arm = { sx: x + 34, sy: y - 118, tx: DOG_X - 72, ty: FEET - 262, k };
    } else if (t >= s13.start) {                          // pat the dog's left ear
      arm = { sx: x + 34, sy: y - 118, tx: DOG_X - 118, ty: FEET - 392, k: eio((t - s13.start - 0.55) / 0.18) * (1 - eio((t - s13.start - 0.95) / 0.18)) };
    }
  }
  // ---- 方法 card ----
  const lw = win(t, W(14, '叫') - 0.05, s14.end - 0.02, 0.28);
  const lm = $('labM'); lm.style.opacity = lw.toFixed(3); show(lm, lw > 0.001);
  lm.style.transform = 'translate(64px,' + (300 + (1 - eo(lw)) * 40).toFixed(1) + 'px)';
  return { bp, arm };
}
