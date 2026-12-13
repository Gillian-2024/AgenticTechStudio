/* 12-bench — 作坊另一头的工作台：上面摆着一模一样的三步（拿面包 / 抹酱 / 盖起来）。 */
const benchEl = mk('wbench',
  '<svg id="bench" viewBox="-220 -210 440 220" style="overflow:visible;position:absolute;left:0;top:0">' +
  '<rect x="-206" y="-196" width="412" height="28" rx="10" fill="#c98a5a" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="-180" y="-168" width="26" height="168" fill="#b9814e" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="154" y="-168" width="26" height="168" fill="#b9814e" stroke="' + C.ink + '" stroke-width="5"/>' +
  '<rect x="-154" y="-88" width="308" height="18" fill="#b9814e" stroke="' + C.ink + '" stroke-width="4"/>' +
  '</svg>');
shrink(benchEl, [-220, -210, 440, 220], 1);
const benchCards = CARD_TXT.map((s) => regTextBox(mk('wbench', '<div class="bcard"><span>' + s + '</span></div>')));
function renderBench(t, c) {
  const on = showIn(benchEl, L.bench.x, 230, c);
  benchEl.style.visibility = on ? '' : 'hidden';
  if (on) put(benchEl, L.bench.x, GROUND);
  benchCards.forEach((el, i) => {
    const x = L.bench.cards[i];
    if (!showIn(el, x, 60, c)) { hideBox(el); return; }
    showBox(el);
    el.style.transform = 'translate(' + f1(x - 52) + 'px,' + f1(GROUND - 196 - 132) + 'px)';
  });
}
