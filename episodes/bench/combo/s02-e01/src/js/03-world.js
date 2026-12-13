/* world construction: wall, bench, decor, holder, tray, props, bit, cards, hand.
 * One continuous workshop: every object exists for the whole episode and is only moved / restyled (R1). */
const world = $('world');
/* z: everything bit lifts or works on (knife, bread, smear, jar, sandwich) sits ABOVE bit (20) so a lifted prop is never
 * swallowed by the body, and BELOW the card writer's hand (30). Cards stay under bit: they never cross the body. */
const Z = { bg: 0, decor: 2, dust: 3, floor: 4, front: 5, tray: 6, holder: 7, gray: 8, card: 9, vague: 10, bit: 20,
  b1: 22, smear: 23, knife: 24, b2: 25, jar: 26, green: 27, sand: 28, hand: 30, lab: 40 };
function add(html, z) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:' + z; d.innerHTML = html; world.appendChild(d); return d.firstChild; }

/* wall + bench: oversized so no camera position ever shows an edge */
const bgEl = add('<div id="bg"></div>', Z.bg);
const floorEl = add('<div id="floor"></div>', Z.floor);

/* wall decor: pegboard with tools, a shelf with jars, a hanging lamp, a wall clock */
const PEG = '<rect x="0" y="0" width="320" height="230" rx="14" fill="#b3a9b8" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<g fill="#8f8696"><circle cx="40" cy="40" r="5"/><circle cx="120" cy="40" r="5"/><circle cx="200" cy="40" r="5"/><circle cx="280" cy="40" r="5"/><circle cx="40" cy="190" r="5"/><circle cx="280" cy="190" r="5"/></g>' +
  '<g stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"><rect x="44" y="62" width="22" height="96" rx="6" fill="#8a6a48"/><rect x="30" y="52" width="50" height="26" rx="6" fill="#c9ced6"/>' +
  '<path d="M120 66 h20 v90 h-20 Z" fill="#c9ced6"/><path d="M104 150 h52 v18 h-52 Z" fill="#8a6a48"/>' +
  '<path d="M214 60 q30 -6 34 20 l-16 60 h-18 l-12 -60 q-2 -18 12 -20Z" fill="#c9ced6"/><rect x="196" y="138" width="44" height="20" rx="6" fill="#8a6a48"/></g>';
const SHELF = '<rect x="0" y="150" width="400" height="20" rx="8" fill="#a06c3c" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<rect x="24" y="60" width="66" height="90" rx="12" fill="#f7ead0" stroke="' + C.ink + '" stroke-width="4"/><rect x="30" y="96" width="54" height="48" rx="8" fill="#c98a4b"/>' +
  '<rect x="112" y="84" width="60" height="66" rx="12" fill="#f7ead0" stroke="' + C.ink + '" stroke-width="4"/><rect x="118" y="112" width="48" height="32" rx="8" fill="#d9a86c"/>' +
  '<rect x="196" y="52" width="92" height="98" rx="10" fill="#b98553" stroke="' + C.ink + '" stroke-width="4"/><path d="M196 96 h92" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<rect x="310" y="76" width="66" height="74" rx="12" fill="#f7ead0" stroke="' + C.ink + '" stroke-width="4"/><rect x="316" y="106" width="54" height="38" rx="8" fill="#c98a4b"/>';
const LAMP = '<path d="M0 -700 V0" stroke="' + C.ink + '" stroke-width="6"/><path d="M-70 60 Q-60 0 0 0 Q60 0 70 60 Z" fill="#f2b632" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<ellipse cx="0" cy="62" rx="46" ry="12" fill="#fff6d6" stroke="' + C.ink + '" stroke-width="4"/>';
const CLOCK = '<circle cx="0" cy="0" r="62" fill="' + C.paper + '" stroke="' + C.ink + '" stroke-width="6"/><path d="M0 -44 V0 L28 16" stroke="' + C.ink + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
  '<g data-part="pend"><path d="M0 62 V150" stroke="' + C.ink + '" stroke-width="5"/><circle cx="0" cy="158" r="16" fill="#f2b632" stroke="' + C.ink + '" stroke-width="5"/></g>';
const pegEl = add(svgWrap('peg', PEG), Z.decor); setT(pegEl, 90, 260);
const shelfEl = add(svgWrap('shelf', SHELF), Z.decor); setT(shelfEl, 640, 300);
const lampEl = add(svgWrap('lamp', LAMP), Z.decor);
const clockEl = add(svgWrap('clock', CLOCK), Z.decor); setT(clockEl, 930, 470);
const glowEl = add(svgWrap('glow', '<ellipse cx="0" cy="0" rx="520" ry="620" fill="url(#g1)"/>' +
  '<defs><radialGradient id="g1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>'), Z.dust);
setT(glowEl, 540, 900);
const DUST = [];
for (let i = 0; i < 7; i++) { const d = add(svgWrap('dust' + i, '<circle r="' + (5 + hash(i) * 6).toFixed(1) + '" fill="#fff8e2"/>'), Z.dust); DUST.push(d); }

/* bench front: two drawers + a lower shelf with props (fills the area under the subtitles) */
const FRONT = '<rect x="60" y="1336" width="440" height="150" rx="12" fill="#b07a48" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="580" y="1336" width="440" height="150" rx="12" fill="#b07a48" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="230" y="1400" width="100" height="22" rx="11" fill="#8a5f38" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<rect x="750" y="1400" width="100" height="22" rx="11" fill="#8a5f38" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<rect x="60" y="1540" width="960" height="380" rx="16" fill="#96653a" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<g stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round">' +
  '<path d="M120 1900 Q96 1700 180 1640 Q260 1600 330 1650 Q400 1710 380 1900 Z" fill="#efe2c6"/>' +
  '<path d="M180 1680 q60 -30 120 0" fill="none" stroke-width="4"/><rect x="470" y="1690" width="250" height="210" rx="10" fill="#c99763"/>' +
  '<rect x="490" y="1620" width="60" height="76" rx="10" fill="#f7ead0"/><rect x="566" y="1620" width="60" height="76" rx="10" fill="#f7ead0"/><rect x="642" y="1620" width="60" height="76" rx="10" fill="#f7ead0"/>' +
  '<path d="M760 1900 Q730 1760 800 1730 L960 1730 Q1030 1760 1000 1900 Z" fill="#d9a86c"/>' +
  '<ellipse cx="830" cy="1722" rx="46" ry="26" fill="#f7e2b4"/><ellipse cx="920" cy="1720" rx="48" ry="28" fill="#f7e2b4"/></g>';
const frontEl = add(svgWrap('front', FRONT), Z.front);

/* holder, tray, props, bit, hand */
const holderEl = add(holderHtml(), Z.holder); setT(holderEl, CARD_CX, GROUND);
const trayEl = add(trayHtml(), Z.tray); setT(trayEl, 240, 850);
const knifeEl = add(knifeHtml(), Z.knife);
const b1El = add(breadHtml('b1'), Z.b1), b2El = add(breadHtml('b2'), Z.b2), b3El = add(breadHtml('b3'), Z.b2);
const smearEl = add(smearHtml(), Z.smear);
const jarEl = add(jarHtml(), Z.jar);
const greenEl = add(greenHtml(), Z.green);
const sandEl = add(sandHtml(), Z.green + 1);
const bitEl = add(BitRigSvg('bit', { scale: BIT_SC }), Z.bit);
const handEl = add(handHtml(), Z.hand);

/* cards: five correct cards, one vague card, four grey fillers, one closing card */
const cardEls = CARD_TXT.map((t, i) => add(cardHtml('c' + (i + 1), t, false), Z.card));
const vagueEl = add(cardHtml('cv', VAGUE_TXT, true), Z.vague);
const grayEls = [0, 1, 2, 3].map((i) => add(cardHtml('g' + (i + 1), '', false), Z.gray));
const c6El = add(cardHtml('c6', '做三明治', false), Z.card);
/* labels live in the world so they follow the camera */
const qmEl = add('<div id="qm" class="lab">?</div>', Z.lab);
const wcEl = add('<div id="wc" class="lab">程序<em>program</em></div>', Z.lab);
const sealEl = add('<div id="seal" class="lab">不能有歧义</div>', Z.lab);
const trayLabEl = add('<div id="trayLab" class="lab">已做完</div>', Z.lab);
setT(trayLabEl, 140, 500);

/* ---------- decor motion (pure functions of t) ---------- */
function decor(t, cam) {
  const sw = 2.2 * Math.sin(t * 0.9);
  setT(lampEl, 540, 330, sw);
  setT(glowEl, 540 + sw * 6, 900);
  qp(clockEl, 'pend').setAttribute('transform', 'rotate(' + f2(16 * Math.sin(t * 2.4)) + ' 0 62)');
  DUST.forEach((d, i) => {
    const px = 300 + hash(i + 1) * 480 + 40 * Math.sin(t * 0.5 + i), py = 620 + hash(i + 9) * 520 - ((t * 14 + i * 40) % 120);
    setT(d, px, py); setOp(d, 0.35 + 0.3 * Math.sin(t * 1.3 + i * 2));
  });
}
