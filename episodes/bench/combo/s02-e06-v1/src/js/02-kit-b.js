/* 02-kit-b — S02 作坊角色与道具（下）：计数松鼠、飞蛾、玻璃瓶、写卡的手、小册子。 */
const SQ_S = 1.2;
const SQ_BOX = [-122, -212, 236, 222];
const SQ_MARKUP = '<g data-part="sq">' +
  '<path data-part="sqTail" d="M-36 -24 C-96 -16 -112 -110 -62 -132 C-34 -142 -18 -110 -34 -84 Z" fill="#c98a5a" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<ellipse cx="0" cy="-64" rx="50" ry="58" fill="' + FUR + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<ellipse cx="8" cy="-58" rx="30" ry="38" fill="#fff4e4"/>' +
  '<g data-part="sqHead" transform="translate(0,-136)">' +
  '<path d="M-34 -26 l-6 -28 l24 10 Z M34 -26 l6 -28 l-24 10 Z" fill="' + FUR + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
  '<ellipse rx="46" ry="40" fill="' + FUR + '" stroke="' + INK + '" stroke-width="5"/>' + eyesMarkup(17, -4, 6, INK) +
  '<circle cx="-28" cy="12" r="8" fill="#f08aa6" opacity=".45"/><circle cx="28" cy="12" r="8" fill="#f08aa6" opacity=".45"/>' +
  '<circle cx="0" cy="8" r="5" fill="' + INK + '"/><path d="M-8 18 q8 6 16 0" stroke="' + INK + '" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>' +
  '<g data-part="sqArm" transform="translate(34,-78)"><path d="M0 0 L24 -8" stroke="' + FUR + '" stroke-width="18" stroke-linecap="round"/>' +
  '<g data-part="counter" transform="translate(30,-26)"><rect x="-36" y="-28" width="72" height="56" rx="10" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<text data-part="cnt" x="0" y="12" text-anchor="middle" font-size="32" fill="' + INK + '" style="' + FONT + ';font-variant-numeric:tabular-nums">0</text>' +
  '<circle data-part="btn" cx="0" cy="-38" r="13" fill="' + C.red + '" stroke="' + INK + '" stroke-width="4"/></g>' +
  '<circle cx="24" cy="-8" r="11" fill="' + FUR + '" stroke="' + INK + '" stroke-width="4"/></g></g>';
const sqEl = (id) => root(id, 'squirrel', SQ_BOX, SQ_S, SQ_MARKUP);
/* p: eyes/blink/look/headTilt/breath/press(0..1 按下计数器)/cnt(计数器读数)/tail(度)/hop(0..1) */
function poseSq(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const b = num(p.breath, 0), hop = c01(num(p.hop, 0)), pr = c01(num(p.press, 0));
  attr(q(el, 'sq'), 'transform', 'translate(0,' + f(-26 * Math.sin(Math.PI * hop), 1) + ') scale(' + f(1 + 0.012 * b, 3) + ',' + f(1 - 0.015 * b, 3) + ')');
  attr(q(el, 'sqHead'), 'transform', 'translate(' + f(num(p.look, 0) * 9, 1) + ',-136) rotate(' + f(num(p.headTilt, 0)) + ')');
  poseEyes(el, p, -4);
  attr(q(el, 'sqTail'), 'transform', 'rotate(' + f(num(p.tail, 0)) + ' -36 -24)');
  attr(q(el, 'sqArm'), 'transform', 'translate(34,-78) rotate(' + f(16 * pr) + ')');
  attr(q(el, 'btn'), 'cy', f(-38 + 9 * pr, 1));
  text(q(el, 'cnt'), p.cnt == null ? '0' : p.cnt);
  attr(q(el, 'cnt'), 'transform', num(p.mirror, 0) > 0.5 ? 'scale(-1,1)' : '');
}

/* ---------- 飞蛾（Bug）：翅膀可扑棱，可探头 ---------- */
const MOTH_MARKUP = '<g data-part="moth"><g data-part="wL"><path d="M0 -6 C-26 -46 -74 -40 -70 0 C-66 26 -26 20 0 -6 Z" fill="#c2ab8e" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><circle cx="-42" cy="-8" r="7" fill="#8f7a60"/></g>' +
  '<g data-part="wR"><path d="M0 -6 C26 -46 74 -40 70 0 C66 26 26 20 0 -6 Z" fill="#c2ab8e" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><circle cx="42" cy="-8" r="7" fill="#8f7a60"/></g>' +
  '<ellipse cx="0" cy="2" rx="10" ry="24" fill="#7a6a58" stroke="' + INK + '" stroke-width="3.5"/>' +
  '<g data-part="mHead"><circle cx="0" cy="-22" r="11" fill="#7a6a58" stroke="' + INK + '" stroke-width="3.5"/><circle cx="-4" cy="-24" r="2.6" fill="' + INK + '"/><circle cx="4" cy="-24" r="2.6" fill="' + INK + '"/>' +
  '<path d="M-5 -31 q-10 -16 -18 -12 M5 -31 q10 -16 18 -12" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';
const mothEl = (id, s) => root(id, 'moth', [-78, -58, 156, 92], s || 1, MOTH_MARKUP);
/* p: flap(0..1 翅膀收拢) / peek(0..1 探头) / stiff(0..1 僵住) */
function poseMoth(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const fl = c01(num(p.flap, 0)), pk = c01(num(p.peek, 0));
  const sx = Math.max(0.25, 1 - 0.7 * fl);
  attr(q(el, 'wL'), 'transform', 'scale(' + f(sx, 3) + ',1)');
  attr(q(el, 'wR'), 'transform', 'scale(' + f(sx, 3) + ',1)');
  attr(q(el, 'mHead'), 'transform', 'translate(0,' + f(-8 * pk, 1) + ')');
}
/* 单只翅膀（盖住代码卡上的「4」） */
const WING_MARKUP = '<path d="M0 0 C-10 -44 -58 -52 -70 -14 C-76 12 -34 24 0 0 Z" fill="#c2ab8e" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><circle cx="-38" cy="-14" r="7" fill="#8f7a60"/>';
const wingEl = (id, s) => root(id, 'wing', [-76, -56, 82, 84], s || 1, WING_MARKUP);

/* ---------- 玻璃瓶：装飞蛾，瓶盖可合上 ---------- */
const JAR_MARKUP = '<path d="M-52 0 v-96 a52 52 0 0 1 104 0 v96 Z" fill="rgba(219,232,251,.55)" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="-30" y="-132" width="60" height="30" rx="6" fill="rgba(219,232,251,.55)" stroke="' + INK + '" stroke-width="5"/>' +
  '<g data-part="jarMoth" transform="translate(0,-46) scale(.6)">' + MOTH_MARKUP + '</g>' +
  '<path d="M-36 -78 q-8 -30 4 -50" stroke="' + PAPER + '" stroke-width="6" fill="none" opacity=".75" stroke-linecap="round"/>' +
  '<g data-part="lid"><rect x="-38" y="-154" width="76" height="24" rx="7" fill="#9a6a3a" stroke="' + INK + '" stroke-width="4"/></g>';
const jarEl = (id, s) => root(id, 'jar', [-58, -160, 116, 164], s || 1, JAR_MARKUP);
/* p: lid(0 关 … 1 打开) / moth(瓶里有没有飞蛾) / flap */
function poseJar(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const lid = c01(num(p.lid, 0)), fl = c01(num(p.flap, 0));
  attr(q(el, 'lid'), 'transform', 'translate(' + f(34 * lid, 1) + ',' + f(-26 * lid, 1) + ') rotate(' + f(-24 * lid) + ' 38 -142)');
  const m = q(el, 'jarMoth'); show(m, num(p.moth, 0) > 0.5);
  attr(q(el, 'wL'), 'transform', 'scale(' + f(Math.max(0.25, 1 - 0.7 * fl), 3) + ',1)');
  attr(q(el, 'wR'), 'transform', 'scale(' + f(Math.max(0.25, 1 - 0.7 * fl), 3) + ',1)');
}

/* ---------- 写卡的手：从右侧伸进来的一只手 + 铅笔（原点在笔尖） ---------- */
const HAND_BOX = [-34, -134, 250, 190];
const HAND_MARKUP = '<g data-part="handG"><path d="M62 -42 L212 -42 L212 42 L62 42 Z" fill="#f0c9a0" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<rect x="150" y="-50" width="62" height="100" rx="10" fill="#7b6aa8" stroke="' + INK + '" stroke-width="5"/>' +
  '<circle cx="62" cy="0" r="28" fill="#f0c9a0" stroke="' + INK + '" stroke-width="5"/>' +
  '<g data-part="pencil" transform="rotate(52)"><rect x="-9" y="-112" width="18" height="100" rx="4" fill="' + C.yellow + '" stroke="' + INK + '" stroke-width="4"/>' +
  '<path d="M-9 -12 L0 10 L9 -12 Z" fill="#fff4e4" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M-4 0 L0 10 L4 0 Z" fill="' + INK + '"/></g>' +
  '<circle cx="30" cy="-14" r="15" fill="#f0c9a0" stroke="' + INK + '" stroke-width="4"/></g>';
const handEl = (id, s) => root(id, 'hand', HAND_BOX, s || 1, HAND_MARKUP);
/* p: pencil(0..1 握笔露出) / shake(度，手抖) */
function poseHand(el, p) {
  p = p || {}; if (!place(el, p)) return;
  attr(q(el, 'handG'), 'transform', 'rotate(' + f(num(p.shake, 0)) + ' 62 0)');
  show(q(el, 'pencil'), num(p.pencil, 1) > 0.5);
}

/* ---------- 小册子（函数）：蓝封面 + 蓝名签；可翻开 ---------- */
const BK_MARKUP = '<g data-part="bk"><g data-part="bkClosed"><rect x="-70" y="-190" width="140" height="190" rx="8" fill="' + C.blue + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="-54" y="-172" width="108" height="46" rx="8" fill="' + C.blueSoft + '" stroke="' + INK + '" stroke-width="3.5"/>' +
  '<text data-part="bkTitle" x="0" y="-138" text-anchor="middle" font-size="28" fill="' + C.blue + '" style="' + FONT + '">拆套娃</text>' +
  '<path d="M-40 -92 h80 M-40 -70 h56" stroke="' + PAPER + '" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>' +
  '<g data-part="bkOpen" opacity="0"><path d="M0 -182 Q-50 -194 -142 -182 V0 Q-50 -10 0 0 Q50 -10 142 0 V-182 Q50 -194 0 -182 Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
  '<path d="M0 -182 V0" stroke="' + INK + '" stroke-width="4"/>' +
  '<text data-part="bkL" x="-72" y="-84" text-anchor="middle" font-size="28" fill="' + C.blue + '" style="' + FONT + '">拆套娃</text>' +
  '<text data-part="bkR" x="72" y="-84" text-anchor="middle" font-size="28" fill="' + C.blue + '" style="' + FONT + '">拆套娃</text></g></g>';
const bkEl = (id, s) => root(id, 'booklet', [-146, -196, 292, 200], s || 1, BK_MARKUP);
/* p: open(0..1) */
function poseBk(el, p) {
  p = p || {}; if (!place(el, p)) return;
  const o = c01(num(p.open, 0));
  show(q(el, 'bkClosed'), o < 0.5); show(q(el, 'bkOpen'), o >= 0.5);
  attr(q(el, 'bkClosed'), 'transform', 'scale(' + f(Math.max(0.03, 1 - 2 * o), 3) + ',1)');
  attr(q(el, 'bkOpen'), 'transform', 'scale(' + f(Math.max(0.03, 2 * o - 1), 3) + ',1)');
}
