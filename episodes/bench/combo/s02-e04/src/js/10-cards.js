/* 10-cards — 三张指令卡（拿面包 / 抹酱 / 盖起来）和两张紫色代码卡。卡上的字用本季专用紫。 */
const CARD_TXT = ['拿面包', '抹酱', '盖起来'];
const cardEls = CARD_TXT.map((s) => regTextBox(mk('wcards', '<div class="icard"><span>' + s + '</span></div>')));
const CARD_X = [ringPt(180).x, ringPt(270).x, ringPt(360).x], CARD_Y = 560;
/* 比特怀里的三张卡（镜 18 起）：只画卡背，不重复写字。放在最上层，不然会被比特的身体挡住 */
const holdEl = mk('wlab',
  '<svg id="hold" viewBox="-120 -90 240 180" style="overflow:visible;position:absolute;left:0;top:0">' +
  [0, 1, 2].map((i) => '<g transform="translate(' + (-34 + i * 34) + ',' + (-10 + i * 6) + ') rotate(' + (-10 + i * 10) + ')">' +
    '<rect x="-56" y="-42" width="112" height="84" rx="14" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/>' +
    '<rect x="-34" y="-20" width="68" height="12" rx="6" fill="' + C.purple + '"/><rect x="-34" y="4" width="44" height="12" rx="6" fill="' + C.purple + '" opacity=".55"/></g>').join('') +
  '</svg>');
shrink(holdEl, [-120, -90, 240, 180], 1);

/* 某张卡此刻的状态：没执行（灰）/ 正在执行（黄）/ 执行过（紫字） */
function cardStateAt(i, t) {
  let st = 'todo', flip = 1;
  for (let k = 0; k < LAPS.length; k++) {
    const lap = LAPS[k], reset = k + 1 < LAPS.length ? LAPS[k + 1].t0 : Infinity;
    if (t >= lap.a[i] && t < reset) {
      const u = (t - lap.a[i]) / 0.16;
      if (u < 1) { flip = Math.abs(Math.cos(Math.PI * u)); st = u < 0.5 ? 'todo' : 'doing'; }
      else st = t < lap.a[i] + 0.34 ? 'doing' : 'done';
    }
  }
  return { st, flip };
}
function cardPose(i, t) {
  const p = { x: CARD_X[i], y: CARD_Y, sc: 1, flip: 1, op: 1, cls: 'todo' };
  if (t < T.cardIn[i]) return null;
  p.sc = 0.4 + 0.6 * eback((t - T.cardIn[i]) / 0.35);
  const cs = cardStateAt(i, t);
  p.cls = cs.st; p.flip = cs.flip;
  if (t >= T.sameSeg && t < T.sameSeg + 0.4) { const b = bump((t - T.sameSeg) / 0.4); p.sc *= 1 + 0.1 * b; if (b > 0.25) p.cls = 'doing'; }
  if (t >= T.wave[i] && t < T.wave[i] + 0.3) { const b = bump((t - T.wave[i]) / 0.3); p.sc *= 1 + 0.08 * b; if (b > 0.2) p.cls = 'doing'; }
  if (t >= S(12).start && t < S(14).start) {              // 镜 12：变灰收拢；镜 13：折进两行代码
    const g = eio((t - T.gather) / 0.5), f = eio((t - T.fold0) / (T.fold1 - T.fold0));
    p.cls = 'gray'; p.x = lerp(lerp(CARD_X[i], RG.cx, 0.42 * g), L.codeX, f); p.y = lerp(CARD_Y, 610, f);
    p.sc = lerp(1 - 0.12 * g, 0.14, f); p.op = 1 - c01((f - 0.7) / 0.3); p.flip = 1;
  }
  if (t >= S(14).start && t < S(17).start) {              // 镜 14–16：回来；镜 15 变灰
    p.sc = 0.4 + 0.6 * eback((t - T.unfold - i * 0.07) / 0.35);
    if (t >= T.gray15 && t < S(16).start) p.cls = 'gray';
  }
  if (t >= S(17).start && t < S(18).start) return null;   // 镜 17：折进收拢的环路里
  if (t >= S(18).start) {                                 // 镜 18：摆回来，再被比特抱起
    const back = 0.4 + 0.6 * eback((t - S(18).start - 0.05 - i * 0.06) / 0.3);
    const k = eio((t - T.pick - i * 0.05) / 0.4);
    const bx = bitPath(t).x, by = bitPath(t).y - 150;
    p.sc = back * lerp(1, 0.3, k); p.x = lerp(CARD_X[i], bx, k); p.y = lerp(CARD_Y, by, k); p.op = 1 - c01((k - 0.75) / 0.25);
    if (k > 0.02) p.cls = 'done';
  }
  return p;
}
function renderCards(t, c) {
  cardEls.forEach((el, i) => {
    const p = cardPose(i, t);
    /* 翻到最窄的那一两帧直接隐藏，不留一条细线 */
    if (!p || p.op <= 0.02 || p.flip < 0.12 || !showIn(el, p.x, 76 * p.sc + 10, c)) { hideBox(el); return; }
    showBox(el);
    if (el.className !== 'icard ' + p.cls) el.className = 'icard ' + p.cls;
    el.style.opacity = f3(p.op);
    el.style.transform = 'translate(' + f1(p.x - 76 * p.sc) + 'px,' + f1(p.y - 65 * p.sc) + 'px) scale(' + f3(p.sc * p.flip) + ',' + f3(p.sc) + ')';
  });
  const hk = t >= T.pick + 0.3 ? eback((t - T.pick - 0.3) / 0.3) : 0, bp = bitPath(t);
  const hOn = hk > 0.02 && showIn(holdEl, bp.x, 130, c);
  holdEl.style.visibility = hOn ? '' : 'hidden';
  if (hOn) put(holdEl, bp.x + 6, bp.y - 148, ' scale(' + f3(0.5 + 0.5 * hk) + ')');
}

/* 两张紫色代码卡：第一行 for i in range(1000000):，第二行缩进 print(i) */
const CODE = ['for i in range(1000000):', '    print(i)'];
const codeEls = CODE.map((s, i) => regTextBox(mk('wcode', '<div class="code' + (i ? ' b' : '') + '"><span>' + s.replace(/ /g, '&nbsp;') + '</span></div>')));
function codePose(t) {
  const H = { x: HOOK_X + 540, sc: 1 }, Lp = { x: L.codeX, sc: 1 };
  if (t >= S(6).start && t < S(13).start) return null;
  if (t < S(6).start) {                                   // 钩子：整摞卡吸成两行
    if (t < T.codeIn) return null;
    return { x: H.x, sc: 0.3 + 0.7 * eback((t - T.codeIn) / 0.4), op: c01((t - T.codeIn) / 0.15) };
  }
  if (t >= S(13).start && t < S(14).start) {              // 镜 13：折成两行
    if (t < T.fold1 - 0.1) return null;
    return { x: Lp.x, sc: 0.3 + 0.7 * eback((t - (T.fold1 - 0.1)) / 0.4), op: c01((t - (T.fold1 - 0.1)) / 0.15) };
  }
  if (t >= S(17).start && t < S(18).start) {              // 镜 17：和环路、计数器并排（缩小到 0.6，三样互不遮挡）
    if (t < T.recapOn) return null;
    return { x: LOOP_X + 560, sc: 0.6 * (0.3 + 0.7 * eback((t - T.recapOn) / 0.4)), op: c01((t - T.recapOn) / 0.15), y: 600 };
  }
  if (t >= S(14).start && t < S(17).start) return null;
  return null;
}
function renderCode(t, c) {
  const p = codePose(t);
  codeEls.forEach((el, i) => {
    if (!p || p.op <= 0.02 || !showIn(el, p.x, 325 * p.sc, c)) { hideBox(el); return; }
    showBox(el);
    el.style.opacity = f3(p.op);
    const y = (p.y || 610) + (i ? 66 : -66) * p.sc;
    el.style.transform = 'translate(' + f1(p.x - 320 * p.sc) + 'px,' + f1(y - 56 * p.sc) + 'px) scale(' + f3(p.sc) + ')';
  });
}
