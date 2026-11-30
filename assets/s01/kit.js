/* S01Kit — 第一季（计算机网络）共用角色素材包。纯浏览器 JS，无依赖（老鼠部分需先加载 assets/characters/mouse-rig.js）。
 * API 风格同 MouseRig：每个元件 K.<name>.svg(id, opts) 出标记，K.<name>.pose(el, p) 按姿态摆放；全部是输入的纯函数，
 * 不读 Date.now / Math.random，帧间无状态，可按时间任意 seek。
 * 坐标：每个元件的原点 = 落地点（底边中点），y 负向上；1 单位 = scale 1 时的 1px。pose 里 x,y 是父容器像素坐标。
 * 通用 pose 键：x, y, scale(默认1), rot(度), opacity(默认1), state('normal'|'focus'|'gray'|'ok'|'bad')。
 * |scale|<0.02 或 opacity<0.01 时元件自动 display:none（避免细线残影 / NaN）。
 * 颜色：只用 K.C（outline 五色 + 样片 01 的墨色、纸色与暖中性色）。
 */
(function (G) {
  'use strict';
  const C = {
    ink: '#3b2a5e', paper: '#fffaf0', cream: '#fff4e4', sand: '#ecc58f', sandDark: '#d9a86c', warm: '#d6b896', warm2: '#d6c79c',
    sage: '#c3cfa9', lilac: '#c7bfd6', pink: '#f5b3c3',
    green: '#3f9a5f', greenSoft: '#d7f0d9', red: '#d9483a', redSoft: '#f8d4cf', yellow: '#f2b632', yellowSoft: '#fff1c7',
    blue: '#3d7bd9', blueSoft: '#dbe8fb', gray: '#9a94a6', graySoft: '#e4e0ea', grayLine: '#b9b3c4',
  };
  const STATE = { // 元件描边/底色随状态切换（颜色含义见 outline）
    normal: { line: C.ink, fill: null }, focus: { line: C.yellow, fill: C.yellowSoft }, gray: { line: C.gray, fill: C.graySoft },
    ok: { line: C.green, fill: C.greenSoft }, bad: { line: C.red, fill: C.redSoft },
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), c01 = (x) => clamp(x, 0, 1), lerp = (a, b, k) => a + (b - a) * k;
  const eio = (x) => { x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const eo = (x) => { x = c01(x); return 1 - Math.pow(1 - x, 3); };
  const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const f = (n, d) => num(n, 0).toFixed(d == null ? 2 : d);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  const FONT = 'font-family:inherit;font-weight:900';

  /* 根 svg：box=[minX,minY,w,h]（原点在内部），定位 + 缩放 + 自动隐藏 */
  function root(id, kind, box, s, inner) {
    const [x0, y0, w, h] = box;
    return '<svg id="' + id + '" data-kit="' + kind + '" data-scale="' + s + '" width="' + w * s + '" height="' + h * s + '" viewBox="' + box.join(' ') +
      '" style="overflow:visible;position:absolute;left:' + (x0 * s) + 'px;top:' + (y0 * s) + 'px;transform-origin:' + (-x0 * s) + 'px ' + (-y0 * s) + 'px">' + inner + '</svg>';
  }
  function place(el, p) {
    const s = num(p.scale, 1), o = num(p.opacity, 1);
    if (Math.abs(s) < 0.02 || o < 0.01) { el.style.display = 'none'; return false; }
    el.style.display = '';
    el.style.transform = 'translate(' + f(p.x, 1) + 'px,' + f(p.y, 1) + 'px) rotate(' + f(p.rot) + 'deg) scale(' + f(s, 3) + ')';
    el.style.opacity = o < 1 ? f(o, 3) : '';
    return true;
  }
  function q(el, n) { el.__kp = el.__kp || {}; if (!(n in el.__kp)) el.__kp[n] = el.querySelector('[data-part="' + n + '"]'); return el.__kp[n]; }
  function attr(node, k, v) { if (node && node.getAttribute(k) !== String(v)) node.setAttribute(k, v); }
  function text(node, s) { if (node && node.textContent !== String(s)) node.textContent = String(s); }
  function show(node, on) { if (node) attr(node, 'opacity', on ? 1 : 0); }
  function lines(node, arr, lh) { // 多行文字写进 <text>，每行一个 tspan
    if (!node) return; const key = JSON.stringify(arr); if (node.__k === key) return; node.__k = key;
    node.innerHTML = arr.map((l, i) => '<tspan x="0" dy="' + (i ? lh : 0) + '">' + esc(l) + '</tspan>').join('');
  }
  function compose(base) { // 数值相加；字符串/数组/布尔：后者非空覆盖；scale/opacity 相乘
    const out = Object.assign({}, base || {});
    for (let i = 1; i < arguments.length; i++) {
      const d = arguments[i]; if (!d) continue;
      for (const k in d) {
        const v = d[k];
        if (k === 'scale' || k === 'opacity') out[k] = num(out[k], 1) * v;
        else if (typeof v === 'number') out[k] = num(out[k], 0) + v;
        else if (v !== '' && v != null) out[k] = v;
      }
    }
    return out;
  }
  function local(t, t0, d) { return t < t0 || t > t0 + d ? null : (t - t0) / d; }
  // 通用待机：呼吸 + 眨眼 + 轻微看向，按 seed 错开
  function idle(t, seed) {
    const s = seed || 0, ph = hash(s) * 6.283, per = 2.8 + hash(s + 3) * 1.4, off = hash(s + 5) * per, b = ((t + off) % per + per) % per;
    return { breath: Math.sin(t * (2.0 + hash(s + 1) * 0.5) + ph), look: 0.15 * Math.sin(t * 0.8 + s * 1.7), blink: b < 0.12 ? bump(b / 0.12) : 0 };
  }
  // 出场 / 退场：scale 弹出（带过冲），u∈[0,1]
  function popIn(u) { u = c01(u); const c = 1.7, e = 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); return { scale: u <= 0 ? 0 : e }; }
  function popOut(u) { return { scale: 1 - eio(u) }; }

  /* 眼睛组（各动物共用）：open/closed/happy/wide + blink */
  function eyesMarkup(dx, cy, r, k) {
    return '<g data-part="eyes">' +
      '<g data-eye="open"><circle cx="' + -dx + '" cy="' + cy + '" r="' + r + '" fill="' + k + '"/><circle cx="' + dx + '" cy="' + cy + '" r="' + r + '" fill="' + k + '"/>' +
      '<circle cx="' + (-dx + r * .35) + '" cy="' + (cy - r * .35) + '" r="' + r * .32 + '" fill="' + C.paper + '"/><circle cx="' + (dx + r * .35) + '" cy="' + (cy - r * .35) + '" r="' + r * .32 + '" fill="' + C.paper + '"/></g>' +
      '<g data-eye="wide"><circle cx="' + -dx + '" cy="' + cy + '" r="' + r * 1.4 + '" fill="' + C.paper + '" stroke="' + k + '" stroke-width="3"/><circle cx="' + dx + '" cy="' + cy + '" r="' + r * 1.4 + '" fill="' + C.paper + '" stroke="' + k + '" stroke-width="3"/>' +
      '<circle cx="' + -dx + '" cy="' + cy + '" r="' + r * .62 + '" fill="' + k + '"/><circle cx="' + dx + '" cy="' + cy + '" r="' + r * .62 + '" fill="' + k + '"/></g>' +
      '<g data-eye="happy"><path d="M' + (-dx - r * 1.2) + ' ' + (cy + 2) + ' q' + r * 1.2 + ' ' + -r * 1.5 + ' ' + r * 2.4 + ' 0 M' + (dx - r * 1.2) + ' ' + (cy + 2) + ' q' + r * 1.2 + ' ' + -r * 1.5 + ' ' + r * 2.4 + ' 0" stroke="' + k + '" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>' +
      '<g data-eye="closed"><path d="M' + (-dx - r * 1.1) + ' ' + cy + ' h' + r * 2.2 + ' M' + (dx - r * 1.1) + ' ' + cy + ' h' + r * 2.2 + '" stroke="' + k + '" stroke-width="4.5" stroke-linecap="round"/></g></g>';
  }
  function poseEyes(el, p, cy) {
    const box = q(el, 'eyes'); if (!box) return;
    el.__eyes = el.__eyes || Array.from(box.querySelectorAll('[data-eye]'));
    const e = ['open', 'wide', 'happy', 'closed'].indexOf(p.eyes) >= 0 ? p.eyes : 'open';
    el.__eyes.forEach((g) => show(g, g.getAttribute('data-eye') === e));
    const sy = e === 'happy' || e === 'closed' ? 1 : Math.max(0.08, 1 - c01(num(p.blink, 0)));
    attr(box, 'transform', 'translate(' + f(num(p.look, 0) * 5, 1) + ',' + cy + ') scale(1,' + f(sy, 3) + ') translate(0,' + -cy + ')');
  }

  const K = { C, STATE, compose, local, idle, popIn, popOut, hash, ease: { eio, eo, bump, lerp, clamp, c01 },
    _: { root, place, q, attr, text, show, lines, esc, f, num, eyesMarkup, poseEyes, FONT } };
  G.S01Kit = K;
})(typeof window !== 'undefined' ? window : this);

/* ================= 道具：盖章的信 / 门牌信封 / 锁 / 钥匙 ================= */
(function (K) {
  'use strict';
  const { C, STATE } = K, { root, place, q, attr, text, show, f, num, FONT } = K._, { c01, eio, clamp } = K.ease;

  // 印章：tcp = 乌龟章（龟壳六边形），udp = 兔子章（长耳）。墨色单色，像真印泥。
  function stampMarkup(cx, cy, r) {
    const k = C.ink;
    return '<g data-part="stamp" transform="translate(' + cx + ',' + cy + ') rotate(-10)">' +
      '<g data-stamp="tcp"><circle r="' + r + '" fill="none" stroke="' + k + '" stroke-width="3"/>' +
      '<ellipse cx="0" cy="2" rx="' + r * .58 + '" ry="' + r * .44 + '" fill="' + k + '"/><circle cx="' + r * .66 + '" cy="' + -r * .05 + '" r="' + r * .17 + '" fill="' + k + '"/>' +
      '<path d="M' + -r * .3 + ' ' + -r * .05 + ' h' + r * .6 + ' M0 ' + -r * .3 + ' v' + r * .62 + '" stroke="' + C.paper + '" stroke-width="2"/>' +
      '<path d="M' + -r * .42 + ' ' + r * .4 + ' v' + r * .2 + ' M' + r * .38 + ' ' + r * .4 + ' v' + r * .2 + '" stroke="' + k + '" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g data-stamp="udp"><circle r="' + r + '" fill="none" stroke="' + k + '" stroke-width="3"/>' +
      '<ellipse cx="0" cy="' + r * .25 + '" rx="' + r * .36 + '" ry="' + r * .3 + '" fill="' + k + '"/>' +
      '<ellipse cx="' + -r * .16 + '" cy="' + -r * .3 + '" rx="' + r * .1 + '" ry="' + r * .36 + '" fill="' + k + '" transform="rotate(-12 ' + -r * .16 + ' ' + -r * .3 + ')"/>' +
      '<ellipse cx="' + r * .16 + '" cy="' + -r * .3 + '" rx="' + r * .1 + '" ry="' + r * .36 + '" fill="' + k + '" transform="rotate(12 ' + r * .16 + ' ' + -r * .3 + ')"/></g></g>';
  }
  function poseStamp(node, kind) {
    if (!node) return; node.__s = node.__s || Array.from(node.querySelectorAll('[data-stamp]'));
    node.__s.forEach((g) => show(g, g.getAttribute('data-stamp') === kind));
  }
  // 信纸：96×70，原点底边中点
  function letterMarkup() {
    return '<rect data-part="letterRect" x="-48" y="-70" width="96" height="70" rx="6" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>' +
      '<path d="M-36 -50 h40 M-36 -38 h50 M-36 -26 h34" stroke="' + C.grayLine + '" stroke-width="4" stroke-linecap="round"/>' +
      stampMarkup(28, -48, 15) +
      '<text data-part="letterText" x="-36" y="-8" font-size="15" fill="' + C.ink + '" style="' + FONT + '"></text>';
  }
  function poseLetter(el, p) {
    poseStamp(q(el, 'stamp'), p.stamp || '');
    text(q(el, 'letterText'), p.text == null ? '' : p.text);
    const st = STATE[p.state] || STATE.normal; attr(q(el, 'letterRect'), 'stroke', st.line);
  }

  // 锁：40×32 锁身，原点锁身底边中点；open 0 合 … 1 开
  function lockMarkup() {
    return '<g data-part="shackle"><path d="M-12 -30 v-12 a12 12 0 0 1 24 0 v12" fill="none" stroke="' + C.ink + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path data-part="shackleIn" d="M-12 -30 v-12 a12 12 0 0 1 24 0 v12" fill="none" stroke="' + C.gray + '" stroke-width="2.5" stroke-linecap="round"/></g>' +
      '<rect data-part="lockBody" x="-21" y="-33" width="42" height="33" rx="7" fill="' + C.sand + '" stroke="' + C.ink + '" stroke-width="4"/>' +
      '<circle cx="0" cy="-19" r="4.5" fill="' + C.ink + '"/><path d="M0 -17 v8" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>';
  }
  function poseLock(el, p, pre) {
    const o = c01(num(p.open, 0)), st = STATE[p.state] || STATE.normal;
    attr(q(el, pre + 'shackle') || q(el, 'shackle'), 'transform', 'translate(0,' + f(-11 * o, 1) + ') rotate(' + f(18 * o) + ' 12 -30)');
    attr(q(el, 'lockBody'), 'stroke', st.line);
    if (p.state === 'ok' || p.state === 'bad' || p.state === 'focus') attr(q(el, 'lockBody'), 'fill', st.fill); else attr(q(el, 'lockBody'), 'fill', C.sand);
  }

  // 门牌信封：120×80，原点底边中点。parts: back / letter / pocket / tag / flapDown / flapUp / lock
  function envMarkup() {
    const k = C.ink;
    return '<g data-part="flapUp"><path d="M-60 -80 L0 -128 L60 -80 Z" fill="' + C.cream + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/></g>' +
      '<rect x="-60" y="-80" width="120" height="80" rx="6" fill="' + C.cream + '" stroke="' + k + '" stroke-width="4"/>' +
      '<g data-part="letter" transform="translate(0,-6)"><g transform="scale(.94)">' + letterMarkup() + '</g></g>' +
      '<g data-part="pocket"><path data-part="pocketPath" d="M-60 -78 L0 -40 L60 -78 L60 -6 Q60 0 54 0 L-54 0 Q-60 0 -60 -6 Z" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect data-part="tag" x="-48" y="-34" width="96" height="28" rx="6" fill="' + C.blueSoft + '" stroke="' + C.blue + '" stroke-width="3.5"/>' +
      '<text data-part="tagText" x="0" y="-13" text-anchor="middle" font-size="18" fill="' + C.blue + '" style="' + FONT + ';font-variant-numeric:tabular-nums"></text></g>' +
      '<g data-part="flapDown"><path d="M-58 -79 L0 -42 L58 -79 Z" fill="' + C.cream + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/></g>' +
      '<g data-part="envLock" transform="translate(0,-38) scale(.62)">' + lockMarkup() + '</g>';
  }
  // p: tag(string), letter('tcp'|'udp'|'none'|''=空), letterText, letterOut 0..1, flap 0 合 … 1 开, lock('none'|'closed'|'open' 或 0..1), envState
  function poseEnv(el, p) {
    const tag = p.tag == null ? '' : String(p.tag), tt = q(el, 'tagText');
    text(tt, tag); attr(tt, 'font-size', f(Math.min(19, 150 / Math.max(1, tag.length)), 1));
    show(q(el, 'tag'), tag !== ''); show(tt, tag !== '');
    const lt = p.letter && p.letter !== 'none' ? p.letter : '', L = q(el, 'letter');
    show(L, !!lt);
    if (lt) { poseStamp(L.querySelector('[data-part="stamp"]'), lt); text(L.querySelector('[data-part="letterText"]'), p.letterText || ''); }
    const out = c01(num(p.letterOut, 0)), fl = c01(Math.max(num(p.flap, 0), out > 0 ? 1 : 0));
    attr(L, 'transform', 'translate(0,' + f(-6 - 66 * eio(out), 1) + ')');
    // 翻盖：前半程盖子向上压扁（前层），后半程从背后长出（后层）
    const fd = q(el, 'flapDown'), fu = q(el, 'flapUp');
    show(fd, fl < 0.5); show(fu, fl >= 0.5);
    attr(fd, 'transform', 'translate(0,-79) scale(1,' + f(Math.max(0.02, 1 - 2 * fl), 3) + ') translate(0,79)');
    attr(fu, 'transform', 'translate(0,-80) scale(1,' + f(Math.max(0.02, 2 * fl - 1), 3) + ') translate(0,80)');
    const lk = p.lock, lockOn = lk === 'closed' || lk === 'open' || typeof lk === 'number';
    const lg = q(el, 'envLock'); show(lg, lockOn);
    if (lockOn) poseLock(el, { open: lk === 'open' ? 1 : lk === 'closed' ? 0 : lk, state: p.lockState });
    const st = STATE[p.envState] || STATE.normal; attr(q(el, 'pocketPath'), 'stroke', st.line);
  }

  K.letter = {
    svg: (id, o) => root(id, 'letter', [-60, -90, 120, 100], (o && o.scale) || 1, letterMarkup()),
    pose(el, p) { p = p || {}; if (!place(el, p)) return; poseLetter(el, p); },
  };
  K.envelope = {
    svg: (id, o) => root(id, 'envelope', [-70, -140, 140, 150], (o && o.scale) || 1, envMarkup()),
    pose(el, p) { p = p || {}; if (!place(el, p)) return; poseEnv(el, p); },
  };
  K.lock = {
    svg: (id, o) => root(id, 'lock', [-30, -64, 60, 70], (o && o.scale) || 1, lockMarkup()),
    pose(el, p) { p = p || {}; if (!place(el, p)) return; poseLock(el, p, ''); },
    // 开合动作：u∈[0,1]，带一下回弹
    snap: (u, toOpen) => { const e = eio(c01(u / 0.7)) + 0.12 * K.ease.bump(c01((u - 0.7) / 0.3)); return { open: toOpen ? e : 1 - e }; },
  };
  // 钥匙：kind 'round'（圆柄）/ 'square'（方柄），两把形状不同；原点在柄中心
  K.key = {
    svg(id, o) {
      o = o || {}; const k = C.ink, sq = o.kind === 'square';
      const bow = sq ? '<rect data-part="bow" x="-18" y="-18" width="36" height="36" rx="7" fill="' + C.sand + '" stroke="' + k + '" stroke-width="4"/>'
        : '<circle data-part="bow" r="19" fill="' + C.sand + '" stroke="' + k + '" stroke-width="4"/>';
      const teeth = sq ? 'M60 0 v12 h8 v-6 h8 v10 h8 v-16' : 'M62 0 v14 h8 v-8 h10 v12 h6 v-18';
      return root(id, 'key', [-26, -26, 126, 52], o.scale || 1,
        '<path d="M16 -5 h76 v10 h-76 Z" fill="' + C.sand + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="' + teeth + '" fill="' + C.sand + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' + bow +
        '<circle r="6" fill="' + C.paper + '" stroke="' + k + '" stroke-width="3"/>');
    },
    pose(el, p) { p = p || {}; if (!place(el, p)) return; const st = K.STATE[p.state] || K.STATE.normal; attr(q(el, 'bow'), 'stroke', st.line); },
  };
  K._.envMarkup = envMarkup; K._.poseEnv = poseEnv; K._.lockMarkup = lockMarkup; K._.poseLock = poseLock; K._.stampMarkup = stampMarkup; K._.poseStamp = poseStamp;
})(window.S01Kit);

/* ================= 比特（小老鼠 + 门牌信封挎包） ================= */
(function (K) {
  'use strict';
  const { q, attr, show, f, num } = K._;
  // svg(id, opts)：MouseRig.svg 的全部 opts + envelope(默认 true)。默认不举牌（sign:false），需要举牌时传 sign:true。
  // pose(el, p)：MouseRig 全部 pose 键 + 信封键 tag / letter / letterText / letterOut / flap / lock / lockState / envState / envShow(0..1)。
  // 组合用 K.compose（不要用 MouseRig.compose，它会把字符串键当数字相加）。
  K.bit = {
    svg(id, o) {
      o = Object.assign({ sign: false, envelope: true, scale: 1 }, o || {});
      let s = MouseRig.svg(id, o);
      if (o.envelope) {
        const sat = '<g data-part="satchel"><path d="M-40 -112 Q10 -96 52 -76" stroke="' + K.C.warm + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
          '<g data-part="satEnv" transform="translate(48,-22) scale(.7) rotate(-6)">' + K._.envMarkup() + '</g></g>';
        s = s.replace('<circle data-part="hand"', sat + '<circle data-part="hand"');
      }
      return s.replace('data-rig="mouse"', 'data-rig="mouse" data-kit="bit"');
    },
    pose(el, p) {
      p = p || {};
      const s = num(p.scale, 1);
      if (Math.abs(s) < 0.02 || num(p.opacity, 1) < 0.01) { el.style.display = 'none'; return; }
      el.style.display = '';
      MouseRig.pose(el, p);
      if (s !== 1) el.style.transform += ' scale(' + f(s, 3) + ')';
      el.style.transformOrigin = f(160 * (Number(el.getAttribute('data-scale')) || 1), 1) + 'px ' + f(440 * (Number(el.getAttribute('data-scale')) || 1), 1) + 'px';
      el.style.opacity = num(p.opacity, 1) < 1 ? f(p.opacity, 3) : '';
      const sat = q(el, 'satchel'); if (!sat) return;
      const vis = num(p.envShow, 1); show(sat, vis > 0.01);
      if (vis <= 0.01) return;
      attr(q(el, 'satEnv'), 'transform', 'translate(48,-22) scale(' + f(0.7 * vis, 3) + ') rotate(-6)');
      K._.poseEnv(el, p);
    },
  };
})(window.S01Kit);

/* ================= 城堡 ================= */
(function (K) {
  'use strict';
  const { C, STATE } = K, { root, place, q, attr, text, show, f, num, esc, FONT } = K._;
  function crenel(x0, x1, y, h, fill, line) { // 城垛
    let d = '', w = (x1 - x0) / 7;
    for (let i = 0; i < 7; i += 2) d += '<rect x="' + (x0 + i * w) + '" y="' + (y - h) + '" width="' + w + '" height="' + (h + 4) + '" fill="' + fill + '" stroke="' + line + '" stroke-width="4"/>';
    return d;
  }
  // kind 'home'：小城堡，挂「你家」牌；kind 'site'：大城堡，塔顶挂旗，旗上文字可设（默认「网站」）
  K.castle = {
    svg(id, o) {
      o = Object.assign({ kind: 'home', scale: 1 }, o || {});
      const k = C.ink, wall = C.warm2, roof = C.warm, big = o.kind === 'site';
      const W = big ? 300 : 170, H = big ? 210 : 120, tw = big ? 70 : 44, th = big ? 280 : 160;
      let s = '<g data-part="castleBody">';
      s += crenel(-W / 2 - tw + 6, -W / 2 + 6, -th, 16, wall, k) + crenel(W / 2 - 6, W / 2 + tw - 6, -th, 16, wall, k);
      s += '<rect data-part="tw1" x="' + (-W / 2 - tw + 6) + '" y="' + -th + '" width="' + tw + '" height="' + th + '" fill="' + wall + '" stroke="' + k + '" stroke-width="5"/>';
      s += '<rect data-part="tw2" x="' + (W / 2 - 6) + '" y="' + -th + '" width="' + tw + '" height="' + th + '" fill="' + wall + '" stroke="' + k + '" stroke-width="5"/>';
      s += crenel(-W / 2, W / 2, -H, 18, wall, k);
      s += '<rect data-part="wall" x="' + -W / 2 + '" y="' + -H + '" width="' + W + '" height="' + H + '" fill="' + wall + '" stroke="' + k + '" stroke-width="5"/>';
      if (big) { // 中央主塔 + 旗
        s += crenel(-55, 55, -300, 18, wall, k) + '<rect x="-55" y="-300" width="110" height="' + (300 - H) + '" fill="' + wall + '" stroke="' + k + '" stroke-width="5"/>';
        s += '<rect x="-14" y="-262" width="28" height="40" rx="14" fill="' + k + '" opacity=".75"/>';
        s += '<rect x="-3" y="-420" width="6" height="104" fill="' + k + '"/>';
        s += '<g data-part="flag" transform="translate(3,-416)"><path data-part="flagPath" d="M0 0 h150 l-14 26 l14 26 h-150 Z" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
          '<text data-part="flagText" x="68" y="36" text-anchor="middle" font-size="30" fill="' + C.blue + '" style="' + FONT + '"></text></g>';
      }
      s += '<rect x="' + (-W / 2 - tw / 2 + 6 - 7) + '" y="' + (-th + 30) + '" width="14" height="24" rx="7" fill="' + k + '" opacity=".7"/>';
      s += '<rect x="' + (W / 2 + tw / 2 - 6 - 7) + '" y="' + (-th + 30) + '" width="14" height="24" rx="7" fill="' + k + '" opacity=".7"/>';
      const gw = big ? 76 : 50, gh = big ? 100 : 66;
      s += '<path data-part="gate" d="M' + -gw / 2 + ' 0 v' + -(gh - gw / 2) + ' a' + gw / 2 + ' ' + gw / 2 + ' 0 0 1 ' + gw + ' 0 v' + (gh - gw / 2) + ' Z" fill="' + C.sandDark + '" stroke="' + k + '" stroke-width="5"/>';
      s += '</g>';
      if (!big) { // 「你家」牌：挂在墙上
        s += '<g data-part="plate" transform="translate(0,' + -(H - 22) + ')"><rect x="-46" y="-20" width="92" height="38" rx="8" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4"/>' +
          '<text data-part="plateText" x="0" y="10" text-anchor="middle" font-size="24" fill="' + k + '" style="' + FONT + '"></text></g>';
      }
      const top = big ? -440 : -th - 20, hw = W / 2 + tw;
      return root(id, 'castle', [-hw - 10, top, 2 * hw + 20, -top + 10], o.scale, s).replace('data-kit="castle"', 'data-kit="castle" data-kind="' + o.kind + '"');
    },
    // p: label（home 牌字，默认「你家」）/ flagText（site 旗字，默认「网站」）/ flagWave（相位，可传 t）/ state / gateOpen 0..1
    pose(el, p) {
      p = p || {}; if (!place(el, p)) return;
      const st = STATE[p.state] || STATE.normal, gray = p.state === 'gray';
      const body = q(el, 'castleBody');
      el.__lines = el.__lines || Array.from(body.querySelectorAll('[stroke]'));
      el.__lines.forEach((n) => attr(n, 'stroke', st.line));
      el.__fills = el.__fills || Array.from(body.querySelectorAll('rect[fill="' + C.warm2 + '"],rect[data-gray]'));
      el.__fills.forEach((n) => { n.setAttribute('data-gray', 1); attr(n, 'fill', gray ? C.graySoft : st.fill && p.state !== 'normal' ? st.fill : C.warm2); });
      if (el.getAttribute('data-kind') === 'site') {
        const ft = p.flagText == null ? '网站' : String(p.flagText); text(q(el, 'flagText'), ft);
        attr(q(el, 'flagText'), 'font-size', f(Math.min(30, 230 / Math.max(1, ft.replace(/[\u4e00-\u9fff]/g, 'xx').length)), 1));
        const w = Math.sin(num(p.flagWave, 0) * 3), w2 = Math.sin(num(p.flagWave, 0) * 3 + 1.3);
        attr(q(el, 'flagPath'), 'd', 'M0 0 q75 ' + f(8 * w, 1) + ' 150 0 l-14 26 l14 26 q-75 ' + f(8 * w2, 1) + ' -150 0 Z');
        attr(q(el, 'flagText'), 'fill', gray ? C.gray : C.blue);
      } else text(q(el, 'plateText'), p.label == null ? '你家' : p.label);
      const g = q(el, 'gate'); attr(g, 'fill', num(p.gateOpen, 0) > 0.5 ? C.ink : C.sandDark);
    },
  };
})(window.S01Kit);

/* ================= 门 + 门卫（路由器） ================= */
(function (K) {
  'use strict';
  const { C, STATE } = K, { root, place, q, attr, text, show, lines, f, num, FONT, eyesMarkup, poseEyes } = K._, { c01, eio, bump } = K.ease;
  // 布局（原点 = 门框底边中点）：门框 -70..70 高 220；门卫站门左侧 x=-130；路标牌在门右侧 x=+150 立杆
  K.gate = {
    svg(id, o) {
      o = Object.assign({ scale: 1, sign: true, guard: true }, o || {});
      const k = C.ink;
      let s = '';
      // 门框 + 门扇（门扇绕左轴转向：swing）
      s += '<path data-part="frame" d="M-78 0 v-170 a78 78 0 0 1 156 0 v170" fill="none" stroke="' + k + '" stroke-width="16" stroke-linejoin="round"/>';
      s += '<path data-part="frameIn" d="M-78 0 v-170 a78 78 0 0 1 156 0 v170" fill="none" stroke="' + C.warm + '" stroke-width="8"/>';
      s += '<path d="M-70 0 v-170 a70 70 0 0 1 140 0 v170 Z" fill="' + C.ink + '" opacity=".18"/>';
      s += '<g data-part="leaf"><path data-part="leafPath" d="M-66 0 v-170 a66 66 0 0 1 132 0 v170 Z" fill="' + C.sandDark + '" stroke="' + k + '" stroke-width="5"/>' +
        '<path d="M-22 -6 v-200 M22 -6 v-200" stroke="' + k + '" stroke-width="3" opacity=".35"/><circle cx="44" cy="-95" r="7" fill="' + k + '"/></g>';
      if (o.sign) { // 路标牌（路由表），多行
        s += '<g data-part="post" transform="translate(178,0)"><rect x="-6" y="-210" width="12" height="210" fill="' + C.warm + '" stroke="' + k + '" stroke-width="4"/>' +
          '<g data-part="board" transform="translate(0,-160)"><rect data-part="boardRect" x="-80" y="-60" width="160" height="120" rx="10" fill="' + C.paper + '" stroke="' + k + '" stroke-width="5"/>' +
          '<text data-part="boardText" x="0" y="0" text-anchor="middle" font-size="22" fill="' + k + '" style="' + FONT + '"></text></g></g>';
      }
      if (o.guard) { // 门卫：圆头盔小兵（暖灰），手里可举一张门牌签
        s += '<g data-part="guard" transform="translate(-150,0)"><g data-part="guardBody">' +
          '<ellipse cx="-16" cy="-6" rx="15" ry="8" fill="' + C.ink + '"/><ellipse cx="16" cy="-6" rx="15" ry="8" fill="' + C.ink + '"/>' +
          '<rect x="-34" y="-96" width="68" height="88" rx="24" fill="' + C.lilac + '" stroke="' + k + '" stroke-width="5"/>' +
          '<path d="M-34 -60 h68" stroke="' + C.warm + '" stroke-width="8"/>' +
          '<g data-part="guardHead" transform="translate(0,-128)"><circle r="36" fill="' + C.cream + '" stroke="' + k + '" stroke-width="5"/>' +
          '<path d="M-38 -6 a38 38 0 0 1 76 0 Z" fill="' + C.warm + '" stroke="' + k + '" stroke-width="5" stroke-linejoin="round"/><path d="M0 -44 v-12" stroke="' + k + '" stroke-width="6" stroke-linecap="round"/><circle cy="-60" r="7" fill="' + C.red + '" stroke="' + k + '" stroke-width="3"/>' +
          eyesMarkup(13, 8, 5, k) + '<path data-part="gMouth" d="M-7 22 q7 6 14 0" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>' +
          '<g data-part="gArm" transform="translate(30,-70)"><path d="M0 0 L26 -26" stroke="' + C.lilac + '" stroke-width="16" stroke-linecap="round"/><path d="M0 0 L26 -26" stroke="' + k + '" stroke-width="3" stroke-linecap="round" opacity=".4"/>' +
          '<g data-part="gTag" transform="translate(30,-40)"><rect x="-46" y="-16" width="92" height="30" rx="6" fill="' + C.blueSoft + '" stroke="' + C.blue + '" stroke-width="3.5"/>' +
          '<text data-part="gTagText" x="0" y="6" text-anchor="middle" font-size="17" fill="' + C.blue + '" style="' + FONT + ';font-variant-numeric:tabular-nums"></text></g>' +
          '<circle cx="26" cy="-26" r="9" fill="' + C.cream + '" stroke="' + k + '" stroke-width="4"/></g>' +
          '</g></g>';
      }
      return root(id, 'gate', [-210, -290, 480, 300], o.scale, s);
    },
    // p: swing(-1..1 门扇转向：负=朝左开，正=朝右开，0 关) / state（门框色：focus 黄 / gray 灰）
    //    signLines(数组，多行路标) / signHi(高亮第几行，-1 无) / guard 姿态：eyes, blink, look, bob(-1..1), armRaise(0..1),
    //    tagText（门卫举的门牌签文字；空串 = 不举）/ tagFlip(-1..1，换签时翻面，过 0 时换字) / tagState('normal'|'ok'|'bad')
    pose(el, p) {
      p = p || {}; if (!place(el, p)) return;
      const st = STATE[p.state] || STATE.normal;
      attr(q(el, 'frame'), 'stroke', st.line); attr(q(el, 'leafPath'), 'stroke', p.state === 'gray' ? C.gray : C.ink);
      attr(q(el, 'leafPath'), 'fill', p.state === 'gray' ? C.graySoft : C.sandDark);
      const sw = Math.max(-1, Math.min(1, num(p.swing, 0))), sx = Math.max(0.12, 1 - 0.7 * Math.abs(sw));
      attr(q(el, 'leaf'), 'transform', 'translate(' + f(sw < 0 ? -66 : 66) + ',0) scale(' + f(sw === 0 ? 1 : sx, 3) + ',1) skewY(' + f(-12 * sw) + ') translate(' + f(sw < 0 ? 66 : -66) + ',0)');
      const bt = q(el, 'boardText');
      if (bt) {
        const L = Array.isArray(p.signLines) ? p.signLines : (p.signLines ? String(p.signLines).split('\n') : []);
        const lh = L.length > 4 ? 22 : 28, fs = L.length > 4 ? 18 : 22;
        attr(bt, 'font-size', fs); attr(bt, 'y', f(-((L.length - 1) * lh) / 2 + fs * 0.35, 1));
        lines(bt, L, lh);
        const h = Math.max(120, L.length * lh + 34), longest = L.reduce((m, s) => Math.max(m, String(s).length), 0), w = Math.max(160, Math.min(300, longest * fs * 0.62 + 36));
        const r = q(el, 'boardRect'); attr(r, 'x', f(-w / 2, 1)); attr(r, 'width', f(w, 1)); attr(r, 'y', f(-h / 2, 1)); attr(r, 'height', f(h, 1));
        const hi = num(p.signHi, -1); Array.from(bt.childNodes).forEach((n, i) => attr(n, 'fill', i === hi ? C.blue : C.ink));
        attr(r, 'stroke', p.state === 'gray' ? C.gray : C.ink);
      }
      const g = q(el, 'guard');
      if (g) {
        const bob = num(p.bob, 0), b = num(p.breath, 0);
        attr(q(el, 'guardBody'), 'transform', 'translate(0,' + f(-4 * Math.max(0, bob), 1) + ') scale(' + f(1 + 0.015 * b, 3) + ',' + f(1 - 0.02 * b + 0.04 * Math.min(0, bob), 3) + ')');
        attr(q(el, 'guardHead'), 'transform', 'translate(' + f(num(p.look, 0) * 6, 1) + ',-128) rotate(' + f(num(p.headTilt, 0)) + ')');
        poseEyes(el, p, 8);
        const ar = c01(num(p.armRaise, 0)), tag = p.tagText == null ? '' : String(p.tagText);
        attr(q(el, 'gArm'), 'transform', 'translate(30,-70) rotate(' + f(60 - 60 * eio(ar)) + ')');
        const fl = num(p.tagFlip, 1), gt = q(el, 'gTag');
        show(gt, tag !== '' && ar > 0.05);
        attr(gt, 'transform', 'translate(30,-40) scale(' + f(Math.max(0.03, Math.abs(fl)), 3) + ',1)');
        text(q(el, 'gTagText'), tag);
        const ts = STATE[p.tagState] || null;
        gt.firstChild.setAttribute('stroke', ts && p.tagState !== 'normal' ? ts.line : C.blue);
      }
    },
    // 换贴门牌签（E03）：u∈[0,1]，前半举起旧签并翻面，过半换成新签翻回。返回 pose 片段（含 tagText）
    retag(u, oldTag, newTag) {
      u = c01(u); const ar = eio(c01(u / 0.25)), flip = Math.cos(Math.PI * c01((u - 0.3) / 0.4));
      return { armRaise: ar, tagFlip: flip, tagText: flip >= 0 && u < 0.5 ? oldTag : newTag, bob: 0.6 * bump(c01((u - 0.72) / 0.28)), eyes: u > 0.75 ? 'happy' : '' };
    },
    // 门扇转向：u∈[0,1] 从 from 转到 to（-1/0/1），末尾小回弹
    swingTo(u, from, to) { u = c01(u); return { swing: from + (to - from) * eio(u / 0.8) + (to - from) * 0.08 * bump(c01((u - 0.8) / 0.2)) }; },
  };
})(window.S01Kit);

/* ================= 猫头鹰（DNS 查号员），三只同尺寸 ================= */
(function (K) {
  'use strict';
  const { C, STATE } = K, { root, place, q, attr, text, show, f, num, FONT, eyesMarkup, poseEyes } = K._, { c01, eio, bump } = K.ease;
  K.owl = {
    // opts: body（羽色，默认暖棕）, bookTitle（电话簿封面字，默认「电话簿」）, scale。三只用同一尺寸，只换 body / 封面字
    svg(id, o) {
      o = Object.assign({ body: K.C.warm, bookTitle: '电话簿', scale: 1 }, o || {});
      const k = C.ink, c = o.body;
      const s = '<g data-part="owlBody">' +
        '<path d="M-22 -4 l-8 6 M-22 -4 v8 M-22 -4 l8 6 M22 -4 l-8 6 M22 -4 v8 M22 -4 l8 6" stroke="' + C.sandDark + '" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="0" cy="-80" rx="66" ry="80" fill="' + c + '" stroke="' + k + '" stroke-width="5"/>' +
        '<ellipse cx="0" cy="-66" rx="44" ry="56" fill="' + C.cream + '"/>' +
        '<g data-part="owlHead" transform="translate(0,-156)">' +
        '<path d="M-58 -26 L-50 -70 L-24 -44 Z M58 -26 L50 -70 L24 -44 Z" fill="' + c + '" stroke="' + k + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<ellipse rx="62" ry="50" fill="' + c + '" stroke="' + k + '" stroke-width="5"/>' +
        '<circle cx="-24" cy="-4" r="22" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4"/><circle cx="24" cy="-4" r="22" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4"/>' +
        eyesMarkup(24, -4, 9, k) +
        '<path d="M-8 14 L0 28 L8 14 Z" fill="' + C.yellow + '" stroke="' + k + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<g data-part="glasses" opacity="0"><circle cx="-24" cy="-4" r="25" fill="none" stroke="' + k + '" stroke-width="3"/><circle cx="24" cy="-4" r="25" fill="none" stroke="' + k + '" stroke-width="3"/><path d="M-1 -6 h2" stroke="' + k + '" stroke-width="3"/></g>' +
        '</g>' +
        // 电话簿：抱在胸前，可翻开（open 0..1），翻开后内页可写一行（如 域名 → 门牌）
        '<g data-part="book" transform="translate(0,-60)">' +
        '<g data-part="bookClosed"><rect x="-46" y="-38" width="92" height="64" rx="6" fill="' + C.sandDark + '" stroke="' + k + '" stroke-width="4"/>' +
        '<rect x="-46" y="20" width="92" height="12" rx="3" fill="' + C.paper + '" stroke="' + k + '" stroke-width="3"/>' +
        '<text data-part="bookTitle" x="0" y="0" text-anchor="middle" font-size="20" fill="' + C.paper + '" style="' + FONT + '">' + K._.esc(o.bookTitle) + '</text></g>' +
        '<g data-part="bookOpen"><path d="M0 -30 Q-40 -40 -92 -30 V30 Q-40 22 0 32 Q40 22 92 30 V-30 Q40 -40 0 -30 Z" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M0 -30 V32" stroke="' + k + '" stroke-width="3"/>' +
        '<text data-part="pageL" x="-62" y="6" text-anchor="middle" font-size="15" fill="' + C.blue + '" style="' + FONT + '"></text>' +
        '<text data-part="pageR" x="62" y="6" text-anchor="middle" font-size="15" fill="' + C.blue + '" style="' + FONT + ';font-variant-numeric:tabular-nums"></text></g>' +
        '<g data-part="wings"><ellipse cx="-50" cy="-4" rx="16" ry="26" fill="' + c + '" stroke="' + k + '" stroke-width="4"/><ellipse cx="50" cy="-4" rx="16" ry="26" fill="' + c + '" stroke="' + k + '" stroke-width="4"/></g>' +
        '</g></g>';
      return root(id, 'owl', [-130, -290, 260, 300], o.scale, s);
    },
    // p: eyes/blink/look/headTilt/breath(-1..1)/hop(0..1 原地小跳)/bookOpen(0..1)/pageL/pageR（翻开后左右页文字）/glasses(bool)/state
    pose(el, p) {
      p = p || {}; if (!place(el, p)) return;
      const b = num(p.breath, 0), hop = c01(num(p.hop, 0));
      attr(q(el, 'owlBody'), 'transform', 'translate(0,' + f(-30 * Math.sin(Math.PI * hop), 1) + ') scale(' + f(1 + 0.012 * b, 3) + ',' + f(1 - 0.015 * b, 3) + ')');
      attr(q(el, 'owlHead'), 'transform', 'translate(' + f(num(p.look, 0) * 8, 1) + ',-156) rotate(' + f(num(p.headTilt, 0)) + ')');
      poseEyes(el, p, -4);
      show(q(el, 'glasses'), !!p.glasses);
      const op = c01(num(p.bookOpen, 0));
      show(q(el, 'bookClosed'), op < 0.5); show(q(el, 'bookOpen'), op >= 0.5);
      attr(q(el, 'bookClosed'), 'transform', 'scale(' + f(Math.max(0.03, 1 - 2 * op), 3) + ',1)');
      attr(q(el, 'bookOpen'), 'transform', 'scale(' + f(Math.max(0.03, 2 * op - 1), 3) + ',1)');
      text(q(el, 'pageL'), p.pageL || ''); text(q(el, 'pageR'), p.pageR || '');
      ['pageL', 'pageR'].forEach((n) => { const e = q(el, n), L = String(p[n] || '').length; attr(e, 'font-size', f(Math.min(18, 200 / Math.max(1, L)), 1)); });
      attr(q(el, 'wings'), 'transform', 'translate(0,' + f(34 * op, 1) + ') scale(' + f(1 + 0.75 * op, 3) + ',' + f(1 - 0.3 * op, 3) + ')');
      const st = STATE[p.state] || STATE.normal; attr(q(el, 'owlBody').children[1], 'stroke', st.line);
    },
    // 翻电话簿：u∈[0,1]，低头 → 翻开 → 抬头
    lookup(u) { u = c01(u); return { bookOpen: eio(c01((u - 0.15) / 0.35)), headTilt: -8 * bump(c01(u / 0.6)), look: 0, glasses: u > 0.1 && u < 0.95 }; },
  };
})(window.S01Kit);

/* ================= 收发员：乌龟（TCP）/ 兔子（UDP），坐在收发台后 ================= */
(function (K) {
  'use strict';
  const { C, STATE } = K, { root, place, q, attr, text, show, f, num, FONT, eyesMarkup, poseEyes, stampMarkup, poseStamp } = K._, { c01, eio, bump, lerp } = K.ease;
  function turtle(k) {
    return '<g data-part="critter">' +
      '<g data-part="cHead" transform="translate(0,-150)"><ellipse rx="40" ry="34" fill="' + C.sage + '" stroke="' + k + '" stroke-width="5"/>' +
      eyesMarkup(15, -4, 6, k) + '<circle cx="-26" cy="12" r="6" fill="' + C.pink + '" opacity=".6"/><circle cx="26" cy="12" r="6" fill="' + C.pink + '" opacity=".6"/>' +
      '<path data-part="cMouth" d="M-8 14 q8 6 16 0" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>' +
      // 龟壳（身体）：露在台面以上的半圆
      '<path d="M-74 -60 a74 64 0 0 1 148 0 Z" fill="' + C.warm2 + '" stroke="' + k + '" stroke-width="5"/>' +
      '<path d="M-30 -60 l10 -36 h40 l10 36 M-20 -96 l-28 -2 M20 -96 l28 -2" stroke="' + k + '" stroke-width="3.5" fill="none" opacity=".55"/>' +
      '<ellipse cx="0" cy="-104" rx="34" ry="12" fill="' + C.sage + '" stroke="' + k + '" stroke-width="4"/></g>';
  }
  function rabbit(k) {
    return '<g data-part="critter">' +
      '<ellipse cx="0" cy="-90" rx="54" ry="48" fill="' + C.paper + '" stroke="' + k + '" stroke-width="5"/>' +
      '<g data-part="cHead" transform="translate(0,-160)">' +
      '<g data-part="earL" transform="translate(-18,-30)"><ellipse cx="0" cy="-42" rx="13" ry="44" fill="' + C.paper + '" stroke="' + k + '" stroke-width="5"/><ellipse cx="0" cy="-40" rx="6" ry="32" fill="' + C.pink + '"/></g>' +
      '<g data-part="earR" transform="translate(18,-30)"><ellipse cx="0" cy="-42" rx="13" ry="44" fill="' + C.paper + '" stroke="' + k + '" stroke-width="5"/><ellipse cx="0" cy="-40" rx="6" ry="32" fill="' + C.pink + '"/></g>' +
      '<ellipse rx="44" ry="38" fill="' + C.paper + '" stroke="' + k + '" stroke-width="5"/>' +
      eyesMarkup(16, -4, 6, k) + '<circle cx="-28" cy="12" r="7" fill="' + C.pink + '" opacity=".6"/><circle cx="28" cy="12" r="7" fill="' + C.pink + '" opacity=".6"/>' +
      '<path d="M-5 8 h10 l-5 6 Z" fill="' + C.pink + '" stroke="' + k + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path data-part="cMouth" d="M-8 18 q4 5 8 0 q4 5 8 0" stroke="' + k + '" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';
  }
  // 原点 = 收发台底边中点。台宽 240 高 70；角色坐在台后；印章在右手，信放台面左侧
  K.clerk = {
    // opts: kind 'tcp'（乌龟）| 'udp'（兔子），scale
    svg(id, o) {
      o = Object.assign({ kind: 'tcp', scale: 1 }, o || {});
      const k = C.ink;
      let s = (o.kind === 'udp' ? rabbit(k) : turtle(k));
      // 手臂 + 印章（举起 → 盖下）
      const skin = o.kind === 'udp' ? C.paper : C.sage;
      s += '<g data-part="stampArm" transform="translate(70,-80)"><path d="M-20 0 L0 -10" stroke="' + skin + '" stroke-width="18" stroke-linecap="round"/>' +
        '<g data-part="stampTool" transform="translate(4,-12)"><rect x="-9" y="-46" width="18" height="34" rx="8" fill="' + C.warm + '" stroke="' + k + '" stroke-width="4"/>' +
        '<rect x="-20" y="-14" width="40" height="14" rx="4" fill="' + C.ink + '"/></g>' +
        '<circle cx="2" cy="-10" r="11" fill="' + skin + '" stroke="' + k + '" stroke-width="4"/></g>';
      // 收发台
      s += '<rect x="-130" y="-74" width="260" height="16" rx="5" fill="' + C.warm + '" stroke="' + k + '" stroke-width="5"/>' +
        '<rect data-part="desk" x="-120" y="-60" width="240" height="60" fill="' + C.sand + '" stroke="' + k + '" stroke-width="5"/>' +
        '<rect x="-36" y="-48" width="72" height="34" rx="5" fill="' + C.paper + '" stroke="' + k + '" stroke-width="3.5"/>' +
        '<text data-part="deskText" x="0" y="-24" text-anchor="middle" font-size="18" fill="' + k + '" style="' + FONT + '"></text>';
      // 台面上的信（盖章位置在信右上角）
      s += '<g data-part="deskLetter" transform="translate(-70,-74)"><g transform="scale(.8)">' +
        '<rect x="-48" y="-70" width="96" height="70" rx="6" fill="' + C.paper + '" stroke="' + k + '" stroke-width="4"/>' +
        '<path d="M-36 -50 h40 M-36 -38 h50 M-36 -26 h34" stroke="' + C.grayLine + '" stroke-width="4" stroke-linecap="round"/>' +
        stampMarkup(28, -48, 15) + '<text data-part="deskLetterText" x="-36" y="-8" font-size="15" fill="' + k + '" style="' + FONT + '"></text></g></g>';
      return root(id, 'clerk', [-150, -280, 300, 290], o.scale, s).replace('data-kit="clerk"', 'data-kit="clerk" data-kind="' + o.kind + '"');
    },
    // p: eyes/blink/look/breath/headTilt/mouth('smile'|'o')
    //    stampLift(0..1 印章举高) / stampDown(0..1 盖下进度，>0.5 时信上出现章印) / stamped(bool 直接显示章)
    //    letter(bool 台面上有信，默认 true) / letterText / deskText（台牌字，如 TCP / UDP）/ earFlop(兔耳 -1..1) / state
    pose(el, p) {
      p = p || {}; if (!place(el, p)) return;
      const kind = el.getAttribute('data-kind'), b = num(p.breath, 0);
      attr(q(el, 'critter'), 'transform', 'translate(0,' + f(-2 * b, 1) + ')');
      const hy = kind === 'udp' ? -160 : -150;
      attr(q(el, 'cHead'), 'transform', 'translate(' + f(num(p.look, 0) * 8, 1) + ',' + f(hy - 2 * b, 1) + ') rotate(' + f(num(p.headTilt, 0)) + ')');
      poseEyes(el, p, -4);
      if (kind === 'udp') {
        const e = num(p.earFlop, 0);
        attr(q(el, 'earL'), 'transform', 'translate(-18,-30) rotate(' + f(-8 - 20 * e) + ')');
        attr(q(el, 'earR'), 'transform', 'translate(18,-30) rotate(' + f(8 + 14 * e) + ')');
      }
      const lift = c01(num(p.stampLift, 0)), dn = c01(num(p.stampDown, 0));
      // 印章：举起时在右上，盖下时移到信的章位（台面左侧 x≈-48）
      const ax = lerp(70, -52, eio(dn)), ay = lerp(-80 - 40 * lift, -88, eio(dn)) - 36 * bump(c01(dn)) * (dn < 1 ? 1 : 0);
      attr(q(el, 'stampArm'), 'transform', 'translate(' + f(ax, 1) + ',' + f(ay, 1) + ') rotate(' + f(-20 * lift) + ')');
      const hasL = p.letter !== false; show(q(el, 'deskLetter'), hasL);
      if (hasL) {
        poseStamp(q(el, 'deskLetter').querySelector('[data-part="stamp"]'), p.stamped || dn > 0.72 ? kind : '');
        text(q(el, 'deskLetterText'), p.letterText || '');
      }
      text(q(el, 'deskText'), p.deskText == null ? kind.toUpperCase() : p.deskText);
      const st = STATE[p.state] || STATE.normal; attr(q(el, 'desk'), 'stroke', st.line);
    },
    // 盖章动作：u∈[0,1]  预备举高 → 快速盖下 → 停顿 → 抬回
    stamp(u) {
      u = c01(u);
      const lift = u < 0.3 ? eio(u / 0.3) : u < 0.42 ? 1 - eio((u - 0.3) / 0.12) : 0;
      const down = u < 0.3 ? 0 : u < 0.42 ? eio((u - 0.3) / 0.12) : u < 0.7 ? 1 : 1 - eio((u - 0.7) / 0.3);
      return { stampLift: lift, stampDown: down, stamped: u > 0.4, eyes: u > 0.4 && u < 0.8 ? 'happy' : '', headTilt: -6 * bump(c01((u - 0.36) / 0.3)) };
    },
  };
})(window.S01Kit);

/* ================= 锁匠（TLS） ================= */
(function (K) {
  'use strict';
  const { C, STATE } = K, { root, place, q, attr, text, show, f, num, FONT, eyesMarkup, poseEyes, lockMarkup, poseLock } = K._, { c01, eio, bump } = K.ease;
  // 锁匠：戴围裙和小帽的獾（灰紫），左手可拿锁，右手可拿钥匙。原点 = 两脚中间
  K.locksmith = {
    svg(id, o) {
      o = Object.assign({ scale: 1 }, o || {});
      const k = C.ink, fur = C.lilac;
      const s = '<g data-part="lsBody">' +
        '<ellipse cx="-22" cy="-6" rx="18" ry="9" fill="' + k + '"/><ellipse cx="22" cy="-6" rx="18" ry="9" fill="' + k + '"/>' +
        '<ellipse cx="0" cy="-74" rx="60" ry="68" fill="' + fur + '" stroke="' + k + '" stroke-width="5"/>' +
        '<path d="M-40 -100 h80 v70 q-40 18 -80 0 Z" fill="' + C.warm + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<rect x="-14" y="-82" width="28" height="18" rx="4" fill="none" stroke="' + k + '" stroke-width="3"/>' +
        '<g data-part="lsHead" transform="translate(0,-160)">' +
        '<circle cx="-36" cy="-30" r="14" fill="' + fur + '" stroke="' + k + '" stroke-width="4"/><circle cx="36" cy="-30" r="14" fill="' + fur + '" stroke="' + k + '" stroke-width="4"/>' +
        '<ellipse rx="50" ry="44" fill="' + fur + '" stroke="' + k + '" stroke-width="5"/>' +
        '<path d="M-10 -43 Q0 10 10 -43 Z" fill="' + C.paper + '"/>' +
        eyesMarkup(19, -2, 6.5, k) + '<ellipse cx="0" cy="16" rx="9" ry="7" fill="' + k + '"/>' +
        '<path data-part="lsMouth" d="M-8 28 q8 6 16 0" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M-44 -30 q44 -38 88 0 Z" fill="' + C.sandDark + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/><path d="M-50 -30 h100" stroke="' + k + '" stroke-width="6" stroke-linecap="round"/></g>' +
        '<g data-part="lsArmL" transform="translate(-54,-96)"><path d="M0 0 L-16 30" stroke="' + fur + '" stroke-width="18" stroke-linecap="round"/>' +
        '<g data-part="lsLock" transform="translate(-18,44) scale(.9)">' + lockMarkup() + '</g><circle cx="-16" cy="30" r="10" fill="' + fur + '" stroke="' + k + '" stroke-width="4"/></g>' +
        '<g data-part="lsArmR" transform="translate(54,-96)"><path d="M0 0 L16 30" stroke="' + fur + '" stroke-width="18" stroke-linecap="round"/>' +
        '<g data-part="lsKey" transform="translate(20,36) rotate(-30)"><path d="M10 -4 h44 v8 h-44 Z M40 0 v10 h6 v-5 h6 v8 h4 v-13" fill="' + C.sand + '" stroke="' + k + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<circle data-part="lsKeyBow" r="12" fill="' + C.sand + '" stroke="' + k + '" stroke-width="3.5"/><circle r="4" fill="' + C.paper + '"/></g>' +
        '<circle cx="16" cy="30" r="10" fill="' + fur + '" stroke="' + k + '" stroke-width="4"/></g>' +
        '</g>';
      return root(id, 'locksmith', [-140, -230, 280, 240], o.scale, s);
    },
    // p: eyes/blink/look/breath/headTilt / holdLock(bool) / lockOpen(0..1) / lockState / holdKey(bool) / keyTurn(0..1 钥匙插锁转动)
    //    armL / armR（-1..1 抬臂角度）
    pose(el, p) {
      p = p || {}; if (!place(el, p)) return;
      const b = num(p.breath, 0);
      attr(q(el, 'lsBody'), 'transform', 'scale(' + f(1 + 0.012 * b, 3) + ',' + f(1 - 0.015 * b, 3) + ')');
      attr(q(el, 'lsHead'), 'transform', 'translate(' + f(num(p.look, 0) * 7, 1) + ',-160) rotate(' + f(num(p.headTilt, 0)) + ')');
      poseEyes(el, p, -2);
      const kt = c01(num(p.keyTurn, 0));
      attr(q(el, 'lsArmL'), 'transform', 'translate(-54,-96) rotate(' + f(-30 * num(p.armL, 0)) + ')');
      // keyTurn：右臂把钥匙送到锁上（靠向身体中线）并转 90°
      attr(q(el, 'lsArmR'), 'transform', 'translate(54,-96) rotate(' + f(30 * num(p.armR, 0) + 50 * eio(c01(kt / 0.6))) + ')');
      attr(q(el, 'lsKey'), 'transform', 'translate(20,36) rotate(' + f(-30 + 90 * eio(c01((kt - 0.6) / 0.4))) + ')');
      show(q(el, 'lsLock'), p.holdLock !== false); show(q(el, 'lsKey'), p.holdKey !== false);
      poseLock(el, { open: num(p.lockOpen, 0), state: p.lockState }, 'ls');
    },
  };
})(window.S01Kit);

/* ================= 背景件：篱笆 / 村子 / 道路 ================= */
(function (K) {
  'use strict';
  const { C } = K, { root, place, q, attr, text, f, num, FONT } = K._;
  const GR = (st) => (st === 'gray' ? { line: C.gray, wall: C.graySoft, roof: C.grayLine } : st === 'focus' ? { line: C.yellow, wall: C.yellowSoft, roof: C.warm } : { line: C.ink, wall: C.cream, roof: C.warm });
  // 篱笆：opts.width（px）, posts 间距 40。原点 = 左端底部
  K.fence = {
    svg(id, o) {
      o = Object.assign({ width: 320, scale: 1 }, o || {});
      const W = o.width, n = Math.max(2, Math.round(W / 40));
      let s = '<g data-part="fenceG"><path d="M0 -44 H' + W + ' M0 -20 H' + W + '" stroke="' + C.sandDark + '" stroke-width="8" stroke-linecap="round"/>';
      for (let i = 0; i <= n; i++) { const x = (W * i) / n; s += '<path d="M' + (x - 8) + ' 0 V-58 L' + x + ' -70 L' + (x + 8) + ' -58 V0 Z" fill="' + C.sand + '" stroke="' + C.ink + '" stroke-width="3.5" stroke-linejoin="round"/>'; }
      return root(id, 'fence', [-12, -76, W + 24, 82], o.scale, s + '</g>');
    },
    pose(el, p) { p = p || {}; if (!place(el, p)) return; const g = q(el, 'fenceG'); el.__fl = el.__fl || Array.from(g.querySelectorAll('[stroke="' + C.ink + '"],[data-ink]'));
      el.__fl.forEach((n) => { n.setAttribute('data-ink', 1); attr(n, 'stroke', p.state === 'gray' ? C.gray : C.ink); }); },
  };
  // 村子（一个小网络）：opts.houses（房子数，默认 3）, opts.fence（围篱笆，默认 true）, label 村名牌
  K.village = {
    svg(id, o) {
      o = Object.assign({ houses: 3, fence: true, scale: 1 }, o || {});
      const n = Math.max(1, o.houses), W = 70 + n * 70;
      let s = '<ellipse data-part="ground" cx="0" cy="-6" rx="' + (W / 2 + 40) + '" ry="34" fill="' + C.sage + '" opacity=".7"/>';
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 70 + i * 70 - 35, y = -12 - (i % 2) * 18, h = 52 + (i % 3) * 8;
        s += '<g data-part="house"><rect data-r="wall" x="' + (x - 26) + '" y="' + (y - h) + '" width="52" height="' + h + '" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="4"/>' +
          '<path data-r="roof" d="M' + (x - 34) + ' ' + (y - h + 2) + ' L' + x + ' ' + (y - h - 32) + ' L' + (x + 34) + ' ' + (y - h + 2) + ' Z" fill="' + C.warm + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
          '<rect data-r="win" x="' + (x - 8) + '" y="' + (y - h + 14) + '" width="16" height="16" rx="3" fill="' + C.yellowSoft + '" stroke="' + C.ink + '" stroke-width="3"/></g>';
      }
      if (o.fence) {
        const fx = W / 2 + 30;
        s += '<path data-r="fence" d="M' + -fx + ' 4 V-30 M' + fx + ' 4 V-30 M' + -fx + ' -14 Q0 18 ' + fx + ' -14 M' + -fx + ' -26 Q0 6 ' + fx + ' -26" stroke="' + C.sandDark + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
        for (let i = 0; i <= 8; i++) { const x = -fx + (2 * fx * i) / 8, yy = -14 + 32 * (1 - Math.pow((2 * i) / 8 - 1, 2)) * 0.5; s += '<path d="M' + f(x, 1) + ' ' + f(yy + 18, 1) + ' v-34" stroke="' + C.sandDark + '" stroke-width="6" stroke-linecap="round"/>'; }
      }
      s += '<g data-part="vLabel" transform="translate(0,34)"><rect data-part="vLabelRect" x="-60" y="-18" width="120" height="34" rx="8" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="3.5"/>' +
        '<text data-part="vLabelText" x="0" y="8" text-anchor="middle" font-size="20" fill="' + C.ink + '" style="' + FONT + '"></text></g>';
      return root(id, 'village', [-W / 2 - 60, -140, W + 120, 200], o.scale, s);
    },
    // p: label（空串隐藏牌子）/ state('normal'|'gray'|'focus') / lights(0..1 窗户亮度)
    pose(el, p) {
      p = p || {}; if (!place(el, p)) return;
      const g = GR(p.state); el.__h = el.__h || Array.from(el.querySelectorAll('[data-r]'));
      el.__h.forEach((n) => { const r = n.getAttribute('data-r');
        if (r === 'wall') { attr(n, 'fill', g.wall); attr(n, 'stroke', g.line); }
        else if (r === 'roof') { attr(n, 'fill', g.roof); attr(n, 'stroke', g.line); }
        else if (r === 'win') { attr(n, 'stroke', g.line); attr(n, 'fill', num(p.lights, 1) > 0.5 && p.state !== 'gray' ? C.yellowSoft : C.paper); } });
      const lab = p.label == null ? '' : String(p.label); K._.show(q(el, 'vLabel'), lab !== '');
      text(q(el, 'vLabelText'), lab); const w = Math.max(90, lab.length * 21 + 30), r = q(el, 'vLabelRect'); attr(r, 'x', f(-w / 2, 1)); attr(r, 'width', f(w, 1));
      attr(r, 'stroke', g.line);
    },
  };
  // 道路：两点间的土路（三次曲线），可按 progress 生长。pose 键直接给世界坐标：from:[x,y], to:[x,y], bend(px 弯曲量), progress 0..1, state, dash(流动虚线相位，传 t)
  // svg 不需要尺寸：内部用 overflow 可见的 0×0 svg，路径直接用父容器坐标。
  K.road = {
    svg(id, o) {
      o = Object.assign({ width: 34 }, o || {});
      return '<svg id="' + id + '" data-kit="road" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0">' +
        '<path data-part="rEdge" fill="none" stroke="' + C.sandDark + '" stroke-width="' + (o.width + 8) + '" stroke-linecap="round"/>' +
        '<path data-part="rFill" fill="none" stroke="' + C.sand + '" stroke-width="' + o.width + '" stroke-linecap="round"/>' +
        '<path data-part="rDash" fill="none" stroke="' + C.paper + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 18" opacity=".8"/></svg>';
    },
    pose(el, p) {
      p = p || {};
      const a = p.from || [0, 0], b = p.to || [100, 0], pr = Math.max(0, Math.min(1, num(p.progress, 1)));
      if (pr < 0.005 || num(p.opacity, 1) < 0.01 || ![a[0], a[1], b[0], b[1]].every(isFinite)) { el.style.display = 'none'; return; }
      el.style.display = ''; el.style.opacity = num(p.opacity, 1) < 1 ? f(p.opacity, 3) : '';
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bd = num(p.bend, 0);
      const c1 = [a[0] + dx / 3 + nx * bd, a[1] + dy / 3 + ny * bd], c2 = [a[0] + (2 * dx) / 3 + nx * bd, a[1] + (2 * dy) / 3 + ny * bd];
      const d = 'M' + f(a[0], 1) + ' ' + f(a[1], 1) + ' C' + f(c1[0], 1) + ' ' + f(c1[1], 1) + ' ' + f(c2[0], 1) + ' ' + f(c2[1], 1) + ' ' + f(b[0], 1) + ' ' + f(b[1], 1);
      const len = L * (1 + Math.abs(bd) / L * 0.6) + 2;
      ['rEdge', 'rFill', 'rDash'].forEach((n) => { const e = q(el, n); attr(e, 'd', d); });
      ['rEdge', 'rFill'].forEach((n) => { const e = q(el, n); attr(e, 'stroke-dasharray', f(len, 1) + ' ' + f(len, 1)); attr(e, 'stroke-dashoffset', f(len * (1 - pr), 1)); });
      const ds = q(el, 'rDash'); attr(ds, 'opacity', pr >= 1 ? 0.8 : 0); attr(ds, 'stroke-dashoffset', f(-num(p.dash, 0) * 40, 1));
      const st = p.state, edge = st === 'gray' ? C.grayLine : st === 'focus' ? C.yellow : st === 'ok' ? C.green : st === 'bad' ? C.red : C.sandDark;
      attr(q(el, 'rEdge'), 'stroke', edge); attr(q(el, 'rFill'), 'stroke', st === 'gray' ? C.graySoft : C.sand);
    },
    // 沿路取点（给老鼠走路用）：返回 {x,y,angle}
    at(p, k) {
      const a = p.from || [0, 0], b = p.to || [100, 0], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bd = num(p.bend, 0);
      const P = [a, [a[0] + dx / 3 + nx * bd, a[1] + dy / 3 + ny * bd], [a[0] + (2 * dx) / 3 + nx * bd, a[1] + (2 * dy) / 3 + ny * bd], b], t = Math.max(0, Math.min(1, k)), u = 1 - t;
      const x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0];
      const y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1];
      const tx = 3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]);
      const ty = 3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
      return { x, y, angle: (Math.atan2(ty, tx) * 180) / Math.PI };
    },
  };
})(window.S01Kit);
