/* ---------- device castles, flags, signs, question island ---------- */
const ICON = {
  phone: '<rect x="-12" y="-21" width="24" height="42" rx="6" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><circle cx="0" cy="13" r="3" fill="#3b2a5e"/><path d="M-5 -14 h10" stroke="#3b2a5e" stroke-width="3" stroke-linecap="round"/>',
  pc: '<rect x="-22" y="-21" width="44" height="30" rx="4" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-29 16 h58 l-6 -8 h-46 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/><path d="M-8 -8 h16" stroke="#3b2a5e" stroke-width="3" stroke-linecap="round"/>',
  tv: '<rect x="-24" y="-19" width="48" height="32" rx="6" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-13 12 l-7 10 M13 12 l7 10" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/><path d="M-14 -22 l-8 -16 M14 -22 l8 -16" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/>',
};
const DEVICES = [{ name: '手机', kind: 'phone', dx: -118 }, { name: '电脑', kind: 'pc', dx: 0 }, { name: '电视', kind: 'tv', dx: 118 }];
DEVICES.forEach((dev, i) => {
  const d = document.createElement('div'); d.className = 'wo';
  d.innerHTML = K.castle.svg('hc' + i, { kind: 'home', scale: .5 });
  world.appendChild(d);
  const el = d.firstChild;
  el.querySelector('[data-part="castleBody"]').insertAdjacentHTML('beforeend', '<g transform="translate(0,-92) scale(1.2)">' + ICON[dev.kind] + '</g>');
  dev.d = d; dev.el = el; dev.y = -96 + (i === 1 ? -5 : 0);
  el.style.zIndex = '150';
});
/* school / company small castles */
const MINI = [];
[[ISL.school, -58], [ISL.school, 60], [ISL.company, -58], [ISL.company, 60]].forEach(([o, dx], i) => {
  const d = document.createElement('div'); d.className = 'wo';
  d.innerHTML = K.castle.svg('mc' + i, { kind: 'home', scale: .34 });
  world.appendChild(d); const el = d.firstChild; const pl = el.querySelector('[data-part="plate"]'); if (pl) pl.remove();
  el.style.zIndex = '150'; MINI.push({ d, el, x: o.x + dx, y: -78, o });
});

/* flags */
const FLAG = {
  book: '<path d="M-30 -13 q22 -8 34 3 q12 -11 34 -3 v34 q-22 -8 -34 3 q-12 -11 -34 -3 Z" fill="#dbe8fb" stroke="#3d7bd9" stroke-width="4"/><path d="M4 -11 v30" stroke="#3d7bd9" stroke-width="4"/>',
  bag: '<rect x="-28" y="-13" width="62" height="38" rx="6" fill="#d8a86a" stroke="#3b2a5e" stroke-width="4"/><path d="M-8 -13 v-8 h24 v8" fill="none" stroke="#3b2a5e" stroke-width="4"/><path d="M-28 4 h62" stroke="#3b2a5e" stroke-width="3"/>',
};
const FLAGS = [];
[['book', ISL.school.x + 118, -96], ['bag', ISL.company.x + 60, -96]].forEach(([kind, x, y], i) => {
  const d = document.createElement('div'); d.className = 'wo';
  d.innerHTML = '<svg id="fl' + i + '" width="150" height="260" viewBox="-70 -250 150 260" style="overflow:visible;position:absolute;left:0;top:0">' +
    '<rect x="-4" y="-246" width="8" height="246" rx="4" fill="#3b2a5e"/>' +
    '<g data-part="flagW"><path d="M4 -242 h116 l-12 30 l12 30 h-116 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/>' +
    '<g transform="translate(62,-212)">' + FLAG[kind] + '</g></g></svg>';
  world.appendChild(d); const el = d.firstChild; el.style.zIndex = String(140 + Math.round(y));
  FLAGS.push({ el, x, y, kind, g: el.querySelector('[data-part="flagW"]'), seed: i });
});

/* signs */
const SIGNS = [];
[['你家', 350, -96, .58], ['学校', 95, -90, .74], ['公司', 1000, -90, .74]].forEach(([label, x, y, sc]) => {
  const d = document.createElement('div'); d.className = 'signw';
  d.innerHTML = '<div class="plank">' + label + '</div><div class="post"></div>';
  world.appendChild(d); d.style.transformOrigin = '85px 150px'; d.style.zIndex = '180';
  SIGNS.push({ d, label, x, y, sc });
});

/* question-mark island (gray), rises in the centre for "谁是总岛主" */
const QISL = {};
{
  const d = document.createElement('div'); d.className = 'wo';
  d.innerHTML = K._.root('qisl', 'qisland', [-240, -430, 480, 470], 1,
    '<ellipse cx="0" cy="14" rx="215" ry="24" fill="#86b3aa" opacity=".45"/>' +
    '<ellipse cx="0" cy="2" rx="228" ry="13" fill="#e8f2ee" opacity=".6"/>' +
    '<path d="M-200 0 C-208 -150,-170 -340,-70 -392 C60 -430,190 -300,150 -120 C120 -10,200 -10,200 0 Z" fill="#d7d3de" stroke="#9a94a6" stroke-width="6"/>' +
    '<path d="M-170 -10 C-180 -140,-145 -300,-60 -345 C50 -380,150 -270,115 -125 C90 -60,150 -12,150 -12 Z" fill="#e4e0ea" opacity=".8"/>' +
    '<text data-part="qmark" x="0" y="-118" text-anchor="middle" font-size="330" font-weight="900" fill="#9a94a6" stroke="#6f6a7d" stroke-width="4" style="font-family:inherit">?</text>' +
    '<ellipse data-part="fog1" cx="-120" cy="-30" rx="150" ry="26" fill="#f5eedc" opacity=".75"/>' +
    '<ellipse data-part="fog2" cx="130" cy="-56" rx="120" ry="32" fill="#f5eedc" opacity=".62"/>');
  world.appendChild(d); const el = d.firstChild; el.style.zIndex = '190';
  QISL.d = d; QISL.el = el; QISL.g = el.querySelector('[data-part="qmark"]'); QISL.fogs = [el.querySelector('[data-part="fog1"]'), el.querySelector('[data-part="fog2"]')];
}

/* red cross over the question island (screen-space, hud) */
const XMARK = document.createElement('div');
XMARK.style.cssText = 'position:absolute;left:0;top:0;width:420px;height:420px;pointer-events:none;opacity:0';
XMARK.innerHTML = '<i style="position:absolute;left:30px;top:197px;width:360px;height:26px;border-radius:13px;background:#d9483a;box-shadow:0 0 0 7px #fffaf0;transform:rotate(45deg)"></i><i style="position:absolute;left:30px;top:197px;width:360px;height:26px;border-radius:13px;background:#d9483a;box-shadow:0 0 0 7px #fffaf0;transform:rotate(-45deg)"></i>';
$('hud').appendChild(XMARK);

/* crumb dots after the cross */
const DOTS = [];
for (let i = 0; i < 30; i++) {
  const d = document.createElement('div'); d.className = 'dot'; world.appendChild(d);
  DOTS.push({ d, a: hash(i + 2) * 6.283, r: 40 + hash(i + 7) * 210, s: 8 + hash(i + 9) * 13, sp: .2 + hash(i + 4) * .4 });
  d.style.zIndex = '500';
}

/* group gray state for a prop */
function grayText(on) { return on ? 'gray' : 'normal'; }
