/* 05-bit — 主角比特：样片 01 的小老鼠 + 背上的门牌信封（assets/s01/kit.js 的 K.bit）。 */
const BIT_S = 1.5, BIT_SEED = 11;
const bitShadow = document.createElement('div'); bitShadow.className = 'shadow'; $('wbit').appendChild(bitShadow);
const bitEl = mk('wbit', K.bit.svg('bit', { body: '#c7bfd6', scale: BIT_S }));
/* 把 svg 外框收紧到实际绘制范围（尾巴尖 → 信封右缘），镜头推近时不会整块外框出框 */
bitEl.setAttribute('viewBox', '-160 -215 256 245');
bitEl.setAttribute('width', 256 * BIT_S); bitEl.setAttribute('height', 245 * BIT_S);
/* 镜 5：门牌数字映在眼睛里 */
const eyeRefl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
eyeRefl.setAttribute('data-part', 'eyeRefl'); eyeRefl.setAttribute('opacity', 0);
eyeRefl.innerHTML = '<rect x="-31" y="-17" width="22" height="14" rx="4" fill="#3d7bd9"/><rect x="9" y="-17" width="22" height="14" rx="4" fill="#3d7bd9"/>' +
  '<text x="-20" y="-7" text-anchor="middle" font-size="9" fill="#fffaf0" style="font-weight:900">192</text><text x="20" y="-7" text-anchor="middle" font-size="9" fill="#fffaf0" style="font-weight:900">168</text>';
bitEl.querySelector('[data-part="face"]').appendChild(eyeRefl);
const bitHand = bitEl.querySelector('[data-part="hand"]'), bitTag = bitEl.querySelector('[data-part="tag"]'), bitSat = bitEl.querySelector('[data-part="satEnv"]'), bitTagTextEl = bitEl.querySelector('[data-part="tagText"]');

/* 比特走位（世界坐标 x） */
function bitX(t) {
  if (t < T.bitIn0) return 170;
  if (t < S(4).end) return lerp(170, 250, eio((t - T.bitIn0) / (T.bitIn1 - T.bitIn0)));      // 跑到门牌旁
  if (t < S(14).start) return 250;
  if (t < S(15).start) return lerp(250, 200, eio((t - T.stepBack) / 0.55));                    // 后退两步
  if (t < S(16).start) return lerp(200, 300, eio((t - S(15).start - 0.1) / 0.5));             // 上前取牌
  if (t < T.walk0) return castleX(t) - lerp(160, 240, eio((t - T.give1) / (T.hang - T.give1)));   // 搬家时贴近城堡，挂上新牌后退开                                                    // 跟着城堡搬去咖啡馆村
  if (t < T.exit0) return lerp(CAFE_X - 240, 2400, eio((t - T.walk0) / (T.walk1 - T.walk0)));  // 走到篱笆口
  if (t < S(21).start) return lerp(2400, 2900, eio((t - T.exit0) / (T.exit1 - T.exit0)));      // 跨出村口
  return lerp(3320, CROSS_X, eio((t - S(21).start) / (T.stop - S(21).start)));                 // 走到岔路口停下
}
/* 特写镜头里比特在画外：直接隐藏，避免半个身子出框 */
function bitOp(t) {
  if (t < T.bitIn0) return 0;
  if (t >= S(8).start && t < S(9).start + 0.6) return 0;
  if (t >= S(9).start + 0.6 && t < S(9).start + 0.85) return c01((t - S(9).start - 0.6) / 0.25);
  if (t >= S(10).start && t < S(11).start) return 0;
  return 1;
}
/* 信封上的门牌签：镜 7 贴上 → 换村后跟新门牌 → 镜 19 被撕下换成大门牌签 */
function bitTagText(t) {
  if (t < T.tagStick) return '';
  if (t < T.hang) return '192.168.1.23';
  if (t < T.tear) return '192.168.0.31';
  if (t < T.swap) return '';
  return '203.0.113.7';
}
function bitPose(t) {
  const p = R.compose({ x: bitX(t) }, R.idleBreath(t, BIT_SEED), R.blinkAt(t, BIT_SEED));
  const add = (o) => { for (const k in o) { if (typeof o[k] === 'string') { if (o[k]) p[k] = o[k]; } else p[k] = (p[k] || 0) + o[k]; } };
  const walk = (a, b, n) => { const k = (t - a) / (b - a); if (k <= 0 || k >= 1) return; add({ y: -26 * Math.abs(Math.sin(k * Math.PI * n)), lean: 7 * (1 - k), squash: -0.08, headTurn: 0.5 }); };
  /* 镜 4：跑进来 → 仰头 → 嘴巴 o → 连眨两下 */
  walk(T.bitIn0, T.bitIn1 + 0.1, 3);
  if (t >= T.bitLook && t < S(5).start) add({ headTilt: -14, headTurn: 0.7, mouth: 'o', eyes: 'wide' });
  [T.blink1, T.blink2].forEach((b) => { const u = R.local(t, b, 0.13); if (u != null) p.blink = Math.max(p.blink || 0, bump(u)); });
  /* 镜 5：回头看背上的信封，再抬头问 */
  const le = c01((t - T.lookEnv) / 0.26) * (1 - c01((t - T.lookAsk) / 0.24));
  if (le > 0) add({ headTurn: 0.95 * le, headTilt: 9 * le, lean: 5 * le });
  if (t >= T.lookAsk && t < S(6).start) add({ headTilt: -13, headTurn: 0.6, mouth: 'o' });
  /* 镜 6：抬头看门牌 */
  if (t >= S(6).start && t < S(7).start) add({ headTilt: -12, headTurn: 0.65 });
  /* 镜 7：把蓝签贴到信封上 */
  const st = c01((t - (T.tagStick - 0.3)) / 0.3) * (1 - c01((t - T.tagStick - 0.1) / 0.3));
  if (st > 0) add({ lean: 8 * st, headTilt: -6 * st, headTurn: 0.4 * st, squash: 0.1 * st });
  /* 镜 11：踮脚看计数器 */
  const tp = win(t, T.tiptoe, S(12).start, 0.22);
  if (tp > 0) add({ y: -30 * tp, squash: -0.14 * tp, headTilt: -16 * tp, headTurn: 0.5 * tp, eyes: 'wide' });
  /* 镜 13：在两块牌之间来回看 */
  if (t >= T.lookL && t < T.lookR) add({ headTilt: -14, headTurn: -0.5 });
  if (t >= T.lookR && t < S(14).start) add({ headTilt: -14, headTurn: 0.9, mouth: 'o' });
  /* 镜 14：后退两步，扶了扶信封 */
  walk(T.stepBack, T.stepBack + 0.55, 2);
  const fx = win(t, T.envFix, T.envFix + 0.5, 0.15);
  if (fx > 0) add({ headTilt: 6 * fx, headTurn: 0.8 * fx, squash: 0.08 * fx });
  /* 镜 15：伸手把牌子取下 */
  const tk = win(t, T.takeOff - 0.1, T.takeEnd + 0.2, 0.22);
  if (tk > 0) add({ lean: 9 * tk, headTilt: -15 * tk, headTurn: 0.7 * tk, y: -16 * tk });
  /* 镜 16：跟着城堡一起搬 */
  if (t >= T.move0 && t < T.move1) add({ y: castleHop(t) * 0.7, eyes: 'wide', headTurn: 0.6 });
  /* 镜 17：抬头看新门牌 */
  if (t >= T.hang && t < S(18).start) add({ headTilt: -13, headTurn: 0.65 });
  /* 镜 18：走到篱笆口，门外灰蒙蒙 */
  walk(T.walk0, T.walk1, 4);
  if (t >= T.walk1 && t < S(19).start) add({ headTurn: 0.9, headTilt: -6, mouth: 'o' });
  const fl = R.local(t, T.dashed, 0.5);
  if (fl != null) { const f = R.flinch(fl, { dir: -1 }); add({ x: f.x, squash: f.squash, lean: f.lean, headTilt: f.headTilt, eyes: f.eyes, mouth: f.mouth }); }
  /* 镜 19–20：看着门卫换签；被拍拍信封后跨出村口 */
  if (t >= S(19).start && t < T.exit0) add({ headTurn: 0.85, headTilt: -4 });
  const pt = R.local(t, T.pat + 0.1, 0.5);
  if (pt != null) add({ y: -22 * bump(pt), squash: -0.1 * bump(pt), eyes: 'happy', mouth: 'o' });
  walk(T.exit0, T.exit1, 4);
  /* 镜 21：停步、左右看、尾音上扬 */
  walk(S(21).start, T.stop, 3);
  if (t >= T.lookL2 && t < T.lookR2) add({ headTurn: -0.9, headTilt: -6 });
  if (t >= T.lookR2 && t < T.ask) add({ headTurn: 0.9, headTilt: -6 });
  if (t >= T.ask) add({ headTilt: -12, mouth: 'o', eyes: 'wide' });
  p.tag = bitTagText(t);
  p.opacity = bitOp(t);
  p.scale = 1;
  return p;
}
function renderBit(t, c) {
  const p = bitPose(t), on = p.opacity > 0.01;
  bitEl.style.visibility = on ? '' : 'hidden'; bitShadow.style.visibility = on ? '' : 'hidden';
  if (!on) return;
  K.bit.pose(bitEl, p);
  bitEl.style.transform = 'translate(' + (p.x - 160 * BIT_S).toFixed(1) + 'px,' + (GROUND - 215 * BIT_S).toFixed(1) + 'px)';
  bitEl.style.transformOrigin = (160 * BIT_S) + 'px ' + (215 * BIT_S) + 'px';
  /* 镜 5 眼睛倒影 / 镜 15 伸手 / 镜 14 扶信封 / 镜 18–20 门牌签虚线 */
  K._.show(eyeRefl, t >= T.eyeRefl && t < S(6).start);
  const hk = win(t, T.takeOff - 0.1, T.takeEnd + 0.2, 0.22) + win(t, T.tagStick - 0.3, T.tagStick + 0.2, 0.2) * 0.7;
  bitHand.setAttribute('transform', 'translate(' + (46 * hk).toFixed(1) + ',' + (-86 * hk).toFixed(1) + ')');
  const fx = win(t, T.envFix, T.envFix + 0.5, 0.15);
  if (fx > 0) bitSat.setAttribute('transform', 'translate(' + (48 + 5 * Math.sin(t * 40) * fx).toFixed(1) + ',-22) scale(0.7) rotate(' + (-6 + 8 * Math.sin(t * 34) * fx).toFixed(1) + ')');
  K._.show(bitTagTextEl, safeX(p.x + 72, c, 70));                 // 信封签文字出了安全框就收起
  const dsh = (t >= T.dashed && t < T.solid) ? 1 : 0;
  bitTag.setAttribute('stroke-dasharray', dsh ? '7 5' : 'none');
  bitTag.setAttribute('fill', dsh ? 'rgba(219,232,251,0)' : C.blueSoft);
  const s = R.shadow(p);
  bitShadow.style.left = (p.x - 20).toFixed(1) + 'px'; bitShadow.style.top = (GROUND + 6).toFixed(1) + 'px';
  bitShadow.style.transform = 'scale(' + s.scaleX.toFixed(3) + ',' + s.scaleY.toFixed(3) + ')';
  bitShadow.style.opacity = (s.opacity * p.opacity).toFixed(3);
}
