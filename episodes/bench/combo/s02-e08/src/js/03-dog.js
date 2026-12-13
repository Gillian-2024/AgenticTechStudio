/* 03-dog: the electronic toy dog = an object. Belly holds two blue-tag boxes (attributes),
   the back carries three buttons, each wired to a blue-cover booklet (methods). */
const DC = { body: '#fbf3e4', ear: '#c98a5a', panel: '#f0e0c4', cav: '#4a3a2e', box: '#dcd8d2', ball: '#f5b3c3' };
const BTN = [['喂食', -72], ['散步', 0], ['改名', 72]];
const BOXK = { w: 92, h: 84 };

function dogBox() {
  return '<rect x="-46" y="-42" width="92" height="84" rx="12" fill="' + DC.box + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="M-46 -28 Q-46 -42 -32 -42 L32 -42 Q46 -42 46 -28 L46 -14 L-46 -14 Z" fill="' + BLUE + '"/>' +
    '<text data-part="tag" x="0" y="-20" font-size="20" font-weight="700" fill="#fff" text-anchor="middle"></text>' +
    '<text data-part="va" x="0" y="26" font-size="30" font-weight="900" fill="' + INK + '" text-anchor="middle"></text>' +
    '<text data-part="vb" x="0" y="26" font-size="30" font-weight="900" fill="' + INK + '" text-anchor="middle"></text>' +
    '<rect data-part="rim" x="-46" y="-42" width="92" height="84" rx="12" fill="none" stroke="' + GREEN + '" stroke-width="8" opacity="0"/>';
}
function dogBook(nm) {
  return '<rect x="-29" y="-32" width="58" height="64" rx="7" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<rect x="-22" y="-22" width="44" height="18" rx="5" fill="#fdf6ea"/>' +
    '<text x="0" y="-8" font-size="19" font-weight="800" fill="' + INK + '" text-anchor="middle">' + nm + '</text>';
}
function btnSVG(nm) {
  return '<rect data-part="glow" x="-39" y="-26" width="78" height="52" rx="16" fill="' + WARM + '" opacity="0"/>' +
    '<rect x="-33" y="-20" width="66" height="40" rx="12" fill="#fdf6ea" stroke="' + INK + '" stroke-width="5"/>' +
    '<text x="0" y="8" font-size="21" font-weight="800" fill="' + INK + '" text-anchor="middle">' + nm + '</text>';
}
function tailSVG(sx) {   // sx = +1 tail on the right (front view), -1 on the left (back view)
  const d = 'M' + (128 * sx) + ' -150 C' + (170 * sx) + ' -160 ' + (178 * sx) + ' -230 ' + (158 * sx) + ' -262';
  return '<path d="' + d + '" stroke="' + INK + '" stroke-width="20" fill="none" stroke-linecap="round"/>' +
    '<path d="' + d + '" stroke="' + DC.ear + '" stroke-width="11" fill="none" stroke-linecap="round"/>' +
    '<circle cx="' + (158 * sx) + '" cy="-268" r="15" fill="' + DC.ball + '" stroke="' + INK + '" stroke-width="5"/>';
}
function headSVG(face) {
  return '<path d="M-96 -432 Q-152 -420 -144 -338 Q-120 -318 -92 -350 Z" fill="' + DC.ear + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M96 -432 Q152 -420 144 -338 Q120 -318 92 -350 Z" fill="' + DC.ear + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse cx="0" cy="-390" rx="112" ry="92" fill="' + DC.body + '" stroke="' + INK + '" stroke-width="6"/>' +
    (face ? '<g data-part="face">' +
      '<circle cx="-72" cy="-352" r="13" fill="#f08aa6" opacity=".4"/><circle cx="72" cy="-352" r="13" fill="#f08aa6" opacity=".4"/>' +
      '<ellipse cx="0" cy="-352" rx="50" ry="36" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="0" cy="-368" rx="15" ry="10" fill="' + INK + '"/>' +
      '<g data-part="eyes">' +
      '<g data-eye="open"><circle cx="-46" cy="-404" r="13" fill="' + INK + '"/><circle cx="46" cy="-404" r="13" fill="' + INK + '"/><circle cx="-41" cy="-409" r="4.5" fill="#fffaf0"/><circle cx="51" cy="-409" r="4.5" fill="#fffaf0"/></g>' +
      '<g data-eye="wide"><circle cx="-46" cy="-404" r="18" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><circle cx="46" cy="-404" r="18" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><circle cx="-46" cy="-404" r="8" fill="' + INK + '"/><circle cx="46" cy="-404" r="8" fill="' + INK + '"/></g>' +
      '<g data-eye="happy"><path d="M-60 -400 q14 -18 28 0 M32 -400 q14 -18 28 0" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/></g>' +
      '<g data-eye="closed"><path d="M-60 -402 h28 M32 -402 h28" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/></g>' +
      '</g>' +
      '<g data-part="mouth"><path data-mouth="smile" d="M-15 -340 q15 13 30 0" stroke="' + INK + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<ellipse data-mouth="o" cx="0" cy="-336" rx="9" ry="10" fill="' + INK + '"/><path data-mouth="flat" d="M-14 -336 h28" stroke="' + INK + '" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>' +
      '</g>' : '<path d="M-70 -390 Q0 -420 70 -390" stroke="' + INK + '" stroke-width="4" fill="none" opacity=".35"/>') +
    '<line x1="0" y1="-482" x2="0" y2="-512" stroke="' + INK + '" stroke-width="5"/>' +
    '<circle data-part="ant" cx="0" cy="-520" r="11" fill="' + DC.ball + '" stroke="' + INK + '" stroke-width="5"/>';
}
function dogSVG(id) {
  const feet = '<ellipse cx="-62" cy="-12" rx="38" ry="15" fill="#e9e4dc" stroke="' + INK + '" stroke-width="5"/><ellipse cx="62" cy="-12" rx="38" ry="15" fill="#e9e4dc" stroke="' + INK + '" stroke-width="5"/>';
  const body = '<rect x="-130" y="-300" width="260" height="282" rx="62" fill="' + DC.body + '" stroke="' + INK + '" stroke-width="6"/>';
  const box = (n, x, y) => '<g data-part="' + n + '" transform="translate(' + x + ',' + y + ')">' + dogBox() + '</g>';
  return '<svg id="' + id + '" class="dog" width="320" height="560" viewBox="-160 -540 320 560" style="overflow:visible;position:absolute;left:0;top:0">' +
    '<g data-part="root"><g data-part="turn">' +
    '<g data-part="front">' +
    '<g data-part="tailF">' + tailSVG(1) + '</g>' + feet + body +
    '<g data-part="belly">' +
    '<rect data-part="cav" x="-106" y="-240" width="212" height="160" rx="20" fill="' + DC.cav + '" opacity="0"/>' +
    box('fbox1', -52, -160) + box('fbox2', 52, -160) +
    '<g data-part="hatch"><rect x="-110" y="-244" width="220" height="168" rx="26" fill="' + DC.panel + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<rect x="-96" y="-230" width="192" height="140" rx="18" fill="none" stroke="' + INK + '" stroke-width="3" stroke-dasharray="10 12" opacity=".45"/></g>' +
    '<rect data-part="seam" x="-118" y="-252" width="236" height="184" rx="32" fill="none" stroke="' + YELLOW + '" stroke-width="9" opacity="0"/>' +
    '</g>' +
    '<g data-part="headF">' + headSVG(true) + '</g>' +
    '<rect data-part="fglow" x="-138" y="-308" width="276" height="298" rx="70" fill="none" stroke="' + GREEN + '" stroke-width="10" opacity="0"/>' +
    '</g>' +
    '<g data-part="back">' +
    '<g data-part="tailB">' + tailSVG(-1) + '</g>' + feet + body +
    '<rect x="-116" y="-288" width="232" height="258" rx="36" fill="' + DC.panel + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<g data-part="xray" opacity="0">' +
    '<rect x="-106" y="-218" width="212" height="184" rx="22" fill="' + DC.cav + '"/>' +
    BTN.map((b, i) => '<path data-part="ln' + i + '" d="M' + b[1] + ' -240 L' + b[1] + ' -206" stroke="#fdf6ea" stroke-width="5" stroke-linecap="round"/>').join('') +
    BTN.map((b, i) => '<g data-part="bk' + i + '" transform="translate(' + b[1] + ',-173)">' + dogBook(b[0]) + '</g>').join('') +
    box('bbox1', -52, -86) + box('bbox2', 52, -86) +
    '</g>' +
    BTN.map((b, i) => '<g data-part="btn' + i + '" transform="translate(' + b[1] + ',-262)">' + btnSVG(b[0]) + '</g>').join('') +
    '<rect data-part="shellglow" x="-122" y="-294" width="244" height="270" rx="40" fill="none" stroke="' + GREEN + '" stroke-width="10" opacity="0"/>' +
    '<g data-part="headB">' + headSVG(false) + '</g>' +
    '</g>' +
    '</g></g></svg>';
}
function mkDog(host, id, DS) {
  const w = mk('div', '', host); w.innerHTML = dogSVG(id); const el = w.firstChild;
  el.setAttribute('width', 320 * DS); el.setAttribute('height', 560 * DS);
  const q = (n) => el.querySelector('[data-part="' + n + '"]');
  const D = { el, DS, sh: mk('div', 'shadow', host), root: q('root'), turn: q('turn'), front: q('front'), back: q('back'), tailF: q('tailF'), tailB: q('tailB'),
    headF: q('headF'), headB: q('headB'), face: q('face'), eyes: q('eyes'), hatch: q('hatch'), seam: q('seam'), cav: q('cav'), xray: q('xray'),
    shellglow: q('shellglow'), fglow: q('fglow'), ant: q('ant'), fbox: [q('fbox1'), q('fbox2')], bbox: [q('bbox1'), q('bbox2')],
    btn: [q('btn0'), q('btn1'), q('btn2')], bk: [q('bk0'), q('bk1'), q('bk2')], ln: [q('ln0'), q('ln1'), q('ln2')], eye: {}, mth: {} };
  el.querySelectorAll('[data-eye]').forEach((g) => (D.eye[g.getAttribute('data-eye')] = g));
  el.querySelectorAll('[data-mouth]').forEach((g) => (D.mth[g.getAttribute('data-mouth')] = g));
  return D;
}
function setBox(g, o) {   // o: {tag, val, old, k (0..1 swap progress or null), rim, wob}
  const p = g.__p || (g.__p = { tag: g.querySelector('[data-part="tag"]'), va: g.querySelector('[data-part="va"]'), vb: g.querySelector('[data-part="vb"]'), rim: g.querySelector('[data-part="rim"]') });
  p.tag.textContent = o.tag;
  const k = o.k;
  if (k == null || k <= 0 || k >= 1) { p.va.textContent = o.val; p.va.setAttribute('opacity', 1); p.va.setAttribute('transform', 'translate(0,0)'); p.va.setAttribute('fill', INK); p.vb.setAttribute('opacity', 0); }
  else {
    const a = c01(k / 0.42), b = c01((k - 0.46) / 0.54);   // old value is gone before the new one lands: no two values on screen at once
    p.va.textContent = o.old; p.va.setAttribute('opacity', (1 - a).toFixed(3)); p.va.setAttribute('fill', a > 0.3 ? '#9c948c' : INK);
    p.va.setAttribute('transform', 'translate(' + (a * 62).toFixed(1) + ',' + (-a * 16).toFixed(1) + ')');
    p.vb.textContent = o.val; p.vb.setAttribute('opacity', c01((b - 0.28) / 0.72).toFixed(3));   // appears only after it has dropped clear of the tag p.vb.setAttribute('transform', 'translate(0,' + (-(1 - b) * 18).toFixed(1) + ')');   // short drop: any further and it crosses the box's name tag
  }
  p.rim.setAttribute('opacity', (o.rim || 0).toFixed(3));
  const w = o.wob || 0; g.setAttribute('transform', 'translate(' + (o.x || 0) + ',' + (o.y || 0) + ')' + (w ? ' rotate(' + w.toFixed(2) + ')' : ''));
}
function dogPose(D, o) {
  const DS = D.DS, vis = o.vis !== false, sc = o.sc || 1;
  // display, not visibility: the front/back groups carry an explicit visibility="visible" that would win over a hidden parent
  D.el.style.display = vis ? '' : 'none'; D.sh.style.display = vis ? '' : 'none'; if (!vis) return;
  D.el.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ') translate(' + (-160 * DS).toFixed(1) + 'px,' + (-540 * DS).toFixed(1) + 'px)';
  const sq = clamp(o.squash || 0, -1, 1), sy = 1 - 0.22 * sq, sx = Math.pow(sy, -0.5);
  D.root.setAttribute('transform', 'translate(0,' + (o.dy || 0).toFixed(1) + ') rotate(' + (o.lean || 0).toFixed(2) + ') scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')');
  const u = o.turn || 0, tw = Math.abs(Math.cos(Math.PI * u));
  D.turn.setAttribute('transform', 'scale(' + Math.max(0.3, tw).toFixed(3) + ',1)');   // never thinner than 0.3: no sliver residue mid-flip
  const back = u >= 0.5;
  D.front.setAttribute('visibility', back ? 'hidden' : 'visible'); D.back.setAttribute('visibility', back ? 'visible' : 'hidden');
  D.tailF.setAttribute('transform', 'rotate(' + (o.tail || 0).toFixed(1) + ' 128 -150)');
  D.tailB.setAttribute('transform', 'rotate(' + (-(o.tail || 0)).toFixed(1) + ' -128 -150)');
  const hd = 'translate(' + ((o.headTurn || 0) * 10).toFixed(1) + ',0) rotate(' + (o.headTilt || 0).toFixed(2) + ' 0 -330)';
  D.headF.setAttribute('transform', hd); D.headB.setAttribute('transform', hd);
  const eyes = o.eyes || 'open'; for (const k in D.eye) D.eye[k].setAttribute('opacity', k === eyes ? 1 : 0);
  const mth = o.mouth || 'smile'; for (const k in D.mth) D.mth[k].setAttribute('opacity', k === mth ? 1 : 0);
  const bl = c01(o.blink || 0); D.eyes.setAttribute('transform', 'translate(0,-404) scale(1,' + (eyes === 'closed' || eyes === 'happy' ? 1 : Math.max(0.22, 1 - bl)).toFixed(3) + ') translate(0,404)');
  const h = c01(o.hatch || 0);
  D.hatch.setAttribute('transform', 'translate(0,-76) scale(1,' + Math.max(0.06, 1 - 0.94 * h).toFixed(3) + ') translate(0,76)');
  D.hatch.setAttribute('opacity', h >= 1 ? 0 : 1);
  D.cav.setAttribute('opacity', c01(h * 3).toFixed(3));
  D.seam.setAttribute('opacity', (o.seam || 0).toFixed(3));
  D.xray.setAttribute('opacity', (o.xray || 0).toFixed(3));
  D.shellglow.setAttribute('opacity', (o.shellglow || 0).toFixed(3));
  D.fglow.setAttribute('opacity', (o.fglow || 0).toFixed(3));
  D.ant.setAttribute('fill', o.antOn ? WARM : DC.ball);
  for (let i = 0; i < 3; i++) {
    const g = D.btn[i].querySelector('[data-part="glow"]'); g.setAttribute('opacity', ((o.btnGlow && o.btnGlow[i]) || 0).toFixed(3));
    const b = D.bk[i]; b.setAttribute('opacity', ((o.bkOp && o.bkOp[i]) != null ? o.bkOp[i] : 1).toFixed(3));
    D.ln[i].setAttribute('opacity', ((o.lnOp && o.lnOp[i]) != null ? o.lnOp[i] : 1).toFixed(3));
    D.ln[i].setAttribute('stroke', (o.lnHot && o.lnHot[i]) ? YELLOW : '#fdf6ea');
    D.ln[i].setAttribute('stroke-width', (o.lnHot && o.lnHot[i]) ? 8 : 5);
  }
  const B = o.boxes || [];
  for (let i = 0; i < 2; i++) {
    const b = B[i] || {}; const fx = i ? 52 : -52;
    setBox(D.fbox[i], Object.assign({ x: fx, y: -160 }, b));
    setBox(D.bbox[i], Object.assign({ x: fx, y: -86 }, b));
  }
  D.sh.style.left = o.x.toFixed(1) + 'px'; D.sh.style.top = o.y + 'px';
  D.sh.style.transform = 'scale(' + (D.DS * sc * (1 + 0.1 * (o.squash || 0))).toFixed(3) + ',' + (D.DS * sc).toFixed(3) + ')';
}
