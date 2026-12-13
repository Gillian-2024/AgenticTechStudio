/* ============ 08-hud：字卡、字幕、遮罩、seek ============ */
const sub = $('sub'), labR = $('labRouter'), cardNet = $('cardNet'), urlEl = $('url');
const subAt = (t) => { for (const s of TIMELINE.shots) for (const c of (s.subs || [])) if (t >= c.t0 && t < c.t1) return c.text; return ''; };
function renderHud(t) {
  // 镜 1-2：压暗王国大地，只留那张网；镜 2 网崩断时亮回来
  const darkA = t < SPLIT ? 0.74 : 0.74 * (1 - c01((t - SPLIT) / 0.45));
  $('dark').style.opacity = darkA.toFixed(3); $('dark').hidden = darkA < 0.01;
  $('net').hidden = !drawNet(t);
  // 镜 11：「路由器 router」字卡挂在门框上方，跟着门一起晃
  {
    const w = win(t, LAB_T, LAB1, 0.2), on = w > 0.01;
    labR.hidden = !on;
    if (on) {
      const g = scr(0, -180 - 198 - 30 / cam.s), sw = gateSwing(V('H'), t);
      labR.style.opacity = w.toFixed(3);
      labR.style.transform = 'translate(' + g.x.toFixed(1) + 'px,' + g.y.toFixed(1) + 'px) rotate(' + (sw * 7).toFixed(2) + 'deg) translate(-50%,-100%) scale(' +
        (0.85 + 0.15 * eo(c01((t - LAB_T) / 0.25))).toFixed(3) + ')';
    }
  }
  // 镜 15：「互联网 Internet」
  {
    const w = win(t, CARD_T, CARD1, 0.25);
    cardNet.hidden = w <= 0.01;
    if (w > 0.01) { cardNet.style.opacity = w.toFixed(3); cardNet.style.transform = 'scale(' + (0.9 + 0.1 * eo(c01((t - CARD_T) / 0.3))).toFixed(3) + ')'; }
  }
  // 镜 20：蓝色网址 example.com
  {
    const w = win(t, URL_T, URL1, 0.25);
    urlEl.hidden = w <= 0.01;
    if (w > 0.01) { urlEl.style.opacity = w.toFixed(3); urlEl.style.transform = 'translate(475px,' + (250 - 24 * (1 - eo(c01((t - URL_T) / 0.3)))).toFixed(1) + 'px) translateX(-50%)'; }
  }
  // 字幕：只读 timeline 每镜的 subs，一张卡一行
  const s = subAt(t); sub.textContent = s; sub.hidden = !s; sub.style.transform = 'translateX(-50%)';
  $('bar').style.width = (1080 * t / TOTAL).toFixed(1) + 'px';
  $('fore').hidden = darkA > 0.02;   // 开场压暗时不要让底部草皮透出来
  $('fore').style.backgroundPosition = (-(cam.x * cam.s) % 480).toFixed(1) + 'px 0,' + (-(cam.x * cam.s * 0.8) % 360).toFixed(1) + 'px 0';
}
function render(t) {
  t = clamp(t, 0, TOTAL);
  cam = camAt(t);
  renderWorld(t); renderBit(t); renderLocals(t); renderTeams(t); renderRelay(t); renderTrain(t); renderBubbles(t); renderHud(t);
}
/* 音效时机：门吱呀、门闪黄、木牌弹入、字卡弹出 */
window.__sfx = () => ({ click: [PEEK1, G1FLASH, SIGN_T, POP_S, POP_C, RUN9_1, OPEN0, LAB_T, OPEN13], ding: [CARD_T] });
/* 业务状态：此刻已经点亮（参与讲解）的村子 */
window.__state = (t) => {
  t = clamp(Number(t) || 0, 0, TOTAL);
  return { order: VIL.filter((v) => t >= v.lit).map((v) => v.id), cam: camAt(t) };
};
let stopped = false;
window.seek = function (t) { stopped = true; render(Number(t) || 0); };
render(0);
const t0 = performance.now();
(function loop() { if (stopped) return; const t = (performance.now() - t0) / 1000; render(t % TOTAL); requestAnimationFrame(loop); })();
})();
