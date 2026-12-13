/* Frame entry point and the hooks the QA tooling needs. */
function render(t) {
  t = clamp(Number(t) || 0, 0, TOTAL);
  const cam = camAt(t);
  renderSea(t, cam);
  renderWorld(t, cam);
  renderNet(t, cam);
  renderHud(t);
}

window.seek = function (t) { stopped = true; render(t); };

/* business state at time t, for scripts/qa_check.js */
window.__state = function (t) {
  t = clamp(Number(t) || 0, 0, TOTAL);
  const order = ISL.filter((o) => t >= o.born).map((o) => o.id);
  let shot = TL.shots.length;
  for (const s of TL.shots) if (t < s.end) { shot = s.shot; break; }
  const b = bitAt(t);
  return {
    shot: shot,
    order: order,
    islands: order.length,
    bridges: BR.filter((x) => t >= x.born).length,
    gatesLit: GATES.filter((g) => t >= g.born && gateFocus(g, t) > 0.35).map((g) => g.id),
    bitAt: Math.round(b.x) + ',' + Math.round(b.y),
    net: t < T.shatter ? 'whole' : (t < T.shatter + 1.2 ? 'breaking' : 'gone'),
    question: t < T.qIn ? 'none' : (t < T.qBreak ? 'up' : 'broken'),
  };
};

/* sound cues, consumed by src/mix_sfx.sh */
window.__sfx = function () {
  return {
    click: [T.shatter, T.bridgesRise, T.gatesPop, T.gateOpen, T.gateOpen13, T.bitThrough13, T.qCross, T.qBreak].concat(T.hops),
    ding: [T.cardNet],
  };
};

let stopped = false, t0 = null;
function loop(now) {
  if (stopped) return;
  if (t0 === null) t0 = now;
  const t = (now - t0) / 1000;
  render(t);
  if (t < TOTAL) requestAnimationFrame(loop);
}
render(0);
requestAnimationFrame(loop);
})();
