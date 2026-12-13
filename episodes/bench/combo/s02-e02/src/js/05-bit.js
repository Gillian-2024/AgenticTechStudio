/* 05-bit — 主角比特：沿用 S01 的小老鼠，卸下信封、系一条围裙（作坊小工），加一对眉毛。 */
const BIT_S = 1.8, BIT_SEED = 11, BIT_HOME = 880, BIT_FAR = 2620;
const bitShadow = document.createElement('div'); bitShadow.className = 'shadow'; $('wbit').appendChild(bitShadow);
const bitEl = mk('wbit', K.bit.svg('bit', { body: '#c7bfd6', scale: BIT_S, envelope: false, sign: false }));
/* 把 svg 外框收紧到实际绘制范围（尾巴尖 → 右手），镜头推近时不会整块外框出框 */
bitEl.setAttribute('viewBox', '-160 -215 256 245');
bitEl.setAttribute('width', 256 * BIT_S); bitEl.setAttribute('height', 245 * BIT_S);
/* 围裙：挂在胸前，带两条肩带和一个小口袋 */
const apron = document.createElementNS('http://www.w3.org/2000/svg', 'g');
apron.setAttribute('data-part', 'apron');
apron.innerHTML = '<path d="M-30 -96 Q0 -84 30 -96" stroke="' + INK + '" stroke-width="4" fill="none"/>' +
  '<path d="M-34 -96 L-22 -112 M34 -96 L22 -112" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M-40 -96 H40 L46 -22 Q46 -12 36 -12 H-36 Q-46 -12 -46 -22 Z" fill="#fff4e4" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
  '<rect x="-18" y="-56" width="36" height="26" rx="6" fill="#f3dfc0" stroke="' + INK + '" stroke-width="3.5"/>';
bitEl.querySelector('[data-part="body"]').insertBefore(apron, bitEl.querySelector('[data-part="hand"]'));
/* 眉毛：镜 4「眉毛一挑」 */
const brows = document.createElementNS('http://www.w3.org/2000/svg', 'g');
brows.setAttribute('data-part', 'brows');
brows.innerHTML = '<path d="M-30 -24 q10 -7 20 -1 M10 -25 q10 -6 20 1" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
bitEl.querySelector('[data-part="face"]').appendChild(brows);
const bitHand = bitEl.querySelector('[data-part="hand"]');
/* 把「手要去的世界坐标」反解成比特身体坐标里的位移（身体有 y / lean / squash 变换，手是身体的子节点） */
function handTo(p, tx, ty) {
  const L = (p.lean || 0) * Math.PI / 180, sy = 1 - 0.3 * clamp(p.squash || 0, -1, 1), sx = Math.pow(sy, -0.5);
  const X2 = (tx - p.x) / BIT_S, Y2 = (ty - GROUND) / BIT_S - (p.y || 0);
  return { hx: (X2 * Math.cos(L) + Y2 * Math.sin(L)) / sx, hy: (-X2 * Math.sin(L) + Y2 * Math.cos(L)) / sy + 78 };
}
/* 手在世界里的位置（handTo 的逆运算）：手是身体的子节点，身体有 y / lean / squash 变换 */
function handWorld(p, hx, hy) {
  const L = (p.lean || 0) * Math.PI / 180, sy = 1 - 0.3 * clamp(p.squash || 0, -1, 1), sx = Math.pow(sy, -0.5);
  const x = sx * hx, y = sy * (hy - 78);
  return { x: p.x + BIT_S * (x * Math.cos(L) - y * Math.sin(L)), y: GROUND + BIT_S * (p.y || 0) + BIT_S * (x * Math.sin(L) + y * Math.cos(L)) };
}
/* 抓握：手心贴到卡边（接触点在卡边，不遮卡上的数字）。够不到时手臂朝卡片伸直、停在够得着的最远处（手臂不拉长）。
   手离胸口中心最多 87（正常伸展 67 的 1.3 倍）。 */
const REACH = 87;
function grabAt(p, gx, gy) {
  const q = handTo(p, gx, gy), cy = q.hy - 16, d = Math.hypot(q.hx, cy), s = d > REACH ? REACH / d : 1;
  return { hx: q.hx * s, hy: 16 + cy * s, gap: Math.max(0, d - REACH) };
}
/* 手抓着卡的时间窗（窗的定义在 06-cards）：窗内手心跟着卡边走，k 是进出窗的权重 */
function holdOf(t) {
  for (const h of HOLD_WINS) { const k = win(t, h.a, h.b, 0.2); if (k > 0) return { k, g: HELD[h.card] || h.pre }; }
  return null;
}
/* 抓卡时比特往盒子方向迈半步 + 前倾：手才够得到卡边，手臂不用拉长 */
const grabK = (t) => { let k = 0; for (const h of HOLD_WINS) k = Math.max(k, win(t, h.a, h.b, 0.22)); return k; };
/* 镜 20：手跟着「3」卡走，手心对齐卡上的抓握点；够不到就停在够得着的最远处（手臂不拉长）。 */
function hand3(t, p) {
  if (t < T.c3pop - 0.2 || t >= T.put3e + 0.35) return null;
  const k = c01((t - (T.c3pop - 0.2)) / 0.2) * (1 - c01((t - T.put3e) / 0.3));
  if (k <= 0) return null;
  /* 卡从面包堆落到手里的这一段，手先伸到接卡的位置等着（不跟着卡往脸上跑），接住之后再贴着卡走 */
  const c = threeCard(t), held = c && t >= T.c3grab;
  const gx = held ? c.x : C3.grab.x, gy = held ? c.y : C3.grab.y;
  const q = handTo(p, gx + GRIP.dx, gy + GRIP.dy), cy = q.hy - 16, d = Math.hypot(q.hx, cy), s = d > 87 ? 87 / d : 1;
  return { hx: q.hx * s, hy: 16 + cy * s, k };
}

/* 比特走位（世界坐标 x）：镜 2–19 在 x 盒旁，镜 20 起在面包角。抓卡时往盒子方向迈半步（16px）。 */
function bitX(t) {
  const step = 16 * grabK(t);
  if (t < T.bitIn0) return BIT_HOME + step;
  if (t < S(7).start) return lerp(560, BIT_HOME, eio((t - T.bitIn0) / (T.bitIn1 - T.bitIn0))) + step;   // 镜 6：走到 x 盒前
  if (t < S(20).start) return BIT_HOME + step;
  if (t < T.walkB0) return BIT_FAR;
  if (t < S(22).start) return lerp(BIT_FAR, BIT_FAR + 60, eio((t - T.walkB0) / (T.walkB1 - T.walkB0)));   // 镜 21：走到 bread 盒前
  return BIT_FAR;
}
/* 特写镜头里比特在画外：整块都在画面里才显示（否则隐藏，避免半个身子出框）；进出画面时按 30px 淡入淡出 */
const BIT_L = -160 * BIT_S, BIT_R = 96 * BIT_S;
function bitOp(t, c) {
  const v = viewX(c), x = bitX(t);
  if (x + BIT_L < v[0] || x + BIT_R > v[1]) return 0;
  return c01((x + BIT_L - v[0]) / 30) * c01((v[1] - x - BIT_R) / 30);
}
function bitPose(t) {
  const p = R.compose({ x: bitX(t) }, R.idleBreath(t, BIT_SEED), R.blinkAt(t, BIT_SEED));
  const add = (o) => { for (const k in o) { if (typeof o[k] === 'string') { if (o[k]) p[k] = o[k]; } else p[k] = (p[k] || 0) + o[k]; } };
  const walk = (a, b, n) => { const k = (t - a) / (b - a); if (k <= 0 || k >= 1) return; add({ y: -26 * Math.abs(Math.sin(k * Math.PI * n)), lean: 7 * (1 - k), squash: -0.08, headTurn: 0.5 }); };
  const reach = (a, b, r) => { const k = win(t, a, b, 0.2); if (k > 0) add({ lean: 8 * k, headTilt: -8 * k, headTurn: 0.75 * k, squash: 0.06 * k }); return k; };
  /* 抓卡（镜 2–3 / 10 / 16 / 19）：迈半步 + 前倾，手才够得到卡边（举卡高度按手臂够得到的范围定，不靠跳） */
  const gk = grabK(t);
  if (gk > 0) add({ lean: 12 * gk, headTurn: 0.75 * gk, headTilt: -8 * gk });
  /* 镜 4：看盒里的 6 → 扭头看黑板 → 眉毛一挑、连眨两下 */
  if (t >= T.lookBox && t < T.lookBoard) add({ headTilt: 10, headTurn: 0.8 });
  if (t >= T.lookBoard && t < S(5).start) add({ headTilt: -8, headTurn: -0.9, mouth: 'o' });
  const br = win(t, T.brow, S(5).start, 0.12); p.brow = br;
  [T.blink1, T.blink2].forEach((b) => { const u = R.local(t, b, 0.13); if (u != null) p.blink = Math.max(p.blink || 0, bump(u)); });
  /* 镜 5：转头看右边的卡片夹，尾音上扬（只在这一镜里，正片开始就收回来） */
  if (t >= T.lookCards && t < T.ask) add({ headTurn: 0.95, headTilt: -6 });
  if (t >= T.ask && t < S(6).start) add({ headTurn: 0.9, headTilt: -14, mouth: 'o', eyes: 'wide' });
  /* 镜 6：走到 x 盒前，抬头看名签 */
  walk(T.bitIn0, T.bitIn1, 4);
  if (t >= T.bitIn1 && t < S(7).start) add({ headTilt: -12, headTurn: 0.7 });
  /* 镜 8：点头 */
  const nd = R.local(t, T.nod, 0.5);
  if (nd != null) add({ headTilt: 12 * bump(nd), squash: 0.06 * bump(nd), headTurn: 0.5 });
  /* 镜 10：把 5 推进盒里（身体姿态由上面的抓卡段给） */
  /* 镜 15：目光先指右边 */
  if (t >= T.boxRight - 0.1 && t < S(16).start) add({ headTurn: 0.9, headTilt: -12 });
  /* 镜 19：把 6 举起来（手全程贴着卡边，这里只加表情） */
  const up = win(t, T.raise6, S(20).start, 0.18);
  if (up > 0) add({ headTilt: -8 * up, eyes: 'happy', mouth: 'o' });
  /* 镜 20：数面包、接住 3 卡、把它推进 bread 盒（够远处靠前倾，不拉长手臂） */
  const cnt = Math.max(win(t, T.count1 - 0.1, T.count3 + 0.4, 0.18), reach(T.c3pop - 0.1, T.put3e + 0.2, 1));
  if (cnt > 0) add({ headTurn: 0.9 * cnt, headTilt: -4 * cnt });
  const lunge = win(t, T.c3grab - 0.12, T.put3e + 0.15, 0.2);
  if (lunge > 0) add({ lean: 6 * lunge });
  /* 镜 21：开盖、看一眼、点头、合盖 */
  walk(T.walkB0, T.walkB1, 2);
  reach(T.openB - 0.1, T.closeB + 0.15, 1);
  const nb = R.local(t, T.nodB, 0.45);
  if (nb != null) add({ headTilt: 12 * bump(nb), squash: 0.05 * bump(nb) });
  /* 镜 23：x 盒落在比特左手边，比特扭头伸手合上盒盖 */
  const lr = win(t, T.lidClose - 0.3, T.lidClose + 0.3, 0.2);
  if (lr > 0) add({ lean: -8 * lr, headTilt: -8 * lr, headTurn: -0.85 * lr });
  /* 镜 24：摸下巴，望向卡片夹 */
  const ch = win(t, T.chin - 0.15, TOTAL + 1, 0.25);
  if (ch > 0) add({ headTilt: -8 * ch, headTurn: lerp(0.2, -0.75, c01((t - T.chin) / 0.5)), mouth: 'o' });
  if (t >= T.qmark) add({ headTurn: -0.8, headTilt: -10, mouth: 'o' });
  p.opacity = 1;
  p.scale = 1;
  return p;
}
function renderBit(t, c) {
  const p = bitPose(t);
  p.opacity = bitOp(t, c);
  const on = p.opacity > 0.01;
  bitEl.style.visibility = on ? '' : 'hidden'; bitShadow.style.visibility = on ? '' : 'hidden';
  if (!on) { handTop.style.display = 'none'; return; }
  K.bit.pose(bitEl, p);
  bitEl.style.transform = 'translate(' + (p.x - 160 * BIT_S).toFixed(1) + 'px,' + (GROUND - 215 * BIT_S).toFixed(1) + 'px)';
  bitEl.style.transformOrigin = (160 * BIT_S) + 'px ' + (215 * BIT_S) + 'px';
  brows.setAttribute('transform', 'translate(0,' + (-7 * (p.brow || 0)).toFixed(1) + ')');
  brows.setAttribute('opacity', (0.35 + 0.65 * c01(p.brow || 0)).toFixed(2));
  /* 手：伸手够盒子 / 摸下巴；抓卡时手心贴着卡边跟着卡走（卡在比特之上，所以手要单独画一只压在卡上面） */
  const hk = Math.max(win(t, T.put3 - 0.2, T.put3e + 0.2, 0.2), win(t, T.openB - 0.1, T.closeB + 0.15, 0.2));
  const ch = win(t, T.chin - 0.15, TOTAL + 1, 0.25), lr = win(t, T.lidClose - 0.3, T.lidClose + 0.3, 0.2);
  let hx = 58 * hk + 6 * ch - 78 * lr, hy = -18 * hk - 14 * ch - 96 * lr;
  const hd = holdOf(t);
  if (hd) { const q = grabAt(p, hd.g.x, hd.g.y); hx = lerp(hx, q.hx, hd.k); hy = lerp(hy, q.hy, hd.k); }
  const h3 = hand3(t, p);
  if (h3) { hx = lerp(hx, h3.hx, h3.k); hy = lerp(hy, h3.hy, h3.k); }
  bitHand.setAttribute('transform', 'translate(' + hx.toFixed(1) + ',' + hy.toFixed(1) + ')');
  /* 卡在比特之上，手要压在卡上面 —— 这段时间把身体里的手藏掉，用 wtop 里那只同样位置的手 */
  const top = !!(hd && hd.k > 0.5) || !!(h3 && h3.k > 0.5);
  attr(bitHand, 'opacity', top ? 0 : 1);
  handTop.style.display = top ? '' : 'none';
  if (top) { const w = handWorld(p, hx, hy); handTop.style.transform = 'translate(' + w.x.toFixed(1) + 'px,' + w.y.toFixed(1) + 'px)'; }
  const s = R.shadow(p);
  bitShadow.style.left = (p.x - 20).toFixed(1) + 'px'; bitShadow.style.top = (GROUND + 6).toFixed(1) + 'px';
  bitShadow.style.transform = 'scale(' + s.scaleX.toFixed(3) + ',' + s.scaleY.toFixed(3) + ')';
  bitShadow.style.opacity = (s.opacity * p.opacity).toFixed(3);
}
