/* ---------- camera, net overlay, transitions ---------- */
function camAt(t) {
  let s = .9, cx = 600, cy = -20;
  const SH = n => S(n).start, T = n => S(n).end;
  if (t < SH(2)) { s = lerp(.9, .95, c01(t / S(1).end)); cx = 600; cy = -20; }
  else if (t < SH(3)) { s = lerp(.95, 1.1, eio((t - SH(2)) / (S(2).end - S(2).start))); cx = 600 + 20 * eio((t - SH(2)) / 1.4); cy = -30; }
  else if (t < SH(4)) { s = .60; cx = 540; cy = -30; }
  else if (t < SH(6)) { const u = (t - SH(4)) / (SH(6) - SH(4)); s = 1.56 + .04 * eio(u); cx = lerp(452, 470, eio(u)); cy = -45; }
  else if (t < SH(7)) { s = 1.26; cx = 560; cy = -50; }
  else if (t < SH(9)) { s = .60; cx = 540; cy = -45; }
  else if (t < SH(10)) { s = 1.5; cx = 560; cy = -45; }
  else if (t < SH(11)) { s = .60; cx = 540; cy = -45; }
  else if (t < SH(12)) { s = 1.82; cx = 430; cy = -62; }
  else if (t < SH(13)) { s = 1.14; cx = 520; cy = -48; }
  else if (t < SH(14)) { s = 1.2; cx = 1050; cy = -42; }
  else if (t < SH(15)) { s = .58; cx = 620; cy = 500; }
  else if (t < SH(16)) { s = .44; cx = 620; cy = 900; }
  else if (t < SH(17)) { const u = (t - SH(16)) / (SH(17) - SH(16)); s = .86 + .18 * eio(u); cx = 540; cy = lerp(-90, -110, eio(u)); }
  else if (t < SH(18)) { s = 1.0; cx = 540; cy = -95; }
  else if (t < SH(19)) { s = 2.0; cx = 502; cy = -25; }
  else if (t < SH(20)) { s = 1.5; cx = 448; cy = -62; }
  else if (t < SH(21)) { const bx = bitAt(t).x; s = 1.2; cx = clamp(bx + 50, 300, 860); cy = 120; }
  else if (t < SH(22)) { s = .52; cx = 620; cy = 620; }
  else if (t < SH(23)) { s = .60; cx = 540; cy = -45; }
  else { s = 1.05; cx = 1000; cy = -40; }
  return { s, cx, cy };
}
function cutDip(t) {
  let op = 0;
  for (let n = 2; n <= 23; n++) {
    if (n === 14 || n === 18 || n === 23) continue;
    const d = Math.abs(t - S(n).start);
    if (d < .085) op = Math.max(op, .5 * (1 - d / .085));
  }
  setOp($('dip'), op);
}

/* ---------- the glowing net over the sea ---------- */
const netCv = $('net'), nctx = netCv.getContext('2d');
const NET_C = { line: 'rgba(96,132,178,.85)', glow: 'rgba(126,176,255,.85)' };
function drawNet(t) {
  nctx.clearRect(0, 0, 1080, 1920);
  if (t >= S(3).start + .95) return false;
  const pre = t < S(3).start;
  const dense = pre ? lerp(94, 64, eio(c01((t - W(2, '均匀') + .08) / 1.05))) : 94;
  const alpha = pre ? (t < S(2).start ? .55 : .82) : .82;
  const u = pre ? 0 : c01((t - (W(3, '其实') - .15)) / .82);
  if (!pre && u >= 1) return false;
  const cols = Math.ceil(1080 / dense) + 4, rows = Math.ceil(1920 / dense) + 4;
  const ox = 540, oy = 960;
  nctx.save();
  nctx.lineWidth = pre ? 2.4 : 2.6;
  nctx.strokeStyle = NET_C.line;
  nctx.shadowColor = NET_C.glow; nctx.shadowBlur = 9;
  const nodes = [];
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) {
    const x = (i - cols / 2) * dense + ox, y = (j - rows / 2) * dense + oy;
    nodes.push({ x, y, i, j });
  }
  const idx = (i, j) => i * (rows + 1) + j;
  // diagonal links; on shatter each link falls on its own
  nctx.globalAlpha = alpha;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const a = nodes[idx(i, j)], b = nodes[idx(i + 1, j + 1)], c = nodes[idx(i + 1, j)], d = nodes[idx(i, j + 1)];
    [a, c].forEach((p, q) => {
      const p2 = q === 0 ? b : d;
      let ax = p.x, ay = p.y, bx = p2.x, by = p2.y;
      if (!pre) {
        const th = .08 + .5 * hash(i * 7.31 + j * 3.17), k = c01((u - th) / (1 - th));
        if (k <= 0) { nctx.globalAlpha = alpha; }
        else {
          const fall = 820 * ei(k), dx = (hash(i * 3.7 + j * 9.1) - .5) * 150 * k;
          ax += dx; ay += fall; bx += dx; by += fall;
          nctx.globalAlpha = alpha * (1 - c01((k - .25) / .75));
        }
      }
      if (ax < -30 || ax > 1110 || ay < -40 || ay > 1980) return;
      nctx.beginPath(); nctx.moveTo(ax, ay); nctx.lineTo(bx, by); nctx.stroke();
    });
  }
  // nodes
  nctx.globalAlpha = alpha;
  nctx.fillStyle = 'rgba(190,212,245,.95)';
  nodes.forEach(n => {
    let x = n.x, y = n.y;
    if (!pre) {
      const th = .08 + .5 * hash(n.i * 7.31 + n.j * 3.17), k = c01((u - th) / (1 - th));
      if (k > 0) { y += 820 * ei(k); x += (hash(n.i * 3.7 + n.j * 9.1) - .5) * 150 * k; nctx.globalAlpha = alpha * (1 - c01((k - .25) / .75)); }
      else nctx.globalAlpha = alpha;
    }
    if (x < -20 || x > 1100 || y < -20 || y > 1940) return;
    nctx.beginPath(); nctx.arc(x, y, pre ? 3.6 : 3, 0, 6.283); nctx.fill();
  });
  // the one node the misconception centres on
  if (pre && t >= W(2, '均匀') - .08) {
    const q = 4 * (rows + 1) + Math.round(rows / 2);
    const f = .5 + .5 * Math.sin((t - W(2, '均匀') + .08) * 7);
    const n = nodes[Math.min(nodes.length - 1, q)];
    nctx.globalAlpha = 1; nctx.shadowColor = 'rgba(242,182,50,.95)'; nctx.shadowBlur = 34;
    nctx.fillStyle = C.yellow;
    nctx.beginPath(); nctx.arc(n.x, n.y, 10 + 8 * f, 0, 6.283); nctx.fill();
    nctx.strokeStyle = 'rgba(242,182,50,.65)'; nctx.lineWidth = 5;
    nctx.beginPath(); nctx.arc(n.x, n.y, 28 + 16 * f, 0, 6.283); nctx.stroke();
  }
  nctx.restore();
  return true;
}
