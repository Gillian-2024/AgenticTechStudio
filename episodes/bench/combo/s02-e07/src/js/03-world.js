/* 03-world — 作坊静态场景：地板、地面道具、吊灯、货架上的蓝签盒子、工作台。全部是 t 的纯函数。 */
/* 地面道具（字幕下方两排，作坊相关） */
const PROP_SVG = {
  crate: '<svg width="150" height="110" viewBox="0 0 150 110"><rect x="8" y="20" width="134" height="84" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/><path d="M8 48 H142 M8 76 H142 M46 20 V104 M104 20 V104" stroke="#3b2a5e" stroke-width="5" opacity=".45"/></svg>',
  spool: '<svg width="120" height="110" viewBox="0 0 120 110"><rect x="14" y="10" width="92" height="16" rx="7" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/><rect x="26" y="26" width="68" height="60" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6"/><rect x="14" y="86" width="92" height="16" rx="7" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/></svg>',
  tools: '<svg width="160" height="100" viewBox="0 0 160 100"><rect x="10" y="34" width="140" height="60" rx="10" fill="#9a94a6" stroke="#3b2a5e" stroke-width="6"/><path d="M52 34 V20 H108 V34" fill="none" stroke="#3b2a5e" stroke-width="6"/><rect x="10" y="54" width="140" height="8" fill="#3b2a5e" opacity=".35"/></svg>',
  jar: '<svg width="110" height="110" viewBox="0 0 110 110"><rect x="30" y="10" width="50" height="16" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/><rect x="18" y="26" width="74" height="78" rx="14" fill="#fffaf0" stroke="#3b2a5e" stroke-width="6"/><circle cx="42" cy="84" r="9" fill="#e98fae"/><circle cx="64" cy="88" r="8" fill="#8fb7d9"/><circle cx="54" cy="70" r="8" fill="#f2b632"/></svg>',
  chips: '<svg width="150" height="70" viewBox="0 0 150 70"><path d="M10 58 q10 -26 30 -8 q8 -30 30 -6 q14 -22 30 4 q12 -10 24 10 Z" fill="#e0b57c" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>',
  brush: '<svg width="140" height="90" viewBox="0 0 140 90"><rect x="8" y="38" width="84" height="20" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/><path d="M92 34 h22 q18 14 0 28 h-22 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/></svg>',
};
const PROPS = [['crate', 150, 1470], ['spool', 400, 1480], ['jar', 660, 1474], ['tools', 930, 1478],
  ['chips', 250, 1650], ['crate', 540, 1640], ['brush', 830, 1652]];
const propEls = PROPS.map(([k, x, y]) => { const d = document.createElement('div'); d.className = 'prop';
  d.innerHTML = '<svg width="150" height="126" viewBox="0 0 150 126"><ellipse cx="75" cy="112" rx="66" ry="11" fill="rgba(122,84,46,.2)"/>' + PROP_SVG[k].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>';
  d.style.left = x + 'px'; d.style.top = (y - 16) + 'px'; $('fprops').appendChild(d); return d; });

/* 墙上挂板：填掉货架和工作台之间的空墙，不带文字 */
$('peg').innerHTML = '<svg width="580" height="230" viewBox="0 0 580 230">' +
  '<rect x="6" y="6" width="568" height="218" rx="18" fill="#e2d6c0" stroke="#3b2a5e" stroke-width="6"/>' +
  '<g stroke="#c9b79a" stroke-width="5" stroke-linecap="round">' +
  [40, 90, 140, 190, 240, 290, 340, 390, 440, 490, 540].map((x) => '<path d="M' + x + ' 30 V200"/>').join('') + '</g>' +
  '<rect x="70" y="46" width="150" height="26" rx="8" fill="#b97a4a" stroke="#3b2a5e" stroke-width="5"/>' +
  '<rect x="96" y="72" width="26" height="104" rx="8" fill="#b97a4a" stroke="#3b2a5e" stroke-width="5"/>' +
  '<path d="M270 52 h116 v34 l-58 118 h-40 l58 -118 Z" fill="#9a94a6" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/>' +
  '<rect x="250" y="52" width="30" height="150" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/>' +
  '<circle cx="480" cy="96" r="44" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="5"/><circle cx="480" cy="96" r="14" fill="#3b2a5e" opacity=".4"/>' +
  '<rect x="430" y="160" width="104" height="22" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/></svg>';

/* 货架：两排各三格，每格一只灰盒 + 蓝名签（变量盒，E2 的旧形象）；右下一格空着，镜 20 用 */
const SHELF_TAGS = ['x', 'n', 'sum', 'i', 's'];
const SHELF_COL = [0, 1, 2, 0, 2];   // 第二排中间那格空着，镜 20 用
const shelfBoxes = SHELF_TAGS.map((tag, k) => { const row = k < 3 ? 0 : 1, col = SHELF_COL[k];
  const b = document.createElement('div'); b.className = 'sbox'; b.style.left = (col * 200 + 44) + 'px';
  b.style.top = (row * 150 + 52) + 'px'; b.innerHTML = '<i class="txt">' + tag + '</i>'; $('shelf').appendChild(b); return b; });
/* 镜 20 的蓝签盒子（变量）和放进同一格的小册子（函数） */
const cellBox = mk('shelf', '<div class="sbox" id="cbox" style="left:290px;top:229px;transform-origin:0 0"><i class="txt">x</i></div>');

function renderWorld(t, c) {
  /* 吊灯：慢摆 */
  const lx = 540, la = 3.2 * Math.sin(t * 0.9);
  $('lamp').style.transform = 'translate(' + lx + 'px,150px) rotate(' + la.toFixed(2) + 'deg)';
  showFull($('lamp'), lx - 90, lx + 90, c);
  /* 镜 13–18：代码板占了墙面，货架先收起来 */
  const sv = 1 - win(t, S(13).start - 0.2, S(19).start + 0.1, 0.35);
  const sh = $('shelf'); sh.style.opacity = f3(Math.max(0, sv));
  showFullXY(sh, 240, 840, 250, 550, c);
  showFull($('peg'), 250, 830, c);
  /* 镜 20：盒子从下面滑进右下一格 */
  const kb = eio((t - (T.boxIn - 0.35)) / 0.6);
  cellBox.style.visibility = (kb > 0.004 && sv > 0.5) ? '' : 'hidden';
  if (kb > 0.004) cellBox.style.transform = 'translate(0px,' + f1((1 - kb) * 240) + 'px) scale(0.8)';
  propEls.forEach((d, i) => { const x = PROPS[i][1], y = PROPS[i][2]; showFullXY(d, x - 80, x + 80, y - 20, y + 110, c); });
  showIn($('cards'), 340, 1180, c, 1100, 1250);
}
