/* album layer (shots 5-16): the page bit is flipping through. A photo card per episode (the grabbed frame), bit at the
 * bottom left, page dots on the right, then the 3x3 knowledge grid with its gears, gold border and 截图保存 badge. */
const album = $('album');
function addA(html, z) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:' + z; d.innerHTML = html; album.appendChild(d); return d.firstChild; }
const AZ = { bg: 0, desk: 2, mote: 3, gear: 4, card: 6, cell: 7, frame: 8, pill: 9, bit: 12, arms: 13, save: 14 };

/* background + desk: the area under the subtitles is a desk with drawers and a lower shelf, never empty floor */
const abgEl = addA('<div class="abg"></div>', AZ.bg);
const DESK = '<rect x="0" y="' + DESK_Y + '" width="1080" height="600" fill="' + C.desk + '"/><path d="M0 ' + DESK_Y + ' H1080" stroke="' + C.ink + '" stroke-width="6"/>' +
  '<g stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round">' +
  '<rect x="60" y="1470" width="440" height="150" rx="12" fill="' + C.deskD + '"/><rect x="230" y="1534" width="100" height="22" rx="11" fill="' + C.deskDD + '"/>' +
  '<rect x="580" y="1470" width="440" height="150" rx="12" fill="' + C.deskD + '"/><rect x="750" y="1534" width="100" height="22" rx="11" fill="' + C.deskDD + '"/>' +
  '<rect x="60" y="1650" width="960" height="290" rx="16" fill="' + C.deskDD + '"/>' +
  '<path d="M120 1940 Q96 1740 180 1690 Q260 1650 330 1700 Q400 1760 380 1940 Z" fill="' + C.paper + '"/><path d="M180 1730 q60 -30 120 0" fill="none" stroke-width="4"/>' +
  '<rect x="470" y="1740" width="250" height="200" rx="10" fill="' + C.deskD + '"/>' +
  '<rect x="490" y="1672" width="60" height="76" rx="10" fill="' + C.paper + '"/><rect x="566" y="1672" width="60" height="76" rx="10" fill="' + C.paper + '"/><rect x="642" y="1672" width="60" height="76" rx="10" fill="' + C.paper + '"/>' +
  '<path d="M760 1940 Q730 1800 800 1770 L960 1770 Q1030 1800 1000 1940 Z" fill="' + C.desk + '"/>' +
  '<ellipse cx="830" cy="1762" rx="46" ry="26" fill="' + C.paper + '"/><ellipse cx="920" cy="1760" rx="48" ry="28" fill="' + C.paper + '"/></g>' +
  /* a small stack of blank pages and a pencil to the right of the photo card */
  '<g stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"><rect x="884" y="1312" width="160" height="44" rx="6" fill="' + C.paper + '" transform="rotate(-3 964 1334)"/>' +
  '<rect x="892" y="1290" width="160" height="44" rx="6" fill="#fdf6ea" transform="rotate(2 972 1312)"/>' +
  '<rect x="800" y="1440" width="220" height="20" rx="10" fill="' + C.blue + '"/><path d="M1020 1440 l34 10 l-34 10 Z" fill="' + C.paper + '"/></g>';
const deskEl = addA(svgWrap('desk', DESK), AZ.desk);
const MOTES = [];
for (let i = 0; i < 9; i++) MOTES.push(addA(svgWrap('mote' + i, '<circle r="' + (6 + hash(i + 3) * 7).toFixed(1) + '" fill="' + (i % 3 ? C.orange : C.blue) + '"/>'), AZ.mote));

/* gears behind the grid: a chain down the left side (orange bites green, green bites the small orange, blue bites orange) */
const GEARS = [{ n: 12, r1: 132, r2: 104, fill: C.orange }, { n: 14, r1: 152, r2: 120, fill: C.green },
  { n: 9, r1: 92, r2: 70, fill: C.blue }, { n: 10, r1: 104, r2: 80, fill: C.orange }];
const gearEls = GEARS.map((g, i) => addA(gearHtml(i, g.n, g.r1, g.r2, g.fill), AZ.gear));

/* the nine photo cards (one grabbed frame each) and the nine knowledge cells of the 3x3 grid */
const BGPOS = ['center 46%', 'center 42%', 'center 44%', 'center 52%', 'center 40%', 'center 48%', 'center 44%', 'center 46%', 'center 48%'];
const fcardEls = EPS.map((_, i) => addA('<div class="fcard" id="fc' + (i + 1) + '"><img src="' + FRAMES[i + 1] + '" alt=""></div>', AZ.card));
const cellEls = EPS.map((e, i) => addA('<div class="k" id="k' + (i + 1) + '"><div class="img" style="background-image:url(' + FRAMES[i + 1] + ');background-position:' + BGPOS[i] + '"><i>' + (i + 1) + '</i></div>' +
  '<div class="t">' + e[0] + '</div><div class="d">' + e[1] + '</div></div>', AZ.cell));

/* gold border traced around the grid, the page pill, the page dots, the 截图保存 badge */
const GF = { x: GRID.x - 18, y: GRID.y - 18, w: 3 * GRID.cw + 2 * GRID.gx + 36, h: 3 * GRID.ch + 2 * GRID.gy + 36 };   // the gold border, 18 px outside the grid
const gframeEl = addA(svgWrap('gframe', '<rect data-part="gf" x="' + GF.x + '" y="' + GF.y + '" width="' + GF.w + '" height="' + GF.h + '" rx="34" fill="none" stroke="' + C.gold + '" stroke-width="12" stroke-linecap="round"/>'), AZ.frame);
const pillEl = addA('<div id="pill"></div>', AZ.pill);
const dotEls = EPS.map((_, i) => addA('<div class="dot" id="dot' + (i + 1) + '"></div>', AZ.pill));
const saveEl = addA('<div id="save">截图保存</div>', AZ.save);

/* bit stands on the desk at the bottom left and looks at the page */
const bit2El = addA(BitRigSvg('bit2', { scale: BIT2.sc }), AZ.bit);
const bit2ArmsEl = addA(BitRigSvg('bit2Arms', { scale: BIT2.sc, part: 'arms' }), AZ.arms);

/* dust in the album layer (pure function of t) */
function albumMotes(t) {
  MOTES.forEach((m, i) => {
    const px = 60 + hash(i + 11) * 960 + 30 * Math.sin(t * 0.5 + i), py = 260 + hash(i + 21) * 1000 - ((t * 16 + i * 46) % 140);
    setT(m, px, py); setOp(m, 0.22 + 0.16 * Math.sin(t * 1.2 + i * 2));
  });
}
