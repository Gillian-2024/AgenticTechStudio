/* HUD: subtitles (only timeline `subs`), the three label cards and the progress bar. */
const HUD = { sub: $('sub'), lab11: $('lab11'), card15: $('card15'), card22: $('card22'), bar: $('bar') };

function fadeCard(el, t, a, b, r) {
  const w = win(t, a, b, r || 0.3);
  if (w <= 0.001) { el.hidden = true; return; }
  el.hidden = false;
  el.style.opacity = w.toFixed(3);
  el.style.transform = 'translateX(-50%) translateY(' + ((1 - eo(w)) * 26).toFixed(1) + 'px) scale(' + (0.9 + 0.1 * eo(w)).toFixed(3) + ')';
}

function renderHud(t) {
  /* one card at a time, straight from timeline.json */
  let line = '', sw = 0;
  for (const s of TL.shots) for (const c of (s.subs || [])) {
    if (t >= c.t0 && t < c.t1) { line = c.text; sw = Math.min(c01((t - c.t0) / 0.08), c01((c.t1 - t) / 0.08)); }
  }
  const sub = HUD.sub;
  if (line) {
    sub.hidden = false;
    if (sub.textContent !== line) sub.textContent = line;
    sub.style.opacity = Math.max(sw, 0.02).toFixed(3);
  } else sub.hidden = true;
  fadeCard(HUD.lab11, t, T.labRouter, S(11).end - 0.05, 0.28);
  fadeCard(HUD.card15, t, T.cardNet, S(15).end - 0.05, 0.3);
  fadeCard(HUD.card22, t, T.recapCard, S(22).end - 0.05, 0.3);
  HUD.bar.style.width = (t / TOTAL * 1080).toFixed(1) + 'px';
}
