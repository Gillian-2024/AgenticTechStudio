/* 10-fork — 岔口全景的逐镜状态：比特、青蛙、两叠卡、三明治、卡堆。全部是 t 的纯函数。 */
const sw = (t, a, d) => eio(prog(t, a, a + d));            // 从 a 起、历时 d 的 0→1
const pulse = (t, a, d) => bump(prog(t, a, a + d));        // 0→1→0
const IDLE = { x: X_L, headTurn: 0, headTilt: 0, eyes: 'open', mouth: 'smile' };
const st3 = (a, b, c) => ['', '', ''].map((_, i) => (i === 2 ? a : b || c || ''));
function forkState(t) {
  const s = { L: { show: true, sign: true, texts: TXT.gray, states: ['idle', 'idle', 'idle'] },
    R: { show: true, sign: true, texts: TXT.green, states: ['idle', 'idle', 'idle'] },
    frog: { n: 0, y: 0, show: true }, bit: Object.assign({}, IDLE), sand: 0, pile: 0, tickL: 0, tickR: 0, showBit: true };
  const b = s.bit;
  if (t < S(6).start) {                                     // 镜 2–5：钩子段，密码的例子
    s.L.texts = TXT.err; s.R.texts = ['', '', '']; s.R.show = t >= T.deckR4;
    s.L.enter = prog(t, S(2).start + 0.05, S(2).start + 0.55);
    s.L.sign = t >= T.signL4; s.L.signRise = prog(t, T.signL4, T.signL4 + 0.35);
    s.R.enter = prog(t, T.deckR4, T.deckR4 + 0.45);
    s.frog.n = sw(t, T.gray2 - 0.1, 0.4); s.frog.y = sw(t, T.green4 - 0.1, 0.4);
    const w = bitWalk(prog(t, T.turn2 + 0.15, T.turn2 + 0.75), 640, X_L);
    b.x = w.x; b.y = w.y; b.squash = w.squash; b.lean = w.lean;
    const turn = bitTurn(prog(t, T.turn2, T.turn2 + 0.3), 0.7, -1);
    b.headTurn = turn.headTurn; b.headTilt = turn.headTilt;
    if (t >= T.look3) b.headTurn = lerp(-1, 1, sw(t, T.look3, 0.25));
    if (t >= T.signL4) b.headTurn = lerp(1, -1, sw(t, T.signL4, 0.25));
    if (t >= T.deckR4) b.headTurn = lerp(-1, 1, sw(t, T.deckR4, 0.25));
    if (t >= T.look5) { b.headTurn = lerp(1, 0.5, sw(t, T.look5, 0.3)); b.headTilt = -20 * sw(t, T.look5, 0.35); b.eyes = 'wide'; }
    b.blink = pulse(t, T.blink3, 0.14);
  } else if (t < S(12).start) {                             // 镜 9–11：是→右叠，否→左叠
    s.frog.y = sw(t, T.green9 - 0.05, 0.3) * (1 - sw(t, T.gray10 - 0.05, 0.3));
    s.frog.n = sw(t, T.gray10 - 0.05, 0.3);
    s.R.states[2] = t >= T.deckR9 && t < T.gray10 ? 'yellow' : t >= T.gray10 && t < S(11).start + 0.2 ? 'gray' : 'idle';
    s.L.states[2] = t >= T.deckL10 && t < S(11).start + 0.2 ? 'yellow' : 'idle';
    const w1 = bitWalk(prog(t, T.step9, T.step9 + 0.55), X_L, X_R), w2 = bitWalk(prog(t, T.deckL10, T.deckL10 + 0.6), X_R, X_L);
    const w = t < T.deckL10 ? w1 : w2;
    b.x = w.x; b.y = w.y; b.squash = w.squash; b.lean = w.lean;
    b.headTurn = t < T.deckR9 ? 1 : t < T.deckL10 ? 1 : t < S(11).start + 0.15 ? -1 : t < S(11).start + 0.85 ? lerp(-1, 1, sw(t, S(11).start + 0.15, 0.25)) : lerp(1, -1, sw(t, S(11).start + 0.85, 0.25));
    b.eyes = t >= T.deckR9 && t < T.step9 ? 'wide' : 'open';
  } else if (t < S(15).start) {                             // 镜 12–14：货架特写 / 代码卡（不在岔口）
    s.L.show = false; s.R.show = false;
  } else if (t < S(16).start) {                             // 镜 15：灰旗那叠第 1 张卡执行
    s.frog.n = 1;
    s.L.states[2] = t < T.tick15 ? 'yellow' : 'green'; s.R.states[2] = 'gray';
    s.tickL = sw(t, T.tick15, 0.3);
    b.headTurn = -1; const nd = bitNod(prog(t, T.tick15 + 0.1, T.tick15 + 0.6), 1); b.headTilt = nd.headTilt;
  } else if (t < S(17).start) {                             // 镜 16：货架 / 代码卡
    s.L.show = false; s.R.show = false;
  } else if (t < S(20).start) {                             // 镜 17–19：绿旗那叠
    const a = S(17).start;
    s.L.states = ['gray', 'gray', 'gray'];
    s.frog.y = 1;
    if (t < S(18).start) {
      [2, 1, 0].forEach((i, k) => { s.R.states[i] = t >= a + 0.1 + k * 0.3 && t < a + 1.15 ? 'yellow' : 'idle'; });
      b.headTurn = 1; const nd = bitNod(prog(t, a + 0.5, a + 1.2), 2); b.headTilt = nd.headTilt;
    } else if (t < S(19).start) {
      s.L.states = ['idle', 'idle', 'idle'];
      const f1 = sw(t, T.flip18a, 0.08), f2 = sw(t, T.flip18b, 0.08);
      s.frog.n = f1 * (1 - f2); s.frog.y = (1 - f1) + f2;
      b.headTurn = 1; b.blink = pulse(t, T.flip18b + 0.2, 0.14);
    } else {
      const a19 = S(19).start, done = a19 + 1.3;
      const w = bitWalk(prog(t, a19 + 0.15, done), X_L, X_END);
      b.x = w.x; b.y = w.y; b.squash = w.squash; b.lean = w.lean; b.headTurn = 1;
      if (t >= done) { s.R.states = ['green', 'green', 'green']; s.R.texts = ['', '', '']; s.sand = prog(t, done, done + 0.35); s.tickR = sw(t, done, 0.3); b.eyes = 'happy'; b.puff = pulse(t, done, 1.0); }
      const down = sw(t, a19 + 1.15, 0.35);
      s.frog.y = 1 - down; s.frog.n = 0;
    }
  } else if (t < S(21).start) {                             // 镜 20：左手机、右灰旗那叠
    s.R.show = false; s.frog.show = false; s.showBit = false;
  } else {                                                  // 镜 21–22：拉远 / 卡堆
    s.frog.n = 0; s.frog.y = 0;
    b.headTurn = 1;
    if (t >= S(22).start) {
      s.L.show = false;
      const back = sw(t, T.stack22 - 0.55, 0.3), front = sw(t, T.look22, 0.25);
      b.headTurn = lerp(1, -1, back) * (1 - front);
      s.pile = Math.round(lerp(1, 13, eo(prog(t, T.stack22 - 0.3, T.look22 - 0.1))));
      if (t >= T.look22) { b.eyes = 'wide'; b.mouth = 'o'; b.headTilt = -6 * front; }
    }
  }
  return s;
}
/* 镜 21–22 的待机加成（0..1，渐入）：青蛙和比特都站着，只有字幕在走，这段微动要更明显 */
const ambient = (t) => eio(prog(t, T21 + 0.15, T21 + 0.85));
/* 把加成写进比特姿态：重心小幅左右挪、头微歪、呼吸起伏、尾巴摆、耳朵抖得更开 */
function applyAmbient(t, b, amb) {
  b.x = (b.x || 0) + amb * 9 * Math.sin(t * 1.25 + 0.4);
  b.headTilt = (b.headTilt || 0) + amb * 4.5 * Math.sin(t * 1.7 + 1.1);
  b.squash = (b.squash || 0) + amb * 0.07 * Math.sin(t * 2.4 + 0.8);
  b.tail = amb * 16 * Math.sin(t * 2.6 + 0.5);
  b.ear = amb;
}
