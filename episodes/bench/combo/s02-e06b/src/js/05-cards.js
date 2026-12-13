/* 05-cards — 卡片夹（指令卡）、卡缝里的飞蛾、玻璃瓶、写卡的手、大放大镜、暂停徽章。 */
let RECAP_ON = false;                                    // 镜 19–20 recap 期间不画带字的作坊元件（否则底下的字会和 recap 的字叠在一起）
const BOARD_X = 870, BOARD_Y = 590, BOARD_W = 460, BOARD_H = 470;
const CARD_W = 420, CARD_H = 110, CARD_DX = 20, CARD_DY = [30, 160, 290];
const boardEl = mk('benchLayer', '<div class="board"><div class="clip"></div></div>');
boardEl.style.left = BOARD_X + 'px'; boardEl.style.top = BOARD_Y + 'px';
const cardEls = CARD_DY.map((dy) => { const el = mk('benchLayer', '<div class="card"><span class="ct"></span></div>'); el.style.left = (BOARD_X + CARD_DX) + 'px'; el.style.top = (BOARD_Y + dy) + 'px'; return el; });
/* 卡 1：for i in range(4): —— 「4」单独一个元素，镜 16 擦掉改成 3 */
const ct1 = cardEls[0].querySelector('.ct');
const numEl = document.createElement('b'); numEl.textContent = '4';
ct1.appendChild(document.createTextNode('for i in range(')); ct1.appendChild(numEl); ct1.appendChild(document.createTextNode('):'));
cardEls[1].querySelector('.ct').textContent = 'n = n + 1';
cardEls[2].querySelector('.ct').textContent = 'print(n)';
const numWorld = (() => { const p = worldPos(numEl); return { x: p.x + numEl.offsetWidth / 2, y: p.y + numEl.offsetHeight / 2 }; })();

/* 卡缝里的飞蛾：镜 13 露出半只翅膀 → 镜 16 弹起 → 落进玻璃瓶 */
const GAP = { x: 1322, y: 745 }, JAR = { x: 1420, y: 1204 }, JAR_BASE = 1250;
const wingPeekEl = mk('charLayer', wingEl('wingpeek', 1));
const mothInEl = mk('charLayer', mothEl('mothin', 1));
const jarElm = mk('benchLayer', jarEl('jar', 1));
const handElm = mk('charLayer', handEl('hand', 1));
/* 大放大镜（柄端为原点，镜片中心在 222 处，镜片半径 72） */
const BIGMAG = '<rect x="-9" y="-150" width="18" height="150" rx="9" fill="#9a6a3a" stroke="' + INK + '" stroke-width="4"/>' +
  '<circle cx="0" cy="-222" r="72" fill="rgba(219,232,251,.42)" stroke="' + INK + '" stroke-width="9"/>' +
  '<path d="M-42 -262 q16 -22 42 -22" stroke="' + PAPER + '" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>';
const magElm = mk('labLayer', root('bigmag', 'mag', [-78, -300, 156, 304], 1, BIGMAG));
const pauseEl = mk('labLayer', '<div class="pause"><i></i><i></i><span>暂停</span></div>');

/* 镜片中心 → 柄端原点：镜片在 (0,-222)，绕原点转 r 度 */
const MAG_LEN = 222;
const fromLens = (lx, ly, r) => ({ x: lx - MAG_LEN * Math.sin(r * Math.PI / 180), y: ly + MAG_LEN * Math.cos(r * Math.PI / 180), r });
/* 局部包围盒绕原点转 r 度后的外接盒（相对原点），给 inFrame 用 */
const rotBox = (x0, x1, y0, y1, r) => {
  const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180);
  let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
  [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([px, py]) => { const X = px * c - py * s, Y = px * s + py * c; a = Math.min(a, X); b = Math.min(b, Y); d = Math.max(d, X); e = Math.max(e, Y); });
  return [a, d, b, e];
};
/* 放大镜的关键姿态 */
const MP = {
  carry: { x: 1155, y: 1000, r: 140 },                       // 拎在身侧（镜 1–3、5、10、16–17）
  raised: fromLens(1080, 675, 30),                           // 举起来看卡片夹
  overN: fromLens(1130, 452, 5),                             // 镜片罩住 n 盒
  between: fromLens(1218, 440, 18),                          // 悬在 n 盒与订单牌之间
  over4: fromLens(numWorld.x, numWorld.y, 45),               // 镜片罩住 range(4) 的 4
  tap: fromLens(numWorld.x, numWorld.y, 87),                 // 镜柄转过来点卡
  rest: { x: 1700, y: 1050, r: -20 },                        // 镜 18 起搁在桌上
};
const magMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k) });
function magAt(t) {
  if (t < T.magUp4) return MP.carry;
  if (t < T.gleam4) return magMix(MP.carry, MP.raised, eio((t - T.magUp4) / (T.gleam4 - T.magUp4)));
  if (t < T.focus4) return magMix(MP.raised, MP.over4, eio((t - T.gleam4) / (T.focus4 - T.gleam4)));
  if (t < S(5).start) return MP.over4;
  if (t < S(6).start + 0.15) return MP.carry;
  if (t < T.loop6) return magMix(MP.carry, MP.raised, eio((t - S(6).start - 0.15) / (T.loop6 - S(6).start - 0.15)));
  if (t < T.flip7) return MP.raised;
  if (t < T.press7) return magMix(MP.raised, MP.overN, eio((t - T.flip7) / (T.press7 - T.flip7)));
  if (t < S(10).start) return MP.overN;
  if (t < T.red10) return magMix(MP.overN, MP.carry, eio((t - S(10).start) / (T.red10 - S(10).start)));
  if (t < S(11).start) return MP.carry;
  if (t < T.flash11) return magMix(MP.carry, MP.between, eio((t - S(11).start) / (T.flash11 - S(11).start)));
  if (t < T.magBack12) return MP.between;
  if (t < T.loop12) return magMix(MP.between, MP.over4, eio((t - T.magBack12) / (T.loop12 - T.magBack12)));
  if (t < S(15).start) return MP.over4;
  if (t < T.tap15) return magMix(MP.over4, MP.tap, eio((t - S(15).start) / (T.tap15 - S(15).start)));
  if (t < S(16).start) return MP.tap;
  if (t < S(16).start + 0.4) return magMix(MP.tap, MP.carry, eio((t - S(16).start) / 0.4));
  if (t < T.down18) return MP.carry;
  if (t < T.down18 + 0.4) return magMix(MP.carry, MP.rest, eio((t - T.down18) / 0.4));
  return MP.rest;
}
/* 比特此刻是不是握着放大镜（放下之后手去拍围裙） */
const magHeld = (t) => t < T.down18 + 0.4;

function cardState(t) {
  /* 返回三张卡的状态：normal / focus（黄，正在看）/ gray（灰）/ bad（红）/ ok（绿） */
  if (t >= T.write16) return ['ok', 'normal', 'normal'];
  if (t >= T.magBack12) return [t >= T.loop12 ? 'focus' : 'normal', 'gray', 'gray'];
  if (t >= S(7).start && t < S(12).start) return ['normal', 'normal', 'normal'];
  if (t >= T.gray3 && t < S(7).start) return [t >= T.focus4 ? 'focus' : 'gray', 'gray', 'gray'];
  if (t >= T.loop6 && t < S(7).start) return ['focus', 'normal', 'normal'];
  return ['normal', 'normal', 'normal'];
}

function renderCards(t, c) {
  const bOn = inFrame(BOARD_X, BOARD_Y, 0, BOARD_W, 0, BOARD_H, c);
  vis(boardEl, bOn);
  const st = cardState(t);
  cardEls.forEach((el, i) => {
    const cx = BOARD_X + CARD_DX, cy = BOARD_Y + CARD_DY[i];
    const on = !RECAP_ON && inFrame(cx, cy, 0, CARD_W, 0, CARD_H, c);
    vis(el, on); if (!on) return;
    el.className = 'card ' + st[i];
    /* 镜 5：卡角被掀起（右上角抬起一点） */
    const lift = i === 0 ? 10 * bump(c01((t - T.focus4) / 0.4)) + 18 * eo(c01((t - T.lift5) / 0.4)) * (t < S(6).start ? 1 : 1 - eio((t - S(6).start) / 0.3)) : 0;
    el.style.transform = 'translate(0,' + (-lift).toFixed(1) + 'px) rotate(' + (i === 0 && t >= T.lift5 && t < S(6).start ? -2.6 * eo(c01((t - T.lift5) / 0.4)) * (1 - eio((t - S(6).start) / 0.3)) : 0).toFixed(2) + 'deg)';
  });
  /* 「4」：镜 13 起泛红发光，镜 16 擦掉改成 3 */
  const red = t >= T.four13 && t < T.write16;
  numEl.textContent = t >= T.write16 ? '3' : '4';
  const erase = c01((t - T.erase16) / 0.22), wr = c01((t - T.write16) / 0.25);
  numEl.style.opacity = (t < T.erase16 ? 1 : t < T.write16 ? 1 - erase : wr).toFixed(2);
  numEl.style.color = red ? C.red : PURPLE;
  const glow = red ? 0.55 + 0.45 * Math.sin((t - T.four13) * 7) : 0;
  numEl.style.textShadow = red ? '0 0 ' + (10 + 12 * glow).toFixed(0) + 'px rgba(217,72,58,' + (0.45 + 0.4 * glow).toFixed(2) + ')' : 'none';
  numEl.style.transform = 'scale(' + (1 + 0.18 * bump(c01((t - T.four13) / 0.4))).toFixed(3) + ')';
  /* 半只翅膀（镜 13–15）— 2026-12-09 用户拍板去掉：调试集没解释飞蛾，露半只翅膀观众会读成"哪来的苍蝇"；只保留镜 16 弹出落瓶 */
  const wOn = false;
  vis(wingPeekEl, wOn);
  if (wOn) { const k = c01((t - T.wing13) / 0.3), tw = t >= T.freeze15 && t < S(16).start ? T.freeze15 : t; wingPeekEl.style.transform = 'translate(' + (GAP.x + 30 - 40 * eo(k)).toFixed(1) + 'px,' + GAP.y + 'px) rotate(' + (-18 + 6 * Math.sin(tw * 5)).toFixed(1) + 'deg)'; }
  /* 飞蛾：镜 16 从卡缝弹起 → 落进玻璃瓶 */
  let mx = GAP.x, my = GAP.y, mr = 0, mo = 0, fl = 0.12 * Math.sin(t * 2.4);
  if (t >= T.pop16 && t < T.jar16) {
    const k = (t - T.pop16) / (T.jar16 - T.pop16);
    mx = lerp(GAP.x, JAR.x, eio(k)); my = lerp(GAP.y, JAR.y, k * k) - 190 * Math.sin(Math.PI * k); mr = 340 * k; mo = 1; fl = 0.6 + 0.4 * Math.sin(k * 26);
  }
  const mOn = mo > 0.5 && inFrame(mx, my, -78, 78, -58, 34, c);
  vis(mothInEl, mOn);
  if (mOn) { poseMoth(mothInEl, { flap: fl, peek: 0 }); mothInEl.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px) rotate(' + mr.toFixed(1) + 'deg)'; }
  /* 玻璃瓶：全程摆在地上，镜 16 装进飞蛾并合上瓶盖 */
  const jOn = inFrame(JAR.x, JAR_BASE, -58, 58, -190, 4, c);
  vis(jarElm, jOn);
  if (jOn) {
    const inJar = t >= T.jar16;
    poseJar(jarElm, { lid: inJar ? 1 - eio((t - T.jar16) / 0.3) : 1, moth: inJar ? 1 : 0, flap: inJar ? 0.1 + 0.5 * bump(c01((t - T.jar16 - 0.3) / 0.5)) : 0 });
    jarElm.style.transform = 'translate(' + JAR.x + 'px,' + JAR_BASE + 'px)';
  }
  /* 写卡的手：镜 16 擦掉 4、改写成 3 */
  let hx = null, hy = 0;
  if (t >= S(16).start + 0.05 && t < S(16).end) {
    const k = c01((t - T.erase16) / 0.5), away = eio(c01((t - T.write16 - 0.15) / 0.3));   // 写完把手拿开，露出改好的 3
    hx = numWorld.x + 14 * Math.sin(k * 18) + 170 * away; hy = numWorld.y + 8 + 6 * Math.sin(k * 30) - 60 * away;
  }
  const hOn = hx != null && inFrame(hx, hy, -34, 216, -134, 56, c);
  vis(handElm, hOn);
  if (hOn) { poseHand(handElm, { shake: 0, pencil: t >= T.erase16 ? 1 : 0 }); handElm.style.transform = 'translate(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px)'; }
  /* 大放大镜：握在手里时跟着比特的手一起绕脚转（身体前倾补偿），放下后不再补偿 */
  let m = magAt(t);
  if (magHeld(t)) {
    const r = bitLeanAt(t) * Math.PI / 180, dx = m.x - FLOOR.x, dy = m.y - FLOOR.gy;
    m = { x: FLOOR.x + dx * Math.cos(r) - dy * Math.sin(r), y: FLOOR.gy + dx * Math.sin(r) + dy * Math.cos(r), r: m.r + bitLeanAt(t) };
  }
  const rb = rotBox(-78, 78, -300, 4, m.r);
  /* 握着的时候放大镜跟着比特走：比特不在画里就不画放大镜（否则会悬在半空） */
  const gOn = inFrame(m.x, m.y, rb[0], rb[1], rb[2], rb[3], c) && (!magHeld(t) || bitInFrame(t, c));
  vis(magElm, gOn);
  if (gOn) magElm.style.transform = 'translate(' + m.x.toFixed(1) + 'px,' + m.y.toFixed(1) + 'px) rotate(' + m.r.toFixed(1) + 'deg)';
  /* 暂停徽章（断点）：镜 15 镜柄点卡时浮出 */
  const pOn = t >= T.tap15 && t < S(16).start + 0.2 && inFrame(935, 565, 0, 150, 0, 62, c);
  vis(pauseEl, pOn);
  if (pOn) pauseEl.style.transform = 'translate(935px,565px) scale(' + eback(c01((t - T.tap15) / 0.3)).toFixed(3) + ')';
}
