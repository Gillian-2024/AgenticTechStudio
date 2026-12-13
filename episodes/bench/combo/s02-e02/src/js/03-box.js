/* 03-box — 贴蓝名签的灰盒子（变量）与盒里的值卡。盒子全片同一套 markup：盒身灰、名签蓝、盒里一个卡槽。 */
const BOX_W = 190, BOX_H = 160, TAG_W = 96, TAG_H = 40, SLOT_W = 124, SLOT_H = 76;
const CARD_W = 80, CARD_H = 62;
const GRAY_BODY = '#c6bfce', GRAY_DARK = '#a8a1b3', SLOT_BG = '#6f6880';

/* 盒子：原点在底边中点，y 负向上。parts: lid / tag / tagText / tagGlow / slot / slotCard / slotText / ring */
function boxSvg(id, o) {
  o = Object.assign({ tag: 'x', value: '', scale: 1 }, o || {});
  const s = o.scale, w = BOX_W, h = BOX_H;
  const card = '<g data-part="slotCard" transform="translate(0,-46)">' +
    '<rect data-part="slotRect" x="' + (-CARD_W / 2) + '" y="' + (-CARD_H / 2) + '" width="' + CARD_W + '" height="' + CARD_H + '" rx="10" fill="' + C.paper + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<text data-part="slotText" x="0" y="14" text-anchor="middle" font-size="40" fill="' + INK + '" style="font-weight:900;font-variant-numeric:tabular-nums"></text></g>';
  return '<svg id="' + id + '" data-kit="box" data-scale="' + s + '" width="' + ((w + 26) * s) + '" height="' + ((h + 26) * s) + '" viewBox="' + (-w / 2 - 13) + ' ' + (-h - 20) + ' ' + (w + 26) + ' ' + (h + 26) +
    '" style="overflow:visible;position:absolute;left:' + (-(w / 2 + 13) * s) + 'px;top:' + (-(h + 20) * s) + 'px;transform-origin:' + ((w / 2 + 13) * s) + 'px ' + ((h + 20) * s) + 'px">' +
    '<rect data-part="ring" x="' + (-w / 2 - 9) + '" y="' + (-h - 15) + '" width="' + (w + 18) + '" height="' + (h + 22) + '" rx="22" fill="none" stroke="' + C.green + '" stroke-width="10" opacity="0"/>' +
    '<rect x="' + (-w / 2) + '" y="' + (-h) + '" width="' + w + '" height="' + h + '" rx="14" fill="' + GRAY_BODY + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<rect x="' + (-w / 2 + 10) + '" y="' + (-h + 10) + '" width="' + (w - 20) + '" height="10" rx="5" fill="' + GRAY_DARK + '" opacity=".55"/>' +
    '<rect x="' + (-SLOT_W / 2) + '" y="' + (-84) + '" width="' + SLOT_W + '" height="' + SLOT_H + '" rx="10" fill="' + SLOT_BG + '" stroke="' + INK + '" stroke-width="4"/>' + card +
    '<g data-part="lid"><rect x="' + (-w / 2 - 8) + '" y="' + (-h - 12) + '" width="' + (w + 16) + '" height="24" rx="8" fill="' + GRAY_DARK + '" stroke="' + INK + '" stroke-width="5"/></g>' +
    '<rect data-part="tagGlow" x="' + (-TAG_W / 2 - 7) + '" y="' + (-136 - 7) + '" width="' + (TAG_W + 14) + '" height="' + (TAG_H + 14) + '" rx="14" fill="none" stroke="' + C.yellow + '" stroke-width="8" opacity="0"/>' +
    '<rect data-part="tag" x="' + (-TAG_W / 2) + '" y="-136" width="' + TAG_W + '" height="' + TAG_H + '" rx="8" fill="' + C.blue + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<text data-part="tagText" x="0" y="-106" text-anchor="middle" font-size="30" fill="' + C.paper + '" style="font-weight:900"></text></svg>';
}
/* p: x,y(底边中点) scale rot opacity tag tagGlow(0..1) tagInk(0..1) lid(0..1) ring(0..1) value valueState('normal'|'gray'|'hot'|'none') cardOpacity(0..1，槽里那张卡的不透明度) */
function boxPose(el, p) {
  p = p || {};
  const s = p.scale == null ? 1 : p.scale, op = p.opacity == null ? 1 : p.opacity;
  if (Math.abs(s) < 0.02 || op < 0.01) { el.style.display = 'none'; return false; }
  el.style.display = '';
  el.style.transform = 'translate(' + (p.x || 0).toFixed(1) + 'px,' + (p.y || 0).toFixed(1) + 'px) rotate(' + (p.rot || 0).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
  el.style.opacity = op < 1 ? op.toFixed(3) : '';
  const q = (n) => K._.q(el, n), st = p.valueState || 'normal';
  K._.text(q('tagText'), p.tag == null ? '' : p.tag);
  const ink = c01(p.tagInk || 0), tg = q('tagGlow');
  K._.attr(tg, 'opacity', c01(p.tagGlow || 0).toFixed(3));
  q('tagText').setAttribute('fill', ink > 0.5 ? '#fff6c9' : C.paper);
  q('tag').setAttribute('fill', ink > 0.5 ? '#5b93e8' : C.blue);
  const lid = c01(p.lid || 0);
  q('lid').setAttribute('transform', 'translate(' + (-BOX_W / 2 - 8) + ',' + (-BOX_H - 12) + ') rotate(' + (-34 * lid).toFixed(2) + ') translate(' + (BOX_W / 2 + 8) + ',' + (BOX_H + 12) + ')');
  K._.attr(q('ring'), 'opacity', c01(p.ring || 0).toFixed(3));
  const sc = q('slotCard');
  K._.show(sc, st !== 'none' && p.value !== '' && p.value != null);
  if (p.cardOpacity != null) attr(sc, 'opacity', p.cardOpacity < 0.01 ? 0 : p.cardOpacity.toFixed(3));
  K._.text(q('slotText'), p.value == null ? '' : p.value);
  const r = q('slotRect');
  r.setAttribute('fill', st === 'gray' ? C.graySoft : st === 'hot' ? C.yellowSoft : C.paper);
  r.setAttribute('stroke', st === 'gray' ? C.gray : st === 'hot' ? C.yellow : INK);
  q('slotText').setAttribute('fill', st === 'gray' ? C.gray : INK);
  return true;
}

/* 飞行的值卡：原点在卡片中心。p: x,y scale rot opacity text state('normal'|'gray'|'hot') flip(-1..1 翻面) */
function cardSvg(id) {
  return '<svg id="' + id + '" data-kit="card" width="' + (CARD_W + 16) + '" height="' + (CARD_H + 16) + '" viewBox="' + (-CARD_W / 2 - 8) + ' ' + (-CARD_H / 2 - 8) + ' ' + (CARD_W + 16) + ' ' + (CARD_H + 16) +
    '" style="overflow:visible;position:absolute;left:' + (-CARD_W / 2 - 8) + 'px;top:' + (-CARD_H / 2 - 8) + 'px;transform-origin:' + (CARD_W / 2 + 8) + 'px ' + (CARD_H / 2 + 8) + 'px">' +
    '<rect data-part="cRect" x="' + (-CARD_W / 2) + '" y="' + (-CARD_H / 2) + '" width="' + CARD_W + '" height="' + CARD_H + '" rx="10" fill="' + C.paper + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<text data-part="cText" x="0" y="14" text-anchor="middle" font-size="40" fill="' + INK + '" style="font-weight:900;font-variant-numeric:tabular-nums"></text></svg>';
}
function cardPose(el, p) {
  p = p || {};
  const s = p.scale == null ? 1 : p.scale, op = p.opacity == null ? 1 : p.opacity, fl = p.flip == null ? 1 : p.flip;
  if (Math.abs(s) < 0.02 || op < 0.01 || Math.abs(fl) < 0.03) { el.style.display = 'none'; return false; }
  el.style.display = '';
  el.style.transform = 'translate(' + (p.x || 0).toFixed(1) + 'px,' + (p.y || 0).toFixed(1) + 'px) rotate(' + (p.rot || 0).toFixed(2) + 'deg) scale(' + (s * fl).toFixed(3) + ',' + s.toFixed(3) + ')';
  el.style.opacity = op < 1 ? op.toFixed(3) : '';
  const st = p.state || 'normal', r = K._.q(el, 'cRect');
  K._.text(K._.q(el, 'cText'), p.text == null ? '' : p.text);
  r.setAttribute('fill', st === 'gray' ? C.graySoft : st === 'hot' ? C.yellowSoft : C.paper);
  r.setAttribute('stroke', st === 'gray' ? C.gray : st === 'hot' ? C.yellow : INK);
  K._.q(el, 'cText').setAttribute('fill', st === 'gray' ? C.gray : INK);
  return true;
}
/* 「+1」小筹码 */
function chipSvg(id) {
  return '<svg id="' + id + '" data-kit="chip" width="76" height="56" viewBox="-38 -28 76 56" style="overflow:visible;position:absolute;left:-38px;top:-28px;transform-origin:38px 28px">' +
    '<rect x="-34" y="-22" width="68" height="44" rx="22" fill="' + C.yellow + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<text x="0" y="11" text-anchor="middle" font-size="30" fill="' + INK + '" style="font-weight:900">+1</text></svg>';
}
