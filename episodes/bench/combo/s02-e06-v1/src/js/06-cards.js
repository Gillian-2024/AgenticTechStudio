/* 06-cards — 卡片夹（指令卡）、写卡的手、卡缝里的飞蛾、玻璃瓶、放大镜、暂停徽章。 */
const BOARD_X = 870, BOARD_Y = 590, BOARD_W = 460, BOARD_H = 470;
const CARD_W = 420, CARD_H = 110, CARD_DX = 20, CARD_DY = [30, 160, 290];
const boardEl = mk('benchLayer', '<div class="board"><div class="clip"></div></div>');
boardEl.style.left = BOARD_X + 'px'; boardEl.style.top = BOARD_Y + 'px';
const cardEls = CARD_DY.map((dy, i) => { const el = mk('benchLayer', '<div class="card"><span class="ct"></span></div>'); el.style.left = (BOARD_X + CARD_DX) + 'px'; el.style.top = (BOARD_Y + dy) + 'px'; return el; });
/* 卡 1：for i in range(4): —— 「4」单独一个元素，飞蛾翅膀盖住它，镜 16 擦掉改成 3 */
const LOOP_A = 'for i in range(', LOOP_B = '):';
const ct1 = cardEls[0].querySelector('.ct'), loopChars = [];
LOOP_A.split('').forEach((ch) => { const sp = document.createElement('span'); sp.textContent = ch; ct1.appendChild(sp); loopChars.push(sp); });
const numEl = document.createElement('b'); numEl.textContent = '4'; ct1.appendChild(numEl); loopChars.push(numEl);
LOOP_B.split('').forEach((ch) => { const sp = document.createElement('span'); sp.textContent = ch; ct1.appendChild(sp); loopChars.push(sp); });
cardEls[1].querySelector('.ct').textContent = 'n = n + 1';
cardEls[2].querySelector('.ct').textContent = 'print(n)';
const numWorld = (() => { const p = worldPos(numEl); return { x: p.x + numEl.offsetWidth / 2, y: p.y + numEl.offsetHeight / 2 }; })();

/* 飞蛾：镜 5 半只翅膀 → 镜 6 从指缝掉进夹缝 → 镜 7 翅膀盖住「4」→ 镜 9 探头 → 镜 16 弹进玻璃瓶 */
const wingPeekEl = mk('charLayer', wingEl('wingpeek', 1));
const mothInEl = mk('charLayer', mothEl('mothin', 1));
const GAP = { x: 1322, y: 745 }, ONCARD = { x: 1236, y: 690 }, PEEK = { x: 1340, y: 900 }, JAR = { x: 1250, y: 1204 }, JAR_BASE = 1250;
const jarElm = mk('benchLayer', jarEl('jar', 1));
/* 写卡的手（笔尖为原点） */
const handElm = mk('charLayer', handEl('hand', 1));
/* 大放大镜（柄端为原点，镜片在 222 处） */
const BIGMAG = '<rect x="-9" y="-150" width="18" height="150" rx="9" fill="#9a6a3a" stroke="' + INK + '" stroke-width="4"/>' +
  '<circle cx="0" cy="-222" r="72" fill="rgba(219,232,251,.42)" stroke="' + INK + '" stroke-width="9"/>' +
  '<path d="M-42 -262 q16 -22 42 -22" stroke="' + PAPER + '" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>';
const magElm = mk('labLayer', root('bigmag', 'mag', [-78, -300, 156, 304], 1, BIGMAG));
/* 暂停徽章（断点） */
const pauseEl = mk('labLayer', '<div class="pause"><i></i><i></i><span>暂停</span></div>');

function mothState(t) {
  const st = { x: GAP.x, y: GAP.y, rot: 0, op: 0, flap: 0.12 * Math.sin(t * 2.4), peek: 0, stiff: 0 };
  if (t < T.drop6a) return st;
  if (t < T.drop6b) {                                   // 从指缝掉进卡片夹
    const k = (t - T.drop6a) / (T.drop6b - T.drop6a);
    st.x = lerp(1290, GAP.x, eio(k)); st.y = lerp(650, GAP.y, k * k) - 40 * Math.sin(Math.PI * k) * 0.3; st.rot = -200 * k; st.op = 1; st.flap = 0.5 + 0.5 * Math.sin(k * 30);
    return st;
  }
  st.op = 1;
  if (t < S(7).start) return st;
  if (t < S(8).start) { const k = eio((t - S(7).start) / 0.35); st.x = lerp(GAP.x, ONCARD.x, k); st.y = lerp(GAP.y, ONCARD.y, k); st.rot = -20 * k; return st; }
  if (t < S(9).start) { st.x = GAP.x; st.y = GAP.y; return st; }
  if (t < S(11).start) {                                // 镜 9–10：探头 + 扑棱
    const k = eio((t - T.peek9) / 0.3);
    st.x = lerp(GAP.x, PEEK.x, k); st.y = lerp(GAP.y, PEEK.y, k); st.peek = k;
    st.flap = 0.15 + 0.7 * bump(c01((t - T.flutter10) / 0.45));
    return st;
  }
  if (t < T.pop16) { st.x = ONCARD.x; st.y = ONCARD.y; st.rot = -20; st.stiff = t >= T.tap15 ? 1 : 0; st.flap = t >= T.tap15 ? 0.9 : 0.1; return st; }
  if (t < T.jar16) {                                    // 被弹起 → 落进玻璃瓶
    const k = (t - T.pop16) / (T.jar16 - T.pop16);
    st.x = lerp(ONCARD.x, JAR.x, eio(k)); st.y = lerp(ONCARD.y, JAR.y, k * k) - 190 * Math.sin(Math.PI * k); st.rot = -20 + 340 * k; st.flap = 0.6 + 0.4 * Math.sin(k * 26);
    return st;
  }
  st.op = 0; return st;                                 // 进瓶后由玻璃瓶里的那只接管
}

function renderCards(t, c) {
  const bOn = inFrame(BOARD_X, BOARD_Y, 0, BOARD_W, 0, BOARD_H, c);
  vis(boardEl, bOn);
  /* 三张卡：状态（黄=正在看，红=错，绿=改对）+ 镜 6 逐字写出 */
  const st1 = t >= T.magStop14 && t < T.fix16b ? 'bad' : t >= T.fix16b ? 'ok' : (t >= T.wrong7 && t < S(8).start) ? 'bad' : t >= T.point11 ? 'focus' : 'normal';
  const st2 = t >= T.chain7 && t < S(8).start ? 'bad' : 'normal';
  const states = [st1, st2, 'normal'];
  cardEls.forEach((el, i) => {
    const cx = BOARD_X + CARD_DX, cy = BOARD_Y + CARD_DY[i];
    const on = inFrame(cx, cy, 0, CARD_W, 0, CARD_H, c);
    vis(el, on); if (!on) return;
    el.className = 'card ' + states[i];
    const lift = i === 0 ? 10 * bump(c01((t - T.point11) / 0.4)) + 10 * bump(c01((t - T.wrong7) / 0.4)) : i === 1 ? 8 * bump(c01((t - T.chain7) / 0.4)) : 0;
    el.style.transform = 'translate(0,' + (-lift).toFixed(1) + 'px)';
  });
  const wk = c01((t - T.write6a) / (T.write6b - T.write6a)), n = loopChars.length;
  loopChars.forEach((sp, i) => { if (sp === numEl) return; sp.style.opacity = (i / n < wk ? 1 : 0).toFixed(2); });
  const erase = c01((t - T.fix16a) / 0.22), wr = c01((t - T.fix16b) / 0.25), numVis = 15 / n < wk ? 1 : 0;
  numEl.textContent = t >= T.fix16b ? '3' : '4';
  numEl.style.opacity = (numVis * (t < T.fix16a ? 1 : t < T.fix16b ? 1 - erase : wr)).toFixed(2);
  numEl.style.color = t >= T.magStop14 && t < T.fix16b ? C.red : PURPLE;
  /* 半只翅膀（镜 5） */
  const wOn = t >= T.wing5 && t < S(7).start;
  vis(wingPeekEl, wOn && inFrame(GAP.x + 10, GAP.y, -76, 6, -56, 28, c));
  if (wOn) { const k = c01((t - T.wing5) / 0.3); wingPeekEl.style.transform = 'translate(' + (GAP.x + 30 - 40 * eo(k)).toFixed(1) + 'px,' + GAP.y + 'px) rotate(' + (-18 + 6 * Math.sin(t * 5)).toFixed(1) + 'deg)'; }
  /* 飞蛾 */
  const m = mothState(t);
  const mOn = m.op > 0.01 && inFrame(m.x, m.y, -78, 78, -58, 34, c);
  vis(mothInEl, mOn);
  if (mOn) { poseMoth(mothInEl, { flap: m.flap, peek: m.peek }); mothInEl.style.transform = 'translate(' + m.x.toFixed(1) + 'px,' + m.y.toFixed(1) + 'px) rotate(' + m.rot.toFixed(1) + 'deg)'; }
  /* 玻璃瓶：镜 6 起摆在台上，镜 16 装进飞蛾并合上瓶盖 */
  const jOn = t >= S(6).start && inFrame(JAR.x, JAR_BASE, -58, 58, -160, 4, c);
  vis(jarElm, jOn);
  if (jOn) { poseJar(jarElm, { lid: t >= T.jar16 ? 1 - eio((t - T.jar16) / 0.3) : 1, moth: t >= T.jar16 ? 1 : 0, flap: t >= T.jar16 ? 0.1 + 0.7 * bump(c01((t - T.flutter19) / 0.5)) : 0 }); jarElm.style.transform = 'translate(' + JAR.x + 'px,' + JAR_BASE + 'px)'; }
  /* 写卡的手：镜 6 写循环，镜 16 擦 4 写 3 */
  let hx = null, hy = 0, sh = 0;
  if (t >= T.write6a - 0.25 && t < S(6).end) { const k = c01((t - T.write6a) / (T.write6b - T.write6a)); hx = lerp(914, 1240, k); hy = 690 + 7 * Math.sin(k * 40); sh = t >= T.twitch6 ? 9 * Math.sin((t - T.twitch6) * 46) * (1 - c01((t - T.twitch6) / 0.3)) : 0; }
  else if (t >= S(16).start && t < S(16).end) { const k = c01((t - T.fix16a) / 0.5); hx = numWorld.x + 14 * Math.sin(k * 18); hy = numWorld.y + 8 + 6 * Math.sin(k * 30); sh = 0; }
  const hOn = hx != null && inFrame(hx, hy, -34, 216, -134, 56, c);
  vis(handElm, hOn);
  if (hOn) { poseHand(handElm, { shake: sh }); handElm.style.transform = 'translate(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px)'; }
  /* 放大镜：镜 11 从围裙口袋掏出 → 镜 12–15 停在循环卡上 */
  let mx = 0, my = 0, mr = 0, mo = 0;
  if (t >= T.mag11a && t < S(16).start) {
    const up = eio((t - T.mag11a) / (T.mag11b - T.mag11a));
    const toCard = eio((t - S(12).start) / 0.5);
    mx = lerp(lerp(905, 1000, up), 1010, toCard); my = lerp(lerp(1120, 1040, up), 850, toCard); mr = lerp(lerp(-30, 10, up), 45, toCard); mo = 1;
    if (t >= T.magStop14) { const k = eio((t - T.magStop14) / 0.35); mx = lerp(1010, 1040, k); my = lerp(850, 830, k); }
    if (t >= T.tap15) { const k = bump(c01((t - T.tap15) / 0.35)); mx = 1040 + 40 * k; my = 830 + 60 * k; mr = 45 - 20 * k; }
    if (t >= S(15).start && t < T.tap15) { mx = lerp(1040, 1000, eio((t - S(15).start) / 0.4)); my = lerp(830, 800, eio((t - S(15).start) / 0.4)); }
  }
  const gOn = mo > 0 && inFrame(mx, my, -78, 78, -300, 4, c);
  vis(magElm, gOn);
  if (gOn) magElm.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px) rotate(' + mr.toFixed(1) + 'deg)';
  /* 暂停徽章 */
  const pOn = t >= T.tap15 && t < S(16).start + 0.2;
  vis(pauseEl, pOn && inFrame(1230, 590, -70, 70, -30, 30, c));
  if (pOn) { const k = eback(c01((t - T.tap15) / 0.3)); pauseEl.style.transform = 'translate(1230px,590px) scale(' + k.toFixed(3) + ')'; }
}
