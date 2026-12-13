/* ---------- HUD, render loop, state, sfx ---------- */
const bigArrow = document.createElement('div');
bigArrow.innerHTML = '<i style="position:absolute;left:-5px;top:0;width:10px;height:76px;border-radius:5px;background:#f2b632;box-shadow:0 0 0 4px #fffaf0"></i>' +
  '<b style="position:absolute;left:-26px;top:-34px;width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:42px solid #f2b632"></b>';
bigArrow.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 76px;pointer-events:none;display:none;z-index:70';
$('hud').appendChild(bigArrow);

function shotAt(t) { let n = 1; for (const s of TIMELINE.shots) if (t >= s.start) n = s.shot; return n; }
function cardAt(t, el, a, b) { const op = win(t, a, b, .25); el.hidden = op <= .002; el.style.opacity = op.toFixed(3); el.style.transform = 'translateY(' + ((1 - op) * 22).toFixed(1) + 'px)'; return op; }

function render(t) {
  t = clamp(Number(t) || 0, 0, TOTAL);
  cam = camAt(t); camApply();
  const overhead = (t >= S(14).start && t < S(16).start) || (t >= S(21).start && t < S(22).start);
  $('sky').style.background = overhead ? '#b3d2ca' : '#f7efdd';
  $('haze').style.opacity = overhead ? '0' : '1';
  $('clouds').style.display = overhead ? 'none' : '';
  poseBG(t);
  cutDip(t);
  $('net').hidden = !drawNet(t);
  poseAllIslands(t);
  poseFarLinks(t);
  poseBranches(t);
  poseBridges(t);
  poseRoute(t);
  poseGates(t);
  poseProps(t);
  poseBit(t);
  poseLocals(t);

  /* door arrow for "交给下一扇门" */
  const au = (t >= S(19).start + .05 && t < S(19).end - .1) ? clamp((t - W(19, '交给')) / .7, 0, 1) : -1;
  if (au >= 0) {
    const p = scr(gA.x, gA.y);
    bigArrow.style.display = '';
    bigArrow.style.left = p.x.toFixed(1) + 'px'; bigArrow.style.top = (p.y - 300).toFixed(1) + 'px';
    bigArrow.style.transform = 'rotate(' + (90 * eio(au)).toFixed(1) + 'deg) scale(' + (.8 + .2 * eo(c01((t - S(19).start) / .3))).toFixed(3) + ')';
    bigArrow.style.opacity = '1';
  } else { bigArrow.style.display = 'none'; }

  /* subtitles: read only timeline subs */
  const c = subAt(t), sub = $('sub');
  if (c) {
    if (sub.textContent !== c.text) sub.textContent = c.text;
    const op = Math.min(1, (t - c.t0) / .07, (c.t1 - t) / .07);
    sub.hidden = false; sub.style.opacity = Math.max(.02, op).toFixed(3);
  } else { sub.hidden = true; sub.textContent = ''; }

  /* floating cards */
  cardAt(t, $('cardNet'), W(15, '就是互联网') - .15, S(15).end - .05);
  cardAt(t, $('labRouter'), W(11, '就是路由器') - .18, S(12).start - .1);
  cardAt(t, $('cardRecap'), W(22, '大网') - .12, S(23).start + .15);
  const labTop = 800;
  $('labRouter').style.top = labTop + 'px';
  if (!$('labRouter').hidden) $('labRouter').style.transform = 'translate(-50%,' + ((1 - Number($('labRouter').style.opacity)) * 22).toFixed(1) + 'px)';
  $('bar').style.width = (t / TOTAL * 1080).toFixed(1) + 'px';
}

window.__state = function (t) {
  t = clamp(Number(t) || 0, 0, TOTAL);
  const n = shotAt(t);
  return {
    shot: n,
    islands: t >= S(3).start ? 3 + FAR.length : 3,
    bridges: BRIDGES.length,
    gatesOpen: [gA, gB, gC, gD].filter(g => Math.abs(g.el.querySelector('[data-part="leaf"]') ? Number((/skewY\((-?[\d.]+)\)/.exec(g.el.querySelector('[data-part="leaf"]').getAttribute('transform') || '') || [0, 0])[1]) : 0) > 12).length,
    bit: { x: Math.round(bitAt(t).x), y: Math.round(bitAt(t).y) },
  };
};
window.__sfx = () => ({
  click: [22.02, 24.58, S(20).start + .1 + (S(20).end - S(20).start - .3) * .33 / .9, S(20).start + .1 + (S(20).end - S(20).start - .3) * .74 / .9],
  ding: [33.24],
});

let stopped = false, t0 = null;
function loop(now) { if (stopped) return; if (t0 === null) t0 = now; const t = (now - t0) / 1000; render(t); if (t < TOTAL) requestAnimationFrame(loop); }
window.seek = function (t) { stopped = true; render(Number(t) || 0); };
render(0);
requestAnimationFrame(loop);
