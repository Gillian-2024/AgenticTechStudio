/* ============ 04-hook：开场那张「方格大网」 ============
   网线一格一格微微起伏（镜 1）；镜 2 从画面正中间崩断，每块节点落回各自的村，围成篱笆圈。
   节点先换算成世界坐标，再按当前相机投到屏幕，所以镜头下压时网跟着地面一起放大。 */
const net = $('net'), ctx = net.getContext('2d');
const NS = 78, NN = [];
for (let j = -1; j <= 25; j++) for (let i = -1; i <= 14; i++) {
  const sx = i * NS + 12, sy = j * NS - 20;   // 不做隔行错位：整齐的方格网
  NN.push({ i, j, sx, sy, wx: WIDE.x + (sx - SCX) / WIDE.s, wy: WIDE.y + (sy - SCY) / WIDE.s });
}
const wideScr = (x, y) => ({ x: (x - WIDE.x) * WIDE.s + SCX, y: (y - WIDE.y) * WIDE.s + SCY });
NN.forEach((n) => {
  let best = null, bd = 1e9;
  VIL.forEach((v) => { const p = wideScr(v.x, v.y - 30), d = Math.hypot(p.x - n.sx, p.y - n.sy); if (d < bd) { bd = d; best = v; } });
  n.c = best; n.d = Math.hypot(n.sx - 540, n.sy - 960);
});
VIL.forEach((v) => {
  const m = NN.filter((n) => n.c === v);
  v.ccx = m.reduce((s, n) => s + n.sx, 0) / Math.max(1, m.length);
  v.ccy = m.reduce((s, n) => s + n.sy, 0) / Math.max(1, m.length);
  v.cwx = WIDE.x + (v.ccx - SCX) / WIDE.s; v.cwy = WIDE.y + (v.ccy - SCY) / WIDE.s;
});
const NIDX = {}; NN.forEach((n, q) => { NIDX[n.i + ',' + n.j] = q; });
const SPLIT = S(2).start, NET_END = SPLIT + 0.9;
function drawNet(t) {
  ctx.clearRect(0, 0, 1080, 1920);
  if (t >= NET_END) return false;
  const pre = t < SPLIT, rel = cam.s / WIDE.s;
  const P = NN.map((n) => {
    const u = scr(n.wx + 16 * Math.sin(t * 1.7 + n.j * 0.6), n.wy + 18 * Math.sin(t * 1.3 + n.i * 0.7));
    if (pre) return u;
    // 从正中间开始崩断：离画面中心越远，起掉越晚
    const k = 1 - 0.86 * eio(c01((t - SPLIT - 0.42 * c01(n.d / 1100)) / 0.5));
    const v = n.c, c = scr(v.x, v.y - 30), cc = scr(v.cwx, v.cwy);
    return { x: c.x + (u.x - cc.x) * k, y: c.y + (u.y - cc.y) * k };
  });
  const al = pre ? 1 : 1 - c01((t - SPLIT - 0.3) / 0.55);
  if (al <= 0.01) return false;
  ctx.globalAlpha = al; ctx.lineWidth = pre ? 3 : 2.4; ctx.strokeStyle = 'rgba(140,170,215,.78)';
  ctx.shadowColor = 'rgba(120,170,255,.85)'; ctx.shadowBlur = 10;
  ctx.beginPath();
  NN.forEach((n, q) => {
    [[1, 0], [0, 1]].forEach(([di, dj]) => {   // 方格网：只连右邻和下邻
      const r = NIDX[(n.i + di) + ',' + (n.j + dj)]; if (r == null) return;
      if (!pre && NN[r].c !== n.c) return;   // 崩断后只连同一村的节点：网裂成一块一块
      ctx.moveTo(P[q].x, P[q].y); ctx.lineTo(P[r].x, P[r].y);
    });
  });
  ctx.stroke(); ctx.shadowBlur = 14; ctx.fillStyle = 'rgba(190,210,240,.95)';
  NN.forEach((n, q) => { ctx.beginPath(); ctx.arc(P[q].x, P[q].y, pre ? 5 : 3.6, 0, 6.283); ctx.fill(); });
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  return true;
}
