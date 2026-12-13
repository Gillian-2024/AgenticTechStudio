/* 08-scenes — 特写层：紫色问题卡、货架上的蓝签盒子、紫色代码卡、镜 20 的并线。 */
const EXPR = 'bread >= 2', CODE = ['bread = 1', 'if bread >= 2:', '    print("做三明治")', 'else:', '    print("还差", 2 - bread, "片")'];
const BIG = { wrap: $('bigwrap'), card: $('bigcard'), expr: $('expr'), ask: $('ask'), sy: $('stampY'), sn: $('stampN'), slot: $('bigslot') };
const SH = { box: $('sbox'), slices: [], expr: $('sexpr'), stamp: $('sstamp') };
SH.box.style.width = '320px'; SH.box.style.height = '230px';
SH.box.style.transform = 'translate(380px,190px)';
$('stag').style.left = '70px'; $('stag').style.top = '34px';
for (let i = 0; i < 3; i++) { const s = mk('slices', '<div class="slice"></div>'); s.style.left = (36 + i * 88) + 'px'; s.style.top = '120px'; SH.slices.push(s); }
const SHELFBOARD = mk('shelfScene', '<div class="shelf" style="left:300px;top:420px;width:480px"></div>');
$('shelfScene').insertBefore(SHELFBOARD, SH.box);
SH.expr.style.transform = 'translate(60px,250px)'; SH.expr.style.width = '310px'; SH.expr.style.fontSize = '50px';
SH.stamp.style.transform = 'translate(740px,200px)';
const CO = { card: $('code'), lines: [], out: $('out') };
CO.card.style.transform = 'translate(160px,470px)';
CODE.forEach((s, i) => { const el = mk('clines', '<div class="cl mono"></div>'); el.style.top = (510 + i * 58) + 'px'; el.style.left = '204px'; el.textContent = s; CO.lines.push(el); });
CO.out.style.transform = 'translate(190px,960px)';

/* 紫色问题卡特写（镜 6–8） */
function renderBig(t, o) {
  vis($('bigScene'), !!o.on); if (!o.on) return;
  const a = eback(c01(o.appear || 0)), ins = eio(c01(o.insertU || 0));
  const sc = lerp(1, 0.2, ins), dy = lerp(0, 470, ins) + (1 - a) * -160;
  BIG.wrap.style.transformOrigin = '540px 700px';
  BIG.wrap.style.transform = 'translate(0px,' + dy.toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')';
  BIG.wrap.style.opacity = (o.alpha == null ? 1 : o.alpha).toFixed(3);
  BIG.card.style.transform = 'translate(190px,510px)';
  BIG.card.style.background = o.glow > 0.02 ? '#fff7e0' : '#fffaf0';
  BIG.card.style.boxShadow = '0 0 0 ' + (10 * o.glow).toFixed(1) + 'px rgba(255,201,60,' + (0.5 * o.glow).toFixed(3) + '),0 14px 0 rgba(59,42,94,.16)';
  const n = Math.round(EXPR.length * c01(o.exprU || 0));
  setT(BIG.expr, EXPR.slice(0, n)); vis(BIG.expr, n > 0);
  BIG.expr.style.transform = 'translate(190px,560px)';
  BIG.expr.style.color = o.glow > 0.5 ? '#5b32b8' : PURPLE;
  BIG.expr.style.textShadow = '0 0 ' + (18 * o.glow).toFixed(1) + 'px rgba(255,201,60,' + (0.9 * o.glow).toFixed(3) + ')';
  const q = eo(c01(o.askU || 0));
  BIG.ask.style.transform = 'translate(190px,' + (720 + 14 * (1 - q)).toFixed(1) + 'px)';
  BIG.ask.style.opacity = q.toFixed(3);
  setT(BIG.ask, '面包够两片？'); vis(BIG.ask, q > 0.02);
  [['sy', o.stampY, 334], ['sn', o.stampN, 614]].forEach(([k, u, x]) => {
    const e = c01(u || 0), el = BIG[k];
    el.style.transform = 'translate(' + x + 'px,' + (900 + 40 * (1 - eback(e))).toFixed(1) + 'px) scale(' + (e > 0 ? eback(e) : 0.02).toFixed(3) + ')';
    el.style.opacity = (e > 0 ? Math.min(1, e * 5) * (1 - c01((o.insertU || 0) * 2.5)) : 0).toFixed(3);
  });
  vis(BIG.slot, (o.insertU || 0) > 0);
}
/* 货架特写：蓝签 bread 盒 + 算式（镜 12–13） */
function renderShelf(t, o) {
  vis($('shelfScene'), !!o.on); if (!o.on) return;
  SH.slices.forEach((s, i) => {
    const on = i < (o.n || 0), pop = o.pop && o.pop[i] != null ? eback(c01(o.pop[i])) : 1;
    s.style.opacity = on ? '1' : '0';
    s.style.transform = 'translate(0px,' + (-26 * (1 - pop)).toFixed(1) + 'px) scale(' + (on ? lerp(0.6, 1, pop) : 0.02).toFixed(3) + ')';
  });
  setT(SH.expr, o.expr || EXPR); vis(SH.expr, true);
  SH.expr.style.color = o.glow > 0.5 ? '#5b32b8' : PURPLE;
  SH.expr.style.textShadow = '0 0 ' + (20 * (o.glow || 0)).toFixed(1) + 'px rgba(255,201,60,' + (0.9 * (o.glow || 0)).toFixed(3) + ')';
  const e = c01(o.stampU || 0);
  SH.stamp.style.opacity = (e > 0 ? Math.min(1, e * 5) : 0).toFixed(3);
  SH.stamp.style.transform = 'translate(740px,' + (215 + 40 * (1 - eback(e))).toFixed(1) + 'px) scale(' + (e > 0 ? eback(e) : 0.02).toFixed(3) + ')';
  SH.stamp.style.background = o.stampBg || GRAY;
  setT(SH.stamp, o.stampCh || '否');
}
/* 紫色代码卡（镜 14、16） */
function renderCode(t, o) {
  vis($('codeScene'), !!o.on); if (!o.on) return;
  const a = eback(c01(o.appear || 0));
  CO.card.style.transform = 'translate(160px,' + (470 + (1 - a) * -140).toFixed(1) + 'px)';
  CO.card.style.opacity = Math.min(1, c01(o.appear || 0) * 4).toFixed(3);
  CO.card.style.boxShadow = '0 0 0 ' + (10 * (o.glow || 0)).toFixed(1) + 'px rgba(255,201,60,' + (0.45 * (o.glow || 0)).toFixed(3) + '),0 14px 0 rgba(59,42,94,.16)';
  CO.lines.forEach((el, i) => {
    const r = c01((o.lineU && o.lineU[i]) || 0);
    el.style.opacity = r.toFixed(3);
    el.style.transform = 'translateX(' + (16 * (1 - eo(r))).toFixed(1) + 'px)';
    el.textContent = (o.lines && o.lines[i]) || CODE[i];
    const hl = o.hl && o.hl[i] ? o.hl[i] : 0;
    el.style.background = hl > 0.02 ? 'rgba(255,201,60,' + (0.38 * hl).toFixed(3) + ')' : 'transparent';
    el.style.borderRadius = '8px';
  });
  const e = c01(o.outU || 0);
  CO.out.style.opacity = (e > 0 ? Math.min(1, e * 4) : 0).toFixed(3);
  CO.out.style.transform = 'translate(190px,' + (960 + 30 * (1 - eo(e))).toFixed(1) + 'px) scale(' + (e > 0 ? lerp(0.85, 1, eo(e)) : 0.02).toFixed(3) + ')';
  setT(CO.out, o.out || ''); vis(CO.out, !!o.out);
  CO.out.style.color = o.outColor || INK;
}
/* 镜 20：把手机的「密码错误」和作坊里灰旗那叠并成一条线 */
function renderSplit(t, o) {
  vis($('splitBar'), !!o.on); if (!o.on) return;
  $('splitBar').style.opacity = (o.alpha == null ? 1 : o.alpha).toFixed(3);
  const u = eio(c01(o.linkU || 0)), L = 760;
  $('link').innerHTML = '<path d="M371 884 C 520 884, 640 880, 778 858" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + L + '" stroke-dashoffset="' + (L * (1 - u)).toFixed(1) + '"/>' +
    (u > 0.96 ? '<circle cx="778" cy="858" r="16" fill="' + GRAY + '" stroke="' + INK + '" stroke-width="6"/>' : '');
}
