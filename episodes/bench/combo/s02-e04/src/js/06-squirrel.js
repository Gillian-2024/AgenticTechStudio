/* 06-squirrel — 计数松鼠（循环）和它手里的计数器：数字窗、指针表、目标牌「10」、按钮。 */
const SQ_S = 1.25;
const sqShadow = document.createElement('div'); sqShadow.className = 'shadow'; $('wsq').appendChild(sqShadow);
const sqEl = mk('wsq',
  '<svg id="sq" viewBox="-84 -304 168 312" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<g data-part="body">' +
  '<g data-part="tail"><path d="M-24 -36 C-96 -40 -92 -210 -52 -262 C-30 -290 4 -268 -6 -232 C-16 -196 8 -120 -4 -60 Z" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<path d="M-46 -90 C-74 -120 -66 -196 -42 -232" stroke="' + C.sqBelly + '" stroke-width="10" fill="none" stroke-linecap="round" opacity=".75"/></g>' +
  '<ellipse cx="-28" cy="-8" rx="22" ry="10" fill="#b9693a" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<ellipse cx="28" cy="-8" rx="22" ry="10" fill="#b9693a" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<g data-part="chest"><ellipse cx="0" cy="-98" rx="64" ry="74" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<ellipse cx="0" cy="-88" rx="40" ry="50" fill="' + C.sqBelly + '" opacity=".85"/></g>' +
  '<g data-part="head" transform="translate(0,-205)">' +
  '<g data-part="ears"><path d="M-50 -26 L-42 -72 L-16 -40 Z" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<path d="M50 -26 L42 -72 L16 -40 Z" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/></g>' +
  '<ellipse cx="0" cy="0" rx="60" ry="52" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<ellipse cx="0" cy="16" rx="34" ry="24" fill="' + C.sqBelly + '" opacity=".9"/>' +
  '<g data-part="face">' +
  '<g data-part="eyes">' +
  '<g data-eye="open"><circle cx="-22" cy="-6" r="8" fill="' + C.ink + '"/><circle cx="22" cy="-6" r="8" fill="' + C.ink + '"/><circle cx="-19" cy="-9" r="2.6" fill="#fffaf0"/><circle cx="25" cy="-9" r="2.6" fill="#fffaf0"/></g>' +
  '<g data-eye="wide"><circle cx="-22" cy="-7" r="11" fill="#fffaf0" stroke="' + C.ink + '" stroke-width="3"/><circle cx="22" cy="-7" r="11" fill="#fffaf0" stroke="' + C.ink + '" stroke-width="3"/><circle cx="-22" cy="-7" r="5" fill="' + C.ink + '"/><circle cx="22" cy="-7" r="5" fill="' + C.ink + '"/></g>' +
  '<g data-eye="happy"><path d="M-32 -4 q10 -12 20 0 M12 -4 q10 -12 20 0" stroke="' + C.ink + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
  '<g data-eye="closed"><path d="M-31 -3 q9 -7 18 0 M13 -3 q9 -7 18 0" stroke="' + C.ink + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
  '</g>' +
  '<circle cx="-36" cy="16" r="9" fill="#f08aa6" opacity=".45"/><circle cx="36" cy="16" r="9" fill="#f08aa6" opacity=".45"/>' +
  '<path d="M-9 6 L9 6 L0 17 Z" fill="' + C.ink + '"/>' +
  '<g data-part="mouth"><path data-mouth="smile" d="M-9 26 q9 8 18 0" stroke="' + C.ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
  '<ellipse data-mouth="o" cx="0" cy="29" rx="6" ry="7" fill="' + C.ink + '"/><path data-mouth="flat" d="M-8 28 h16" stroke="' + C.ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>' +
  '</g></g>' +
  '<path data-part="armL" fill="none" stroke="' + C.ink + '" stroke-width="20" stroke-linecap="round"/><path data-part="armL2" fill="none" stroke="' + C.sq + '" stroke-width="12" stroke-linecap="round"/>' +
  '<path data-part="armR" fill="none" stroke="' + C.ink + '" stroke-width="20" stroke-linecap="round"/><path data-part="armR2" fill="none" stroke="' + C.sq + '" stroke-width="12" stroke-linecap="round"/>' +
  '<circle data-part="pawL" cx="-118" cy="-116" r="13" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<circle data-part="pawR" cx="118" cy="-116" r="13" fill="' + C.sq + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '</g></svg>');
shrink(sqEl, [-84, -304, 168, 312], SQ_S);
const sqQ = (n) => sqEl.querySelector('[data-part="' + n + '"]');
const SQ = { body: sqQ('body'), tail: sqQ('tail'), chest: sqQ('chest'), head: sqQ('head'), face: sqQ('face'), eyes: sqQ('eyes'), mouth: sqQ('mouth'), armL: sqQ('armL'), armL2: sqQ('armL2'), armR: sqQ('armR'), armR2: sqQ('armR2'), pawL: sqQ('pawL'), pawR: sqQ('pawR') };
const sqEye = {}, sqMouth = {};
sqEl.querySelectorAll('[data-eye]').forEach((g) => (sqEye[g.getAttribute('data-eye')] = g));
sqEl.querySelectorAll('[data-mouth]').forEach((g) => (sqMouth[g.getAttribute('data-mouth')] = g));

/* 计数器：数字窗 + 指针表（0–10）+ 目标牌「10」+ 按钮 */
const cntEl = mk('wsq',
  '<svg id="cnt" viewBox="-124 -206 272 264" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<g data-part="cbtn"><rect x="-112" y="-78" width="60" height="24" rx="8" fill="' + C.warm + '" stroke="' + C.ink + '" stroke-width="4"/></g>' +
  '<path d="M-38 -56 A38 38 0 0 1 38 -56" fill="none" stroke="' + C.grayLine + '" stroke-width="7" stroke-linecap="round"/>' +
  '<path d="M-38 -56 h-7 M0 -94 v-7 M38 -56 h7" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' +
  '<g data-part="needle" transform="translate(0,-56)"><path d="M0 0 L0 -28" stroke="' + C.ink + '" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="0" r="6" fill="' + C.ink + '"/></g>' +
  '<rect data-part="box" x="-120" y="-56" width="240" height="112" rx="18" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect data-part="win" x="-106" y="-34" width="212" height="74" rx="10" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<text data-part="num" x="0" y="24" text-anchor="middle" font-size="64" fill="' + C.ink + '" style="font-weight:900;font-variant-numeric:tabular-nums;font-family:inherit">0</text>' +
  '<g data-part="target"><path d="M108 -56 V-150" stroke="' + C.ink + '" stroke-width="5" stroke-linecap="round"/>' +
  '<rect data-part="trect" x="72" y="-200" width="72" height="50" rx="9" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<text data-part="tnum" x="108" y="-164" text-anchor="middle" font-size="34" fill="' + C.ink + '" style="font-weight:900;font-family:inherit">10</text></g>' +
  '</svg>');
shrink(cntEl, [-124, -206, 272, 264], 1);
const cntQ = (n) => cntEl.querySelector('[data-part="' + n + '"]');
const CNT = { num: regText(cntQ('num')), needle: cntQ('needle'), btn: cntQ('cbtn'), target: cntQ('target'), trect: cntQ('trect'), tnum: regText(cntQ('tnum')), box: cntQ('box'), win: cntQ('win') };

/* 计数：钩子里翻到 1,000,000；正片里每按一下 +1，到 10 停；镜 12 归零 */
function countAt(t) {
  if (t < S(6).start) return t < T.count1M ? 0 : Math.round(1e6 * eo((t - T.count1M) / 0.42));
  let n = 0;
  const hits = [T.press1 + 0.05, T.press2, T.press3, ...T.countUp, T.hit10];
  for (const h of hits) if (t >= h) n++;
  if (t >= T.zero) n = 0;
  return n;
}
const PRESSES = [T.press1, T.press2, T.press3, ...T.countUp, T.hit10, T.pressStop];
function pressK(t) { let k = 0; for (const p of PRESSES) { const u = (t - p + 0.08) / 0.3; if (u > 0 && u < 1) k = Math.max(k, bump(u)); } return k; }
