/* 05-book — 小册子（函数）：封面贴蓝名签「拆套娃」。A 本是主角，B 本是镜 3 从书页凹槽里抽出来的第二本。 */
const BOOK_W = 150, BOOK_H = 200;
const bookHTML = (tag) => '<div class="bk"><div class="bk-in"><i class="txt">' + tag + '</i></div>' +
  '<div class="bk-pg"><div class="pg pg2"><span class="groove"></span></div><div class="pg pg3"><span class="mini"></span></div>' +
  '<div class="pg pg1"><b class="txt">拆套娃</b></div></div>' +
  '<div class="bk-cv"><i class="txt">' + tag + '</i><u></u></div></div>';
const bkA = mk('books', bookHTML('拆套娃')), bkB = mk('books', bookHTML('拆套娃'));
const loopEl = mk('arms', '<svg id="loop" width="2400" height="2400" viewBox="-400 -400 2400 2400" style="overflow:visible;position:absolute;left:-400px;top:-400px">' +
  '<path id="loopP" fill="none" stroke="#f2b632" stroke-width="9" stroke-linecap="round"/>' +
  '<path id="loopH" fill="#f2b632" stroke="#f2b632" stroke-width="4" stroke-linejoin="round"/></svg>');
const LOOP_D = 'M523 962 C 517 850, 689 842, 695 932';   // 书镜像 + 右移 215 之后的坐标（原 M522 962 C 528 850, 356 842, 350 932）
loopEl.querySelector('#loopP').setAttribute('d', LOOP_D);
const LOOP_LEN = 330;

/* A 本：位置 / 缩放 / 开合 / 第几页。全部由 T 推导。
   x=705：摊开后整本书占 480–780，比特的头占 199–466，全程不压脸。 */
function bookAState(t) {
  let x = 705, y = 1100, sc = 1, o = 0, vis = 1, flip = 0;
  if (t >= T.open1) o = eio((t - T.open1) / 0.45) * (1 - eio((t - (S(4).end - 0.35)) / 0.3));   // 镜 4 结束前合上，镜 5 套娃出场时不压它们
  if (t >= T.turn) flip = eio((t - T.turn) / 0.4);
  /* 镜 4：A 本留在右侧给右手，左手拿 B 本 */
  const k4 = eio((t - (S(4).start - 0.05)) / 0.35) * (1 - eio((t - (S(4).end - 0.05)) / 0.35));
  if (k4 > 0) o = lerp(o, 0, k4);
  /* 镜 6：摊开，页面画着同款小册子 */
  if (t >= S(6).start - 0.2) o = Math.max(o, eio((t - (S(6).start - 0.2)) / 0.4));
  /* 镜 7 起：合上，把桌面让给套娃 */
  const k7 = eio((t - (S(7).start - 0.2)) / 0.45);
  if (k7 > 0) { o = lerp(o, 0, k7); }
  /* 镜 19：小册子合上 */
  if (t >= S(19).start - 0.4) { o = eio((t - (S(19).start - 0.4)) / 0.3) * (1 - eio((t - T.closeBook) / 0.45)); flip = 0; }
  /* 镜 20：放进货架格子（封面是左半本，落在空格左半；盒子在右半） */
  const k20 = eio((t - (T.bookIn - 0.4)) / 0.7);
  if (k20 > 0) { x = lerp(x, 575, k20); y = lerp(y, 545, k20); sc = lerp(sc, 0.6, k20); }
  const pg = t < T.turn ? 1 : (t < S(6).start - 0.2 ? 2 : 3);
  /* 镜 7–18 把书收出画面：比特走到套娃旁边站位；镜 19 硬切时再回来 */
  vis = t >= S(19).start - 0.15 ? 1 : 1 - c01((t - (S(7).start - 0.05)) / 0.2);
  return { x, y, sc, o, flip, pg, vis };
}
/* B 本：从 A 本书页凹槽里抽出来 → 镜 4 抛到左手 → 镜 5 叠回 A 本上面。
   两次换手都是「先抬起、再平移、最后落下」：平移全程书底都在 y≈720–760（比比特头顶 902 高一大截），
   只有起点（x=670）和终点（x=200）才落回桌面高度，脸全程露着。 */
const carry = (u) => ({ lift: Math.min(1, u / 0.2) * Math.min(1, (1 - u) / 0.2), x: eio(c01((u - 0.12) / 0.76)) });
function bookBState(t) {
  let x = 572, y = 1060, sc = 0.45, vis = t >= T.turn ? 1 : 0;
  const kp = eio((t - T.pull) / Math.max(0.2, T.pullEnd - T.pull));
  if (kp > 0) { x = lerp(572, 670, kp); y = lerp(1060, 1032, kp); sc = lerp(0.45, 0.87, kp); }
  const u4 = c01((t - (S(4).start - 0.15)) / 0.55);
  if (u4 > 0) { const m = carry(u4); x = lerp(670, 200, m.x); y = lerp(1032, 1080, u4) - 320 * m.lift; sc = 0.87; }
  const u5 = c01((t - (S(4).end - 0.05)) / 0.55);
  if (u5 > 0) { const m = carry(u5); x = lerp(200, 705, m.x); y = lerp(1080, 900, u5) - 320 * m.lift; sc = lerp(0.87, 0.9, u5); }   // 叠在 A 本上面
  if (t >= S(6).start) vis = 1 - c01((t - S(6).start) / 0.3);
  return { x, y, sc, vis, o: 0, flip: 0, pg: 1 };
}

function placeBook(el, st, c, t) {
  const on = st.vis > 0.004 && showFullXY(el, st.x - 225 * st.sc, st.x + 75 * st.sc, st.y - BOOK_H * st.sc, st.y, c);
  el.style.visibility = on ? '' : 'hidden';
  if (!on) return;
  el.style.opacity = st.vis >= 1 ? '' : st.vis.toFixed(3);
  /* transform-origin 在书的右下角 (225,200)，缩放绕它不动，所以平移量不乘缩放 */
  el.style.transform = 'translate(' + f1(st.x - 225) + 'px,' + f1(st.y - BOOK_H) + 'px) scale(' + f3(st.sc) + ')';
  const o = st.o, cv = el.querySelector('.bk-cv'), inn = el.querySelector('.bk-in');
  cv.style.transform = 'scaleX(' + f3(Math.max(0.02, 1 - o)) + ')'; cv.style.visibility = o > 0.985 ? 'hidden' : '';
  /* 用 hidden 属性而不是 visibility：safePass 每帧会重写文字元件的 visibility */
  el.querySelector('.bk-cv i').hidden = o >= 0.5;      // 开合过程中两张蓝签不同时出现
  el.querySelector('.bk-in i').hidden = o < 0.5;
  inn.style.transform = 'scaleX(' + f3(Math.max(0.02, o)) + ')'; inn.style.visibility = o < 0.015 ? 'hidden' : '';
  el.querySelector('.bk-pg').style.visibility = o < 0.015 ? 'hidden' : '';   // 合上时不画内页（否则封面下的字会被审计当成可见）
  const pgs = el.querySelectorAll('.pg');
  pgs[0].style.visibility = st.pg === 2 ? '' : 'hidden';       // 凹槽
  pgs[1].style.visibility = st.pg === 3 ? '' : 'hidden';       // 画着同款小册子
  const p1 = pgs[2];                                            // 第一页「拆套娃」，翻页时绕左缘翻走
  const f = st.pg === 1 ? 0 : st.flip;
  p1.style.visibility = (st.pg === 1 || f < 0.985) ? '' : 'hidden';
  p1.style.transform = 'scaleX(' + f3(Math.max(0.02, 1 - f)) + ')';
  p1.querySelector('b').hidden = !(st.pg === 1 && t < T.turn && o > 0.9);   // 封面没翻开 / 第二本抽出来以后，第一页的字不显示
}

function renderBooks(t, c) {
  const a = bookAState(t);
  placeBook(bkA, a, c, t);
  const b = bookBState(t);
  placeBook(bkB, b, c, t);
  /* 镜 1：封面蓝签在念到「名字」时亮一下；镜 2：第一页的紫字在念到「拆套娃」时亮一下 */
  const gw = win(t, T.tagGlow - 0.05, T.tagGlow + 0.75, 0.2);
  const tg = bkA.querySelector('.bk-cv i');
  tg.style.boxShadow = gw > 0.01 ? '0 0 0 ' + (6 * gw).toFixed(1) + 'px rgba(242,182,50,' + gw.toFixed(2) + '),0 0 ' + (24 * gw).toFixed(0) + 'px ' + (8 * gw).toFixed(0) + 'px rgba(242,182,50,' + (0.6 * gw).toFixed(2) + ')' : '';
  const pw = win(t, T.page1 - 0.05, T.page1 + 0.65, 0.15);
  bkA.querySelector('.pg1 b').style.color = pw > 0.25 ? '#f2b632' : '';
  /* 镜 6：箭头从页面绕回封面蓝签；比特的手指顺着箭头绕一圈 */
  const lu = c01((t - T.loop0) / Math.max(0.3, T.loop1 - T.loop0));
  const lw = win(t, T.loop0 - 0.15, S(6).end + 0.1, 0.25);
  const show = lw > 0.004 && a.o > 0.5;
  loopEl.style.visibility = show ? '' : 'hidden';
  if (show) {
    loopEl.style.opacity = lw.toFixed(3);
    const p = loopEl.querySelector('#loopP');
    p.setAttribute('stroke-dasharray', LOOP_LEN + ' ' + LOOP_LEN);
    p.setAttribute('stroke-dashoffset', (LOOP_LEN * (1 - eio(lu))).toFixed(1));
    const q = loopEl.querySelector('#loopH');
    const e = lu >= 0.999 ? 1 : 0;
    q.setAttribute('d', 'M695 946 l16 -22 l-30 -6 Z');
    q.setAttribute('opacity', e);
  }
}
