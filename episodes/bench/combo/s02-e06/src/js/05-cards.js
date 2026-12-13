/* 05-cards — 卡片夹（指令卡）、写卡的手、卡缝里的飞蛾、红框字卡、红圈、镜 4 的红光、镜 18 挂上墙的卡。 */
const BOARD_X = 870, BOARD_Y = 590, BOARD_W = 460, BOARD_H = 470;
const CARD_W = 420, CARD_H = 110, CARD_DX = 20, CARD_DY = [30, 160, 290];
const WALL_CARD = { x: 900, y: 120 };
const BUGCARD = { x: 890, y: 400, w: 420, h: 110 };
const CARD_STYLE = {
  normal: { bg: '#fffaf0', line: '#3b2a5e', txt: PURPLE },
  bad: { bg: '#f8d4cf', line: '#d9483a', txt: '#d9483a' },
  gray: { bg: '#e4e0ea', line: '#9a94a6', txt: '#9a94a6' },
  ok: { bg: '#d7f0d9', line: '#3f9a5f', txt: '#2f7a48' },
};
const boardEl = mk('benchLayer', '<div class="board"><div class="clip"></div></div>');
boardEl.style.left = BOARD_X + 'px'; boardEl.style.top = BOARD_Y + 'px';
const cardEls = CARD_DY.map((dy) => { const el = mk('benchLayer', '<div class="card"><span class="ct"></span></div>'); el.style.left = (BOARD_X + CARD_DX) + 'px'; el.style.top = (BOARD_Y + dy) + 'px'; return el; });
/* 卡 1：for i in range(4): —— 「4」单独一个元素，飞蛾盖住它，镜 15 擦掉改成 3 */
const LOOP_A = 'for i in range(', LOOP_B = '):';
const ct1 = cardEls[0].querySelector('.ct'), loopChars = [];
LOOP_A.split('').forEach((ch) => { const sp = document.createElement('span'); sp.textContent = ch; ct1.appendChild(sp); loopChars.push(sp); });
const numEl = document.createElement('b'); numEl.textContent = '4'; ct1.appendChild(numEl); loopChars.push(numEl);
LOOP_B.split('').forEach((ch) => { const sp = document.createElement('span'); sp.textContent = ch; ct1.appendChild(sp); loopChars.push(sp); });
cardEls[1].querySelector('.ct').textContent = 'count = count + 1';
cardEls[2].querySelector('.ct').textContent = 'print(count)';
const numWorld = (() => { const p = worldPos(numEl); return { x: p.x + numEl.offsetWidth / 2, y: p.y + numEl.offsetHeight / 2 }; })();

const mothInEl = mk('charLayer', mothEl('mothin', 1));
const handElm = mk('charLayer', handEl('hand', 1));
const ring4El = mk('labLayer', ringEl('ring4', 1));
const ringMothEl = mk('labLayer', ringEl('ringmoth', 1));
const ringBoardEl = mk('labLayer', ringEl('ringboard', 1));
const ringHandEl = mk('labLayer', ringEl('ringhand', 1));
const bugCardEl = mk('labLayer', '<div class="bugcard"><span>Bug · 程序里的错误</span></div>');
const sweepEl = mk('labLayer', '<div class="sweep"></div>');
const hangerEl = mk('wallLayer', '<div class="hanger"><div class="nail"></div><div class="str"></div></div>');
const GAP = { x: 1100, y: 600 }, REST = { x: numWorld.x + 20, y: numWorld.y - 40 }, COVER = { x: numWorld.x + 2, y: numWorld.y + 2 };
const HAND_SIDE = { x: numWorld.x + 150, y: numWorld.y - 40 };
/* 镜 17：飞蛾先从画面上方飞进来，停在卡片夹上方的空墙上（窗和订单木牌之间，不遮卡上的字），念「虫」时已经在高亮圈里 */
const MOTH17_IN = { x: 1130, y: 60 }, MOTH17_HOV = { x: 1130, y: 380 };

/* 卡的状态：镜 3 一张红字出错、相邻的卡依次变红再变灰；镜 15 改对 */
function cardState(i, t) {
  if (i === 0) return t >= T.write15 ? 'ok' : (t >= T.bad3 && t < S(5).start) ? 'bad' : 'normal';
  const b = T.chain3[i - 1], g = T.gray3[i - 1];
  if (t >= g && t < S(5).start) return 'gray';
  if (t >= b && t < g) return 'bad';
  return 'normal';
}
/* 飞蛾全片的位置：镜 1 盖住 4 → 被拨开；镜 2 从指缝掉进卡片夹；镜 14 缩回夹缝；镜 15 被弹开；镜 17 落回手边 */
function mothState(t) {
  const st = { x: REST.x, y: REST.y, rot: 8, op: 1, flap: 0.1 + 0.06 * Math.sin(t * 2.4), peek: 0 };
  if (t < S(2).start) {                                          // 镜 1：盖住「4」，被手拨开
    const k = eio((t - T.push1) / 0.42), wg = bump(c01((t - T.mothWiggle) / 0.5));
    st.x = lerp(COVER.x, REST.x, k); st.y = lerp(COVER.y, REST.y, k) - 16 * bump(k); st.rot = lerp(-4, 8, k) + 6 * wg;
    st.flap = 0.15 + 0.5 * bump(k) + 0.25 * wg;
    return st;
  }
  if (t < S(3).start) {                                          // 镜 2：写卡时不在画面里，念到「进去」从指缝掉进卡片夹
    if (t < T.drop2a) { st.op = 0; return st; }
    const k = c01((t - T.drop2a) / (T.drop2b - T.drop2a));
    st.x = lerp(numWorld.x + 124, REST.x, eio(k)); st.y = lerp(numWorld.y - 74, REST.y, k * k) - 22 * Math.sin(Math.PI * k);
    st.rot = 8 + 190 * k; st.flap = 0.5 + 0.4 * Math.sin(k * 26);
    return st;
  }
  if (t < S(14).start) {
    const w4 = bump(c01((t - T.moth4) / 0.4)), pk = win(t, T.peek5, T.peek5 + 1.1, 0.25), fl = bump(c01((t - T.flutter10) / 0.45));
    st.x = REST.x - 10 * pk - 6 * w4; st.y = REST.y - 8 * pk; st.peek = pk; st.flap = 0.1 + 0.45 * w4 + 0.6 * fl; st.rot = 8 - 8 * w4 - 10 * fl;
    return st;
  }
  if (t < S(15).start) {                                         // 镜 14：缩回卡片夹，探头
    const k = eio((t - T.moth14) / 0.35);
    st.x = lerp(REST.x, GAP.x, k); st.y = lerp(REST.y, GAP.y, k); st.rot = lerp(8, -8, k); st.peek = k;
    return st;
  }
  if (t < S(16).start) {                                         // 镜 15：被弹开，飞出画面
    if (t < T.flick15) { st.x = GAP.x; st.y = GAP.y; st.rot = -8; st.peek = 1; return st; }
    const k = c01((t - T.flick15) / 0.5);
    st.x = GAP.x - 320 * eio(k); st.y = GAP.y - 260 * eio(k); st.rot = -8 - 300 * k; st.flap = 0.6 + 0.4 * Math.sin(k * 30); st.op = 1 - c01((k - 0.6) / 0.4);
    return st;
  }
  if (t < S(17).start || t >= S(18).start) { st.op = 0; return st; }
  /* 镜 17：念「虫」之前就飞进来停在卡片夹上方（高亮圈画出来时圈里已经有它），念「带」时再落回手边 */
  const flut = 0.42 + 0.34 * Math.sin(t * 19), bob = 5 * Math.sin(t * 4.4), sway = 4 * Math.sin(t * 3.1);
  if (t < T.land17 - 0.4) {
    const k = c01((t - T.moth17a) / (T.moth17b - T.moth17a));
    st.x = lerp(MOTH17_IN.x, MOTH17_HOV.x, eio(k)) + 22 * Math.sin(k * Math.PI * 2);
    st.y = lerp(MOTH17_IN.y, MOTH17_HOV.y, eio(k)) + bob;
    st.rot = lerp(-14, 8, eio(k)) + sway; st.flap = flut;
    return st;
  }
  const k = c01((t - (T.land17 - 0.4)) / 0.4);
  st.x = lerp(MOTH17_HOV.x, HAND_SIDE.x, eio(k));
  st.y = lerp(MOTH17_HOV.y, HAND_SIDE.y, eio(k)) - 22 * Math.sin(Math.PI * k) + bob * (1 - k);
  st.rot = 8 + sway * (1 - k) + 22 * Math.sin(Math.PI * k);
  st.flap = lerp(flut, 0.16 + 0.1 * Math.sin(t * 6), c01((t - T.land17) / 0.25));
  return st;
}

function renderCards(t, c) {
  /* 卡片夹 + 三张卡 */
  const shake = t >= T.tremble4 && t < T.tremble4 + 0.4 ? 7 * Math.sin((t - T.tremble4) * 60) * (1 - c01((t - T.tremble4) / 0.4)) : 0;
  const boardOn = inFrame(BOARD_X, BOARD_Y, 0, BOARD_W, 0, BOARD_H, c);
  vis(boardEl, boardOn);
  boardEl.style.transform = 'translate(' + shake.toFixed(1) + 'px,0)';
  const flash = bump(c01((t - T.drop2b) / 0.4));                  // 镜 2：夹里几张卡跟着红了一下
  cardEls.forEach((el, i) => {
    let x = BOARD_X + CARD_DX, y = BOARD_Y + CARD_DY[i];
    const flying = i === 0 && t >= T.hang18a;                     // 镜 18：改对的卡挂上墙
    if (flying) { const k = eio((t - T.hang18a) / (T.hang18b - T.hang18a)); x = lerp(x, WALL_CARD.x, k); y = lerp(y, WALL_CARD.y, k) - 120 * Math.sin(Math.PI * k); }
    const on = flying ? (k01(t) < 1 || inFrame(x, y, 0, CARD_W, 0, CARD_H, c)) : inFrame(x, y, 0, CARD_W, 0, CARD_H, c);
    vis(el, on); if (!on) return;
    el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px';
    const st = CARD_STYLE[cardState(i, t)];
    el.style.background = mixc(st.bg, '#f8d4cf', flash); el.style.borderColor = mixc(st.line, '#d9483a', flash);
    const ct = el.firstChild; ct.style.color = mixc(st.txt, '#d9483a', flash);
    /* 镜 3：从上往下翻（抬起 + 压扁再展开）；镜 8：循环卡被指到时抬一下 */
    const fk = bump(c01((t - T.flip3[i]) / 0.32)), lift = (i === 0 ? 10 * bump(c01((t - T.card8) / 0.4)) : 0) + 14 * fk;
    el.style.transform = 'translate(' + shake.toFixed(1) + 'px,' + (-lift).toFixed(1) + 'px) scale(1,' + (1 - 0.55 * fk).toFixed(3) + ')';
    el.style.transformOrigin = '50% 50%';
  });
  /* 卡 1 的字：镜 2 逐字写出；镜 15 擦掉 4 写成 3 */
  const wk = t < S(2).start ? 1 : t >= S(3).start ? 1 : c01((t - T.write2a) / (T.write2b - T.write2a)), n = loopChars.length;
  loopChars.forEach((sp, i) => { if (sp !== numEl) sp.style.opacity = (i / n < wk ? 1 : 0).toFixed(2); });
  const erase = c01((t - T.erase15) / 0.22), wr = c01((t - T.write15) / 0.25);
  setT(numEl, t >= T.write15 ? '3' : '4');
  const numVis = 15 / n < wk ? 1 : 0;
  numEl.style.opacity = (numVis * (t < T.erase15 ? 1 : t < T.write15 ? 1 - erase : wr)).toFixed(2);
  numEl.style.color = t >= T.write15 ? '#2f7a48' : t >= T.red1 ? '#d9483a' : PURPLE;
  const fb = bump(c01((t - T.flash14) / 0.4));                    // 镜 14：「4」一闪
  numEl.style.transform = 'scale(' + (1 + 0.45 * fb).toFixed(3) + ')';
  numEl.style.textShadow = fb > 0.02 ? '0 0 ' + (18 * fb).toFixed(0) + 'px rgba(217,72,58,' + (0.9 * fb).toFixed(2) + ')' : 'none';
  /* 镜 4：红光从出错那张卡往上、往下各扫一遍 */
  const up = t >= T.sweep4a && t < T.sweep4a + 0.25, down = t >= T.sweep4b && t < T.sweep4b + 0.4;
  const swOn = (up || down) && inFrame(BOARD_X + CARD_DX, 620, 0, CARD_W, 0, 50, c);
  vis(sweepEl, swOn);
  if (swOn) { sweepEl.style.left = (BOARD_X + CARD_DX) + 'px'; sweepEl.style.top = (up ? lerp(630, 566, eio((t - T.sweep4a) / 0.25)) : lerp(630, 990, eio((t - T.sweep4b) / 0.4))).toFixed(1) + 'px'; }
  /* 飞蛾 */
  const m = mothState(t);
  const mOn = m.op > 0.01 && (boardOn || t >= S(17).start) && inFrame(m.x, m.y, -78, 78, -58, 34, c);
  vis(mothInEl, mOn);
  if (mOn) { poseMoth(mothInEl, { flap: m.flap, peek: m.peek }); mothInEl.style.transform = 'translate(' + m.x.toFixed(1) + 'px,' + m.y.toFixed(1) + 'px) rotate(' + m.rot.toFixed(1) + 'deg)'; mothInEl.style.opacity = m.op >= 0.999 ? '' : m.op.toFixed(3); }
  /* 写卡的手：镜 2 写卡（笔尖一顿）、镜 6 停在那儿、镜 15 擦 4 写 3、镜 17 停在那儿 */
  let hx = null, hy = 0, sh = 0;
  if (t < S(2).start) {                                          // 镜 1：伸进来把飞蛾拨开，再收回
    const a = eio((t - T.handIn1) / (T.push1 - T.handIn1)), b = eio((t - T.push1) / 0.42), w = eio((t - T.push1 - 0.42) / 0.4);
    hx = t < T.push1 ? lerp(1520, COVER.x + 66, a) : t < T.push1 + 0.42 ? lerp(COVER.x + 66, REST.x + 66, b) : lerp(REST.x + 66, 1420, w);
    hy = t < T.push1 ? COVER.y + 6 : t < T.push1 + 0.42 ? lerp(COVER.y + 6, REST.y + 6, b) : lerp(REST.y + 6, numWorld.y + 20, w);
  } else if (t >= T.write2a - 0.2 && t < S(3).start) {
    const k = c01((t - T.write2a) / (T.write2b - T.write2a));
    hx = lerp(BOARD_X + 60, numWorld.x + 12, k); hy = numWorld.y + 10 + 6 * Math.sin(k * 38);
    sh = t >= T.pause2 ? 10 * Math.sin((t - T.pause2) * 46) * (1 - c01((t - T.pause2) / 0.3)) : 0;
  } else if (t >= S(6).start && t < S(7).start) { hx = numWorld.x + 16; hy = numWorld.y + 34 + 5 * Math.sin(t * 2.2); }
  else if (t >= S(15).start && t < S(16).start) { const k = c01((t - T.erase15) / 0.55); hx = numWorld.x + 14 * Math.sin(k * 18); hy = numWorld.y + 10 + 6 * Math.sin(k * 30); }
  else if (t >= S(17).start && t < S(18).start) { hx = numWorld.x + 104; hy = numWorld.y + 62 + 5 * Math.sin(t * 2.2); }
  const hOn = hx != null && inFrame(hx, hy, -34, 216, -134, 56, c);
  vis(handElm, hOn);
  if (hOn) { poseHand(handElm, { shake: sh }); handElm.style.transform = 'translate(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px)'; }
  /* 红框字卡「Bug · 程序里的错误」：镜 5 浮出、镜 14 再亮一次 */
  const bOn = ((t >= T.bugCard5 && t < S(6).start) || (t >= T.bugCard14 && t < S(15).start)) && inFrame(BUGCARD.x, BUGCARD.y, 0, BUGCARD.w, 0, BUGCARD.h, c) && safeX(BUGCARD.x + BUGCARD.w / 2, c, 215) && safeY(BUGCARD.y + BUGCARD.h / 2, c, 60);
  vis(bugCardEl, bOn);
  if (bOn) {
    const t0 = t >= S(14).start ? T.bugCard14 : T.bugCard5, hot = t >= (t >= S(14).start ? T.flash14 : T.bugWord5);
    const k = eback(c01((t - t0) / 0.35));
    bugCardEl.style.left = BUGCARD.x + 'px'; bugCardEl.style.top = BUGCARD.y + 'px';
    bugCardEl.style.transform = 'translate(0,' + (30 * (1 - k)).toFixed(1) + 'px) scale(' + (0.7 + 0.3 * k).toFixed(3) + ')';
    bugCardEl.style.opacity = c01((t - t0) / 0.18).toFixed(3);
    bugCardEl.className = 'bugcard' + (hot ? ' hot' : '');
  }
  /* 镜 8：红圈圈住「4」；镜 17：飞蛾 / 卡片夹 / 写卡的手按旁白顺序逐个高亮 */
  const r4 = t >= T.circle8 && t < S(9).start && inFrame(numWorld.x, numWorld.y, -100, 100, -100, 100, c);
  vis(ring4El, r4);
  if (r4) { poseRing(ring4El, { x: numWorld.x, y: numWorld.y, rx: 36, ry: 32, sw: 8, rot: -100, progress: c01((t - T.circle8) / 0.32) }); ring4El.style.transform = 'translate(' + numWorld.x.toFixed(1) + 'px,' + numWorld.y.toFixed(1) + 'px)'; }
  const hi = (el, t0, x, y, rx, ry) => {
    const on = t >= t0 && t < t0 + 0.95 && inFrame(x, y, -rx - 12, rx + 12, -ry - 12, ry + 12, c);
    vis(el, on);
    if (on) { poseRing(el, { x, y, rx, ry, sw: 10, rot: -100, progress: c01((t - t0) / 0.3) }); el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; el.style.opacity = (1 - c01((t - t0 - 0.7) / 0.25)).toFixed(3); el.querySelector('[data-part="ringPath"]').setAttribute('stroke', C.yellow); }
  };
  hi(ringMothEl, T.hi17[0], m.x, m.y, 96, 74);
  hi(ringBoardEl, T.hi17[1], BOARD_X + BOARD_W / 2, BOARD_Y + BOARD_H / 2, 262, 262);
  hi(ringHandEl, T.hi17[2], numWorld.x + 110, numWorld.y + 10, 150, 118);
  /* 镜 18：墙上挂卡的钉子和线 */
  const hg = t >= T.hang18b && inFrame(WALL_CARD.x, WALL_CARD.y, 0, CARD_W, -34, 0, c);
  vis(hangerEl, hg);
  if (hg) { hangerEl.style.left = WALL_CARD.x + 'px'; hangerEl.style.top = WALL_CARD.y + 'px'; }
}
/* 镜 18 飞行进度（0..1），卡 1 落定后停在墙上 */
function k01(t) { return c01((t - T.hang18a) / (T.hang18b - T.hang18a)); }
