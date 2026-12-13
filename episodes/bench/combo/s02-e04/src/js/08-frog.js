/* 08-frog — 青蛙判官（条件判断）：只举一面小旗，绿旗「是」/ 灰旗「否」，不干活。 */
const frogShadow = document.createElement('div'); frogShadow.className = 'shadow'; $('wfrog').appendChild(frogShadow);
const frogEl = mk('wfrog',
  '<svg id="frog" viewBox="-100 -260 200 270" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<g data-part="body">' +
  '<ellipse cx="-44" cy="-10" rx="32" ry="12" fill="#6a9a55" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<ellipse cx="44" cy="-10" rx="32" ry="12" fill="#6a9a55" stroke="' + C.ink + '" stroke-width="4"/>' +
  '<g data-part="chest"><ellipse cx="0" cy="-92" rx="72" ry="64" fill="' + C.frog + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<ellipse cx="0" cy="-80" rx="46" ry="42" fill="' + C.frogBelly + '"/></g>' +
  '<g data-part="head" transform="translate(0,-176)">' +
  '<circle cx="-38" cy="-46" r="26" fill="' + C.frog + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<circle cx="38" cy="-46" r="26" fill="' + C.frog + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<ellipse cx="0" cy="0" rx="68" ry="50" fill="' + C.frog + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<g data-part="face">' +
  '<g data-part="eyes">' +
  '<g data-eye="open"><circle cx="-38" cy="-46" r="15" fill="#fffaf0" stroke="' + C.ink + '" stroke-width="3"/><circle cx="38" cy="-46" r="15" fill="#fffaf0" stroke="' + C.ink + '" stroke-width="3"/><circle cx="-38" cy="-46" r="7" fill="' + C.ink + '"/><circle cx="38" cy="-46" r="7" fill="' + C.ink + '"/></g>' +
  '<g data-eye="wide"><circle cx="-38" cy="-46" r="18" fill="#fffaf0" stroke="' + C.ink + '" stroke-width="3"/><circle cx="38" cy="-46" r="18" fill="#fffaf0" stroke="' + C.ink + '" stroke-width="3"/><circle cx="-38" cy="-46" r="8" fill="' + C.ink + '"/><circle cx="38" cy="-46" r="8" fill="' + C.ink + '"/></g>' +
  '<g data-eye="happy"><path d="M-52 -44 q14 -14 28 0 M24 -44 q14 -14 28 0" stroke="' + C.ink + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
  '<g data-eye="closed"><path d="M-52 -44 q14 -7 28 0 M24 -44 q14 -7 28 0" stroke="' + C.ink + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
  '</g>' +
  '<circle cx="-48" cy="10" r="8" fill="#f08aa6" opacity=".4"/><circle cx="48" cy="10" r="8" fill="#f08aa6" opacity=".4"/>' +
  '<path data-part="mouth" d="M-30 12 Q0 30 30 12" stroke="' + C.ink + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  '</g></g>' +
  '<path data-part="arm" fill="none" stroke="' + C.ink + '" stroke-width="20" stroke-linecap="round"/>' +
  '<path data-part="arm2" fill="none" stroke="' + C.frog + '" stroke-width="12" stroke-linecap="round"/>' +
  '<circle data-part="hand" cx="-95" cy="-190" r="13" fill="' + C.frog + '" stroke="' + C.ink + '" stroke-width="4"/>' +
  '</g></svg>');
shrink(frogEl, [-100, -260, 200, 270], 1);
const frQ = (n) => frogEl.querySelector('[data-part="' + n + '"]');
const FR = { body: frQ('body'), head: frQ('head'), face: frQ('face'), eyes: frQ('eyes'), arm: frQ('arm'), arm2: frQ('arm2'), hand: frQ('hand'), mouth: frQ('mouth') };
const frEye = {};
frogEl.querySelectorAll('[data-eye]').forEach((g) => (frEye[g.getAttribute('data-eye')] = g));
/* 小旗：杆子从青蛙手里伸上去，旗面写「是」或「否」 */
const flagEl = mk('wfrog',
  '<svg id="flag" viewBox="-70 -290 140 300" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<path d="M0 0 V-236" stroke="' + C.ink + '" stroke-width="7" stroke-linecap="round"/>' +
  '<g data-part="flg" transform="translate(0,-236)">' +
  '<rect data-part="frect" x="-56" y="-46" width="112" height="92" rx="14" fill="' + C.green + '" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<text data-part="ftxt" x="0" y="20" text-anchor="middle" font-size="56" fill="#fffaf0" style="font-weight:900;font-family:inherit">是</text>' +
  '</g></svg>');
shrink(flagEl, [-70, -290, 140, 300], 1);
const FLG = { g: flagEl.querySelector('[data-part="flg"]'), rect: flagEl.querySelector('[data-part="frect"]'), txt: regText(flagEl.querySelector('[data-part="ftxt"]')) };

function renderFrog(t, c) {
  const on = t >= T.frogIn - 0.35 && t < S(16).start;
  const hopIn = on ? eback((t - (T.frogIn - 0.35)) / 0.45) : 0;
  const out = t >= S(16).start - 0.3 ? eio((t - (S(16).start - 0.3)) / 0.3) : 0;   // 镜 16 前跳走
  const x = L.loop.frog + 190 * (1 - hopIn) + 240 * out, y = 1262;
  const vis = on && showIn(frogEl, x, 110, c);
  frogEl.style.visibility = vis ? '' : 'hidden'; frogShadow.style.visibility = vis ? '' : 'hidden';
  flagEl.style.visibility = vis && showIn(flagEl, x - 95, 70, c) ? '' : 'hidden';
  if (!vis) return;
  const hop = hopIn < 1 ? -40 * Math.abs(Math.sin(hopIn * Math.PI * 2)) : 0;
  const br = Math.sin(t * 2.0 + 0.6);
  const k = R.local(t, T.frogIn, 0.5);                       // 举旗
  const raise = t >= T.frogIn ? eback((t - T.frogIn) / 0.4) : 0;
  const drop = t >= T.flagDrop ? eio((t - T.flagDrop) / 0.3) : 0;
  const sq = 0.06 * br + 0.1 * bump(c01((t - T.frogIn) / 0.3));
  const sy = 1 - 0.3 * sq, sx = Math.pow(sy, -0.5);
  FR.body.setAttribute('transform', 'translate(0,' + f1(hop) + ') scale(' + f3(sx) + ',' + f3(sy) + ')');
  FR.head.setAttribute('transform', 'translate(-6,-176) rotate(' + f2(-4 + 6 * drop) + ')');
  FR.face.setAttribute('transform', 'translate(-6,0)');
  const eyes = t >= T.flagDrop ? 'wide' : (Math.floor(t * 1.7) % 5 === 0 ? 'closed' : 'open');
  for (const e in frEye) frEye[e].setAttribute('opacity', e === eyes ? 1 : 0);
  FR.mouth.setAttribute('d', t >= T.flagDrop ? 'M-26 18 Q0 10 26 18' : 'M-30 12 Q0 30 30 12');
  const hx = -95, hy = -190 + 30 * drop;                      // 手：举旗 / 旗子落下
  const arm = 'M-52 -140 Q-80 ' + f1(-150 - 20 * raise) + ' ' + f1(hx) + ' ' + f1(hy);
  FR.arm.setAttribute('d', arm); FR.arm2.setAttribute('d', arm);
  FR.hand.setAttribute('cx', f1(hx)); FR.hand.setAttribute('cy', f1(hy));
  show(FR.arm, raise > 0.02); show(FR.arm2, raise > 0.02);
  put(frogEl, x, y);
  frogShadow.style.left = f1(x) + 'px'; frogShadow.style.top = f1(y + 8) + 'px';
  /* 旗子：绿旗「是」→ 灰旗「否」 */
  const flip = t >= T.flagDrop ? Math.abs(Math.cos(Math.PI * c01((t - T.flagDrop) / 0.3))) : 1;
  const no = t >= T.flagDrop + 0.15;
  FLG.g.setAttribute('transform', 'translate(0,-236) rotate(' + f2(-14 * drop) + ') scale(' + f3(Math.max(0.02, flip)) + ',1)');
  FLG.rect.setAttribute('fill', no ? C.gray : C.green);
  setT(FLG.txt, no ? '否' : '是');
  FLG.txt.setAttribute('fill', no ? '#fffaf0' : '#fffaf0');
  const wave = t < T.flagDrop ? 2 * Math.sin(t * 3) : 0;      // 旗子小幅摆动（幅度受文字安全框限制）
  put(flagEl, x + hx, y + hop + hy, ' rotate(' + f2(wave) + 'deg)');
}
