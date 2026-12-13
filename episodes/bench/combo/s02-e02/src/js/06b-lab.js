/* 06b-lab — 讲解层：紫色代码条、终端、「变量 · variable」字卡、相等/赋值、箭头光点、recap 面板与连线。 */
const CODE_X = 1240, CODE_Y = 540, TERM_X = 1250, TERM_Y = 800, RECAP_Y = 627, RECAP_BY = 710, RECAP_BX = 2420, RECAP_CX = 2690, WORD_X = 1250;
/* 代码条内容：a = 「x = 5」，b = 「x = x + 1」，c = 三行程序 */
const CODE_HTML = {
  a: '<span data-part="cL">x</span> <span data-part="cEq">=</span> <span data-part="cR"><span data-part="cFive">5</span></span>',
  b: '<span data-part="cL">x</span> <span data-part="cEq">=</span> <span data-part="cR">x + 1</span>',
  c: '<span data-part="cL">x</span> <span data-part="cEq">=</span> <span data-part="cR">5</span>\n<span data-part="cL2">x</span> = x + 1\n<span data-part="cP">print(x)</span>',
};
const codeEl = mk('wlab', '<div class="code" id="codebar"></div>');
const termEl = mk('wlab', '<div class="term" id="term"><i></i><i></i><i></i><b></b></div>');
const labelEl = mk('wlab', '<div class="tagline" id="varlabel">变量 · variable</div>');
const wordEls = ['相等', '赋值'].map((w, i) => mk('wlab', '<div class="word" id="word' + i + '">' + w + '</div>'));
const crossEl = mk('wlab', '<svg id="wcross" width="150" height="110" viewBox="-75 -55 150 110" style="overflow:visible;position:absolute;left:-75px;top:-55px">' +
  '<path data-part="w1" d="M-52 -34 L52 34" stroke="' + C.red + '" stroke-width="11" stroke-linecap="round" fill="none"/>' +
  '<path data-part="w2" d="M52 -34 L-52 34" stroke="' + C.red + '" stroke-width="11" stroke-linecap="round" fill="none"/></svg>');
const arrowEl = mk('wlab', '<svg id="arrow" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<path data-part="ap" fill="none" stroke="' + C.yellow + '" stroke-width="9" stroke-linecap="round"/>' +
  '<path data-part="ah" fill="' + C.yellow + '" stroke="' + INK + '" stroke-width="3"/>' +
  '<circle data-part="ad" r="13" fill="#fff6c9" stroke="' + INK + '" stroke-width="3"/></svg>');
const yboxEl = mk('wlab', '<svg id="ybox" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0"><rect data-part="yb" rx="12" fill="rgba(242,182,50,.18)" stroke="' + C.yellow + '" stroke-width="6"/></svg>');
/* recap 面板：按镜 22 里三样东西的实际外框取值——x 盒（含掀开的盒盖，最高到世界 y≈423）、代码条（到 y≈789）、
   bread 盒（到 x≈3106）——四边各留 40 左右。旧版 top=495 只到盒盖下面，盒盖整条戳在面板外。 */
const panelEl = mk('wback', '<svg id="panel" width="870" height="472" viewBox="0 0 870 472" style="position:absolute;left:2276px;top:383px">' +
  '<rect x="0" y="0" width="870" height="472" rx="30" fill="#fffaf0" stroke="' + INK + '" stroke-width="6" opacity=".93"/>' +
  '<path data-part="rl" d="M164 432 H814" stroke="' + C.yellow + '" stroke-width="10" stroke-linecap="round" fill="none"/></svg>');

/* 量代码条里某个片段相对代码条左上角的偏移（世界单位，与镜头无关） */
function measureIn(el, child) { const a = el.getBoundingClientRect(), b = child.getBoundingClientRect(), s = a.width / el.offsetWidth; return { dx: (b.left - a.left) / s, dy: (b.top - a.top) / s, w: b.width / s, h: b.height / s }; }
let CODE_R = { x: 1400, y: 593 }, CODE_FIVE = { x: 1450, y: 593 }, CODE_RBOX = null, CODE_L = { x: 1275, y: 593 };
function codeKey(t) { return t < T.code2 ? 'a' : t < S(18).start ? 'b' : 'c'; }
function buildCode(t) {
  const k = codeKey(t);
  if (codeEl.__k === k) return;
  codeEl.__k = k; codeEl.innerHTML = CODE_HTML[k];
  const q = (n) => codeEl.querySelector('[data-part="' + n + '"]');
  q('cEq').style.display = 'inline-block';          // 等号要能单独放大，量之前先定好排版
  /* 只有实际存在的片段才量；b / c 两个版本里没有 cFive，量不到时退到右值片段。
     dx/dy 是相对代码条左上角的偏移，x/y 是同一片段的世界坐标（镜 16 的副本卡按世界坐标飞）。 */
  const m = (n) => { const e = q(n); if (!e) return null; const r = measureIn(codeEl, e); return { x: CODE_X + r.dx, y: CODE_Y + r.dy, dx: r.dx, dy: r.dy, w: r.w, h: r.h }; };
  CODE_R = m('cR'); CODE_L = m('cL'); CODE_FIVE = m('cFive') || m('cR');
  CODE_RBOX = k === 'b' ? CODE_R : null;
  codeEl.__q = { cL: q('cL'), cEq: q('cEq'), cR: q('cR'), cFive: q('cFive') };
}
/* recap：面板与代码条在镜 22 聚到一排、镜 23 开头散开。
   x 盒横向留在 recap 位、纵向在镜 23 落回台面，等比特合上盖才飞回货架。 */
const recapK = (t) => eio((t - T.recapIn) / 0.6) * (1 - eio((t - T.recapOut) / 0.5));
const boxRecapK = (t) => eio((t - T.recapIn) / 0.6) * (1 - eio((t - (T.lidClose + 0.3)) / 0.45));

/* 代码条：镜 12–16 常驻；镜 17 是名签特写、镜 19–21 只看终端，都收掉；recap 时再飞回来 */
const labCo = (t) => Math.max(win(t, T.codeIn, S(17).start + 0.05, 0.25), win(t, S(18).start - 0.12, S(19).start + 0.05, 0.12), win(t, T.recapIn - 0.05, T.recapOut + 0.5, 0.25));
/* 必须在渲染卡片之前调用：镜 16 的副本卡按代码条里片段的世界坐标飞，晚一帧就会飞到上一版代码的位置。
   先决定显示与否，再量片段位置：display:none 时量出来全是 0，箭头和方框会跑到左上角。 */
function prepareLab(t) {
  const co = labCo(t);
  codeEl.style.display = co > 0.01 ? '' : 'none';
  if (co > 0.01) buildCode(t);
}

function renderLab(t, c) {
  const rk = recapK(t), co = labCo(t);
  const cw = codeEl.offsetWidth || 300;
  /* 代码条只往 recap 位飞，镜 23 散开时原地淡出、不飞回左边：
     x 盒要留在 recap 位等比特合盖，代码条飞回去会横穿它，把名签和值「6」盖住。 */
  const rkIn = eio((t - T.recapIn) / 0.6);
  const cx = lerp(CODE_X, RECAP_CX - cw / 2, rkIn), cy = lerp(CODE_Y, RECAP_Y - 92, rkIn);
  if (co > 0.01) {
    const pop = 0.85 + 0.15 * eback(c01((t - T.codeIn) / 0.35));
    visIn(codeEl, cx + cw / 2, cw / 2, c);
    place(codeEl, cx, cy + 24 * (1 - co), { scale: pop, opacity: co });
    const q = codeEl.__q, eq = win(t, T.eqGlow, T.eqGlow + 0.7, 0.15);
    /* 镜 13：把等号放大（不念「等于」，念「装进去」） */
    const ez = win(t, T.wordsIn, S(14).start, 0.25);
    q.cEq.style.transform = 'scale(' + (1 + 0.3 * ez).toFixed(3) + ')';
    q.cEq.style.background = Math.max(eq, ez) > 0.05 ? 'rgba(242,182,50,' + (0.75 * Math.max(eq, ez)).toFixed(2) + ')' : 'none';
    q.cEq.style.borderRadius = '8px';
    const fy = win(t, T.fiveYellow, S(15).start, 0.15);
    if (q.cFive) q.cFive.style.color = fy > 0.5 ? C.yellow : PURPLE;
    const lb = win(t, T.tagBlue, S(16).start, 0.15);
    q.cL.style.color = lb > 0.5 ? C.blue : PURPLE;
    if (codeKey(t) === 'b') q.cR.style.color = t >= T.boxRight && t < T.copy0 ? C.yellow : PURPLE;
    if (codeKey(t) === 'b') q.cR.style.opacity = t >= T.copy0 && t < T.back0 ? 0 : 1;   // 镜 16：右边的 x 被 5 的副本盖住
    /* recap：亮线扫到代码条时，代码条亮一下 */
    const cg = win(t, T.l2, T.l2 + 0.5, 0.15);
    codeEl.style.boxShadow = cg > 0.05 ? '0 0 0 ' + (10 * cg).toFixed(1) + 'px rgba(242,182,50,' + (0.85 * cg).toFixed(2) + '),0 10px 0 rgba(59,42,94,.16)' : '';
  }
  /* 黄色方框框住右边「x + 1」（镜 15） */
  const yb = win(t, T.boxRight, S(16).start, 0.2) * (codeKey(t) === 'b' ? 1 : 0);
  yboxEl.style.display = yb > 0.01 && CODE_RBOX ? '' : 'none';
  if (yb > 0.01 && CODE_RBOX) { const r = K._.q(yboxEl, 'yb'); r.setAttribute('x', (cx + CODE_RBOX.dx - 12).toFixed(1)); r.setAttribute('y', (cy + CODE_RBOX.dy - 6).toFixed(1)); r.setAttribute('width', (CODE_RBOX.w + 24).toFixed(1)); r.setAttribute('height', (CODE_RBOX.h + 12).toFixed(1)); yboxEl.style.opacity = yb.toFixed(3); }
  /* 终端（镜 18–19） */
  const to = win(t, T.termIn, S(20).start, 0.22);
  termEl.style.display = to > 0.01 ? '' : 'none';
  if (to > 0.01) {
    visIn(termEl, TERM_X + 210, 210, c);
    place(termEl, TERM_X, TERM_Y + 20 * (1 - to), { opacity: to });
    const b = termEl.querySelector('b'), k = c01((t - T.six) / 0.12);
    setT(b, t >= T.six ? '6' : '>  python x.py'); b.style.color = t >= T.six ? '#5fd08a' : '#b9b3c4'; b.style.fontSize = t >= T.six ? '54px' : '30px';
    b.style.opacity = k.toFixed(2);
    termEl.style.boxShadow = win(t, T.glow, S(20).start, 0.2) > 0.05 ? '0 0 ' + (30 * win(t, T.glow, S(20).start, 0.2)).toFixed(0) + 'px rgba(95,208,138,.9)' : 'none';
  }
  /* 「变量 · variable」字卡（镜 8）：压在 x 盒正上方，对准蓝名签，左右不出安全框 */
  const lo = win(t, T.labelIn, S(9).start, 0.22);
  labelEl.style.display = lo > 0.01 ? '' : 'none';
  if (lo > 0.01) {
    const lw = labelEl.offsetWidth || 360;
    visIn(labelEl, XBOX, lw / 2, c);
    place(labelEl, XBOX - lw / 2, 790 + 16 * (1 - lo), { scale: 0.8 + 0.2 * eback(c01((t - T.labelIn) / 0.35)), opacity: lo });
  }
  /* 「相等」「赋值」（镜 13）：红叉划过「相等」，留下「赋值」 */
  const wo = win(t, T.wordsIn, S(14).start, 0.2);
  wordEls.forEach((el, i) => {
    el.style.display = wo > 0.01 ? '' : 'none';
    if (wo <= 0.01) return;
    const dead = i === 0 && t >= T.crossEq;
    el.className = 'word' + (i === 1 && t >= T.keep ? ' keep' : dead ? ' dead' : '');
    visIn(el, WORD_X + i * 175 + 62, 62, c);
    place(el, WORD_X + i * 175, 452 + 18 * (1 - wo), { scale: 0.85 + 0.15 * eback(c01((t - T.wordsIn - i * 0.08) / 0.3)), opacity: wo });
  });
  const ck = c01((t - T.crossEq) / 0.3);
  crossEl.style.display = ck > 0 && wo > 0.01 ? '' : 'none';
  if (ck > 0 && wo > 0.01) { visIn(crossEl, WORD_X + 62, 75, c); place(crossEl, WORD_X + 62, 452 + 26, {}); ['w1', 'w2'].forEach((n, i) => { const p = K._.q(crossEl, n), k = i ? c01((ck - 0.4) / 0.6) : c01(ck / 0.6); p.setAttribute('stroke-dasharray', 124); p.setAttribute('stroke-dashoffset', (124 * (1 - k)).toFixed(1)); p.setAttribute('opacity', k > 0 ? 1 : 0); }); }
  /* 镜 14：一道光从代码里的 5 滑向左边的蓝名签 */
  const ak = c01((t - T.arrow0) / (T.arrow1 - T.arrow0)), ao = win(t, T.arrow0 - 0.1, S(15).start, 0.2);
  arrowEl.style.display = ao > 0.01 ? '' : 'none';
  if (ao > 0.01) {
    const x1 = cx + CODE_FIVE.dx + CODE_FIVE.w / 2, y1 = cy + CODE_FIVE.dy + CODE_FIVE.h / 2, x2 = XBOX + 30, y2 = TAG_Y;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 60, k = eio(ak);
    const pt = (u) => { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; return { x: a * x1 + b * mx + d * x2, y: a * y1 + b * my + d * y2 }; };
    K._.q(arrowEl, 'ap').setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + lerp(x1, x2, k).toFixed(1) + ' ' + lerp(y1, y2, k).toFixed(1));
    const e = pt(k), e2 = pt(Math.max(0, k - 0.06)), ang = Math.atan2(e.y - e2.y, e.x - e2.x) * 180 / Math.PI;
    K._.q(arrowEl, 'ah').setAttribute('d', 'M0 0 L-26 -13 L-26 13 Z'); K._.q(arrowEl, 'ah').setAttribute('transform', 'translate(' + e.x.toFixed(1) + ',' + e.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
    K._.q(arrowEl, 'ad').setAttribute('transform', 'translate(' + e.x.toFixed(1) + ',' + e.y.toFixed(1) + ')');
    arrowEl.style.opacity = ao.toFixed(3);
  }
  /* recap 面板与连线（镜 22） */
  const po = rk;
  panelEl.style.display = po > 0.01 ? '' : 'none';
  if (po > 0.01) { visIn(panelEl, 2711, 435, c); panelEl.style.opacity = po.toFixed(3); K._.q(panelEl, 'rl').setAttribute('stroke-dasharray', 650); K._.q(panelEl, 'rl').setAttribute('stroke-dashoffset', (650 * (1 - c01((t - T.l1) / (T.l3 - T.l1)))).toFixed(1)); }
}
