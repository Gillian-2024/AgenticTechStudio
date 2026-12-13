/* ============ 07-render-mice：比特和同伴的表演 ============ */
const MSH = { l: 152 * 0.72, r: 96 * 0.72, up: 212 * 0.72, dn: 18 * 0.72 };   // 老鼠外框（世界坐标，含尾巴）
function mouseEdge(x, y) {   // 外框离画面边缘的最小距离，<=0 表示整只出画
  const a = scr(x - MSH.l, y - MSH.up), b = scr(x + MSH.r, y + MSH.dn);
  return Math.min(a.x, 1080 - b.x, a.y, 1920 - b.y);
}
/* 画一只老鼠：贴边时淡入淡出，整只出画就隐藏 */
function put(m, p, x, y, op, zy) {
  const e = mouseEdge(x, y), o = op == null ? 1 : op;
  if (e <= 0 || o <= 0.01) { m.wrap.style.display = 'none'; return; }
  poseMouse(m, Object.assign({}, p, { opacity: o * c01(e / 10) }), x, y, true, zy);
}
const hop = (ph, amp, dir) => ({ y: -26 * Math.abs(Math.sin(ph * Math.PI)) * amp, lean: 9 * (dir || 1) * amp, headTurn: dir || 1, squash: -0.1 * amp });
/* 镜 14 起镜头拉到最远，老鼠淡出；镜 19 回到家村时再出现 */
const miceOp = (t) => (t < S(14).start ? 1 : t < S(19).start - 0.3 ? 1 - c01((t - S(14).start) / 0.45) : c01((t - (S(19).start - 0.3)) / 0.3));

function renderBit(t) {
  if (t < PEEK0 - 0.02) { bit.wrap.style.display = 'none'; return; }
  const bp = bitPos(t);
  let p = idlePose(t, 1), ear = 0;
  if (t >= GO0) { if (bp.moving) p = K.compose(p, hop((J_BIT.len * journeyU(t)) / 55, 1, 1)); }
  else if (bp.v > 0) p = K.compose(p, hop(bp.u * 5, bp.v, bp.dir));
  // 镜 4：从院门里探出头，眼睛睁圆、嘴巴张成 o、耳朵一抖
  if (t >= PEEK0 && t < S(5).start) {
    p = K.compose(p, { eyes: 'wide', mouth: 'o', headTilt: 7 * bump(c01((t - PEEK1) / 0.5)), squash: -0.06 });
    ear = 16 * Math.sin((t - PEEK1) * 34) * bump(c01((t - PEEK1) / 0.32));
  }
  // 镜 5：转头看向最近的一扇门
  if (t >= S(5).start && t < S(6).start) {
    const u = eio(c01((t - S(5).start - 0.05) / 0.35));
    p = K.compose(p, { headTurn: u, headTilt: 5 * u, eyes: t >= G1FLASH - 0.05 ? 'wide' : 'open', mouth: t >= G1FLASH ? 'o' : 'smile' });
  }
  // 镜 7：跑到对方门口，落定时压一下
  if (t >= RUN7_1 && t < RUN7_1 + 0.4) p = K.compose(p, { squash: 0.22 * bump(c01((t - RUN7_1) / 0.4)), eyes: 'happy' });
  // 镜 8：抬头看新出现的学校（右）、公司（左）
  if (t >= S(8).start && t < S(9).start) p = K.compose(p, { headTurn: t < POP_C - 0.1 ? 0.8 * eio(c01((t - POP_S) / 0.3)) : -0.8, headTilt: -4 });
  // 镜 9：被门挡住，停下
  if (t >= RUN9_1 && t < S(10).start) p = K.compose(p, { squash: 0.25 * bump(c01((t - RUN9_1) / 0.35)), headTurn: 0.5, eyes: 'wide' });
  // 镜 10-11：走进门洞，从门缝往外看
  if (t >= S(10).start + 0.15 && t < S(12).start) p = K.compose(p, { headTurn: 0.6, headTilt: -5, eyes: 'wide' });
  // 镜 19：站在村口，两处高亮亮起时轻轻一颠
  if (t >= S(19).start && t < S(20).start) p = K.compose(p, { y: -14 * bump(c01((t - GATE19) / 0.35)), eyes: t >= CAST19[0] && t < FADE19 ? 'happy' : 'open' });
  // 镜 21：抱紧背上的信封，看向远处的大城堡
  if (t >= S(21).start) {
    const u = eio(c01((t - HUG_T) / 0.4));
    p = K.compose(p, { squash: 0.1 * u, envShow: 1 + 0.18 * u, headTilt: -9 * u, headTurn: 0.5, eyes: u > 0.4 ? 'wide' : 'open' });
  }
  earTwitch(bit, ear);
  // 镜 4-5 探头：比特躲在门扇后面，从门边探出来
  put(bit, p, bp.x, bp.y, miceOp(t), t < S(6).start ? zOf(-150) - 5 : null);
}
function renderLocals(t) {
  LOCAL7.forEach((l, i) => {
    const t0 = RUN7_0 - 0.35 + i * 0.06, u = c01((t - RUN7_0 - i * 0.04) / (RUN7_1 - RUN7_0));
    if (t < t0) { l.m.wrap.style.display = 'none'; return; }
    const k = eio(u), x = lerp(l.from[0], l.to[0], k), y = lerp(l.from[1], l.to[1], k);
    let p = K.compose(idlePose(t, i + 11), hop(u * 5, bump(u), Math.sign(l.to[0] - l.from[0]) || 1));
    if (t >= RUN7_1 && t < RUN7_1 + 0.4) p = K.compose(p, { squash: 0.22 * bump(c01((t - RUN7_1) / 0.4)), eyes: 'happy' });
    put(l.m, p, x, y, K.popIn((t - t0) / 0.3).scale * miceOp(t) * (1 - win(t, S(11).start - 0.1, S(19).start - 0.2, 0.3)));   // 镜 11-18 镜头不在村里，同伴淡出
  });
}
function renderTeams(t) {
  const on = t >= OPEN13 && t < S(14).start + 0.5;
  TEAM13.forEach((o) => {
    if (!on) { o.m.wrap.style.display = 'none'; return; }
    const u = c01((t - OPEN13 - 0.1 - o.i * 0.05) / 0.85), d = o.path.len * eio(u), q = o.path.at(d);
    put(o.m, K.compose(idlePose(t, o.i + 21), hop(d / 55, u < 1 ? 1 : 0, q.dir)), q.x, q.y, c01((t - OPEN13) / 0.2) * miceOp(t));
  });
}
function renderRelay(t) {
  const on = t >= S(18).start && t < S(19).start;
  RELAY.forEach((o) => {
    if (!on) { o.m.wrap.style.display = 'none'; return; }
    const u = c01((t - S(18).start - 0.05 - o.i * 0.08) / 1.25), d = o.path.len * u, q = o.path.at(d);
    put(o.m, K.compose(idlePose(t, o.i + 31), hop(d / 55, 1, q.dir)), q.x, q.y, c01((t - S(18).start) / 0.2));
  });
}
function renderTrain(t) {
  const on = t >= S(20).start && t < GO1 + 0.3;
  train.forEach((m, i) => {
    if (!on) { m.wrap.style.display = 'none'; return; }
    const q = teamPos(t, i);
    put(m, K.compose(idlePose(t, i + 41), q.moving ? hop((J_TEAM.len * q.u) / 55, 1, 1) : null), q.x, q.y, K.popIn((t - S(20).start - 0.1 - i * 0.08) / 0.3).scale);
  });
}
/* 镜 7：头顶冒一个小气泡 */
function renderBubbles(t) {
  BUBS.forEach((b, i) => {
    const t0 = RUN7_1 + i * 0.07, u = c01((t - t0) / 0.3), out = c01((t - S(8).start - 0.2) / 0.25);
    const on = t >= t0 && out < 1;
    b.style.display = on ? '' : 'none';
    if (!on) return;
    const src = i === 0 ? bitPos(t) : { x: LOCAL7[i - 1].to[0], y: LOCAL7[i - 1].to[1] };
    b.style.left = src.x.toFixed(1) + 'px'; b.style.top = (src.y - 176).toFixed(1) + 'px';   // 世界坐标：气泡挂在老鼠头顶
    b.style.transform = 'scale(' + (K.popIn(u).scale * (1 - out)).toFixed(3) + ')';
    b.style.zIndex = '9000';
  });
}
