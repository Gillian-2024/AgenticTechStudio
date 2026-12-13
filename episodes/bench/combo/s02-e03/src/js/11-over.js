/* 11-over — 特写层与手机的逐镜状态（镜 1、6–8、12–14、16、20）。 */
function phoneState(t) {
  if (t < S(2).start) {
    const push = eio(prog(t, 0, S(1).end));
    return { on: true, cx: 540, cy: 760, scale: lerp(1, 1.06, push), float: 5,
      approachU: prog(t, T.tap - 0.45, T.tap), press: pulse(t, T.tap - 0.03, 0.22), retreatU: prog(t, T.tap + 0.22, T.tap + 0.72),
      errU: prog(t, T.err, T.err + 0.4), shake: prog(t, T.err + 0.05, T.err + 0.45) };
  }
  /* 镜 20 → 镜 21：手机不硬切，缩着往左退场（镜头同时向右摇），和作坊全景交叉淡入 */
  if (t >= S(20).start && t < T21 + 0.24) {
    const out = eio(prog(t, T21 - 0.24, T21 + 0.24));
    return { on: true, cx: lerp(300, 236, out), cy: 780, scale: lerp(0.74, 0.6, out), approachU: 1, press: 0, retreatU: 0,
      errU: 1, shake: 0, fingerOn: false, alpha: 1 - out };
  }
  return { on: false };
}
function bigState(t) {
  const ins = prog(t, T.insert8, T.insert8 + 0.55);
  const o = { on: true, appear: prog(t, S(6).start + 0.05, S(6).start + 0.5), exprU: prog(t, T.write6, T.ask6 - 0.1),
    askU: prog(t, T.ask6, T.ask6 + 0.3), stampY: prog(t, T.stampY7, T.stampY7 + 0.35), stampN: prog(t, T.stampN7, T.stampN7 + 0.35),
    insertU: ins, glow: 0.9 * pulse(t, T.glow8, 0.7), alpha: 1 - 0.0 };
  o.hand = { on: false };
  const n = Math.round(EXPR.length * o.exprU);
  /* 算式是居中排的：已写出的字右沿在 540 + n·31（等宽字宽 62）。笔尖停在字的右侧，笔杆往右上斜，不压字 */
  const penX = 540 + n * 31 + 26;
  if (t >= T.write6 - 0.25 && t < T.ask6 + 0.2) o.hand = { on: true, x: penX, y: 646, rot: -8, wob: 3, scale: 0.8 };
  else if (t >= T.ask6 + 0.2 && t < S(7).start) { const k = eio(prog(t, T.ask6 + 0.2, T.ask6 + 0.6)); o.hand = { on: true, x: lerp(penX, 880, k), y: lerp(646, 380, k), rot: lerp(-8, -24, k), wob: 0, scale: 0.8 }; }
  else if (t >= T.insert8 - 0.3 && t < T.insert8 + 0.8) {
    /* 插卡：笔尖一直贴在卡片上沿跟着往下走，从上面推，不盖住卡上的字（卡片本身用的是 eio(insertU)） */
    const k = eio(ins), sc = lerp(1, 0.2, k), dy = lerp(0, 470, k);
    const topY = 700 + (510 - 700) * sc + dy;
    o.hand = { on: true, x: 540, y: topY - 34, rot: -6, wob: 0, scale: 0.8, alpha: sw(t, T.insert8 - 0.3, 0.2) * (1 - sw(t, T.insert8 + 0.6, 0.2)) };
  }
  return o;
}
function shelfState(t) {
  const o = { on: true, n: 1, pop: [1, 1, 1], expr: EXPR, glow: 0, stampU: 0, stampCh: '否', stampBg: GRAY, frog: { n: 0, y: 0, show: true }, bit: { x: 330, headTurn: 1 } };
  if (t < S(14).start) {                                   // 镜 12–13
    o.glow = sw(t, T.boxGlow12 - 0.1, 0.3) * (1 - sw(t, S(13).start - 0.05, 0.25));
    if (t >= T.expr13) o.expr = '1 >= 2';
    o.stampU = prog(t, T.stamp13, T.stamp13 + 0.35);
    o.frog.n = sw(t, T.flag13 - 0.05, 0.3);
    o.bit.nod = pulse(t, T.stamp13 + 0.1, 0.5);
  } else {                                                 // 镜 16 前半：盒里数到 3
    const a = T.n16 - 0.14, b = T.n16 + 0.06;
    o.n = t >= b ? 3 : t >= a ? 2 : 1;
    o.pop = [1, prog(t, a, a + 0.25), prog(t, b, b + 0.25)];
    o.expr = t >= b ? '3 >= 2' : t >= a ? '2 >= 2' : '1 >= 2';
    o.stampU = prog(t, b + 0.1, b + 0.45); o.stampCh = '是'; o.stampBg = GREEN;
    o.frog.y = sw(t, b + 0.05, 0.3); o.frog.n = 1 - o.frog.y;
  }
  return o;
}
function codeState(t) {
  const o = { on: true, appear: 1, lines: CODE.slice(), lineU: [1, 1, 1, 1, 1], hl: [0, 0, 0, 0, 0], out: '', outU: 0, outColor: INK, glow: 0 };
  if (t < S(15).start) {                                   // 镜 14：五条代码 + 输出「还差 1 片」
    o.appear = prog(t, S(14).start + 0.05, S(14).start + 0.5);
    o.lineU = CODE.map((_, i) => prog(t, T.code14 + i * 0.14, T.code14 + i * 0.14 + 0.25));
    const h = sw(t, T.hl14, 0.3); o.hl[1] = h; o.hl[3] = h;
    o.out = '还差 1 片'; o.outU = prog(t, T.out14, T.out14 + 0.35);
    o.glow = 0.6 * pulse(t, T.hl14, 0.9);
  } else {                                                 // 镜 16 后半：同一张卡重跑，输出变「做三明治」
    o.lines[0] = 'bread = 3';
    o.hl[1] = sw(t, T.out16 - 0.15, 0.2);
    o.out = '做三明治'; o.outU = prog(t, T.out16, T.out16 + 0.35); o.outColor = GREEN;
    o.glow = 0.6 * pulse(t, T.out16, 0.8);
  }
  return o;
}
/* 并线在镜 21 开头跟着手机一起淡出，不硬切 */
const splitState = (t) => ({ on: true, linkU: prog(t, T.link20 - 0.25, T.link20 + 0.4), alpha: 1 - eio(prog(t, T21 - 0.12, T21 + 0.22)) });
