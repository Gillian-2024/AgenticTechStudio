/* The big net of shots 1-3: a screen-space mesh that closes over the islands, then breaks into pieces. */
const netSvg = $('net');
const NET = { shards: [] };
(function buildNet() {
  netSvg.innerHTML =
    '<defs><pattern id="netPat" patternUnits="userSpaceOnUse" width="100" height="100">' +
    '<rect data-part="base" width="100" height="100" fill="' + P.net + '" opacity=".08"/>' +
    '<path data-part="gl" d="" fill="none" stroke="#b7cbe6" stroke-width="14" opacity=".38"/>' +
    '<path data-part="ln" d="" fill="none" stroke="' + P.netLine + '" stroke-width="4"/>' +
    '<circle cx="0" cy="0" r="8" fill="' + P.netLine + '"/><circle cx="100" cy="0" r="8" fill="' + P.netLine + '"/>' +
    '<circle cx="0" cy="100" r="8" fill="' + P.netLine + '"/><circle cx="100" cy="100" r="8" fill="' + P.netLine + '"/></pattern></defs>' +
    '<g data-part="root" transform="translate(540,900)">' +
    '<rect data-part="sheet" x="-1300" y="-1600" width="2600" height="3200" fill="url(#netPat)"/>' +
    '<circle data-part="hot" cx="0" cy="0" r="0" fill="' + P.yellow + '" stroke="' + P.paper + '" stroke-width="7"/>' +
    '<g data-part="shards"></g></g>';
  NET.root = netSvg.querySelector('[data-part="root"]');
  NET.pat = netSvg.querySelector('#netPat');
  NET.base = netSvg.querySelector('[data-part="base"]');
  NET.gl = netSvg.querySelector('[data-part="gl"]');
  NET.ln = netSvg.querySelector('[data-part="ln"]');
  NET.sheet = netSvg.querySelector('[data-part="sheet"]');
  NET.hot = netSvg.querySelector('[data-part="hot"]');
  const host = netSvg.querySelector('[data-part="shards"]');

  /* irregular grid: at the cut the pieces still tile the frame exactly, then they fly apart */
  const SC = 7, SR = 12, X0 = -1300, X1 = 1300, Y0 = -1600, Y1 = 1600, V = [];
  for (let r = 0; r <= SR; r++) {
    V.push([]);
    for (let c = 0; c <= SC; c++) {
      const edge = r === 0 || r === SR || c === 0 || c === SC;
      const jx = edge ? 0 : (rnd(r * 31 + c * 7 + 1) - 0.5) * ((X1 - X0) / SC) * 0.55;
      const jy = edge ? 0 : (rnd(r * 17 + c * 13 + 2) - 0.5) * ((Y1 - Y0) / SR) * 0.55;
      V[r].push([X0 + (X1 - X0) * c / SC + jx, Y0 + (Y1 - Y0) * r / SR + jy]);
    }
  }
  for (let r = 0; r < SR; r++) for (let c = 0; c < SC; c++) {
    const q = [V[r][c], V[r][c + 1], V[r + 1][c + 1], V[r + 1][c]];
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    const el = nsvg('path', { d: 'M' + q.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z',
      fill: 'url(#netPat)', stroke: '#dbe7f7', 'stroke-width': 3, 'stroke-linejoin': 'round' }, host);
    el.style.transformOrigin = cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px';
    NET.shards.push({ el: el, cx: cx, cy: cy, dist: Math.hypot(cx, cy), spin: (rnd(r * 7 + c * 3 + 9) - 0.5) * 150 });
  }
})();

function renderNet(t, cam) {
  const live = t < T.shatter + 1.6;
  netSvg.style.display = live ? '' : 'none';
  if (!live) return;
  const broken = t >= T.shatter;
  /* mesh spacing: wide in shot 1, tightening through shot 2 until it closes over the islands */
  const G = lerp(100, 44, eio(prog(t, S(2).start + 0.1, T.netCover)));
  const cover = eio(prog(t, S(2).start + 0.2, T.netCover + 0.15));
  const g = G.toFixed(1);
  NET.pat.setAttribute('width', g); NET.pat.setAttribute('height', g);
  NET.base.setAttribute('width', g); NET.base.setAttribute('height', g);
  NET.base.setAttribute('opacity', lerp(0.08, 1, cover).toFixed(3));
  const d = 'M0 0 H' + g + ' M0 0 V' + g + ' M' + g + ' 0 V' + g + ' M0 ' + g + ' H' + g;
  NET.gl.setAttribute('d', d); NET.ln.setAttribute('d', d);
  NET.sheet.style.display = broken ? 'none' : '';
  /* the net rides the camera push so the frame already moves at t=0 */
  const ns = broken ? 1 : 1 + (cam.s - 0.6) * 0.35;
  NET.root.setAttribute('transform', 'translate(540,900) scale(' + ns.toFixed(3) + ')');
  /* the node that lights up yellow in shot 2 */
  const hk = broken ? 0 : eback(prog(t, T.netNode, T.netNode + 0.3));
  NET.hot.setAttribute('r', (30 * hk * (1 + 0.08 * Math.sin(t * 9))).toFixed(1));
  for (const sh of NET.shards) {
    if (!broken) { sh.el.style.display = 'none'; continue; }
    const u = c01((t - T.shatter - (sh.dist / 2000) * 0.42) / 1.05), k = eo(u);
    put(sh.el, sh.cx / (sh.dist || 1) * sh.dist * 0.6 * k, sh.cy / (sh.dist || 1) * sh.dist * 0.6 * k,
      1 - 0.72 * k, sh.spin * k, 1 - eio(c01(u * 1.3)));
  }
}
