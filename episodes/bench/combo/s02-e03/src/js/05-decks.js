/* 05-decks — 两叠指令卡：左叠走「否」，右叠走「是」。卡上的字用本季专用紫色。 */
const DECK = { L: { x: 250, ch: '否', bg: GRAY }, R: { x: 830, ch: '是', bg: GREEN } };
const DECKS = {};
['L', 'R'].forEach((k) => {
  const d = DECK[k], host = mk('decks', '<div class="deck" style="left:' + d.x + 'px;top:' + GROUND + 'px"></div>');
  const cards = [], texts = [];
  for (let i = 0; i < 3; i++) {
    const top = -(26 + 196 + i * 46);                       // 第 i 张卡（0 在最下）
    const c = mk('decks', '<div class="card"></div>');
    c.style.left = (d.x - 70) + 'px'; c.style.top = (GROUND + top) + 'px'; c.style.width = '140px';
    const tx = mk('decks', '<div class="ctext" style="width:116px;font-size:24px"></div>');
    tx.style.left = (d.x - 58) + 'px'; tx.style.top = (GROUND + top + 46) + 'px';
    cards.push(c); texts.push(tx);
  }
  const st = mk('decks', '<div class="stand" style="left:' + (d.x - 92) + 'px;top:' + (GROUND - 26) + 'px"></div>');
  const sg = mk('decks', '<div class="sign" style="left:' + (d.x - 56) + 'px;top:' + (GROUND - 440) + 'px;background:' + d.bg + '">' + d.ch + '</div>');
  DECKS[k] = { host, cards, texts, stand: st, sign: sg, x: d.x };
});
/* 卡片状态：'idle' 米白 / 'yellow' 正在执行（先指再动）/ 'gray' 没执行到 / 'green' 跑完 */
const CARD_BG = { idle: '#fffaf0', yellow: '#fff3c4', gray: '#e6e3ec', green: '#d7f0d9' };
const CARD_BD = { idle: INK, yellow: YELLOW, gray: '#9a95a6', green: GREEN };
function renderDecks(t, c, st) {
  ['L', 'R'].forEach((k) => {
    const D = DECKS[k], s = st[k] || {};
    const on = s.show !== false;
    const al = s.alpha == null ? 1 : s.alpha;               // 整叠淡入（镜 21 开头右叠跟着作坊一起出现）
    [D.host, D.stand].forEach((e) => { vis(e, on); e.style.opacity = al.toFixed(3); });
    const rise = s.enter == null ? 1 : eo(s.enter);          // 入场：从地面升起
    D.cards.forEach((cd, i) => {
      vis(cd, on); vis(D.texts[i], on);
      if (!on) return;
      const state = (s.states && s.states[i]) || 'idle';
      cd.style.background = CARD_BG[state];
      cd.style.borderColor = CARD_BD[state];
      cd.style.boxShadow = state === 'yellow' ? '0 0 0 8px rgba(255,201,60,.45),0 8px 0 rgba(59,42,94,.16)' : '0 8px 0 rgba(59,42,94,.16)';
      cd.style.opacity = ((state === 'gray' ? 0.62 : 1) * al).toFixed(3);
      const top = GROUND - (26 + 196 + i * 46) + (1 - rise) * 260;
      cd.style.top = top.toFixed(1) + 'px';
      cd.style.transform = 'rotate(' + ((i - 1) * 1.6 * (s.tilt || 0)).toFixed(2) + 'deg)';
      D.texts[i].style.top = (top + 46).toFixed(1) + 'px';
      setT(D.texts[i], s.texts ? (s.texts[i] || '') : '');
      vis(D.texts[i], on && !!(s.texts && s.texts[i]));
      D.texts[i].style.opacity = ((state === 'gray' ? 0.55 : 1) * al).toFixed(3);
      safeText(D.texts[i], D.x, top + 46 + 20, 58, 24, c);
    });
    vis(D.sign, on && s.sign !== false);
    if (on && s.sign !== false) {
      /* 路线牌在原位从上方落定（不穿过下面那叠卡的字） */
      const sr = s.signRise == null ? rise : eo(c01(s.signRise));
      D.sign.style.transform = 'translateY(' + ((1 - sr) * -60).toFixed(1) + 'px) scale(' + (lerp(0.4, 1, sr) * (1 + 0.12 * (s.pulse || 0))).toFixed(3) + ')';
      D.sign.style.opacity = (Math.min(1, sr * 2.5) * (s.signDim ? 0.5 : 1) * al).toFixed(3);
      safeText(D.sign, D.x, GROUND - 440 + 42, 56, 42, c);
    }
  });
}
/* 本帧两叠卡上「有字的元件」的世界矩形 [x0,y0,x1,y1]，青蛙旗子上的字扫到就藏起来 */
function deckTextRects(fk) {
  const out = [];
  ['L', 'R'].forEach((k) => {
    const s = fk[k] || {};
    if (s.show === false) return;
    const rise = s.enter == null ? 1 : eo(s.enter);
    for (let i = 0; i < 3; i++) {
      if (!s.texts || !s.texts[i]) continue;
      const top = GROUND - (26 + 196 + i * 46) + (1 - rise) * 260;
      out.push([DECK[k].x - 58, top + 46, DECK[k].x + 58, top + 46 + 36]);
    }
    if (s.sign !== false) {
      const sr = s.signRise == null ? rise : eo(c01(s.signRise));
      out.push([DECK[k].x - 56, GROUND - 440 - 60 * (1 - sr), DECK[k].x + 56, GROUND - 440 + 84]);
    }
  });
  return out;
}
