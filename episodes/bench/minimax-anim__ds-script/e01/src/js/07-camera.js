/* Camera: a list of keyframes, all times derived from the timeline. A key with a tiny duration is a hard cut. */
const CAM = [
  [-1, 0.001, 0.60, 0, -20],
  [0, S(1).end, 0.70, 0, -20, 'lin'],                       // shot 1: already pushing in at t=0
  [S(2).start + 0.05, S(2).end - S(2).start - 0.1, 1.02, 0, -20],   // shot 2: push to the net centre
  [T.shatter, 0.001, 0.72, 0, 60],                          // shot 3: cut to the three islands
  [S(4).start, 0.001, 1.6, -200, 180],                      // shot 4: shore close-up on bit
  [S(5).start + 0.05, 0.9, 1.3, -70, 150],                  // shot 5: pull back to take in the gate
  [S(6).start, 0.6, 1.2, 0, 300],                           // shot 6: the home island
  [S(7).start + 0.05, 1.0, 0.72, 0, 60],                    // shot 7: pull out to all three
  [S(9).start + 0.05, 0.8, 1.22, 0, 330],                   // shot 9: back in on the home island
  [S(10).start + 0.05, 0.9, 0.72, 0, 60],                   // shot 10: wide, the bridges light up
  [S(11).start + 0.05, 0.9, 1.7, 20, 140],                  // shot 11: push in on the gate
  [S(12).start + 0.05, 0.9, 1.25, -60, -40],                // shot 12: gate, bridges, three roads
  [S(13).start + 0.05, 0.7, 1.5, -300, -400],               // shot 13: the next island's gate
  [S(14).start + 0.05, 1.2, 0.55, 0, -420],                 // shot 14: top-down, the archipelago grows
  [S(15).start + 0.05, 1.3, 0.47, 0, -560],                 // shot 15: furthest out
  [S(16).start + 0.05, 1.5, 0.9, 0, -230],                  // shot 16: push in on the question island
  [S(17).start + 0.05, 0.8, 0.66, -50, -430],               // shot 17: pull back, bit runs the bridge
  [S(18).start, 0.5, 1.8, -35, -910],                       // shot 18: the signpost, close
  [S(19).start + 0.05, 0.8, 1.45, -20, -940],               // shot 19: this gate and the next one
  [S(20).start, 0.4, 1.35, -100, -900],                     // shot 20: follow shot
  [S(21).start + 0.05, 1.3, 0.47, 0, -560],                 // shot 21: wide, every gate on its own
  [S(22).start + 0.05, 1.1, 0.72, 0, 60],                   // shot 22: recap, back to the three islands
  [S(23).start, 0.5, 1.44, -90, -1502],                     // shot 23: bit at the bridge head
];
/* follow shots: the camera leans toward bit while he runs */
const FOLLOW = [[S(13).start + 0.1, S(13).end, 0.5], [S(20).start + 0.1, S(20).end, 0.92]];

function camAt(t) {
  let s = 0.60, cx = 0, cy = -20;
  for (const k of CAM) {
    if (t < k[0]) break;
    const e = k[5] === 'lin' ? prog(t, k[0], k[0] + k[1]) : (k[1] < 0.002 ? 1 : eio((t - k[0]) / k[1]));
    s = lerp(s, k[2], e); cx = lerp(cx, k[3], e); cy = lerp(cy, k[4], e);
  }
  for (const f of FOLLOW) {
    const w = win(t, f[0], f[1], 0.35);
    if (w > 0) { const b = bitAt(t); cx = lerp(cx, b.x, w * f[2]); cy = lerp(cy, b.y - 95, w * f[2]); }
  }
  return { s: s, cx: cx, cy: cy };
}
