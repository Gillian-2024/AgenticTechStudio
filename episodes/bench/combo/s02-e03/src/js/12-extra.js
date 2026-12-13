/* 12-extra — 岔口里的小道具：镜 22 身后越堆越高的卡堆、卡角打勾、镜 19 做成三明治。 */
const PILE = [];
for (let i = 0; i < 13; i++) { const p = mk('stack', '<div class="pile"></div>'); p.style.left = '110px'; p.style.top = (GROUND - 38 * (i + 1) - i * 3) + 'px'; p.style.transform = 'rotate(' + ((i % 2 ? 1 : -1) * (1 + (i % 3))).toFixed(1) + 'deg)'; PILE.push(p); }
const TICK = { L: mk('ticks', '<div class="tick">✓</div>'), R: mk('ticks', '<div class="tick">✓</div>') };
TICK.L.style.left = (DECK.L.x - 68) + 'px'; TICK.R.style.left = (DECK.R.x - 68) + 'px';
TICK.L.style.top = TICK.R.style.top = (GROUND - (26 + 196 + 92) - 22) + 'px';
const SAND = $('sand');
function renderExtra(t, c, fk) {
  PILE.forEach((p, i) => { const on = i < (fk.pile || 0); vis(p, on); if (on) p.style.opacity = '1'; });
  [['L', fk.tickL], ['R', fk.tickR]].forEach(([k, u]) => {
    const e = c01(u || 0), el = TICK[k];
    vis(el, e > 0);
    if (e > 0) el.style.transform = 'scale(' + eback(e).toFixed(3) + ')';
  });
  const s = c01(fk.sand || 0);
  vis(SAND, s > 0);
  if (s > 0) SAND.style.transform = 'translate(745px,' + (940 - 30 * (1 - eback(s))).toFixed(1) + 'px) scale(' + lerp(0.5, 1, eback(s)).toFixed(3) + ')';
}
