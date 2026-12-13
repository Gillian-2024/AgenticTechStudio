/* ============ 06-render-world：地面、村、篱笆、门、路、旗、城堡 ============ */
const onScreen = (o) => { const a = scr(o.x - o.hw, o.y - o.up), b = scr(o.x + o.hw, o.y + o.dn); return !(b.x < -12 || a.x > 1092 || b.y < -12 || a.y > 1932); };
const inside = (o) => { const a = scr(o.x - o.hw, o.y - o.up), b = scr(o.x + o.hw, o.y + o.dn); return a.x >= 4 && b.x <= 1076 && a.y >= 4 && b.y <= 1916; };
const setCls = (el, c) => { if (el.getAttribute('class') !== c) el.setAttribute('class', c); };
/* 线段裁到屏幕内（留 m 的余量给圆头线帽），返回世界坐标端点；整条出画返回 null */
function clipSeg(x0, y0, x1, y1, m) {
  const xmin = m, xmax = 1080 - m, ymin = m, ymax = 1920 - m, dx = x1 - x0, dy = y1 - y0;
  let t0 = 0, t1 = 1;
  const P = [-dx, dx, -dy, dy], Q = [x0 - xmin, xmax - x0, y0 - ymin, ymax - y0];
  for (let i = 0; i < 4; i++) {
    if (P[i] === 0) { if (Q[i] < 0) return null; }
    else { const r = Q[i] / P[i]; if (P[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  const w = (sx, sy) => [(sx - SCX) / cam.s + cam.x, (sy - SCY) / cam.s + cam.y];
  return [w(x0 + t0 * dx, y0 + t0 * dy), w(x0 + t1 * dx, y0 + t1 * dy)];
}
/* 状态：灰 = 没参与；黄 = 正在讲；普通 = 参与 */
const RING12_IDS = ['C', 'S', 'V3'];
function vilState(v, t) {
  let st = t >= v.lit ? 'normal' : 'gray';
  for (let k = 0; k < 3; k++) if (v.id === RING12_IDS[k] && t >= RING12[k] && t < RING12[k] + 0.45) st = 'focus';
  if (v.id === 'V3' && t >= S(12).start && t < v.lit) st = t >= RING12[2] && t < RING12[2] + 0.45 ? 'focus' : 'gray';
  if (v.id === 'H' && t >= HOME_RING && t < HOME_RING + 0.9) st = 'focus';
  return st;
}
function gateState(v, t) {
  // 镜 3 门立起就亮；正片里跟着自己村子的登场时间亮
  let st = t >= v.gpop && (t < HOOK_END || t >= v.vis) ? 'normal' : 'gray';
  if (v.id === 'H') {
    if (t >= G1FLASH && t < S(5).end) st = 'focus';
    if (t >= RUN9_1 - 0.1 && t < S(9).end) st = 'focus';
    if (t >= GATE19 && t < FADE19) st = 'focus';
  }
  if (v.id !== 'H' && t >= S(14).start && t >= v.lit && t < v.lit + 0.4) st = 'focus';   // 镜 14：门一扇扇亮起
  return st;
}
function gateSwing(v, t) {
  const open = (t0) => K.gate.swingTo((t - t0) / 0.4, 0, 1).swing;
  if (v.id === 'H') {
    if (t >= OPEN13) return open(OPEN13);
    if (t >= S(11).start) return 0.42 * (1 - eio((t - S(11).start) / 0.35)) + 0.16 * Math.sin((t - S(11).start) * 6) * c01((t - S(11).start) / 0.25);
    if (t >= OPEN0) return K.gate.swingTo((t - OPEN0) / 0.45, 0, 0.45).swing;
    return 0;
  }
  if (t >= OPEN13 && (v.id === 'C' || v.id === 'S')) return open(OPEN13);
  if (t >= S(18).start && ['V3', 'V6', 'SITE', 'N3', 'N5'].indexOf(v.id) >= 0) return open(S(18).start + 0.1);
  if (t >= S(17).start && t < S(18).start && ['V3', 'V6', 'SITE'].indexOf(v.id) >= 0) return 0.5 * Math.sin((t - S(17).start) * 5 + v.idx * 1.3);
  return 0;
}
function renderWorld(t) {
  placeGround();
  world.style.transform = 'translate(' + (SCX - cam.x * cam.s).toFixed(2) + 'px,' + (SCY - cam.y * cam.s).toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')';
  VIL.forEach((v) => {
    const at = appearT(v, t), sc = K.popIn((t - at) / 0.4).scale, on = t >= at && sc > 0.02 && !hidden(v, t), st = vilState(v, t);
    const s3 = sc.toFixed(3);
    v.disc.style.display = on && onScreen(v.discO) ? '' : 'none';
    if (on) { v.disc.style.transform = 'scale(' + s3 + ')'; v.disc.style.transformOrigin = v.rx + 'px ' + v.ry + 'px'; }
    v.pieces.forEach((p) => {
      const show = on && inside(p.o);
      p.d.style.display = show ? '' : 'none';
      if (show) { setCls(p.g, st === 'normal' ? 'rg' : 'rg ' + st); p.d.style.transform = 'scale(' + s3 + ')'; p.d.style.transformOrigin = '0 0'; }
    });
    // 门
    const gt = t < HOOK_END ? v.gpop : Math.max(v.gpop, v.vis), gs = K.popIn((t - gt) / 0.35).scale;
    const gOn = on && gs > 0.02 && onScreen(v.gateO);
    v.gd.style.display = gOn ? '' : 'none';
    if (gOn) {
      const sw = gateSwing(v, t), gst = gateState(v, t);
      K.gate.pose(v.gateEl, { x: 0, y: 0, scale: gs, state: gst, swing: sw });
      // 门闪黄时门扇本身也铺一层黄（先指再动），只描边框太弱
      v.gateEl.querySelector('[data-part="leafPath"]').setAttribute('fill', gst === 'focus' ? C.yellowSoft : gst === 'gray' ? C.graySoft : C.sandDark);
      v.gateEl.querySelectorAll('[data-part="leaf"] circle').forEach((c) => { c.style.display = Math.abs(sw) > 0.6 ? 'none' : ''; });
    }
    // 村内容
    if (v.kind === 'home') {
      home.castles.forEach((c, i) => {
        const cs = K.popIn((t - CASTLE_T[i]) / 0.4).scale, cOn = cs > 0.02 && onScreen(c.o);
        c.d.style.display = cOn ? '' : 'none';
        if (!cOn) return;
        let cst = t >= CAST19[i] && t < FADE19 ? 'focus' : 'normal';
        // 镜 11 推近到门：城堡淡出，把画面让给门和字卡
        const cop = 1 - win(t, S(11).start - 0.05, S(12).start + 0.25, 0.2);
        K.castle.pose(c.el, { x: 0, y: 0, scale: cs, state: cst, opacity: cop });
      });
    } else if (v.kind === 'site') {
      const cOn = on && onScreen(v.siteO);
      v.siteO.el.style.display = cOn ? '' : 'none';
      if (cOn) {
        const fa = scr(v.x + 37, v.y + 20 - 368), fb = scr(v.x + 91, v.y + 20 - 336);   // 只量「网站」两个字的框
        K.castle.pose(v.siteEl, { x: 0, y: 0, scale: sc, state: st, flagText: inSafe(fa, fb) ? '网站' : ' ', flagWave: t });
      }
    } else {
      const cOn = on && onScreen(v.vilO);
      v.vilO.el.style.display = cOn ? '' : 'none';
      if (cOn) K.village.pose(v.vilEl, { x: 0, y: 0, scale: sc, state: st, label: '' });
    }
  });
  // 旗（学校 / 公司）
  FLAGS.forEach((f) => {
    const s = K.popIn((t - f.v.vis) / 0.4).scale;
    f.d.style.display = s > 0.02 ? '' : 'none';
    if (s > 0.02) f.d.style.transform = 'scale(' + s.toFixed(3) + ')';
  });
  // 家村木牌「你家」：整块落在安全框内才显示
  {
    const sa = K.popIn((t - SIGN_T) / 0.4).scale, a = scr(-375, -240), b = scr(-225, -176);
    const op = sa > 0.02 && inSafe(a, b) && b.y < 1345 ? 1 : 0;   // 压到字幕带上就收掉
    home.sign.style.display = op ? '' : 'none';
    if (op) home.sign.style.transform = 'scale(' + sa.toFixed(3) + ')';
  }
  // 家村高亮圈（镜 6「是一个小村子」、镜 19 recap）
  {
    const w = Math.max(win(t, HOME_RING, HOME_RING + 0.9, 0.25), win(t, CAST19[0], FADE19, 0.25));
    homeHL.style.display = w > 0.01 && onScreen({ x: 0, y: 0, hw: 380, up: 170, dn: 170 }) ? '' : 'none';
    if (w > 0.01) homeHL.style.opacity = w.toFixed(3);
  }
  // 路：端点裁到屏幕内再画，避免半截出画
  ROADS.forEach((e) => {
    const t0 = t < HOOK_END ? Math.max(e.a.gpop, e.b.gpop) : Math.max(e.a.vis, e.b.vis);
    const pr = eio((t - t0) / 0.3);
    if (pr <= 0.005 || hidden(e.a, t) || hidden(e.b, t)) { e.road.style.display = 'none'; return; }
    const m = (e.main ? 21 : 17) * cam.s + 6, a = scr(e.a.gx, e.a.gy), b = scr(e.b.gx, e.b.gy), c = clipSeg(a.x, a.y, b.x, b.y, m);
    if (!c) { e.road.style.display = 'none'; return; }
    // 开场全景里路是灰的（只有门一扇扇亮）；正片里两端村子都登场后路才是普通色
    const rst = t >= HOOK_END && visAt(e.a, t) && visAt(e.b, t) ? 'normal' : 'gray';
    K.road.pose(e.road, { from: c[0], to: c[1], progress: pr >= 0.999 ? 1 : pr, state: rst, dash: t });
  });
}
