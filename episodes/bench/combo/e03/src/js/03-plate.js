/* 03-plate — 门牌（IP 地址牌）。全片同一块牌：钉上城堡 → 被取下 → 换新 → 出村变虚线。
 * 正面：蓝底四段数字（每段一个 tspan，可单独抬起/变色）；背面：卡槽。 */
const PL_W = 330, PL_H = 80, PL_FS = 40;
/* 量真实字宽（PingFang 的数字宽度不是固定 0.6em），四段按实测宽度排，段与段之间不出现多余空隙 */
let measEl = null;
const meas = (str, fs) => {
  if (!measEl) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    s.setAttribute('style', 'position:absolute;left:0;top:0;width:10px;height:10px;visibility:hidden;overflow:visible');
    measEl = document.createElementNS(NS, 'text');
    measEl.setAttribute('style', 'font-weight:900;font-variant-numeric:tabular-nums');
    s.appendChild(measEl); $('stage').appendChild(s);
  }
  measEl.setAttribute('font-size', fs); measEl.textContent = str;
  return measEl.getComputedTextLength() || str.length * fs * 0.6;
};
const plateLayout = (str, fs) => {
  const segs = String(str).split('.'), ws = segs.map((s, i) => meas(s + (i < segs.length - 1 ? '.' : ''), fs)), total = ws.reduce((a, b) => a + b, 0);
  let x = -total / 2; const pos = ws.map((w) => { const p = x; x += w; return p; });
  return { segs, pos, ws, total, base: fs * 0.36 };
};
function plateSvg(id, o) {
  o = Object.assign({ w: PL_W, h: PL_H, fs: PL_FS }, o || {});
  const w = o.w, h = o.h, fs = o.fs, r = Math.round(h * 0.16);
  return '<svg id="' + id + '" data-plate="1" width="' + w + '" height="' + h + '" viewBox="' + (-w / 2) + ' ' + (-h / 2) + ' ' + w + ' ' + h +
    '" style="overflow:visible;position:absolute;left:' + (-w / 2) + 'px;top:' + (-h / 2) + 'px;transform-origin:' + (w / 2) + 'px ' + (h / 2) + 'px">' +
    '<g data-part="plBackG">' +
    '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + C.sand + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<rect x="' + (-w * 0.34) + '" y="' + (-h * 0.2) + '" width="' + (w * 0.68) + '" height="' + (h * 0.4) + '" rx="' + (h * 0.2) + '" fill="' + C.sandDark + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<rect x="' + (-w * 0.4) + '" y="' + (-h * 0.09) + '" width="' + (w * 0.8) + '" height="' + (h * 0.18) + '" rx="' + (h * 0.09) + '" fill="' + INK + '" opacity=".32"/>' +
    '</g>' +
    '<g data-part="plFrontG">' +
    '<rect data-part="plRect" x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + C.blueSoft + '" stroke="' + C.blue + '" stroke-width="5"/>' +
    '<text data-part="plText" text-anchor="start" font-size="' + fs + '" fill="' + C.blue + '" style="font-weight:900;font-variant-numeric:tabular-nums"></text>' +
    '</g>' +
    '<g data-part="plGlint" opacity="0"><path d="M' + (-w * 0.09) + ' ' + (-h / 2) + ' L' + (w * 0.09) + ' ' + (-h / 2) + ' L' + (-w * 0.05) + ' ' + (h / 2) + ' L' + (-w * 0.23) + ' ' + (h / 2) + ' Z" fill="#fffaf0"/></g>' +
    '</svg>';
}
/* p: x,y 中心 / scale / rot / flip(-1..1 翻面) / back(true 显示背面卡槽) / text / state('normal'|'focus'|'gray')
 *    dashed(0..1 虚线框) / lift[4] 段抬起 px / hot[4] 段高亮 0..1 / glint(-1..1 反光扫过) / opacity / glow(0..1 外发光) */
function platePose(el, p) {
  p = p || {};
  const s = p.scale == null ? 1 : p.scale, op = p.opacity == null ? 1 : p.opacity;
  if (Math.abs(s) < 0.02 || op < 0.01) { el.style.display = 'none'; return; }
  el.style.display = '';
  const fl = p.flip == null ? 1 : p.flip;
  el.style.transform = 'translate(' + (p.x || 0).toFixed(1) + 'px,' + (p.y || 0).toFixed(1) + 'px) rotate(' + (p.rot || 0).toFixed(2) + 'deg) scale(' + (s * Math.max(0.03, Math.abs(fl))).toFixed(3) + ',' + s.toFixed(3) + ')';
  el.style.opacity = op < 1 ? op.toFixed(3) : '';
  const q = (n) => K._.q(el, n), back = p.back === true;
  K._.show(q('plFrontG'), !back); K._.show(q('plBackG'), back);
  const txt = p.text == null ? '' : String(p.text), fs = Number(el.getAttribute('font-size')) || PL_FS;
  const tt = q('plText');
  if (el.__pt !== txt) {
    el.__pt = txt;
    const L = plateLayout(txt, Number(tt.getAttribute('font-size')) || PL_FS);
    tt.innerHTML = L.segs.map((sg, i) => '<tspan x="' + L.pos[i].toFixed(1) + '" y="' + L.base.toFixed(1) + '">' + sg + (i < L.segs.length - 1 ? '.' : '') + '</tspan>').join('');
    el.__ts = Array.from(tt.childNodes); el.__base = L.base;
  }
  const lift = p.lift || [], hot = p.hot || [];
  (el.__ts || []).forEach((n, i) => {
    n.setAttribute('y', (el.__base - (lift[i] || 0)).toFixed(1));
    n.setAttribute('fill', (hot[i] || 0) > 0.5 ? C.yellow : (p.state === 'gray' ? C.gray : C.blue));
  });
  const st = p.state || 'normal', rect = q('plRect'), d = c01(p.dashed || 0);
  const line = st === 'focus' ? C.yellow : st === 'gray' ? C.gray : C.blue;
  rect.setAttribute('stroke', line);
  rect.setAttribute('fill', d > 0.5 ? 'rgba(219,232,251,0)' : st === 'focus' ? C.yellowSoft : st === 'gray' ? C.graySoft : C.blueSoft);
  rect.setAttribute('stroke-dasharray', d > 0.5 ? '14 10' : 'none');
  const g = q('plGlint'), gl = p.glint || 0;
  K._.show(g, gl > 0.01 && gl < 0.99);
  if (gl > 0.01) g.setAttribute('transform', 'translate(' + (lerp(-PL_W * 0.75, PL_W * 0.75, gl)).toFixed(1) + ',0)');
  el.style.filter = (p.glow || 0) > 0.02 ? 'drop-shadow(0 0 ' + (14 * p.glow).toFixed(0) + 'px rgba(242,182,50,' + (0.8 * p.glow).toFixed(2) + '))' : '';
}
