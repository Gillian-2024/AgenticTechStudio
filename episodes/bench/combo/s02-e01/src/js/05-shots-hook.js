/* hook: shots 1-5. Bit reads one vague card ("抹上花生酱"), slams the whole sealed jar on the bread, freezes.
 * Shot functions take (t, St): St is the mutable frame state, S(n) is the timeline shot getter. */
const BREAD_H = 100, SQUASH = 0.45;
const JAR_ON_BREAD = GROUND - BREAD_H * (1 - SQUASH);   // where the jar bottom sits once the bread is squashed
/* where a paw sits on a prop: the paw centre lands exactly on the prop's side wall, so half of it shows either side */
const JAR_GRAB = { dx: 46, dy: 72 }, BREAD_GRAB = { dx: 54, dy: 52 };
const jarHand = (jar, side) => [jar.x + (side === 'L' ? -JAR_GRAB.dx : JAR_GRAB.dx), jar.y - JAR_GRAB.dy];
const gripJar = (St) => { St.bit.hL = jarHand(St.jar, 'L'); St.bit.hR = jarHand(St.jar, 'R'); };

function shot1(t, St) {
  const a = S(1).start, b = S(1).end, k = eio(prog(t, a + 0.15, b));
  St.cam = camMix(camG(540, 1.0), camG(600, 1.28), k);
  St.bit.turn = 0.55; St.bit.tilt = -4;
  St.vague.sc = 1 + 0.07 * bump(prog(t, W(1, '抹上花生酱') - 0.05, W(1, '抹上花生酱') + 0.45));
}
/* The reveal — bit at the bench with the whole sealed jar — has to be on screen before the 3 s hook line (hook-pacing
 * §1: 0–3 秒内和这句话相反的画面已经出现). The narration of shot 2 keeps running over it (J-cut), so the picture cuts while
 * "字" is still being spoken; the reveal shot then opens on a pre-roll (bit turns to the jar) that ends on the pose the
 * old cut started from, so everything from 抄起 onwards is unchanged. */
const HOOK_CUT = W(2, '字') + 0.16;                                     // 2.85 s: the reveal is on screen from here
function shot2(t, St) {
  const a = S(2).start, b = HOOK_CUT, k = eio(prog(t, a, b));
  St.cam = camMix({ cx: 710, cy: 850, s: 2.5 }, { cx: 710, cy: 842, s: 3.0 }, k);
  St.grays.forEach((g) => (g.op = 0));
  St.bit.turn = 0.8; St.bit.tilt = -6;
  const reach = eo(prog(t, a + 0.02, a + 0.32));                         // the paw is on the card edge early: the shot is now half a second
  St.bit.hR = [lerp(640, 588, reach), lerp(1010, 884, reach)];
  const tug = eo(prog(t, a + 0.3, b));                                   // ... and pulls it, so the cut lands on the action
  St.vague.rot = -2.5 * tug; St.vague.y = SLOT_Y(0) + 6 * tug;
  St.vague.sc = 1 + 0.05 * bump(prog(t, W(2, '五个字') - 0.05, W(2, '五个字') + 0.4));
}
function shot3(t, St) {
  const tGrab = W(3, '抄起'), tLift = W(3, '整罐'), tOver = W(3, '往'), tSlam = W(3, '扣');
  const pre = eio(prog(t, HOOK_CUT, tGrab));                             // pre-roll before this shot's own narration: bit turns to the jar
  St.cam = camG(330, 1.45);
  St.holderOp = 0; St.vague.op = 0; St.grays.forEach((g) => (g.op = 0));   // the camera is at the bench: the holder is behind it
  St.bit.turn = lerp(0.55, -0.6, pre); St.bit.tilt = lerp(-6, 4, pre);
  const reach = eo(prog(t, tGrab - 0.12, tGrab + 0.3));
  const lift = kf(t, [[tLift, 0], [tLift + 0.7, 180], [tOver, 185], [tOver + 0.45, 175], [tSlam - 0.2, 180], [tSlam, 0]]);
  const jx = kf(t, [[tLift, JAR_X], [tLift + 0.7, 240], [tOver, 240], [tOver + 0.45, BREAD1_X], [tSlam, BREAD1_X]]);
  const hit = t >= tSlam;
  St.jar.x = jx; St.jar.y = hit ? JAR_ON_BREAD : GROUND - lift;
  if (reach > 0.02) {
    St.bit.hL = [lerp(REST_L[0], jarHand(St.jar, 'L')[0], reach), lerp(REST_L[1], jarHand(St.jar, 'L')[1], reach)];
    St.bit.hR = [lerp(REST_R[0], jarHand(St.jar, 'R')[0], reach), lerp(REST_R[1], jarHand(St.jar, 'R')[1], reach)];
  }
  St.bit.lean = -10 * c01(lift / 180) + (hit ? -4 : 0);
  St.bit.sq = -0.12 * c01(lift / 180) + (hit ? 0.22 * (1 - eo(prog(t, tSlam, tSlam + 0.35))) : 0);
  St.b1.sq = hit ? SQUASH : 0;
  St.shake = hit ? 1 - eo(prog(t, tSlam, tSlam + 0.32)) : 0;
  St.bit.eyes = hit ? 'wide' : 'open';
}
function shot4(t, St) {
  const cut = W(4, '没') - 0.02;
  St.holderOp = 0; St.vague.op = 0; St.grays.forEach((g) => (g.op = 0));
  St.jar.x = BREAD1_X; St.jar.y = JAR_ON_BREAD; St.b1.sq = SQUASH;
  if (t < cut) {                                           // close-up: the seal is untouched, the bread squeezes out
    const k = eio(prog(t, S(4).start, cut));
    St.cam = camMix({ cx: 150, cy: 1120, s: 2.2 }, { cx: 135, cy: 1105, s: 2.5 }, k);
    St.bit.turn = -0.5;
    gripJar(St);                                           // the jar is in this frame, so the paws are on it
  } else {                                                 // reaction: blink, head tilt, grey question mark (the jar is out of frame: bit stands back)
    St.cam = { cx: 400, cy: 1030, s: 2.25 };
    St.bit.turn = -0.35; St.bit.tilt = 9 * eo(prog(t, cut, cut + 0.35));
    St.bit.blink = Math.max(St.bit.blink, bump(prog(t, cut + 0.08, cut + 0.24)));
    const q = back(prog(t, cut + 0.2, cut + 0.55));
    St.qm = { x: 470, y: 840, rot: 8 * Math.sin(t * 5), sc: q, op: q > 0.02 ? 1 : 0 };
  }
}
function shot5(t, St) {
  const a = S(5).start;
  St.cam = camG(560, 1.15);
  St.jar.x = BREAD1_X; St.jar.y = JAR_ON_BREAD; St.b1.sq = SQUASH;
  const rel = eo(prog(t, a, a + 0.35));
  St.bit.hL = [lerp(jarHand(St.jar, 'L')[0], REST_L[0], rel), lerp(jarHand(St.jar, 'L')[1], REST_L[1], rel)];
  St.bit.hR = [lerp(jarHand(St.jar, 'R')[0], REST_R[0], rel), lerp(jarHand(St.jar, 'R')[1], REST_R[1], rel)];
  const up = eio(prog(t, a + 0.1, W(5, '怎么')));
  St.bit.turn = lerp(-0.35, 0.95, up); St.bit.tilt = lerp(9, -9, up);
  St.bit.jy = -14 * bump(prog(t, a + 0.1, W(5, '怎么')));
  St.qm = { x: 470, y: 840, rot: 0, sc: 1, op: 1 - eo(prog(t, a, a + 0.3)) };
  const fl = win(t, W(5, '怎么') - 0.05, W(5, '写') + 0.3, 0.12);
  St.vague.st = fl > 0.3 ? 'cur' : 'idle';
  St.vague.sc = 1 + 0.06 * fl;
}
SHOTS.push({ a: S(1).start, b: S(1).end, f: shot1 }, { a: S(2).start, b: HOOK_CUT, f: shot2 }, { a: HOOK_CUT, b: S(3).end, f: shot3 },
  { a: S(4).start, b: S(4).end, f: shot4 }, { a: S(5).start, b: S(5).end, f: shot5 });
SFX.click.push(W(3, '扣'));
SFX.pop.push(W(4, '没') + 0.18);
