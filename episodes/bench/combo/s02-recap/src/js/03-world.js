/* workshop world: wall, bench, door, window + sunbeam, peg board, decor, the empty card holder, bit, the apron.
 * One continuous room: every object exists for the whole episode and is only moved / restyled. */
const world = $('world');
/* z: the apron is carried above bit's body (20) and below its arms (26); once it hangs on the wall bit walks in front
 * of it (bitZ 30). The dark overlay (35) sits above the room and below the sunset window glow (37). */
const Z = { bg: 0, door: 1, win: 2, beam: 3, peg: 4, decor: 5, lamp: 6, glow: 7, board: 8, icon: 9, bit: 20, apron: 23, arms: 26,
  dust: 28, dark: 35, sunset: 37 };
function add(html, z) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:' + z; d.innerHTML = html; world.appendChild(d); return d.firstChild; }

/* wall + bench: oversized so no camera position ever shows an edge */
const bgEl = add('<div id="bg"></div>', Z.bg);
const floorEl = add('<div id="floor"></div>', Z.bg + 1);

/* door (bit leaves through it), window with the sun, and the beam the sun throws on the wall and the bench */
const doorEl = add(doorHtml(), Z.door);
const winEl = add(winHtml(), Z.win);
const beamEl = add(svgWrap('beam', '<path data-part="bm" d="M' + WIN.x + ' ' + (WIN.y + WIN.h) + ' L' + (WIN.x + WIN.w) + ' ' + (WIN.y + WIN.h) + ' L820 ' + GROUND + ' L470 ' + GROUND + ' Z" fill="' + C.orange + '"/>'), Z.beam);
const sunsetEl = add(svgWrap('sunset', '<rect x="' + WIN.x + '" y="' + WIN.y + '" width="' + WIN.w + '" height="' + WIN.h + '" rx="10" fill="#ff9a4a" stroke="' + C.ink + '" stroke-width="7"/>' +
  '<circle cx="' + (WIN.x + WIN.w * 0.7) + '" cy="' + (WIN.y + WIN.h * 0.62) + '" r="34" fill="#ffd27a" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<path d="M' + (WIN.x + WIN.w / 2) + ' ' + WIN.y + ' V' + (WIN.y + WIN.h) + ' M' + WIN.x + ' ' + (WIN.y + WIN.h / 2) + ' H' + (WIN.x + WIN.w) + '" stroke="' + C.ink + '" stroke-width="6"/>'), Z.sunset);

/* bench front: two drawers and a lower shelf with props, so the area under the subtitles is never empty floor */
const FRONT = '<rect x="60" y="1336" width="440" height="150" rx="12" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="580" y="1336" width="440" height="150" rx="12" fill="' + C.deskD + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="230" y="1400" width="100" height="22" rx="11" fill="' + C.deskDD + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<rect x="750" y="1400" width="100" height="22" rx="11" fill="' + C.deskDD + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<rect x="60" y="1540" width="960" height="380" rx="16" fill="' + C.deskDD + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<g stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round">' +
  '<path d="M120 1900 Q96 1700 180 1640 Q260 1600 330 1650 Q400 1710 380 1900 Z" fill="' + C.paper + '"/>' +
  '<path d="M180 1680 q60 -30 120 0" fill="none" stroke-width="4"/><rect x="470" y="1690" width="250" height="210" rx="10" fill="' + C.deskD + '"/>' +
  '<rect x="490" y="1620" width="60" height="76" rx="10" fill="' + C.paper + '"/><rect x="566" y="1620" width="60" height="76" rx="10" fill="' + C.paper + '"/><rect x="642" y="1620" width="60" height="76" rx="10" fill="' + C.paper + '"/>' +
  '<path d="M760 1900 Q730 1760 800 1730 L960 1730 Q1030 1760 1000 1900 Z" fill="' + C.desk + '"/>' +
  '<ellipse cx="830" cy="1722" rx="46" ry="26" fill="' + C.paper + '"/><ellipse cx="920" cy="1720" rx="48" ry="28" fill="' + C.paper + '"/></g>';
const frontEl = add(svgWrap('front', FRONT), Z.bg + 2);

/* wall decor: peg board, shelf with jars, wall clock, three hanging lamps */
const pegEl = add(pegHtml(), Z.peg);
const shelfEl = add(shelfHtml(), Z.decor); setT(shelfEl, 520, 470);
const clockEl = add(clockHtml(), Z.decor); setT(clockEl, 800, 430);
const lampEls = LAMPS.map((x, i) => { const el = add(lampHtml(i), Z.lamp); setT(el, x, 330); return el; });
const glowEls = LAMPS.map((x, i) => add(svgWrap('glow' + i, '<ellipse cx="0" cy="0" rx="300" ry="380" fill="url(#gl' + i + ')"/><defs><radialGradient id="gl' + i + '">' +
  '<stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>'), Z.glow));
const DUST = [];
for (let i = 0; i < 7; i++) DUST.push(add(svgWrap('dust' + i, '<circle r="' + (5 + hash(i) * 6).toFixed(1) + '" fill="#fff8e2"/>'), Z.dust));

/* the empty card holder with its blank pages, and the nine icons that flash across the last one */
const boardEl = add(boardHtml(), Z.board);
const iconEls = ICONS.map((_, i) => { const el = add(iconHtml(i), Z.icon); setT(el, ICON_POS(i).x, ICON_POS(i).y); return el; });

/* bit: body layer + arms layer (so a carried prop can sit between them), the apron prop, and the room's dark overlay */
const bitEl = add(BitRigSvg('bit', { scale: BIT_SC }), Z.bit);
const bitArmsEl = add(BitRigSvg('bitArms', { scale: BIT_SC, part: 'arms' }), Z.arms);
const apronEl = add(apronHtml(), Z.apron);
const darkEl = add('<div id="dark"></div>', Z.dark);

/* ---------- decor motion (pure functions of t) ---------- */
function decor(t) {
  LAMPS.forEach((x, i) => {
    const sw = 2.2 * Math.sin(t * 0.9 + i * 1.7);
    setT(lampEls[i], x, 330, sw);
    setT(glowEls[i], x + sw * 6, 520);
  });
  qp(clockEl, 'pend').setAttribute('transform', 'rotate(' + f2(16 * Math.sin(t * 2.4)) + ' 0 62)');
  DUST.forEach((d, i) => {
    const px = 330 + hash(i + 1) * 380 + 40 * Math.sin(t * 0.5 + i), py = 760 + hash(i + 9) * 460 - ((t * 14 + i * 40) % 120);
    setT(d, px, py); setOp(d, 0.35 + 0.3 * Math.sin(t * 1.3 + i * 2));
  });
}
