/* 04-world — 世界层：墙面装饰（窗、洞洞板、吊灯、挂钟）、工作台、货架上的盒子、地面道具。 */
const BENCH_X0 = 980, BENCH_X1 = 3230;
const XBOX = 1100, BOX_N = 1400, BOX_M = 1850, LAND_X = 1235, HOLDER_X = 2220, BASKET_X = 2800, BREAD_X = 3000;
const BOX_Y = BENCH_TOP, SLOT_Y = BENCH_TOP - 46, TAG_Y = BENCH_TOP - 116;

/* ---------- 墙面装饰（缓慢呼吸） ---------- */
const winEl = mk('wwall', '<svg id="win" width="440" height="360" viewBox="0 0 440 360" style="position:absolute;left:760px;top:240px">' +
  '<rect x="0" y="0" width="440" height="360" rx="18" fill="#bfe0f2" stroke="' + INK + '" stroke-width="6"/>' +
  '<g data-part="cloud"><ellipse cx="120" cy="120" rx="70" ry="26" fill="#fffaf0"/><ellipse cx="160" cy="104" rx="46" ry="24" fill="#fffaf0"/></g>' +
  '<path d="M220 0 V360 M0 180 H440" stroke="' + INK + '" stroke-width="6"/>' +
  '<rect x="-14" y="346" width="468" height="26" rx="8" fill="' + C.warm + '" stroke="' + INK + '" stroke-width="5"/></svg>');
const pegEl = mk('wwall', '<svg id="peg" width="440" height="340" viewBox="0 0 440 340" style="position:absolute;left:1700px;top:250px">' +
  '<rect x="0" y="0" width="440" height="340" rx="16" fill="#d9cdb9" stroke="' + INK + '" stroke-width="6"/>' +
  '<path d="M40 60 h360 M40 140 h360 M40 220 h360 M40 300 h360" stroke="#b9a88c" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 26"/>' +
  '<g data-part="tool1" transform="translate(110,70)"><rect x="-10" y="0" width="20" height="120" rx="8" fill="' + C.sandDark + '" stroke="' + INK + '" stroke-width="4"/><rect x="-34" y="120" width="68" height="44" rx="8" fill="#9a94a6" stroke="' + INK + '" stroke-width="4"/></g>' +
  '<g data-part="tool2" transform="translate(230,60)"><path d="M0 0 V150" stroke="' + C.sandDark + '" stroke-width="16" stroke-linecap="round"/><path d="M-26 150 h52 l-10 46 h-32 Z" fill="#9a94a6" stroke="' + INK + '" stroke-width="4"/></g>' +
  '<g data-part="tool3" transform="translate(340,70)"><circle r="34" fill="none" stroke="' + INK + '" stroke-width="6"/><circle r="12" fill="' + C.sandDark + '" stroke="' + INK + '" stroke-width="4"/><path d="M0 34 V120" stroke="' + C.sandDark + '" stroke-width="14" stroke-linecap="round"/></g></svg>');
const lampEl = mk('wwall', '<svg id="lamp" width="200" height="340" viewBox="-100 0 200 340" style="overflow:visible;position:absolute;left:1300px;top:0;transform-origin:100px 0">' +
  '<path d="M0 0 V200" stroke="' + INK + '" stroke-width="5"/>' +
  '<path d="M-70 268 L-34 196 h68 L70 268 Z" fill="' + C.yellow + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<path data-part="cone" d="M-70 268 L-150 560 h300 L70 268 Z" fill="#fff1c7" opacity=".35"/></svg>');
const clockEl = mk('wwall', '<svg id="clock" width="180" height="180" viewBox="-90 -90 180 180" style="position:absolute;left:230px;top:310px">' +
  '<circle r="78" fill="' + C.paper + '" stroke="' + INK + '" stroke-width="7"/>' +
  '<path d="M0 -62 V-52 M62 0 H52 M0 62 V52 M-62 0 H-52" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
  '<path d="M0 0 V-40" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
  '<path data-part="sec" d="M0 0 V-54" stroke="' + C.red + '" stroke-width="4" stroke-linecap="round"/>' +
  '<circle r="7" fill="' + INK + '"/></svg>');

/* ---------- 工作台 ---------- */
const benchEl = mk('wbench', '<svg id="bench" width="' + (BENCH_X1 - BENCH_X0) + '" height="' + (GROUND - BENCH_TOP) + '" viewBox="0 0 ' + (BENCH_X1 - BENCH_X0) + ' ' + (GROUND - BENCH_TOP) + '" style="position:absolute;left:' + BENCH_X0 + 'px;top:' + BENCH_TOP + 'px">' +
  '<rect x="30" y="26" width="26" height="' + (GROUND - BENCH_TOP - 26) + '" fill="#a8703f" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="' + (BENCH_X1 - BENCH_X0 - 56) + '" y="26" width="26" height="' + (GROUND - BENCH_TOP - 26) + '" fill="#a8703f" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="0" y="0" width="' + (BENCH_X1 - BENCH_X0) + '" height="30" rx="8" fill="#c9925a" stroke="' + INK + '" stroke-width="5"/></svg>');

/* ---------- 货架上的盒子：x 盒（主角）、两个邻居、面包盒 ---------- */
const boxX = mk('wboxes', boxSvg('boxX', { tag: 'x', value: '5' }));
const boxN = mk('wboxes', boxSvg('boxN', { tag: 'n', value: '7' }));
const boxM = mk('wboxes', boxSvg('boxM', { tag: 'm', value: '2' }));
const boxB = mk('wboxes', boxSvg('boxB', { tag: 'bread', value: '' }));
/* x 盒的值：5 →（镜 3 塞回 6）6 →（镜 10 推入 5）5 →（镜 16 装回 6）6 */
const xValue = (t) => (t < T.put1 ? '5' : t < T.push1 ? '6' : t < T.back1 ? '5' : '6');

/* ---------- 字幕下方的地面道具（两排）。y 都在 1470 以上：任何镜头里都不会钻到字幕条（屏幕 1306–1440）底下 ---------- */
const PROP_SVG = {
  bread: '<svg width="96" height="76" viewBox="0 0 96 76"><path d="M8 62 Q4 26 28 18 Q48 6 68 18 Q92 26 88 62 Z" fill="#e2a55a" stroke="#3b2a5e" stroke-width="4"/><path d="M26 34 q8 -8 16 0 M46 30 q8 -8 16 0" stroke="#fff4e4" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
  cards: '<svg width="110" height="76" viewBox="0 0 110 76"><rect x="6" y="24" width="84" height="44" rx="8" fill="#ece3fb" stroke="#3b2a5e" stroke-width="4"/><rect x="14" y="14" width="84" height="44" rx="8" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/><path d="M26 36 h44" stroke="#7a4fd6" stroke-width="6" stroke-linecap="round"/></svg>',
  box: '<svg width="110" height="96" viewBox="0 0 110 96"><rect x="8" y="22" width="94" height="68" rx="10" fill="#c6bfce" stroke="#3b2a5e" stroke-width="4"/><rect x="22" y="34" width="46" height="20" rx="5" fill="#3d7bd9" stroke="#3b2a5e" stroke-width="3"/></svg>',
  ruler: '<svg width="130" height="44" viewBox="0 0 130 44"><rect x="4" y="12" width="122" height="24" rx="6" fill="#f2b632" stroke="#3b2a5e" stroke-width="4"/><path d="M22 12 v10 M40 12 v14 M58 12 v10 M76 12 v14 M94 12 v10 M112 12 v14" stroke="#3b2a5e" stroke-width="3"/></svg>',
};
const PROPS = [[150, 1470, 'bread'], [390, 1610, 'cards'], [620, 1476, 'ruler'], [860, 1616, 'box'], [1080, 1470, 'cards'], [260, 1750, 'box'], [700, 1760, 'bread'], [980, 1744, 'ruler'],
  [1320, 1470, 'cards'], [1560, 1610, 'bread'], [1800, 1476, 'box'], [2040, 1616, 'ruler'], [2280, 1470, 'bread'], [2480, 1610, 'cards'], [1500, 1756, 'ruler'], [1960, 1760, 'box'], [2420, 1750, 'bread']];
const propEls = PROPS.map(([x, y, k]) => {
  const d = document.createElement('div'); d.className = 'prop'; d.innerHTML = PROP_SVG[k];
  d.style.left = x + 'px'; d.style.top = y + 'px'; $('wprops').appendChild(d);
  const sh = document.createElement('div'); sh.className = 'pshadow'; sh.style.left = x + 'px'; sh.style.top = (y + 62) + 'px'; sh.style.width = '104px';
  $('wprops').insertBefore(sh, d);
  return { d, sh, x, y };
});
$('floor').style.backgroundImage = 'repeating-linear-gradient(90deg,rgba(160,110,62,.13) 0 5px,rgba(160,110,62,0) 5px 210px)';

function renderWall(t, c) {
  const vx = viewX(c), vy = viewY(c);
  const on = (el, x0, x1, y0, y1) => { const v = x1 > vx[0] && x0 < vx[1] && y1 > vy[0] && y0 < vy[1]; el.style.visibility = v ? '' : 'hidden'; return v; };
  if (on(winEl, 760, 1200, 240, 600)) K._.q(winEl, 'cloud').setAttribute('transform', 'translate(' + (30 * Math.sin(t * 0.35)).toFixed(1) + ',0)');
  if (on(pegEl, 1700, 2140, 250, 590)) {
    K._.q(pegEl, 'tool1').setAttribute('transform', 'translate(110,' + (70 + 3 * Math.sin(t * 1.1)).toFixed(1) + ') rotate(' + (2 * Math.sin(t * 0.7)).toFixed(2) + ')');
    K._.q(pegEl, 'tool3').setAttribute('transform', 'translate(340,70) rotate(' + (5 * Math.sin(t * 0.6)).toFixed(2) + ')');
  }
  if (on(lampEl, 1150, 1650, 0, 600)) lampEl.style.transform = 'rotate(' + (1.6 * Math.sin(t * 0.8)).toFixed(3) + 'deg)';
  if (on(clockEl, 230, 410, 310, 490)) K._.q(clockEl, 'sec').setAttribute('transform', 'rotate(' + (t * 6).toFixed(1) + ')');
  propEls.forEach((p) => { const v = p.x - 70 >= vx[0] && p.x + 70 <= vx[1] && p.y - 10 >= vy[0] && p.y + 90 <= vy[1]; p.d.style.visibility = v ? '' : 'hidden'; p.sh.style.visibility = v ? '' : 'hidden'; });
  benchEl.style.visibility = (BENCH_X1 > vx[0] && BENCH_X0 < vx[1]) ? '' : 'hidden';
}

function renderBoxes(t, c) {
  const tagGlow = Math.max(win(t, T.tagGlow, T.tagGlow + 0.9, 0.2), win(t, T.tagBlue, T.tagBlue + 0.8, 0.2), win(t, T.tagStill, T.tagStill + 0.6, 0.18), win(t, T.tagFlash, T.tagFlash + 0.5, 0.16));
  const lid = Math.max(0.45 * win(t, T.lid0, S(10).start, 0.25), win(t, T.back0, T.lidClose + 0.05, 0.22));
  /* recap（镜 22）：x 盒、面包盒飞到一排；x 盒横向留在 recap 位，镜 23 落回台面，比特合上盖后才飞回货架 */
  const rk = recapK(t), bk = boxRecapK(t), bx = lerp(XBOX, RECAP_BX, bk), by = lerp(BOX_Y, RECAP_BY, rk) - 90 * Math.sin(Math.PI * rk);
  /* 镜 2：抽卡副本和槽里那张卡叠在一起会出双重描边。副本出现前先收掉槽里的 5，副本离开卡槽后再淡回来。
     镜 3 回程：6 盖到卡槽上之前，先把槽里那张旧 5 收掉（它正被顶出来），否则两张卡的数字会叠在一起。 */
  const slotOp = Math.min(t < T.pullHide + 0.08 ? 1 - c01((t - T.pullHide) / 0.08) : c01((t - T.pullShow) / 0.15),
    t < T.put1 ? 1 - c01((t - (T.put1 - 0.3)) / 0.12) : 1);
  boxPose(boxX, { x: bx, y: by, tag: 'x', value: xValue(t), valueState: win(t, T.cardFlash, T.cardFlash + 0.5, 0.15) > 0.5 ? 'hot' : 'normal',
    tagGlow, tagInk: win(t, T.tagInk, S(8).start, 0.25), lid, ring: Math.max(win(t, T.glow, S(20).start, 0.2), win(t, T.l1, T.l1 + 0.5, 0.15)), cardOpacity: slotOp });
  showAt(boxX, bx, c, 100);
  boxPose(boxN, { x: BOX_N, y: BOX_Y, tag: 'n', value: '7' }); showAt(boxN, BOX_N, c, 100);
  boxPose(boxM, { x: BOX_M, y: BOX_Y, tag: 'm', value: '2' }); showAt(boxM, BOX_M, c, 100);
  const by2 = lerp(BOX_Y, RECAP_BY, rk);
  boxPose(boxB, { x: BREAD_X, y: by2, tag: 'bread', value: t >= T.put3e ? '3' : '', lid: win(t, T.openB, T.closeB + 0.05, 0.22),
    valueState: win(t, T.put3e, T.put3e + 0.5, 0.15) > 0.5 ? 'hot' : 'normal', ring: win(t, T.l3, T.l3 + 0.5, 0.15) });
  showAt(boxB, BREAD_X, c, 100);
}
