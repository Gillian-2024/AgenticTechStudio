/* 06-lab — 讲解层：门牌本体、0–255 刻度、32 格长条 / IPv6 长门牌、计数器、字卡、特写信封与虚线。 */
const plateEl = mk('wplate', plateSvg('plate'));
const cardEl = mk('wlab', '<div id="card"><b>IP 地址</b><i>IP address</i></div>');
const counterEl = mk('wlab', '<div id="counter"></div>');
const lab4El = mk('wlab', '<div class="lab" id="lab4">IPv4 · 32 位</div>');
const labBarEl = mk('wlab', '<div class="lab" id="labbar">IPv4 · 32 位</div>');
const lab6El = mk('wlab', '<div class="lab" id="lab6">IPv6 · 128 位</div>');
const envEl = mk('wlab', K.envelope.svg('bigenv', { scale: 2.6 }));
const dashEl = mk('wlab', '<svg id="dash" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0"><path data-part="dl" fill="none" stroke="#3d7bd9" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 14"/></svg>');
/* 0–255 刻度：四段各一把尺，指针从 0 扫到 255 */
const RULER_W = 64;
const rulerEls = [0, 1, 2, 3].map((i) => mk('wlab', '<svg id="ruler' + i + '" width="' + RULER_W + '" height="46" viewBox="0 ' + (-46) + ' ' + RULER_W + ' 46" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<rect x="0" y="-42" width="' + RULER_W + '" height="42" rx="8" fill="#fffaf0" stroke="' + INK + '" stroke-width="3"/>' +
  '<path d="M8 -22 H' + (RULER_W - 8) + '" stroke="' + C.grayLine + '" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M8 -30 v10 M' + (RULER_W - 8) + ' -30 v10" stroke="' + INK + '" stroke-width="3"/>' +
  '<text x="8" y="-6" font-size="13" fill="' + INK + '" style="font-weight:900">0</text><text x="' + (RULER_W - 8) + '" y="-6" text-anchor="end" font-size="13" fill="' + INK + '" style="font-weight:900">255</text>' +
  '<path data-part="ptr" d="M0 0 l-7 -12 h14 Z" fill="' + C.yellow + '" stroke="' + INK + '" stroke-width="2.5"/></svg>'));
/* 长条 / 长门牌：格数、格宽、分组间距都可随 k 连续变化 */
const stripSvg = (id) => '<svg id="' + id + '" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<rect data-part="sf" rx="16" fill="' + C.blueSoft + '" stroke="' + C.blue + '" stroke-width="5"/>' +
  '<path data-part="sc0" fill="' + C.blue + '"/><path data-part="sc1" fill="#8fb4ea"/></svg>';
const stripEl = mk('wlab', stripSvg('strip')), strip2El = mk('wlab', stripSvg('strip2'));
const blockEls = [0, 1, 2, 3].map((i) => mk('wlab', '<svg id="blk' + i + '" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0"><path d="' +
  [0, 1, 2, 3, 4, 5, 6, 7].map((c) => 'M' + (-104 + c * 26) + ' -26h24v52h-24Z').join('') + '" fill="' + (i % 2 ? '#8fb4ea' : C.blue) + '"/></svg>'));

function stripPose(el, p) {
  const nG = p.nG, cpg = p.cpg, pitch = p.pitch, gap = p.gap, h = p.h || 52, cw = pitch - 2;
  const N = Math.round(nG * cpg); let d0 = '', d1 = '', w = 0;
  for (let i = 0; i < N; i++) { const g = Math.floor(i / cpg + 1e-6), x = i * pitch + g * gap, r = 'M' + x.toFixed(1) + ' ' + (-h / 2) + 'h' + cw.toFixed(1) + 'v' + h + 'h' + (-cw).toFixed(1) + 'Z'; if (g % 2) d1 += r; else d0 += r; w = Math.max(w, x + cw); }
  const q = (n) => K._.q(el, n);
  q('sc0').setAttribute('d', d0); q('sc1').setAttribute('d', d1);
  const f = q('sf'), pad = 12;
  f.setAttribute('x', -pad); f.setAttribute('y', -h / 2 - pad); f.setAttribute('width', w + 2 * pad); f.setAttribute('height', h + 2 * pad);
  f.setAttribute('opacity', (p.frame == null ? 1 : p.frame).toFixed(3));
  const op = p.opacity == null ? 1 : p.opacity;
  el.style.display = op > 0.01 ? '' : 'none';
  el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) scale(' + (p.scale || 1).toFixed(3) + ')';
  el.style.opacity = op.toFixed(3);
  el.__w = w;
}
/* k=0：32 格长条（4 组 × 8 格，格距 26）；k=1：128 格长门牌（8 组 × 16 格，格距 8） */
const stripParams = (k) => ({ nG: lerp(4, 8, k), cpg: lerp(8, 16, k), pitch: lerp(BAR_PITCH, 8, k), gap: lerp(0, 8, k) });
const FLIP_SEQ = ['192.168.1.23', '192.168.1.57', '192.168.1.08', '192.168.1.91', '192.168.1.44', '192.168.1.23'];
const flipText = (t) => FLIP_SEQ[Math.min(FLIP_SEQ.length - 1, Math.floor((t - T.flip0) / ((T.flip1 - T.flip0) / (FLIP_SEQ.length - 1))))];

/* 门牌：钉上 → 段弹起 → 翻动 → 翻面取下 → 门卫递新牌 → 挂上 → 出村变虚线 */
function renderPlate(t, c) {
  const cx = castleX(t);
  if (t < T.nail || (t >= S(10).start && t < S(11).start)) { platePose(plateEl, { opacity: 0 }); return; }   // 镜 10 特写计数器：门牌在画外
  let p = { x: cx, y: 1000, text: '192.168.1.23', state: 'normal', scale: 1 };
  if (t < T.takeOff) {
    p.scale = 0.55 + 0.45 * eback((t - T.nail) / 0.32);
    p.glow = win(t, T.nail, T.nail + 0.6, 0.2);
    p.glint = t >= T.glint && t < T.glint + 0.45 ? (t - T.glint) / 0.45 : 0;
    if ((t >= T.plateFocus && t < S(7).start) || (t >= T.plateFocus2 && t < T.takeOff)) p.state = 'focus';
    p.lift = T.segs.map((s) => 16 * bump(c01((t - s) / 0.42)));
    p.hot = T.segs.map((s) => (t >= s && t < s + 0.45 ? 1 : 0));
    if (t >= T.flip0 && t < T.flip1) p.text = flipText(t);
    if (t >= T.flipBack) { const k = c01((t - T.flipBack) / 0.36); p.flip = Math.cos(Math.PI * k); p.back = k > 0.5; }
  } else if (t < T.give0) {
    const k = eio((t - T.takeOff) / (T.takeEnd - T.takeOff));
    p = { x: lerp(cx, 385, k), y: lerp(1000, 1090, k) - 40 * Math.sin(Math.PI * k), scale: lerp(1, 0.42, k), rot: lerp(0, -14, k), back: true, text: '192.168.1.23', opacity: 1 - c01((t - T.takeEnd) / 0.22) };
  } else if (t < T.hang) {
    const k = eio((t - T.give0) / (T.give1 - T.give0));               // 门卫递出 → 飞到墙上（镜 16 内完成）
    p = { x: lerp(GUARD_X + 46, cx, k), y: lerp(1046, 1000, k) - 70 * Math.sin(Math.PI * k), scale: lerp(0.34, 1, k), text: '192.168.0.31', opacity: c01((t - T.give0) / 0.15), glow: 0.4 * bump(k) };
  } else {
    p.text = '192.168.0.31';
    p.glow = win(t, T.hang, T.hang + 0.7, 0.2);
    if (t < T.hang + 0.6) p.state = 'focus';
    p.dashed = t >= T.dashed && t < T.solid ? 1 : 0;
  }
  platePose(plateEl, p);
  if ((p.opacity == null ? 1 : p.opacity) > 0.01) showAt(plateEl, p.x, c, 240);
}

/* 讲解层其余元件 */
function renderLab(t, c) {
  const cx = castleX(t), vx = viewX(c);
  /* 字卡「IP 地址 IP address」：挂在门牌右上方 */
  const cw = win(t, T.cardIn, T.cardOut, 0.25);
  cardEl.style.display = cw > 0.01 ? '' : 'none';
  if (cw > 0.01) { cardEl.style.opacity = cw.toFixed(3); cardEl.style.transform = 'translate(' + (cx + 12).toFixed(1) + 'px,868px) scale(' + (0.7 + 0.3 * eback((t - T.cardIn) / 0.35)).toFixed(3) + ')'; }
  /* 0–255 刻度（镜 8） */
  const ro = win(t, T.rulerIn, S(9).start + 0.1, 0.25), pk = c01((t - T.ptr0) / (T.ptr1 - T.ptr0));
  rulerEls.forEach((el, i) => {
    const o = ro * c01((t - T.rulerIn - i * 0.06) / 0.2);
    el.style.display = o > 0.01 ? '' : 'none';
    if (o <= 0.01) return;
    const x = cx - 134 + i * 68;
    el.style.opacity = o.toFixed(3);
    el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (1046 + 16 * (1 - o)).toFixed(1) + 'px)';
    K._.q(el, 'ptr').setAttribute('transform', 'translate(' + (8 + (RULER_W - 16) * pk).toFixed(1) + ',-20)');
  });
  /* 四个八格方块（镜 9）：从门牌四段的位置飞到长条 */
  const L = plateLayout('192.168.1.23', PL_FS), bOn = t >= T.blocks0 - 0.02 && t < T.blocks1 + 0.12;
  blockEls.forEach((el, i) => {
    const st = T.blocks0 + i * 0.07, k = eio((t - st - 0.1) / (T.blocks1 - st - 0.1)), o = c01((t - st) / 0.14) * (1 - c01((t - T.blocks1) / 0.12));
    el.style.display = bOn && o > 0.01 ? '' : 'none';
    if (!bOn || o <= 0.01) return;
    const sx = cx + L.pos[i] + L.ws[i] / 2, ex = BAR_X + 104 + i * 208;
    el.style.opacity = o.toFixed(3);
    el.style.transform = 'translate(' + lerp(sx, ex, k).toFixed(1) + 'px,' + (lerp(1000, 600, k) - 60 * Math.sin(Math.PI * k)).toFixed(1) + 'px) scale(' + lerp(0.3, 1, k).toFixed(3) + ')';
  });
  /* 长条（镜 9–11）→ 抽长成长门牌（镜 12 起） */
  const sk = c01((t - T.stretch0) / (T.stretch1 - T.stretch0)), so = t >= T.blocks1 ? c01((t - T.blocks1) / 0.12) : 0;
  stripPose(stripEl, Object.assign({ x: BAR_X, y: 600, frame: c01((t - T.blocks1 - 0.05) / 0.3), opacity: t >= T.blocks1 && t < S(15).start ? so : 0 }, stripParams(sk)));
  /* 镜 13：旁边的小牌（IPv4 · 32 位） */
  const s2 = win(t, T.lab4, S(15).start, 0.22);
  stripPose(strip2El, { x: 60, y: 770, nG: 4, cpg: 8, pitch: 11, gap: 6, h: 40, scale: 0.8 + 0.2 * eback((t - T.lab4) / 0.35), opacity: s2 });
  const lab6 = win(t, T.lab6, S(15).start, 0.22), lab4 = win(t, T.lab4 + 0.1, S(15).start, 0.22), lb = win(t, T.barLabel, T.stretch1, 0.22) * (t >= S(10).start && t < S(11).start ? 0 : 1);
  labBarEl.style.display = lb > 0.01 ? '' : 'none';
  if (lb > 0.01) { labBarEl.style.opacity = lb.toFixed(3); labBarEl.style.transform = 'translate(' + BAR_X + 'px,' + (656 + 14 * (1 - lb)).toFixed(1) + 'px)'; }
  lab6El.style.display = lab6 > 0.01 ? '' : 'none'; lab4El.style.display = lab4 > 0.01 ? '' : 'none';
  if (lab6 > 0.01) { lab6El.style.opacity = lab6.toFixed(3); lab6El.style.transform = 'translate(60px,' + (656 + 14 * (1 - lab6)).toFixed(1) + 'px)'; }
  if (lab4 > 0.01) { lab4El.style.opacity = lab4.toFixed(3); lab4El.style.transform = 'translate(470px,' + (748 + 14 * (1 - lab4)).toFixed(1) + 'px)'; }
  /* 计数器（镜 10–11）：从 0 滚到 4,294,967,296 */
  const co = win(t, T.count0 - 0.15, S(12).start - 0.1, 0.2);
  counterEl.style.display = co > 0.01 ? '' : 'none';
  if (co > 0.01) {
    const k = c01((t - T.count0) / (T.count1 - T.count0)), v = Math.round(4294967296 * (1 - Math.pow(1 - k, 2.4)));
    setT(counterEl, v.toLocaleString('en-US'));
    counterEl.style.opacity = co.toFixed(3);
    counterEl.style.transform = 'translate(-50%,' + (462 + 20 * (1 - co)).toFixed(1) + 'px) scale(' + (1 + 0.06 * bump(c01((t - T.count1) / 0.35))).toFixed(3) + ')';
  }
  /* 特写信封（镜 7）：贴上同号蓝签，虚线连到城堡门牌 */
  const eo2 = win(t, T.envIn, T.envOut, 0.25);
  envEl.style.display = eo2 > 0.01 ? '' : 'none';
  if (eo2 > 0.01) {
    const ex = 330, ey = 820;
    K.envelope.pose(envEl, { x: ex, y: ey + 30 * (1 - eo2), scale: 1, opacity: eo2, tag: t >= T.tagStick ? '192.168.1.23' : '', flap: 0, letter: 'none' });
    const dk = c01((t - T.dash) / 0.45), d = K._.q(dashEl, 'dl');
    const x1 = ex + 20, y1 = ey - 96, x2 = cx, y2 = 1000;
    d.setAttribute('d', 'M' + x1 + ' ' + y1 + ' L' + lerp(x1, x2, dk).toFixed(1) + ' ' + lerp(y1, y2, dk).toFixed(1));
    dashEl.style.display = dk > 0.01 && t < T.envOut + 0.2 ? '' : 'none';
    dashEl.style.opacity = Math.min(1, eo2 + 0.2).toFixed(3);
  } else dashEl.style.display = 'none';
}
