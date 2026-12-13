/* 06-cards — 飞行的值卡：比特手里的卡、被顶出来变灰的旧卡、镜 16 的副本、面包的「3」卡、「+1」筹码。
 * 盒子一次只装一个值：比特手里的卡是副本，盒里那张卡始终留在卡槽里。 */
const SLOT = { x: XBOX, y: SLOT_Y }, HAND = { x: 975, y: 1150 }, RAISE = { x: 1030, y: 975 }, RAISE6_FROM = { x: 975, y: 1150 }, RAISE6 = { x: 1030, y: 975 }, LAND = { x: LAND_X, y: BENCH_TOP - 31 };
/* 比特抓着的卡：手心贴在卡的左下角（接触点在卡边，不遮卡上的数字）。
   HELD 每帧由 renderCards 写入，renderBit 读它让手跟着卡走；HOLD_WINS 是手抓着卡的时间窗，
   pre 是卡还没出现时手先去等着的位置（接触阶段）。 */
const HELD = { hand: null, copy: null };
const gripOf = (p) => { const s = p.scale || 1; return { x: p.x - CARD_W / 2 * s, y: p.y + CARD_H / 2 * s }; };
const HOLD_WINS = [
  { card: 'hand', a: REVEAL - 0.2, b: T.put1 + 0.12, pre: gripOf({ x: SLOT.x, y: SLOT.y }) },          // 镜 2–3：贴上 → 抽出 → 举起 → 塞回
  { card: 'hand', a: T.push0 - 0.5, b: T.push1 + 0.25, pre: gripOf({ x: HAND.x, y: HAND.y }) },         // 镜 10：把 5 推进盒里
  { card: 'copy', a: T.copy0 - 0.3, b: T.back1 + 0.15, pre: gripOf({ x: SLOT.x, y: SLOT.y }) },         // 镜 16：递出副本 → 接住 6 → 装回 x 盒
  { card: 'hand', a: T.raise6 - 0.3, b: S(20).start, pre: gripOf({ x: RAISE6_FROM.x, y: RAISE6_FROM.y, scale: 1.1 }) },   // 镜 19：把 6 举起来
];
const cardEls = { hand: mk('wtop', cardSvg('cHand')), copy: mk('wtop', cardSvg('cCopy')), three: mk('wtop', cardSvg('cThree')),
  outA: mk('wcards', cardSvg('cOutA')), outB: mk('wcards', cardSvg('cOutB')), outC: mk('wcards', cardSvg('cOutC')) };
/* 镜 20 的「3」卡放在比特之上（图层硬项：被举起的道具在角色之上），所以比特的手要单独画一只压在卡上面 */
const handTop = mk('wtop', '<svg id="handTop" width="56" height="56" viewBox="-28 -28 56 56" style="overflow:visible;position:absolute;left:-28px;top:-28px">' +
  '<circle r="19.8" fill="#c7bfd6" stroke="' + INK + '" stroke-width="7.2"/></svg>');
/* 镜 16 的副本卡和「+1」筹码要盖在紫色代码条上面，所以放在最上层 */
const chipEl = mk('wtop', chipSvg('chip'));
const arc = (a, b, k, h) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - (h || 0) * Math.sin(Math.PI * k) });
const bez = (p0, p1, p2, p3, u) => { const a = (1 - u) * (1 - u) * (1 - u), b = 3 * (1 - u) * (1 - u) * u, c = 3 * (1 - u) * u * u, d = u * u * u; return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y }; };
/* 搬运段的缓动：平滑起步、平滑落位（峰值速度只有 eio 的一半，卡片不会像瞬移） */
const ss = (x) => { x = c01(x); return x * x * (3 - 2 * x); };

/* 镜 20「3」卡：一条从面包堆到卡槽的连续轨迹（起—中—止），比特的手全程贴着抓握点跟着走。
   - 起点 src 在数好的面包片上；grab 是手接住卡的位置（卡在比特身前，手压在卡上）。
   - 搬运段是一条平缓的弧线，全程在盒子左侧下降到卡槽高度，最后水平滑进卡槽：
     任何时刻都不进 bread 名签所在的区域（x 2952–3048 / y 994–1034）。
   - 手够不到卡时（手臂不拉长）停在最远处，卡继续滑进卡槽。 */
const C3 = { src: { x: BASKET_X, y: BENCH_TOP - 168 }, grab: { x: 2740, y: 1085 }, p1: { x: 2780, y: 1010 }, p2: { x: 2900, y: 1100 }, slot: { x: BREAD_X, y: SLOT_Y } };
const GRIP = { dx: -38, dy: 22 };   // 手心贴在卡的左下角：不遮卡上的数字
function threeCard(t) {
  if (t < T.c3pop || t >= T.put3e + 0.35) return null;
  const live = t < T.put3e;
  if (t < T.c3grab) {
    const u = eio((t - T.c3pop) / (T.c3grab - T.c3pop)), d = arc(C3.src, C3.grab, u, 15);
    return { x: d.x, y: d.y, scale: lerp(0.5, 1, eo(u)), rot: -9 * (1 - u), opacity: c01((t - T.c3pop) / 0.1), live };
  }
  const u = ss((t - T.c3grab) / (T.put3e - T.c3grab)), d = live ? bez(C3.grab, C3.p1, C3.p2, C3.slot, u) : C3.slot;
  return { x: d.x, y: d.y, scale: 1, rot: 5 * Math.sin(Math.PI * u), opacity: 1, live };
}
/* 翻面：u∈[0,1]，scaleX 先收到 0 再张开，文字在 0.5 处换 */
const flipU = (t, t0, d) => c01((t - t0) / d);
const flipX = (u) => Math.abs(Math.cos(Math.PI * u));

function renderCards(t, c) {
  HELD.hand = null; HELD.copy = null;
  /* 卡片进出画面时在边缘 30 个世界单位内淡入淡出：不留半个卡在画外，也不在平移时突然出现 */
  const edgeFade = (x, hw, c) => { const v = viewX(c); return c01(1 + (v[1] - x - hw) / 30) * c01(1 + (x - hw - v[0]) / 30); };
  const on = (el, p) => {
    if (!p || p.opacity <= 0.01) { el.style.display = 'none'; return; }
    const op = p.opacity * edgeFade(p.x, 45, c);
    if (op <= 0.01) { el.style.display = 'none'; return; }
    cardPose(el, Object.assign({}, p, { opacity: op }));
  };
  /* 镜 2–3：抽出 5 的副本 → 举起 → +1 → 翻成 6 → 塞回盒里。整条轨迹手都贴在卡边（见 05-bit 的 grabAt）。 */
  let p = null;
  if (t >= T.pull0 && t < T.put1) {
    const k1 = eio((t - T.pull0) / (T.pull1 - T.pull0)), k2 = eo((t - T.raise) / 0.28);
    const a = arc(SLOT, HAND, k1, 30), b = { x: lerp(a.x, RAISE.x, k2), y: lerp(a.y, RAISE.y, k2) };
    const f = flipU(t, T.flip, 0.3), k3 = eio((t - T.put0) / (T.put1 - T.put0));
    const d = arc(b, SLOT, k3, 0);                                 // 回程走直线：手全程够得到卡边（弧线会把卡顶到够不着的高度）
    p = { x: d.x, y: d.y, scale: lerp(0.8, 1, c01(k1 * 2)), text: f > 0.5 ? '6' : '5', flip: f > 0 && f < 1 ? flipX(f) : 1, rot: -6 * (1 - k3), opacity: c01((t - T.pull0) / 0.12) };
  }
  /* 镜 10：把 5 推进盒里（卡先在比特手里，手贴着卡边一起推进卡槽） */
  else if (t >= T.push0 - 0.35 && t < T.push1) {
    const k = eio((t - T.push0) / (T.push1 - T.push0)), d = arc(HAND, SLOT, k, 30);
    p = { x: d.x, y: d.y, scale: 1, text: '5', rot: -5 * (1 - k), opacity: c01((t - (T.push0 - 0.35)) / 0.15) };
  }
  /* 镜 19：把 6 举起来（从比特手里升到脸旁，手全程贴着卡边） */
  else if (t >= T.raise6 && t < S(20).start) {
    const k = eo(c01((t - T.raise6) / 0.35));
    p = { x: lerp(RAISE6_FROM.x, RAISE6.x, k), y: lerp(RAISE6_FROM.y, RAISE6.y, k), scale: 1.1, text: '6', rot: -4, state: 'hot', opacity: c01((t - T.raise6) / 0.12) };
  }
  if (p) HELD.hand = gripOf(p);
  on(cardEls.hand, p);
  /* 镜 16：5 的副本飞到代码右边 → +1 → 变 6 → 落回同一个 x 盒。
     回程分两段：先从代码条落到比特手边（手接住），再由手推进卡槽 —— 接触 → 移动 → 落盒。 */
  p = null;
  if (t >= T.copy0 && t < T.back1) {
    const k1 = eio((t - T.copy0) / (T.copy1 - T.copy0)), kc = eio((t - T.back0) / (T.backC - T.back0)), k2 = eio((t - T.backC) / (T.back1 - T.backC));
    const q = t >= T.backC ? arc(HAND, SLOT, k2, 20) : t >= T.back0 ? arc(CODE_R, HAND, kc, 0) : arc(SLOT, CODE_R, k1, 60);
    const f = flipU(t, T.to6 - 0.14, 0.3);
    const sc = t >= T.backC ? lerp(0.9, 1, k2) : t >= T.back0 ? 0.9 : lerp(1, 0.9, k1);
    p = { x: q.x, y: q.y, scale: sc, text: f > 0.5 ? '6' : '5', flip: f > 0 && f < 1 ? flipX(f) : 1, state: f > 0.5 ? 'hot' : 'normal', opacity: c01((t - T.copy0) / 0.1) };
  }
  if (p) HELD.copy = gripOf(p);
  on(cardEls.copy, p);
  /* 镜 20：数出 3 片面包 → 「3」卡从面包堆蹦出来 → 比特接住、搬运 → 推进 bread 盒的卡槽（threeCard） */
  const c3 = threeCard(t);
  p = c3 && c3.live ? { x: c3.x, y: c3.y, scale: c3.scale, text: '3', rot: c3.rot, opacity: c3.opacity } : null;
  on(cardEls.three, p);
  /* 被顶出来的旧卡：变灰 → 滑到台面 → 淡出。镜 3 顶出的那张 5 在钩子段结束前就收掉，
     否则镜 10 换值时台面上会同时躺着两张灰卡。 */
  const outs = [[cardEls.outA, '5', T.out0, T.out1, S(5).start - 0.3], [cardEls.outB, '6', T.out10, T.out10e, T.back0 - 0.25]];
  outs.forEach(([el, txt, a, b, fade]) => {
    if (t < a || t >= fade + 0.25) { el.style.display = 'none'; return; }
    const k = eio((t - a) / (b - a)), d = arc({ x: SLOT.x + 40, y: SLOT.y }, LAND, k, 46);
    on(el, { x: d.x, y: d.y, scale: 1, text: txt, state: 'gray', rot: lerp(0, 14, k), opacity: c01((t - a) / 0.1) * (1 - c01((t - fade) / 0.25)) });
  });
  /* 镜 16–19：旧 5 先在卡槽里变灰，镜 17 才被顶出，镜 19 在桌角淡出 */
  const oc = cardEls.outC;
  if (t < T.back1 || t >= T.fade5 + 0.4) oc.style.display = 'none';
  else {
    const k = eio((t - T.swap) / 0.45), d = arc({ x: SLOT.x + 40, y: SLOT.y }, LAND, k, 40);
    on(oc, { x: d.x, y: d.y, scale: 1, text: '5', state: 'gray', rot: lerp(0, 14, k), opacity: c01((t - T.back1) / 0.12) * (1 - c01((t - T.fade5) / 0.4)) });
  }
  /* 「+1」筹码：镜 3 落在手里的卡上，镜 16 落在副本旁边 */
  let cp = null;
  /* 镜 3：筹码落在举起的卡片正上方（不压住卡上的数字） */
  if (t >= T.plus && t < T.flip + 0.25) { const k = c01((t - T.plus) / 0.22); cp = { x: RAISE.x, y: lerp(RAISE.y - 190, RAISE.y - 62, eo(k)), scale: 1, opacity: c01((t - T.plus) / 0.1) * (1 - c01((t - T.flip) / 0.25)) }; }
  else if (t >= T.plus2 && t < T.to6 + 0.25) { const k = c01((t - T.plus2) / 0.22); cp = { x: CODE_R.x + 96, y: lerp(CODE_R.y - 150, CODE_R.y, eo(k)), scale: 1, opacity: c01((t - T.plus2) / 0.1) * (1 - c01((t - T.to6) / 0.25)) }; }
  if (!cp || !visIn(null, cp.x, 60, c)) chipEl.style.display = 'none'; else place(chipEl, cp.x, cp.y, cp);
}
