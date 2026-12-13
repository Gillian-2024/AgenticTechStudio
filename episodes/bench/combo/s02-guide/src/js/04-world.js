/* world construction: wall, floor, bench, decor, entrance, stations, props, bit, cards.
 * One continuous workshop: every object exists for the whole episode and is only moved / restyled. */
const world = $('world');
/* z: a prop bit carries or works on sits ABOVE bit (20) so it is never swallowed by the body; the rack's cards sit above
 * the moth, which sits above the rack's back board (the moth peeks out from between the cards). */
const Z = { bg: 0, bench: 1, decor: 2, dust: 3, floor: 4, front: 5, letters: 6, part: 6, lamp: 7, bigcard: 8, ring: 9, rack: 10, moth: 11,
  card: 12, shelf: 13, box: 14, deck: 13, frog: 14, sq: 14, bshelf: 13, book: 14, doll: 14, dog: 14, machine: 15, set: 16, env: 18, bit: 20, mag: 45 };
function add(html, z) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:' + z; d.innerHTML = html; world.appendChild(d); return d.firstChild; }

/* wall + floor + the long workbench behind the stations: oversized so no camera position ever shows an edge */
const bgEl = add('<div id="wbg"></div>', Z.bg);
const benchEl = add('<div id="bench"></div>', Z.bench);
const floorEl = add('<div id="floor"></div>', Z.floor);

/* wall decor: pegboard, window, clock, six hanging lamps, drifting dust */
const PEG = '<rect x="0" y="0" width="300" height="210" rx="14" fill="#e3bd8c" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<g fill="#c99e66"><circle cx="40" cy="40" r="5"/><circle cx="110" cy="40" r="5"/><circle cx="180" cy="40" r="5"/><circle cx="250" cy="40" r="5"/><circle cx="40" cy="170" r="5"/><circle cx="250" cy="170" r="5"/></g>' +
  '<g stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"><rect x="44" y="62" width="22" height="96" rx="6" fill="#8a6a48"/><rect x="30" y="52" width="50" height="26" rx="6" fill="#cfd4dc"/>' +
  '<path d="M130 66 h20 v90 h-20 Z" fill="#cfd4dc"/><path d="M114 150 h52 v18 h-52 Z" fill="#8a6a48"/>' +
  '<path d="M214 60 q30 -6 34 20 l-16 60 h-18 l-12 -60 q-2 -18 12 -20Z" fill="#cfd4dc"/><rect x="196" y="138" width="44" height="20" rx="6" fill="#8a6a48"/></g>';
const WIN = '<rect x="0" y="0" width="240" height="300" rx="12" fill="#cfe6f7" stroke="' + C.ink + '" stroke-width="7"/>' +
  '<circle data-part="sun" cx="168" cy="92" r="32" fill="' + C.orange + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<path d="M120 0 V300 M0 150 H240" stroke="' + C.ink + '" stroke-width="6"/><rect x="-10" y="296" width="260" height="20" rx="6" fill="#e3bd8c" stroke="' + C.ink + '" stroke-width="5"/>';
const CLOCK = '<circle cx="0" cy="0" r="62" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="6"/><path d="M0 -44 V0 L28 16" stroke="' + C.ink + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
  '<g data-part="pend"><path d="M0 62 V140" stroke="' + C.ink + '" stroke-width="5"/><circle cx="0" cy="148" r="16" fill="' + C.gold + '" stroke="' + C.ink + '" stroke-width="5"/></g>';
const pegEl = add(svgWrap('peg', PEG), Z.decor); setT(pegEl, 180, 620);
const winEl = add(svgWrap('win', WIN), Z.decor); setT(winEl, 2420, 330);
const clockEl = add(svgWrap('clock', CLOCK), Z.decor); setT(clockEl, 3700, 560);
const LAMP_X = [1360, 1900, 2600, 3000, 3700, 4300];
const lampEls = LAMP_X.map((x, i) => add(lampHtml('lamp' + i), Z.lamp));
const DUST = [];
for (let i = 0; i < 9; i++) DUST.push(add(svgWrap('dust' + i, '<circle r="' + (5 + hash(i) * 6).toFixed(1) + '" fill="#fff8e2"/>'), Z.dust));

/* foreground strip under the subtitles: crates, sacks, barrels and (in the corridor) letter piles, so the floor is never empty */
const FRONT = (() => {
  let s = '';
  for (let i = 0; i < 26; i++) {
    const x = -1420 + i * 232 + hash(i * 13 + 5) * 90, y = 1420 + hash(i * 17 + 6) * 150, k = i % 4;
    if (x < -60) s += '<g transform="translate(' + f1(x) + ',' + f1(y) + ') rotate(' + f1(-18 + hash(i * 19 + 8) * 36) + ') scale(' + f2(0.6 + hash(i * 23 + 9) * 0.5) + ')"><rect x="-70" y="-44" width="140" height="88" rx="6" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/><path d="M-52 -16 h60 M-52 4 h84" stroke="' + C.grayL + '" stroke-width="6" stroke-linecap="round"/></g>';
    else if (k === 0) s += '<g transform="translate(' + f1(x) + ',' + f1(y + 60) + ')"><rect x="-110" y="-150" width="220" height="170" rx="12" fill="#c99763" stroke="' + C.ink + '" stroke-width="6"/><path d="M-110 -90 h220 M-110 -40 h220" stroke="' + C.ink + '" stroke-width="5"/></g>';
    else if (k === 1) s += '<g transform="translate(' + f1(x) + ',' + f1(y + 60) + ')"><path d="M-100 20 Q-130 -110 -60 -140 Q0 -160 60 -140 Q130 -110 100 20 Z" fill="#efe2c6" stroke="' + C.ink + '" stroke-width="6"/><path d="M-70 -90 q60 -30 120 0" fill="none" stroke="' + C.ink + '" stroke-width="5"/></g>';
    else if (k === 2) s += '<g transform="translate(' + f1(x) + ',' + f1(y + 60) + ')"><rect x="-80" y="-170" width="160" height="190" rx="26" fill="#d9a86c" stroke="' + C.ink + '" stroke-width="6"/><path d="M-80 -120 h160 M-80 -40 h160" stroke="' + C.ink + '" stroke-width="6"/><ellipse cx="0" cy="-170" rx="80" ry="18" fill="#e9c99a" stroke="' + C.ink + '" stroke-width="6"/></g>';
    else s += '<g transform="translate(' + f1(x) + ',' + f1(y + 60) + ')"><rect x="-120" y="-100" width="240" height="120" rx="12" fill="#b9b3c4" stroke="' + C.ink + '" stroke-width="6"/><rect x="-120" y="-100" width="240" height="34" rx="12" fill="#cfd4dc" stroke="' + C.ink + '" stroke-width="5"/><path d="M-30 -100 v-30 h60 v30" fill="none" stroke="' + C.ink + '" stroke-width="6"/></g>';
  }
  for (let i = 0; i < 15; i++) {       // a second, larger row nearer the viewer
    const x = -1380 + i * 400 + hash(i * 29 + 11) * 140, y = 1790 + hash(i * 31 + 12) * 70, k = i % 3;
    if (x < -60) s += '<g transform="translate(' + f1(x) + ',' + f1(y) + ') rotate(' + f1(-14 + hash(i * 37 + 13) * 28) + ') scale(1.5)"><rect x="-70" y="-44" width="140" height="88" rx="6" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="4"/><path d="M-52 -16 h60 M-52 4 h84" stroke="' + C.grayL + '" stroke-width="6" stroke-linecap="round"/></g>';
    else if (k === 0) s += '<g transform="translate(' + f1(x) + ',' + f1(y) + ') scale(1.45)"><rect x="-110" y="-150" width="220" height="170" rx="12" fill="#c99763" stroke="' + C.ink + '" stroke-width="6"/><path d="M-110 -90 h220 M-110 -40 h220" stroke="' + C.ink + '" stroke-width="5"/></g>';
    else if (k === 1) s += '<g transform="translate(' + f1(x) + ',' + f1(y) + ') scale(1.45)"><path d="M-100 20 Q-130 -110 -60 -140 Q0 -160 60 -140 Q130 -110 100 20 Z" fill="#efe2c6" stroke="' + C.ink + '" stroke-width="6"/><path d="M-70 -90 q60 -30 120 0" fill="none" stroke="' + C.ink + '" stroke-width="5"/></g>';
    else s += '<g transform="translate(' + f1(x) + ',' + f1(y) + ') scale(1.45)"><rect x="-80" y="-170" width="160" height="190" rx="26" fill="#d9a86c" stroke="' + C.ink + '" stroke-width="6"/><path d="M-80 -120 h160 M-80 -40 h160" stroke="' + C.ink + '" stroke-width="6"/><ellipse cx="0" cy="-170" rx="80" ry="18" fill="#e9c99a" stroke="' + C.ink + '" stroke-width="6"/></g>';
  }
  return s;
})();
const frontEl = add(svgWrap('front', FRONT), Z.front);
const lettersEl = add(lettersHtml(), Z.letters);

/* entrance wall + its lamp, the corridor letters' owner, the giant card bit carries out of the corridor */
const partEl = add(wallHtml(), Z.part); setT(partEl, 0, GROUND);
const partLamp = add(lampHtml('plamp'), Z.lamp);
const bigCardEl = add(bigCardHtml(), Z.bigcard);

/* stations */
const rackEl = add(rackHtml(), Z.rack); setT(rackEl, RACK_X, GROUND);
const mothEl = add(mothHtml(), Z.moth);
const cardEls = CARD_TXT.map((t, i) => add(cardHtml('c' + (i + 1), t, i === 7 ? 'doll' : i === 8 ? 'dog' : null), Z.card));
const shelfEl = add(shelfHtml(), Z.shelf); setT(shelfEl, SHELF_X, GROUND);
const boxEl = add(boxHtml('box', 'x'), Z.box);
const deckLEl = add(deckHtml('deckL', C.grayL), Z.deck), deckREl = add(deckHtml('deckR', C.green), Z.deck);
const frogEl = add(frogHtml(), Z.frog);
const sqEl = add(squirrelHtml(), Z.sq);
const ringEl = add(ringHtml(), Z.ring);
const bshelfEl = add(bookShelfHtml(), Z.bshelf); setT(bshelfEl, BOOK_X, GROUND);
const bookEl = add(bookletHtml('book', '做三明治', true), Z.book);
const dollEls = DOLL_H.map((h, k) => add(dollHtml(k), Z.doll));
const dogEl = add(dogHtml(), Z.dog);
const machineEl = add(machineHtml(), Z.machine);
const setEl = add(setHtml(), Z.set); setT(setEl, SET_X, GROUND);
const setLamp = add(lampHtml('slamp'), Z.set + 1);   // in front of the doorway: it lights the way in
const envEl = add(envHtml(), Z.env);
const bitEl = add(BitRigSvg('bit', { scale: BIT_SC }), Z.bit);
const magEl = add(magHtml(), Z.mag);

/* ---------- decor motion (pure functions of t) ---------- */
function decor(t, cam, S) {
  const sw = 2.4 * Math.sin(t * 0.9);
  lampEls.forEach((el, i) => lampPose(el, { x: LAMP_X[i], y: 180, rot: 2.2 * Math.sin(t * 0.9 + i * 1.3), op: 1 }));
  lampPose(partLamp, { x: 0, y: 790, rot: sw, on: 0.3 + 0.08 * Math.sin(t * 3), op: 1 });
  lampPose(setLamp, { x: SET_X, y: 600, rot: 0, on: num(S && S.setLamp, 0), g: 0.75, op: 1 });
  qp(clockEl, 'pend').setAttribute('transform', 'rotate(' + f2(16 * Math.sin(t * 2.4)) + ' 0 62)');
  qp(winEl, 'sun').setAttribute('cy', f1(92 + 6 * Math.sin(t * 0.7)));
  DUST.forEach((d, i) => {
    const px = cam.cx - 420 + hash(i + 1) * 840 + 40 * Math.sin(t * 0.5 + i), py = cam.cy - 500 + hash(i + 9) * 900 - ((t * 14 + i * 40) % 120);
    setT(d, px, py); setOp(d, 0.35 + 0.3 * Math.sin(t * 1.3 + i * 2));
  });
}
