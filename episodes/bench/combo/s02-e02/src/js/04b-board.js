/* 04b-board — 黑板（钩子里的 x = x + 1 与红叉）、卡片夹（程序）、面包篮与数出来的面包片。 */
const BOARD = { cx: 320, cy: 720, w: 560, h: 340 };
const boardEl = mk('wboard', '<svg id="board" width="' + (BOARD.w + 40) + '" height="' + (BOARD.h + 70) + '" viewBox="' + (-BOARD.w / 2 - 20) + ' ' + (-BOARD.h / 2 - 20) + ' ' + (BOARD.w + 40) + ' ' + (BOARD.h + 70) +
  '" style="overflow:visible;position:absolute;left:' + (BOARD.cx - BOARD.w / 2 - 20) + 'px;top:' + (BOARD.cy - BOARD.h / 2 - 20) + 'px">' +
  '<rect x="' + (-BOARD.w / 2 - 14) + '" y="' + (-BOARD.h / 2 - 14) + '" width="' + (BOARD.w + 28) + '" height="' + (BOARD.h + 28) + '" rx="14" fill="#c9925a" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="' + (-BOARD.w / 2) + '" y="' + (-BOARD.h / 2) + '" width="' + BOARD.w + '" height="' + BOARD.h + '" rx="6" fill="#3a3742" stroke="' + INK + '" stroke-width="4"/>' +
  '<text x="0" y="34" text-anchor="middle" font-size="96" fill="#fffaf0" style="font-weight:900;font-family:\'SF Mono\',Menlo,Consolas,monospace" opacity=".95">x = x + 1</text>' +
  '<path data-part="x1" d="M-230 -110 L230 110" stroke="' + C.red + '" stroke-width="16" stroke-linecap="round" fill="none"/>' +
  '<path data-part="x2" d="M230 -110 L-230 110" stroke="' + C.red + '" stroke-width="16" stroke-linecap="round" fill="none"/>' +
  '<g data-part="chalk" opacity="0"><rect x="-34" y="-9" width="68" height="18" rx="9" fill="' + C.red + '" stroke="' + INK + '" stroke-width="3"/></g>' +
  '<rect x="' + (-BOARD.w / 2 - 20) + '" y="' + (BOARD.h / 2 + 14) + '" width="' + (BOARD.w + 40) + '" height="18" rx="6" fill="#a8703f" stroke="' + INK + '" stroke-width="4"/></svg>');

/* 卡片夹：原点在底边中点。上面一张卡是「当前指令」，卡上的字用本季专用紫色 */
const holderEl = mk('wboxes', '<svg id="holder" width="200" height="180" viewBox="-100 -170 200 180" style="overflow:visible;position:absolute;left:' + (HOLDER_X - 100) + 'px;top:' + (BENCH_TOP - 170) + 'px">' +
  '<rect x="-86" y="-150" width="172" height="150" rx="12" fill="#e9dcc6" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="-80" y="-138" width="160" height="52" rx="8" fill="#ece3fb" stroke="' + INK + '" stroke-width="4"/>' +
  '<g data-part="flip" transform="translate(0,-110)"><rect x="-80" y="-26" width="160" height="52" rx="8" fill="' + C.paper + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<text data-part="cardText" x="0" y="10" text-anchor="middle" font-size="27" fill="' + PURPLE + '" style="font-weight:900"></text>' +
  '<text data-part="qmark" x="0" y="16" text-anchor="middle" font-size="46" fill="' + PURPLE + '" style="font-weight:900" opacity="0">?</text></g>' +
  '<rect x="-96" y="-14" width="192" height="26" rx="8" fill="#c9925a" stroke="' + INK + '" stroke-width="5"/></svg>');
/* 当前指令卡上的字：默认「装值进 x 盒」→ 镜 21 翻到「再拿面包」→ 镜 23 翻到下一张（空白，镜 24 浮出 ?） */
function holderText(t) { return t < T.flipCard ? '装值进 x 盒' : t < T.cardFlip ? '再拿面包' : ''; }
/* 翻卡：u∈[0,1] 内 scaleY 先收到 0 再张开，文字在 0.5 处换 */
function flipSy(t, t0) { const u = c01((t - t0) / 0.32); return u <= 0 || u >= 1 ? 1 : Math.abs(Math.cos(Math.PI * u)); }

/* 面包篮 + 数出来的三片面包 */
const basketEl = mk('wboxes', '<svg id="basket" width="200" height="130" viewBox="-100 -120 200 130" style="overflow:visible;position:absolute;left:' + (BASKET_X - 100) + 'px;top:' + (BENCH_TOP - 120) + 'px">' +
  '<g data-part="loaf"><path d="M-64 -66 Q-60 -108 -24 -106 Q0 -122 26 -106 Q62 -108 64 -66 Z" fill="#e2a55a" stroke="' + INK + '" stroke-width="4"/></g>' +
  '<path d="M-80 -70 h160 l-14 70 h-132 Z" fill="#d6b896" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<path d="M-74 -44 h148 M-70 -18 h140 M-46 -70 l-6 70 M0 -70 v70 M46 -70 l6 70" stroke="#a8703f" stroke-width="4"/></svg>');
const sliceSvg = (id) => '<svg id="' + id + '" width="72" height="72" viewBox="-36 -36 72 72" style="overflow:visible;position:absolute;left:-36px;top:-36px;transform-origin:36px 36px">' +
  '<path d="M-28 26 Q-32 -6 -18 -22 Q0 -34 18 -22 Q32 -6 28 26 Z" fill="#f0c078" stroke="' + INK + '" stroke-width="4"/><path d="M-14 -6 q6 -8 12 0 M2 -10 q6 -8 12 0" stroke="#fff4e4" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
const sliceEls = [0, 1, 2].map((i) => mk('wcards', sliceSvg('slice' + i)));

function renderBoard(t, c) {
  const on = showIn(boardEl, BOARD.cx, BOARD.w / 2 + 20, c);
  if (!on) return;
  const k1 = c01((t - T.cross1) / (T.cross1e - T.cross1)), k2 = c01((t - T.cross2) / (T.cross2e - T.cross2));
  const L = 506;
  ['x1', 'x2'].forEach((n, i) => { const p = K._.q(boardEl, n), k = i ? k2 : k1; p.setAttribute('stroke-dasharray', L); p.setAttribute('stroke-dashoffset', (L * (1 - k)).toFixed(1)); p.setAttribute('opacity', k > 0 ? 1 : 0); });
  const ck = K._.q(boardEl, 'chalk'), drawing = (k1 > 0 && k1 < 1) ? 1 : (k2 > 0 && k2 < 1) ? 2 : 0;
  K._.show(ck, drawing > 0);
  if (drawing) { const k = drawing === 1 ? k1 : k2, sx = drawing === 1 ? -230 : 230, ex = -sx, sy = -110, ey = 110;
    ck.setAttribute('transform', 'translate(' + lerp(sx, ex, k).toFixed(1) + ',' + lerp(sy, ey, k).toFixed(1) + ') rotate(' + (drawing === 1 ? 25.6 : -25.6) + ')'); }
}

function renderHolder(t, c) {
  if (!showIn(holderEl, HOLDER_X, 100, c)) return;
  const sy = Math.min(flipSy(t, T.flipCard), flipSy(t, T.cardFlip));
  K._.q(holderEl, 'flip').setAttribute('transform', 'translate(0,-110) scale(1,' + Math.max(0.03, sy).toFixed(3) + ')');
  K._.text(K._.q(holderEl, 'cardText'), holderText(t));
  const q = K._.q(holderEl, 'qmark'), qu = c01((t - T.qmark) / 0.3);
  q.setAttribute('opacity', qu.toFixed(3));
  q.setAttribute('transform', 'translate(0,' + (10 * (1 - eback(qu))).toFixed(1) + ')');
  K._.q(holderEl, 'cardText').setAttribute('opacity', holderText(t) ? 1 : 0);
}

function renderBread(t, c) {
  if (!showIn(basketEl, BASKET_X, 100, c)) { sliceEls.forEach((e) => (e.style.display = 'none')); return; }
  const ts = [T.count1, T.count2, T.count3];
  sliceEls.forEach((el, i) => {
    const u = c01((t - ts[i]) / 0.34), k = eback(u);
    if (u <= 0) { el.style.display = 'none'; return; }
    const x = BASKET_X - 62 + i * 62, y = lerp(BENCH_TOP - 90, BENCH_TOP - 168, k);
    place(el, x, y, { scale: 0.5 + 0.5 * k, rot: (i - 1) * 6 });
  });
}
