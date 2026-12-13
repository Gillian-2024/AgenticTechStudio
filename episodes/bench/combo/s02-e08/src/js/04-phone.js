/* 04-phone: Bit's phone — a contact list whose rows grow into little dogs
   (name → left blue-tag box, number → right blue-tag box, 打电话 button on the back) */
const ROWS = [['小林', '555-0100'], ['阿杰', '555-0134'], ['小满', '555-0177'], ['大刘', '555-0192']];
const ROWTOP = (i) => 66 + i * 128;
const PH = { w: 300, h: 620 };
let phEl = null, phRows = [];
function miniBox(tag) {
  return '<rect x="-39" y="-35" width="78" height="70" rx="10" fill="' + DC.box + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<path d="M-39 -24 Q-39 -35 -28 -35 L28 -35 Q39 -35 39 -24 L39 -12 L-39 -12 Z" fill="' + BLUE + '"/>' +
    '<text data-part="tag" x="0" y="-17" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">' + tag + '</text>';
}
function rowDogSVG() {
  return '<svg width="256" height="120" viewBox="0 0 256 120" style="overflow:visible;position:absolute;left:0;top:0">' +
    '<g data-part="tail"><path d="M240 74 q16 -4 12 -32" stroke="' + INK + '" stroke-width="13" fill="none" stroke-linecap="round"/>' +
    '<path d="M240 74 q16 -4 12 -32" stroke="' + DC.ear + '" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
    '<ellipse cx="122" cy="112" rx="20" ry="8" fill="#e9e4dc" stroke="' + INK + '" stroke-width="4"/><ellipse cx="222" cy="112" rx="20" ry="8" fill="#e9e4dc" stroke="' + INK + '" stroke-width="4"/>' +
    '<g data-part="body"><rect x="88" y="24" width="166" height="88" rx="24" fill="' + DC.body + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<g transform="translate(129,68)">' + miniBox('名字') + '</g><g transform="translate(211,68)">' + miniBox('号码') + '</g></g>' +
    '<g data-part="btn" transform="translate(170,13)"><rect data-part="glow" x="-48" y="-18" width="96" height="36" rx="14" fill="' + WARM + '" opacity="0"/>' +
    '<rect x="-42" y="-13" width="84" height="26" rx="10" fill="#fdf6ea" stroke="' + INK + '" stroke-width="4"/>' +
    '<text x="0" y="6" font-size="15" font-weight="800" fill="' + INK + '" text-anchor="middle">打电话</text></g>' +
    '<g data-part="head"><path d="M22 44 Q8 30 20 14 Q38 16 40 34 Z" fill="' + DC.ear + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M82 44 Q96 30 84 14 Q66 16 64 34 Z" fill="' + DC.ear + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<circle cx="52" cy="62" r="36" fill="' + DC.body + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<circle cx="38" cy="56" r="6" fill="' + INK + '"/><circle cx="66" cy="56" r="6" fill="' + INK + '"/>' +
    '<ellipse cx="52" cy="74" rx="16" ry="11" fill="#fffaf0" stroke="' + INK + '" stroke-width="3"/><ellipse cx="52" cy="70" rx="6" ry="4" fill="' + INK + '"/></g>' +
    '</svg>';
}
function reflSVG() {   // Bit's puzzled face reflected in the glass (no text)
  return '<svg width="272" height="592" viewBox="0 0 272 592" style="position:absolute;left:0;top:0">' +
    '<g data-part="rf" opacity="0">' +
    '<circle cx="52" cy="70" r="34" fill="#c7bfd6" stroke="' + INK + '" stroke-width="5"/><circle cx="52" cy="70" r="17" fill="#f5b3c3"/>' +
    '<circle cx="220" cy="70" r="34" fill="#c7bfd6" stroke="' + INK + '" stroke-width="5"/><circle cx="220" cy="70" r="17" fill="#f5b3c3"/>' +
    '<ellipse cx="136" cy="110" rx="70" ry="58" fill="#c7bfd6" stroke="' + INK + '" stroke-width="5"/>' +
    '<circle cx="110" cy="100" r="13" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><circle cx="162" cy="100" r="13" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/>' +
    '<circle cx="110" cy="100" r="6" fill="' + INK + '"/><circle cx="162" cy="100" r="6" fill="' + INK + '"/>' +
    '<circle cx="136" cy="120" r="8" fill="#e5708f"/><path d="M122 138 h28" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
    '</g></svg>';
}
function buildPhone() {
  phEl = $('phone');
  phEl.innerHTML = '<div class="bezel"></div><div class="scr"><div class="notch"></div>' + reflSVG() +
    ROWS.map((r, i) => '<div class="row" style="top:' + ROWTOP(i) + 'px"><div class="av"></div><div class="nm">' + r[0] + '</div><div class="nu">' + r[1] + '</div><div class="rdog">' + rowDogSVG() + '</div></div>').join('') +
    '</div><div class="paw" style="left:-26px;top:500px"></div><div class="paw" style="left:262px;top:500px"></div>';
  phRows = [...phEl.querySelectorAll('.row')].map((r) => ({ el: r, av: r.querySelector('.av'), nm: r.querySelector('.nm'), nu: r.querySelector('.nu'),
    dog: r.querySelector('.rdog'), head: r.querySelector('[data-part="head"]'), body: r.querySelector('[data-part="body"]'), tail: r.querySelector('[data-part="tail"]'),
    btn: r.querySelector('[data-part="btn"]'), glow: r.querySelector('[data-part="glow"]'), tags: [...r.querySelectorAll('[data-part="tag"]')] }));
}
/* o: {vis,x,y,s,rot,on, k[4] (row→dog progress), btn[4], rowSc[4], refl, reflTilt, paws} */
function renderPhone(o) {
  show(phEl, o.vis !== false); if (o.vis === false) return;
  phEl.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(' + o.s.toFixed(4) + ',' + (o.s * (o.sy || 1)).toFixed(4) + ')' + (o.rot ? ' rotate(' + o.rot.toFixed(2) + 'deg)' : '');
  const scr = phEl.querySelector('.scr'); scr.style.background = o.on > 0.5 ? '#fdf6ea' : '#3a3048';
  const rf = phEl.querySelector('[data-part="rf"]'); rf.setAttribute('opacity', ((o.refl || 0) * 0.3).toFixed(3));
  rf.setAttribute('transform', 'translate(0,' + (300 + (o.reflY || 0)).toFixed(1) + ') rotate(' + (o.reflTilt || 0).toFixed(2) + ' 136 110)');
  // '' = inherit: an explicit visibility:visible here would survive a hidden phone
  phEl.querySelectorAll('.paw').forEach((p) => { p.style.visibility = o.paws !== false ? '' : 'hidden'; });
  phRows.forEach((r, i) => {
    const k = (o.k && o.k[i]) || 0, sc = (o.rowSc && o.rowSc[i]) || 1, on = o.on > 0.5;
    r.el.style.transform = 'scale(' + sc.toFixed(3) + ')'; r.el.style.transformOrigin = '20px 60px';
    const d = eio(c01((k - 0.05) / 0.3)), m = eio(c01((k - 0.2) / 0.5)), tg = eio(c01((k - 0.72) / 0.25)), bt = eback(c01((k - 0.7) / 0.3));
    r.av.style.opacity = on ? (1 - d).toFixed(3) : 0;
    r.dog.style.opacity = on ? 1 : 0;
    r.head.setAttribute('opacity', d.toFixed(3)); r.body.setAttribute('opacity', d.toFixed(3)); r.tail.setAttribute('opacity', d.toFixed(3));
    r.tags.forEach((t) => t.setAttribute('opacity', tg.toFixed(3)));
    // stay hidden until the button is big enough to read: a 5% scale for one frame is a sliver
    r.btn.setAttribute('opacity', c01((bt - 0.15) / 0.5).toFixed(3)); r.btn.setAttribute('transform', 'translate(170,13) scale(' + Math.max(0.2, bt).toFixed(3) + ')');
    r.glow.setAttribute('opacity', ((o.btn && o.btn[i]) || 0).toFixed(3));
    const nmS = on ? 1 : 0;
    r.nm.style.opacity = nmS; r.nu.style.opacity = nmS;
    // land centred in their own box: box centres at x=129 (名字) and x=211 (号码), value area centred at y=79.5
    // the number clears to the right early (eo) and the name drops late (ei): the two never share a line mid-morph
    r.nm.style.transform = 'translate(' + (5 * m).toFixed(1) + 'px,' + (49 * ei(m)).toFixed(1) + 'px) scale(' + lerp(1, 0.6, m).toFixed(3) + ')';
    r.nu.style.transform = 'translate(' + (75 * eo(m)).toFixed(1) + 'px,' + (2 * m).toFixed(1) + 'px) scale(' + lerp(1, 0.46, m).toFixed(3) + ')';
  });
}
