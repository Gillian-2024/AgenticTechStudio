/* 04-bit — 比特（沿用 S01 老鼠，卸下信封、系上围裙）。手臂单独画在 #arms 层，可越过工作台伸到道具上。 */
const BIT_X = 320, BIT_S = 1.7, FUR = '#c7bfd6';
/* rig 自带的 viewBox 留了大片空白（320×480），这里收紧到角色实际占的框，元素才不会出框被审计判错 */
const BV = { x: -140, y: -205, w: 220, h: 212 };
const bitEl = mk('bit', R.svg('bitrig', { body: FUR, sign: false, scale: BIT_S }));
bitEl.setAttribute('viewBox', BV.x + ' ' + BV.y + ' ' + BV.w + ' ' + BV.h);
bitEl.setAttribute('width', BV.w * BIT_S); bitEl.setAttribute('height', BV.h * BIT_S);   // id 不能叫 bit：会撞上 #bit 的容器样式
const bitShadow = document.createElement('div'); bitShadow.className = 'shadow'; $('bit').appendChild(bitShadow);
$('bit').style.top = GROUND + 'px';          // rig 的原点 = 两脚之间的地面点
/* 围裙：插在 chest 之后、head 之前，头会盖住围裙上沿 */
(function apron() {
  const chest = bitEl.querySelector('[data-part="chest"]');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('data-part', 'apron');
  g.innerHTML = '<path d="M-30 -96 L30 -96 L40 -44 L-40 -44 Z" fill="#f0d9b5" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-40 -44 L40 -44 L48 -16 L-48 -16 Z" fill="#f0d9b5" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-30 -96 L-22 -114 M30 -96 L22 -114" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="-17" y="-40" width="34" height="18" rx="5" fill="#e3c191" stroke="#3b2a5e" stroke-width="3"/>';
  chest.parentNode.insertBefore(g, chest.nextSibling);
  const hand = bitEl.querySelector('[data-part="hand"]'); if (hand) hand.setAttribute('visibility', 'hidden');
})();

/* 手臂层：两条手臂 + 两只手，坐标是世界坐标 */
const ARM = mk('arms', '<svg width="2400" height="2400" viewBox="-400 -400 2400 2400" style="overflow:visible;position:absolute;left:-400px;top:-400px">' +
  '<g id="armL"><path stroke="#3b2a5e" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path stroke="' + FUR + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle r="17" fill="' + FUR + '" stroke="#3b2a5e" stroke-width="5"/></g>' +
  '<g id="armR"><path stroke="#3b2a5e" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path stroke="' + FUR + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle r="17" fill="' + FUR + '" stroke="#3b2a5e" stroke-width="5"/></g></svg>');
const armG = { L: ARM.querySelector('#armL'), R: ARM.querySelector('#armR') };

/* 站位：镜 1–6 在桌左；镜 7 起走到套娃工位旁边（手臂够得着道具）；镜 16 再往右一步跟到套娃排；
   镜 13 / 19 是硬切，直接回桌左。 */
const BIT_X0 = BIT_X, WORK_X = 380, RIP_X = 450;
const bitXAt = (t) => {
  if (t >= S(16).start && t < S(19).start - 0.15) return lerp(WORK_X, RIP_X, eio((t - S(16).start) / 0.45));
  if (t >= S(13).start) return BIT_X0;
  return lerp(BIT_X0, WORK_X, eio((t - S(7).start) / 0.5));
};
/* 肩在胸口两侧、头和耳朵的下方（头宽 ±95、耳朵 ±129，肩在 ±112），手臂从身体外侧伸出去，不会横跨脸 */
const SHX = 112, SHY = GROUND - 88 * BIT_S;
const SH = { L: [-SHX, SHY], R: [SHX, SHY] };          // 相对 bitX
const REST = { L: [-128, 1212], R: [128, 1212] };      // 相对 bitX：自然下垂，肘微弯
const restAt = (t) => { const x = bitXAt(t); return { L: [x + REST.L[0], REST.L[1]], R: [x + REST.R[0], REST.R[1]] }; };
const ARM_SEG = 85;                                     // 上臂 / 前臂各 85，全长 170；等长不拉伸

/* 肩—肘—手三段：两段等长，肘部弯出去；目标够不着时手停在够得着的最远处（靠迈步解决，不拉长手臂） */
function armSolve(sx0, sy0, hx, hy, side) {
  let dx = hx - sx0, dy = hy - sy0, d = Math.hypot(dx, dy) || 1e-6;
  const maxD = 2 * ARM_SEG - 1;
  if (d > maxD) { const k = maxD / d; dx *= k; dy *= k; d = maxD; }
  const minD = 34;
  if (d < minD) { const k = minD / d; dx *= k; dy *= k; d = minD; }
  const hh = Math.sqrt(Math.max(0, ARM_SEG * ARM_SEG - (d / 2) * (d / 2)));
  const px = -dy / d, py = dx / d;
  const s = Math.abs(py) > 0.25 ? (py > 0 ? 1 : -1) : (px * side > 0 ? 1 : -1);   // 肘朝下；手臂水平时肘朝外
  const ex = sx0 + dx / 2 + px * hh * s, ey = sy0 + dy / 2 + py * hh * s;
  return { d: 'M' + f1(sx0) + ' ' + f1(sy0) + ' L' + f1(ex) + ' ' + f1(ey) + ' L' + f1(sx0 + dx) + ' ' + f1(sy0 + dy), ex, ey, hx: sx0 + dx, hy: sy0 + dy };
}

/* 手的关键帧：[时刻, 左手 xy, 右手 xy]；相邻两帧之间用 eio 插值 */
const HK = [];
const hk = (t, L, Rr) => { const r = restAt(t); HK.push([t, L || r.L, Rr || r.R]); };
const P = { x: 600, y: 1070 };                       // 套娃工作位
/* 抓取点：套娃左侧最宽处（手心贴道具轮廓，不留缝） */
const grip = (k, cx, base) => [cx - DW[k] / 2 - 2, base - DH[k] * 0.38];

/* 所有手部目标都在肩的 170px 半径内，且不落在头/耳朵的框里（手臂不穿脸）。套娃一律右手抓左侧最宽处。 */
const G = (k) => grip(k, P.x, P.y), RG = (k) => grip(k, ROWX[k], ROW_Y);
const HIPS = (t) => { const x = bitXAt(t); return { L: [x - 76, GROUND - 100], R: [x + 76, GROUND - 100] }; };
/* 小册子立在比特右侧（x=705），封面朝比特：翻开时手从封面外缘往书脊推，全程不挡脸 */
hk(0); hk(T.open1 - 0.32);
hk(T.open1, null, [500, 1010]); hk(T.open1 + 0.45, null, [575, 1020]);   // 翻开封面，手推到书脊
hk(T.turn - 0.12, null, [520, 965]); hk(T.turn + 0.4, null, [570, 1010]);   // 翻页
hk(T.pull - 0.08, null, [530, 1030]); hk(T.pullEnd, null, [560, 1010]);    // 抽出凹槽里的第二本
hk(S(4).start - 0.07, null, [530, 980]);                              // 右手把 B 本往上一挑
hk(S(4).start + 0.40, [128, 1040], [560, 1040]); hk(S(4).end - 0.05, [128, 1040], [560, 1040]);   // 左手接住，一手一本
hk(S(4).end + 0.08, [150, 980], [560, 1040]);                        // 左手把 B 本抛回去
hk(T.stack + 0.3, null, [560, 1064]); hk(T.stack + 0.75);             // 两本叠回桌上
hk(T.loop0, null, [515, 1005]); hk(T.loop1, null, [550, 990]); hk(T.loop1 + 0.55);   // 手指顺着箭头从页面上方绕出去
hk(T.lift0 - 0.25); hk(T.lift0 + 0.3, null, G(0));                        // 捧起最大一只
hk(T.open2 - 0.18, null, G(0)); hk(T.open2 + 0.42, null, [P.x - 52, P.y - 70]);   // 拧开，里面坐着第二只
hk(T.open3 - 0.2, null, G(1)); hk(T.open3 + 0.4, null, [P.x - 46, P.y - 62]);
hk(T.open4 - 0.2, null, G(2)); hk(T.open4 + 0.4, null, [P.x - 40, P.y - 56]);
hk(S(9).start + 0.05, null, G(3)); hk(S(9).start + 0.45, null, G(4));
hk(T.pry0 - 0.1, null, [P.x + 4, P.y - 88]);                              // 抠盖子
hk(T.knock1 - 0.12, null, [P.x + 4, P.y - 88]); hk(T.knock1, null, [P.x + 8, P.y - 72]);   // 敲两下
hk(T.knock2 - 0.12, null, [P.x + 4, P.y - 88]); hk(T.knock2, null, [P.x + 8, P.y - 72]);
hk(T.nod + 0.3, null, G(4)); hk(T.back2 - 0.2, null, G(4));               // 停手、点头
hk(T.back2 + 0.35, null, G(3)); hk(T.back3 + 0.35, null, G(2));           // 一层层装回去
hk(T.back4 + 0.35, null, G(1)); hk(T.back5 + 0.35, null, G(0));
hk(T.pat - 0.4, null, G(0));                                              // 拍拍它
hk(T.pat - 0.18, null, [P.x - 56, P.y - 122]); hk(T.pat, null, [P.x - 58, P.y - 96]);
hk(T.pat + 0.22, null, [P.x - 56, P.y - 122]); hk(T.pat + 0.45, null, [P.x - 58, P.y - 96]);
hk(T.pat + 0.8, HIPS(T.pat + 0.8).L, HIPS(T.pat + 0.8).R);                // 叉腰
hk(S(13).start - 0.12, HIPS(S(13).start - 0.12).L, HIPS(S(13).start - 0.12).R);
hk(S(13).start); hk(S(13).start + 0.3);                                   // 硬切回桌左
hk(T.poke - 0.25); hk(T.poke, null, [452, 985]); hk(T.poke + 0.4);        // 跳起来戳一下代码板
hk(S(16).start + 0.3, null, RG(0));                                       // 镜 16：跟到套娃排
hk(RIP[0] - 0.1, null, RG(0)); hk(RIP[0] + 0.15, null, [RG(0)[0], RG(0)[1] + 16]);
hk(RIP[1] - 0.08, null, RG(1)); hk(RIP[1] + 0.15, null, [RG(1)[0], RG(1)[1] + 16]);
hk(S(19).start - 0.25, null, RG(1)); hk(S(19).start - 0.12); hk(TOTAL);   // 镜 19 硬切：手回位

function handAt(t) {
  if (t <= HK[0][0]) return { L: HK[0][1], R: HK[0][2] };
  for (let i = 1; i < HK.length; i++) if (t <= HK[i][0]) {
    const a = HK[i - 1], b = HK[i], k = eio((t - a[0]) / Math.max(1e-3, b[0] - a[0]));
    return { L: [lerp(a[1][0], b[1][0], k), lerp(a[1][1], b[1][1], k)], R: [lerp(a[2][0], b[2][0], k), lerp(a[2][1], b[2][1], k)] };
  }
  const z = HK[HK.length - 1]; return { L: z[1], R: z[2] };
}

/* 比特的表演：头转向、表情、点头、蹦跳。全部由 T 里的时刻驱动。 */
function bitPose(t) {
  const seed = 7;
  let d = {};
  const lookR = (a, b) => { const u = R.local(t, a, b - a); return u != null ? R.lookAt(u, 1) : null; };
  let look = lookR(0, T.open1 - 0.3) || lookR(T.stack, T.loop0) || lookR(T.loop1 + 0.4, T.lift0) ||
    lookR(T.lift0, T.nod) || lookR(T.back2, T.pat) || lookR(S(13).start, S(16).start);
  if (t >= T.pat + 0.8 && t < S(13).start) look = { headTurn: 0.2, headTilt: -4 };
  /* 镜 4：左右来回看 + 眨眼 + 歪头 */
  const u4 = R.local(t, T.lookLR, 0.95);
  if (u4 != null) { const s = Math.sin(u4 * Math.PI * 2); d = { headTurn: 0.9 * s, headTilt: 8 * s, eyes: Math.abs(s) > 0.3 ? 'wide' : '', mouth: 'o' };
    const b = (t - T.lookLR - 0.3) / 0.13; if (b > 0 && b < 1) d.blink = bump(b); }
  /* 镜 10：停手、点头 */
  const un = R.local(t, T.nod, 0.7);
  if (un != null) { const b = bump(un); d = { headTilt: 14 * b, squash: 0.16 * b, eyes: b > 0.4 ? 'happy' : '', mouth: 'smile' }; }
  /* 镜 12：拍拍它、叉腰 */
  const up = R.local(t, T.pat, 0.9);
  if (up != null) { const b = bump(up); d = { squash: 0.1 * b, eyes: 'happy', mouth: 'smile', chestPuff: 0.5 * eio(up / 0.3) }; }
  /* 镜 15：跳起来戳一下代码板 */
  const uk = R.local(t, T.poke - 0.2, 0.6);
  if (uk != null) { const b = bump(uk); d = { y: -40 * b, lean: 7 * b, squash: 0.1 * b, eyes: 'happy', mouth: 'o' }; }
  /* 镜 16：猛拆，越拆越快 —— 身体跟着抖 */
  if (t >= T.rip0 && t < T.redAll) { const k = c01((t - T.rip0) / (T.rip1 - T.rip0 + 0.4)); const f = 4 + 10 * k;
    d = { squash: 0.14 * Math.abs(Math.sin(t * f)), lean: 6 * Math.sin(t * f), eyes: 'wide', mouth: 'o', headTilt: 6 * Math.sin(t * f * 0.5) }; }
  /* 镜 9：抠不动、敲两下 —— 皱眉用力 */
  if (t >= T.pry0 && t < T.nod) d = { eyes: 'closed', mouth: 'flat', squash: 0.1, lean: 5 };
  const p = R.compose({ x: bitXAt(t), headTurn: 0.55 }, R.idleBreath(t, seed), R.blinkAt(t, seed), look, d);
  return p;
}

function renderBit(t, c, vis) {
  const p = bitPose(t);
  R.pose(bitEl, p);
  /* 眨眼最闭的那一帧眼睛会被压成一条细线（审计判 SLIVER）：给个下限，闭眼仍然读得出来 */
  if ((p.blink || 0) > 0.6) bitEl.querySelector('[data-part="eyes"]').setAttribute('transform', 'translate(0,-6) scale(1,0.36) translate(0,6)');
  bitEl.style.transform = 'translate(' + f1(p.x + BV.x * BIT_S) + 'px,' + f1(BV.y * BIT_S) + 'px)';
  const on = vis > 0.004 && showFull(bitEl, p.x + BV.x * BIT_S, p.x + (BV.x + BV.w) * BIT_S, c);
  const vo = vis >= 1 ? '' : f3(vis);                     // 镜 20 转场：整体淡出，不突然消失
  bitEl.style.opacity = vo; bitShadow.style.opacity = vo;
  bitEl.style.visibility = on ? '' : 'hidden'; bitShadow.style.visibility = on ? '' : 'hidden';
  /* 尾巴尖会甩到角色框外：镜头推近、尾巴快出画面时先收起来，避免半个元件出框 */
  const tailTip = sx(c, p.x - 170 * BIT_S);
  bitEl.querySelector('[data-part="tail"]').style.display = tailTip < 6 ? 'none' : '';   // display:none 才不会算进父组的包围盒
  const s = R.shadow(p); bitShadow.style.transform = 'translate(' + f1(s.x) + 'px,0px) scale(' + f3(s.scaleX) + ',' + f3(s.scaleY) + ')';
  const h = handAt(t), v = viewX(c);
  ['L', 'R'].forEach((k) => {
    const side = k === 'R' ? 1 : -1;
    let sx0 = p.x + SH[k][0]; const sy0 = SH[k][1] + (p.y || 0);
    const hx = h[k][0], hy = h[k][1];
    if (sx0 < v[0] + 6) sx0 = v[0] + 6;   // 特写时肩在框外：手臂从画面左缘进来，元素不会出框
    const g = armG[k];
    const a = armSolve(sx0, sy0, hx, hy, side);
    /* 手臂：手和肘都在画面里才画（特写时肩在框外，手臂从画面左缘进来）；出框就整条收掉，不留半个元件 */
    const armOn = vis > 0.004 && a.hx > v[0] - 10 && a.hx < v[1] + 10 && a.ex > v[0] - 10 && a.ex < v[1] + 10;
    g.style.visibility = armOn ? '' : 'hidden';
    g.style.opacity = vo;
    if (!armOn) return;
    g.querySelectorAll('path').forEach((q) => q.setAttribute('d', a.d));
    g.querySelector('circle').setAttribute('cx', f1(a.hx)); g.querySelector('circle').setAttribute('cy', f1(a.hy));
  });
}
