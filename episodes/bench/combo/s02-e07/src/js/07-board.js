/* 07-board — 紫色代码板、终端、镜 18 的竖直刻度、镜头外的文字标签。全部屏幕空间或世界空间纯函数。 */
const esc = (s) => String(s).replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
const CODE_A = ['def fact(n):', '  if n == 1:', '    return 1', '  return n * fact(n - 1)'];
const CODE_B = ['def down(n):', '  return down(n - 1)', '', 'down(1)'];
const LN_A = [T.line1, T.line2, T.line3, T.line4];
const LN_B = [0, 0.14, 0.28, 0.42].map((d) => T.redAll + d);
const TYPE_D = 0.32;

/* 代码板 / 终端的屏幕位置：镜 13–15 在工作台上方，镜 17–18 居中在红场里 */
function boardPos(t) {
  const k = eio((t - T.redAll) / 0.5);
  return { bx: lerp(390, 290, k), by: lerp(210, 400, k), tx: lerp(290, 240, k), ty: lerp(660, 860, k) };
}
function codeHTML(t) {
  const B = t >= T.redAll, lines = B ? CODE_B : CODE_A, times = B ? LN_B : LN_A;
  const hi = B ? 'down(n - 1)' : 'fact(n - 1)', hiOn = B || t >= T.flashLn;
  return lines.map((s, i) => {
    const k = c01((t - times[i]) / TYPE_D);
    if (k <= 0) return '';
    const n = Math.ceil(s.length * k), at = s.indexOf(hi);
    if (hiOn && at >= 0 && n >= at + hi.length) return esc(s.slice(0, at)) + '<b>' + hi + '</b>' + esc(s.slice(at + hi.length));
    return esc(s.slice(0, n));
  }).join('\n');
}
function eqHTML(t) {
  const parts = ['5', '4', '3', '2', '1'];
  let s = parts.map((p, i) => (t >= T.muls[i] - 0.06 ? '<b>' + p + '</b>' : p)).join(' × ');
  if (t >= T.out120 - 0.06) s += ' = <b>120</b>';
  return s;
}
const ERR1 = 'RecursionError:', ERR2 = 'maximum recursion depth exceeded';
function termHTML(t) {
  if (t >= T.redAll) {
    if (t < T.errT) return '';
    /* 报错逐字打出来，末尾跟一个闪烁光标 —— 镜 17 整段不能静止 */
    const k = (t - T.errT) / 0.85;
    const n1 = Math.ceil(ERR1.length * c01(k * 2)), n2 = Math.ceil(ERR2.length * c01(k * 2 - 1));
    let s = '<s>' + ERR1.slice(0, n1) + '</s>';
    if (n2 > 0) s += '\n<s>' + ERR2.slice(0, n2) + '</s>';
    return s + (Math.floor((t - T.errT) / 0.3) % 2 ? '' : '<i class="cur"></i>');
  }
  let s = '';
  if (t >= T.printT) s += '&gt;&gt;&gt; print(fact(5))';
  if (t >= T.out120) s += (s ? '\n' : '') + '<b>120</b>';
  return s;
}

function renderBoard(t) {
  /* 代码板只在镜 13–15（跑代码）和镜 17–18（报错）出现；镜 16 回到套娃时收掉 */
  const on = (t >= T.board0 && t < S(16).start - 0.1) || (t >= T.redAll && t < S(19).start - 0.15);
  const p = boardPos(t), fade = 1 - c01((t - (S(19).start - 0.45)) / 0.3);
  const gone = c01((t - S(18).start) / 0.4);   // 镜 18 只留刻度，代码板和终端先收掉
  const b = $('board'), tm = $('term');
  show(b, on); show(tm, on);
  if (!on) return;
  /* 镜 17：报错那一下整块震一下，之后留一点余震，红场里不会整段静止 */
  const sh = t >= T.errT ? 10 * Math.exp(-(t - T.errT) * 2.4) + 1.8 : 0;
  const jx = sh * Math.sin(t * 46), jy = sh * Math.cos(t * 38);
  b.style.transform = 'translate(' + f1(p.bx + jx) + 'px,' + f1(p.by + jy) + 'px)'; b.style.opacity = f3(fade * (1 - gone)); b.style.visibility = gone >= 1 ? 'hidden' : '';
  tm.style.transform = 'translate(' + f1(p.tx - jx) + 'px,' + f1(p.ty + jy) + 'px)'; tm.style.opacity = f3(fade * (1 - gone)); tm.style.visibility = gone >= 1 ? 'hidden' : '';
  const ch = codeHTML(t).replace(/\n+$/, ''); setH($('code'), ch); $('code').hidden = !ch;
  const eq = $('eq'), eqOn = t >= T.muls[0] - 0.2 && t < T.redAll;
  eq.hidden = !eqOn; if (eqOn) setH(eq, eqHTML(t));
  setH($('tl'), termHTML(t));
  $('tl').style.fontSize = t >= T.redAll ? '28px' : '34px';   // 报错那行字多，缩到 28px 才不出文字安全框
  /* 镜 15：比特戳一下代码板，120 绿光跳一下 */
  const pk = (t - T.poke) / 0.4;
  if (pk > 0 && pk < 1) { const s = 1 + 0.06 * Math.sin(Math.PI * pk); b.style.transform += ' scale(' + f3(s) + ')'; b.style.transformOrigin = '250px 220px'; }
  else b.style.transformOrigin = '0 0';
}

/* 镜 18：红场里的竖直刻度，从 0 涨到 1000 停住，旁边白字「可调」 */
function renderScale(t) {
  const on = t >= S(18).start + 0.05 && t < S(19).start - 0.1;
  const sc = $('scale'); show(sc, on); if (!on) return;
  const k = eio((t - T.scale0) / Math.max(0.2, T.scale1 - T.scale0));
  const settle = (t - T.scale1) / 0.35, e = settle > 0 && settle < 1 ? Math.sin(Math.PI * settle) * 0.012 : 0;
  const kk = Math.min(1, k + e), H = 760;
  sc.style.transform = 'translate(540px,520px)';
  const fill = sc.querySelector('b'), tick = sc.querySelector('u');
  fill.hidden = kk < 0.01; tick.hidden = kk < 0.01;
  fill.style.top = f1(H * (1 - kk)) + 'px'; fill.style.height = f1(Math.max(2, H * kk)) + 'px';
  tick.style.top = f1(H * (1 - kk) - 4) + 'px';
  const v = Math.round(1000 * kk);
  const e1 = $('scl1'); setT(e1, String(v)); e1.style.top = f1(H * (1 - kk) - 34) + 'px'; e1.hidden = kk < 0.12;
  const e0 = $('scl0'); e0.style.top = (H - 34) + 'px';
  const e2 = $('scl2'); e2.hidden = t < T.tun; e2.style.top = f1(H * (1 - kk) + 30) + 'px';
}

/* 文字标签：终止条件（镜 10）、下集（镜 20） */
function renderLabels(t, c) {
  const lab = $('lab'), w = win(t, T.labBase, T.ans1 - 0.05, 0.3);
  show(lab, w > 0.004);
  if (!lab.hidden) { setT(lab, '终止条件');
    lab.style.opacity = f3(w);
    lab.style.transform = 'translate(' + f1(P.x - 140) + 'px,' + f1(P.y - DH[4] - 116 - 24 * eo((t - T.labBase) / 0.4)) + 'px)'; }
  const nt = $('note'), nw = win(t, T.askT, TOTAL + 1, 0.3);
  show(nt, nw > 0.004);
  if (!nt.hidden) { setT(nt, '下集'); nt.style.opacity = f3(nw); nt.style.transform = 'translate(96px,236px)'; }
}
