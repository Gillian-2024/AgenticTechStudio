/* 06-doll — 套娃（递归）：五只从大到小，最小那只实心打不开（终止条件）。 */
const SHELL_X = [700, 762, 818, 868];
const SEAM = 0.42;
const DCOL = ['#e8a56a', '#e39a63', '#dd8f5c', '#d68455', '#cf7a4e'];
const FAR = 8;

function dollSVG(k, w, h, col, solid) {
  const seamY = -SEAM * h, id = 'd' + k;
  const body = 'M' + (-w) + ' ' + (-0.38 * h) + ' C' + (-w) + ' ' + (-0.05 * h) + ' ' + (-0.6 * w) + ' 0 0 0 C' + (0.6 * w) + ' 0 ' + w + ' ' + (-0.05 * h) + ' ' + w + ' ' + (-0.38 * h) +
    ' C' + w + ' ' + (-0.62 * h) + ' ' + (0.52 * w) + ' ' + (-0.66 * h) + ' ' + (0.52 * w) + ' ' + (-0.78 * h) + ' C' + (0.52 * w) + ' ' + (-0.95 * h) + ' ' + (0.3 * w) + ' ' + (-h) + ' 0 ' + (-h) +
    ' C' + (-0.3 * w) + ' ' + (-h) + ' ' + (-0.52 * w) + ' ' + (-0.95 * h) + ' ' + (-0.52 * w) + ' ' + (-0.78 * h) + ' C' + (-0.52 * w) + ' ' + (-0.66 * h) + ' ' + (-w) + ' ' + (-0.62 * h) + ' ' + (-w) + ' ' + (-0.38 * h) + ' Z';
  const ey = -0.80 * h, er = Math.max(3, 0.06 * w);
  const face = '<circle cx="' + (-0.2 * w) + '" cy="' + (ey - 0.02 * h) + '" r="' + er + '" fill="#3b2a5e"/><circle cx="' + (0.2 * w) + '" cy="' + (ey - 0.02 * h) + '" r="' + er + '" fill="#3b2a5e"/>' +
    '<circle cx="' + (-0.32 * w) + '" cy="' + (ey + 0.05 * h) + '" r="' + (0.1 * w) + '" fill="#f08aa6" opacity=".5"/><circle cx="' + (0.32 * w) + '" cy="' + (ey + 0.05 * h) + '" r="' + (0.1 * w) + '" fill="#f08aa6" opacity=".5"/>' +
    '<path d="M' + (-0.1 * w) + ' ' + (ey + 0.06 * h) + ' q' + (0.1 * w) + ' ' + (0.07 * h) + ' ' + (0.2 * w) + ' 0" stroke="#3b2a5e" stroke-width="' + Math.max(2.5, 0.03 * h) + '" fill="none" stroke-linecap="round"/>';
  const knob = solid ? '' : '<circle cx="0" cy="' + (-h - 0.05 * w) + '" r="' + (0.11 * w) + '" fill="' + col + '" stroke="#3b2a5e" stroke-width="4"/>';
  const seam = '<path d="M' + (-w) + ' ' + seamY + ' H' + w + '" stroke="#3b2a5e" stroke-width="' + (solid ? 2 : 5) + '" ' + (solid ? 'stroke-dasharray="10 9" opacity=".7"' : '') + '/>';
  const rim = '<ellipse class="rim" cx="0" cy="' + seamY + '" rx="' + w + '" ry="' + (0.07 * h) + '" fill="#6b4a34" stroke="#3b2a5e" stroke-width="4" opacity="0"/>';
  return '<svg class="doll" id="' + id + '" width="' + (2 * w + 40) + '" height="' + (h + 60) + '" viewBox="' + (-w - 20) + ' ' + (-h - 40) + ' ' + (2 * w + 40) + ' ' + (h + 60) + '" style="position:absolute;left:0;top:0;overflow:visible">' +
    '<defs><clipPath id="cb' + k + '"><rect x="' + (-w - 20) + '" y="' + seamY + '" width="' + (2 * w + 40) + '" height="' + (-seamY + 20) + '"/></clipPath>' +
    '<clipPath id="cl' + k + '"><rect x="' + (-w - 20) + '" y="' + (-h - 40) + '" width="' + (2 * w + 40) + '" height="' + (h + 40 + seamY) + '"/></clipPath></defs>' +
    '<g class="db" clip-path="url(#cb' + k + ')"><path d="' + body + '" fill="' + col + '" stroke="#3b2a5e" stroke-width="5"/>' + rim + '</g>' +
    '<g class="dl" clip-path="url(#cl' + k + ')"><path d="' + body + '" fill="' + col + '" stroke="#3b2a5e" stroke-width="5"/>' + face + knob + seam + '</g></svg>';
}
const dollEls = DH.map((h, k) => mk('dolls', dollSVG('n' + k, DW[k] / 2, h, DCOL[k], k === 4)));
const farEls = [];
for (let i = 0; i < FAR; i++) { const k = 5 + i, h = 88, w = 27;
  farEls.push(mk('dolls', dollSVG('f' + k, w, h, DCOL[i % 5], false))); }
const numEls = DH.map((h, k) => { const d = document.createElement('div'); d.className = 'dnum txt'; d.hidden = true; $('dolls').appendChild(d); return d; });
const oneEl = document.createElement('div'); oneEl.className = 'dnum txt'; oneEl.hidden = true; $('dolls').appendChild(oneEl);
const glowEl = mk('dolls', '<svg width="2400" height="2400" viewBox="-400 -400 2400 2400" style="overflow:visible;position:absolute;left:-400px;top:-400px"><ellipse id="glowE" rx="60" ry="18" fill="none" stroke="#3f9a5f" stroke-width="10" opacity="0"/></svg>');

/* 打开 / 合上时刻：k=0..3 依次在镜 7、8、8、9 打开，在镜 11 依次合上 */
const OPEN_T = [T.open2, T.open3, T.open4, S(9).start + 0.05];
const BACK_T = [T.back5, T.back4, T.back3, T.back2];
const NUMS = ['', '', '6', '24', '120'], NUM_T = [0, 0, T.back3 + 0.4, T.back4 + 0.4, T.back5 + 0.4];
/* 每层的结果数字：这一层开始往回装的那一刻就亮出来，一直留到更大的那层盖上来为止 */
const NUM2 = { 3: '2', 2: '6', 1: '24', 0: '120' }, NUM2_T = { 3: T.back2 + 0.05, 2: T.back3 + 0.05, 1: T.back4 + 0.05, 0: T.back5 + 0.05 };
/* 镜 1–4 不出现套娃（镜 5 才带出来）；镜 6 讲小册子时收起来；镜 9–10 特写时把拆开的壳收到一边 */
const rowIn = (t) => c01((t - S(5).start) / 0.35) * (1 - win(t, S(6).start - 0.05, S(7).start + 0.05, 0.3));
const shellIn = (t) => 1 - win(t, S(9).start - 0.05, S(11).start + 0.05, 0.3);

function dollState(k, t) {
  let x = ROWX5[k], y = ROW_Y, sc = 1, vis = 1, open = 0, num = '', hop = 0;
  const merged = t >= S(19).start, row2 = t >= S(13).start && !merged;
  if (row2 || merged) {
    if (k === 0) { x = merged ? 820 : lerp(P.x, ROWX[0], eio((t - S(13).start) / 0.35)); y = merged ? ROW_Y : lerp(P.y, ROW_Y, eio((t - S(13).start) / 0.35)); }
    else { vis = merged ? 0 : c01((t - S(13).start - k * 0.03) / 0.3); if (!merged) { x = lerp(P.x, ROWX[k], eio((t - S(13).start - k * 0.03) / 0.35)); y = lerp(P.y, ROW_Y, eio((t - S(13).start - k * 0.03) / 0.35)); } }
    if (t >= T.hop) { const u = (t - T.hop - k * 0.07) / 0.42; if (u > 0 && u < 1) hop = Math.sin(Math.PI * u); }
    if (t >= T.rip0 && t < T.redAll && k < 5) open = eio((t - RIP[k]) / 0.2);
    if (merged && k === 0) { const u = (t - T.merge0) / 0.5; if (u > 0 && u < 1) hop = 0.35 * Math.sin(Math.PI * u); }
    if (k === 0 && (merged || (t < S(16).start && t >= T.merge0))) num = '120';
    return { x, y: y - 46 * hop, sc, vis: vis * rowIn(t) * EXIT(t), open, num, hop };
  }
  if (t < T.lift0) return { x, y, sc, vis: rowIn(t), open: 0, num: '', hop: 0 };
  if (k === 4) {                                   // 最小那只：从第三只里出来后就停在工作位，不再挪
    vis = t >= OPEN_T[3] ? c01((t - OPEN_T[3]) / 0.2) : 1 - c01((t - T.lift0) / 0.3);
    if (t >= OPEN_T[3]) { x = P.x; y = P.y; }
    if (t >= T.pry0) { const b = (tt) => { const u = (t - tt) / 0.26; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }; open = 0.12 * Math.max(b(T.pry0), b(T.knock1), b(T.knock2)); }
    return { x, y, sc, vis, open, num, hop };
  }
  if (k === 0) { const a = eio((t - T.lift0) / 0.4); x = lerp(ROWX5[0], P.x, a); y = lerp(ROW_Y, P.y, a); }
  else vis = t >= OPEN_T[k] ? c01((t - OPEN_T[k]) / 0.2) : 1 - c01((t - T.lift0) / 0.3);
  if (t >= OPEN_T[k]) {
    x = P.x; y = P.y;
    const a = eio((t - (OPEN_T[k] + 0.4)) / 0.5), b = eio((t - (BACK_T[k] - 0.05)) / 0.45);
    if (a > 0) { x = lerp(P.x, SHELL_X[k], a * (1 - b)); y = lerp(P.y, ROW_Y, a * (1 - b)); }
    open = eio((t - OPEN_T[k]) / 0.45) * (1 - eio((t - BACK_T[k]) / 0.45));
    if (t >= NUM2_T[k]) num = NUM2[k];
    vis *= shellIn(t);
  }
  return { x, y, sc, vis, open, num, hop };
}

/* 数字框（世界坐标）：和 renderDolls 里画数字用的是同一套字号 / 宽度 */
function numBox(k, st) {
  const fs = Math.round(DH[k] * 0.2), gw = st.num.length * fs * 0.62 + 8, y = st.y - DH[k] * 0.36 - fs * 0.55;
  return { x0: st.x - gw / 2, x1: st.x + gw / 2, y0: y, y1: y + fs * 1.1 };
}
function renderDolls(t, c) {
  const ST = DH.map((h, k) => dollState(k, t));
  DH.forEach((h, k) => {
    const st = ST[k], el = dollEls[k], w = DW[k] / 2;
    const on = st.vis > 0.004 && showFullXY(el, st.x - w - 20, st.x + w + 20, st.y - h - 40, st.y + 20, c);
    el.style.visibility = on ? '' : 'hidden';
    const ne = numEls[k];
    /* 数字只被更大的那只（序号更小）遮住：它的数字框一贴上来（或它的身体已经盖住自己），内层那只的数字就让位。
       更小的内层娃坐在里面不遮外层的数字 —— 外层的数字要一直留到下一层盖上来。 */
    let outer = true;
    if (st.num) { const bk = numBox(k, st);
      for (let j = 0; j < k && outer; j++) { const o = ST[j]; if (o.vis <= 0.5) continue;
        if (Math.abs(o.x - st.x) < 8 && Math.abs(o.y - st.y) < 8) { outer = false; break; }
        if (!o.num) continue; const bj = numBox(j, o);
        if (bj.x0 < bk.x1 + 6 && bk.x0 - 6 < bj.x1 && bj.y0 < bk.y1 + 6 && bk.y0 - 6 < bj.y1) outer = false; } }
    const showNum = !!st.num && outer;
    ne.hidden = !showNum;
    if (!on) { ne.style.visibility = 'hidden'; return; }
    el.style.opacity = st.vis >= 1 ? '' : st.vis.toFixed(3);
    el.style.zIndex = 2 * (20 - k);
    el.style.transform = 'translate(' + f1(st.x - w - 20) + 'px,' + f1(st.y - h - 40) + 'px)';
    const lid = el.querySelector('.dl'), rim = el.querySelector('.rim');
    const lift = st.open * h * 0.62, rot = st.open * 16, dx = st.open * w * 0.9;
    lid.setAttribute('transform', 'translate(' + f1(dx) + ',' + f1(-SEAM * h - lift) + ') rotate(' + rot.toFixed(2) + ') translate(0,' + f1(SEAM * h) + ')');
    lid.setAttribute('opacity', st.open > 0.02 ? Math.max(0, 1 - c01((st.open - 0.55) / 0.4)).toFixed(3) : 1);
    rim.setAttribute('opacity', c01(st.open * 4).toFixed(3));
    if (showNum) {
      ne.textContent = st.num; ne.style.visibility = ''; ne.style.zIndex = 2 * (20 - k) + 1;
      ne.style.opacity = st.vis >= 1 ? '' : f3(st.vis);   // 数字跟着娃娃一起淡入淡出，不会留在原地
      const fs = Math.round(h * 0.2), gw = st.num.length * fs * 0.62 + 8;
      ne.style.fontSize = fs + 'px'; ne.style.width = gw + 'px'; ne.style.lineHeight = (fs * 1.1) + 'px';
      ne.style.transform = 'translate(' + f1(st.x - gw / 2) + 'px,' + f1(st.y - h * 0.36 - fs * 0.55) + 'px)';
      ne.style.color = (t >= T.merge0 && k === 0) ? GREEN : INK;
    } else ne.style.visibility = 'hidden';
  });
  /* 实心娃头顶的「1」+ 底座绿光 + 终止条件标签。「1」留到第 4 层盖子合上那一刻 */
  const s4 = dollState(4, t);
  const ow = win(t, T.ans1, BACK_T[3] + 0.45, 0.25) * s4.vis;
  oneEl.hidden = ow <= 0.004; oneEl.style.zIndex = 60;
  if (!oneEl.hidden) { oneEl.textContent = '1'; oneEl.style.visibility = '';
    oneEl.style.fontSize = '46px'; oneEl.style.width = '60px'; oneEl.style.lineHeight = '50px';
    oneEl.style.transform = 'translate(' + f1(P.x - 30) + 'px,' + f1(P.y - DH[4] - 74 - 26 * eo((t - T.ans1) / 0.4)) + 'px)'; }
  const gw = win(t, T.glowBase, S(12).end, 0.3);
  glowEl.style.visibility = gw > 0.004 && s4.vis > 0.5 && showFullXY(glowEl, s4.x - 60, s4.x + 60, s4.y - 30, s4.y + 20, c) ? '' : 'hidden';
  if (!glowEl.style.visibility) { const e = glowEl.querySelector('#glowE');
    e.setAttribute('cx', f1(s4.x)); e.setAttribute('cy', f1(s4.y - 4)); e.setAttribute('rx', f1(40 + 10 * Math.sin(t * 5)));
    e.setAttribute('opacity', (gw * (0.7 + 0.3 * Math.sin(t * 5))).toFixed(3)); }
  /* 镜 16：向画面深处延伸的一排 */
  farEls.forEach((el, i) => {
    const f = c01((t - T.far0 - i * 0.13) / 0.3) * (t < S(19).start ? 1 : 0);
    const sc = 0.85 - i * 0.085, x = 1040 + i * 6, y = 1090 - i * 46, w = 27 * sc;
    const on = f > 0.004 && showFullXY(el, x - w - 20 * sc, x + w + 20 * sc, y - 128 * sc, y + 20, c);
    el.style.visibility = on ? '' : 'hidden'; if (!on) return;
    el.style.opacity = f.toFixed(3); el.style.zIndex = 3;
    el.style.transform = 'translate(' + f1(x - w - 20 * sc) + 'px,' + f1(y - 88 * sc - 40 * sc) + 'px) scale(' + f3(sc) + ')';
    el.style.transformOrigin = (w + 20 * sc) + 'px ' + (128 * sc) + 'px';
    const lid = el.querySelector('.dl');
    const op2 = t >= T.rip0 ? c01((t - RIP[Math.min(7, i + 1)]) / 0.2) : 0;
    lid.setAttribute('transform', 'translate(' + f1(op2 * 24) + ',' + f1(-SEAM * 88 - op2 * 50) + ') rotate(' + (op2 * 16).toFixed(2) + ') translate(0,' + f1(SEAM * 88) + ')');
  });
}
