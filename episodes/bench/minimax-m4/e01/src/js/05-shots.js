/* ============ 05-shots：每一镜的时间点（全部从 timeline.json 推导） ============ */
/* 镜 3：门一扇扇立起 */
const GATE0 = W(3, '用') - 0.15, GATE1 = W(3, '连着') + 0.35;
/* 镜 4-5：比特从院门里探头，门闪黄 */
const PEEK0 = S(4).start + 0.08, PEEK1 = S(4).start + 0.5, G1FLASH = W(5, '门');
/* 镜 6：你家 */
const SIGN_T = W(6, '家') - 0.05;
const CASTLE_T = [W(6, '那') + 0.05, W(6, '几') + 0.1, W(6, '台') + 0.15];
const HOME_RING = W(6, '小村子') - 0.05;
/* 镜 7：三只老鼠跑到对方门口，冒气泡 */
const RUN7_0 = S(7).start + 0.45, RUN7_1 = W(7, '喊') + 0.05;
/* 镜 8：学校、公司 */
const POP_S = W(8, '学校') - 0.05, POP_C = W(8, '公司') - 0.05;
/* 镜 9：比特跑到村口，门闪黄 */
const RUN9_0 = S(9).start + 0.25, RUN9_1 = W(9, '走门') + 0.02;
/* 镜 10-11：门开一条缝，字卡「路由器 router」 */
const OPEN0 = S(10).start + 0.12, LAB_T = W(11, '路由器') - 0.12, LAB1 = S(11).end + 0.15;
/* 镜 12：三圈篱笆依次亮一下 */
const RING12 = [W(12, '通向') + 0.05, W(12, '好几') + 0.02, W(12, '个') + 0.1];
/* 镜 13：三扇门同时打开 */
const OPEN13 = S(13).start + 0.12;
/* 镜 14-15：门挨着门亮起，拉到最远 */
const LIT0 = W(14, '门') - 0.05, LIT1 = W(14, '多') + 0.15, CARD_T = W(15, '互联网') - 0.12, CARD1 = S(16).start + 0.35;
/* 镜 19：recap，村内三座城堡先亮，再轮到门 */
const CAST19 = [W(19, '归') - 0.05, W(19, '村') - 0.05, W(19, '村') + 0.12], GATE19 = W(19, '事归门') - 0.02, FADE19 = S(19).end - 0.5;
/* 镜 20-21：点开网页，信使穿三扇门 */
const URL_T = W(20, '点') - 0.05, URL1 = S(21).start - 0.05;
const GO0 = S(20).start + 0.35, GO1 = S(21).start - 0.12, HUG_T = W(21, '怎么') - 0.05;
const HOOK_END = S(4).start;   // 镜 4 硬切之前是开场全景：所有村都在，之后按剧情逐个登场

/* ---------------- 村子出场 / 点亮的时间 ---------------- */
VIL.forEach((v) => {
  const p = wideScr(v.x, v.y - 30), d = Math.hypot(p.x - 540, p.y - 960);
  v.pop = SPLIT + 0.42 * c01(d / 1100) + 0.4;                        // 镜 2：网块落地，围成篱笆
});
/* 镜 3：门从家村向外一扇扇立起（按离家村的远近排序） */
VIL.slice().sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
  .forEach((v, k) => { v.gpop = GATE0 + (GATE1 - GATE0 - 0.25) * (k / (VIL.length - 1)); });
const LIT_ORDER = VIL.filter((v) => ['H', 'S', 'C'].indexOf(v.id) < 0)
  .sort((a, b) => Math.hypot(a.x - 25, a.y + 1421) - Math.hypot(b.x - 25, b.y + 1421));
LIT_ORDER.forEach((v, k) => { v.lit = LIT0 + ((LIT1 - LIT0) * k) / Math.max(1, LIT_ORDER.length - 1); });
V('S').lit = POP_S; V('C').lit = POP_C; V('H').lit = S(6).start;
VIL.forEach((v) => { v.vis = v.id === 'H' ? -1 : v.id === 'C' ? POP_C : v.id === 'S' ? POP_S : v.id === 'V3' ? S(11).start : v.lit; });
// 镜 19 recap 镜头回到村里：学校/公司只在画面两个上角露半截，先收掉，镜 20 镜头跟出去时再出现
V('C').hide = V('S').hide = [S(19).start - 0.05, S(20).start + 0.9];
const hidden = (v, t) => !!(v.hide && t >= v.hide[0] && t < v.hide[1]);
const appearT = (v, t) => (t < HOOK_END ? v.pop : v.vis);
const visAt = (v, t) => t >= appearT(v, t);
ROADS.forEach((e) => { e.lit = Math.max(e.a.lit, e.b.lit); });

/* ---------------- 比特的路 ---------------- */
const J_BIT = poly([[-135, -165], [0, -180], [0, -935], [140, -1515]]);        // 镜 20：从村口出发，穿三扇门
const J_TEAM = poly([[-230, 70], [-115, -50], [0, -180], [0, -935], [140, -1515]]);
const bitKF = kfPath([
  [PEEK0, 0, -165], [PEEK1, -135, -165],                         // 镜 4：从门后探头
  [S(6).start + 0.12, -135, -165], [S(6).start + 1.05, -320, 105],  // 镜 6：走进村，站在手机城堡旁边
  [RUN7_0, -320, 105], [RUN7_1, 230, 105],                          // 镜 7：跑到电视城堡门口
  [RUN9_0, 230, 105], [RUN9_1, 0, -140],                            // 镜 9：跑到村口，被门挡住
  [S(10).start + 0.15, 0, -140], [S(10).start + 0.6, 0, -195],     // 镜 10：走进门洞
  [S(13).start + 0.2, 0, -195], [S(13).start + 1.15, 0, -330],     // 镜 13：带头走出村门
  [S(19).start - 0.3, 0, -330], [S(19).start - 0.25, -135, -165],  // 镜 19：回到村口
  [GO0, -135, -165],
]);
const journeyU = (t) => eio(c01((t - GO0) / (GO1 - GO0)));
function bitPos(t) {
  if (t >= GO0) { const d = J_BIT.len * journeyU(t), p = J_BIT.at(d); return { x: p.x, y: p.y, v: t < GO1 ? 1 - 0.6 * journeyU(t) : 0, dir: 1, u: journeyU(t), moving: t < GO1 }; }
  return bitKF(t);
}
const teamPos = (t, i) => {
  const u = eio(c01((t - GO0 - 0.1 - (i + 1) * 0.17) / (GO1 - GO0))), p = J_TEAM.at(J_TEAM.len * u);
  return { x: p.x, y: p.y, v: 1, dir: 1, u, moving: t < GO1 };
};
/* 镜 13：三队老鼠各走各的门 */
const TEAM13 = [
  { m: teamA[0], pts: [[-230, 70], [-115, -50], [0, -180], [0, -300]] },
  { m: teamA[1], pts: [[230, 70], [115, -50], [0, -180], [0, -275]] },
  { m: teamB[0], pts: [[-560, -450], [-560, -595], [-470, -700]] },
  { m: teamB[1], pts: [[-610, -430], [-560, -595], [-520, -680]] },
  { m: teamC[0], pts: [[560, -450], [560, -595], [470, -700]] },
  { m: teamC[1], pts: [[610, -430], [560, -595], [520, -680]] },
].map((o, i) => ({ m: o.m, path: poly(o.pts), i }));
/* 镜 18：门与门之间递老鼠 */
const RELAY = [
  { m: relay[0], pts: [[0, -935], [140, -1515]] },
  { m: relay[1], pts: [[140, -1515], [800, -2050]] },
  { m: relay[2], pts: [[800, -2050], [140, -1515]] },
].map((o, i) => ({ m: o.m, path: poly(o.pts), i }));
/* 镜 7：村里三只老鼠互跑到对方门口（比特从手机城堡跑到电视城堡） */
const LOCAL7 = [
  { m: locals[0], from: [0, 100], to: [-230, 105] },
  { m: locals[1], from: [230, 105], to: [0, 100] },
];

/* ---------------- 镜头 ---------------- */
const bitFollow = (t) => bitPos(t).x + 40;
const circ = (t) => {
  const a = -Math.PI / 2 + 2 * Math.PI * 0.85 * eio(c01((t - S(18).start) / (S(18).end - S(18).start)));
  return { x: 600 + 90 * Math.cos(a), y: -1400 + 90 * Math.sin(a) };
};
CAM = [
  [0.12, 1.95, WIDE.s, WIDE.x, WIDE.y],                     // 镜 1：从高处缓缓下压
  [S(2).start, 0, 0.36, WIDE.x, WIDE.y - 45],               // 镜 2：切镜
  [S(2).start + 0.04, 1.2, WIDE.s, WIDE.x, WIDE.y],         // 镜 2：跟着下坠
  [S(3).start + 0.1, 2.1, WIDE.s * 1.05, WIDE.x, WIDE.y - 16],   // 镜 3：极慢地继续下压，篱笆站好后等门立起来
  [S(4).start, 0, 3.0, -85, -180],                          // 镜 4：切到最近一圈篱笆的院门
  [S(5).start + 0.1, 0.9, 3.15, -85, -180],                 // 镜 5：微推
  [S(6).start, 0.75, 1.2, 0, 320],                          // 镜 6：中景
  [S(7).start + 0.05, 0.8, 1.5, 0, 117],                    // 镜 7：推近村内
  [S(8).start + 0.05, 0.9, 0.65, 0, 268],                   // 镜 8：拉远
  [S(9).start + 0.05, 0.7, 1.9, bitFollow, 140],            // 镜 9：跟拍比特（门在画面上方，避开右侧的学校）
  [S(10).start, 0.95, 1.5, 130, -340],                      // 镜 10：从门缝推过去
  [S(11).start, 0.55, 2.3, 0, -148],                        // 镜 11：特写
  [S(12).start + 0.05, 1.0, 0.6, 0, 250],                   // 镜 12：拉远
  [S(13).start, 0.45, 0.82, 0, 98],                         // 镜 13：三扇门
  [S(13).start + 0.5, 0.7, 0.76, 0, 130],                   // 镜 13：缓缓拉远
  [S(14).start + 0.05, 1.3, WIDE2.s, WIDE2.x, WIDE2.y],     // 镜 14：拉到最远
  [S(16).start + 0.1, 2.2, 1.5, 140, -1322],                // 镜 16：朝画面正中央推过去
  [S(17).start, 0.9, 1.5, 140, -1350],                      // 镜 17：继续推并扫过空地（画面上半只有草地）
  [S(18).start, 0.45, 0.85, (t) => circ(t).x, (t) => circ(t).y],   // 镜 18：环绕
  [S(19).start + 0.05, 0.9, 1.2, 0, 320],                   // 镜 19：回到家村
  [S(20).start + 0.05, 0.5, 1.0, 60, 310],                  // 镜 20：出发
  [S(20).start + 0.55, 3.1, 0.85, (t) => bitPos(t).x + 60, (t) => bitPos(t).y + 300],   // 镜 20：跟拍
  [S(21).start + 0.05, 0.8, 0.85, 500, -1500],              // 镜 21：第三扇门前，远处是大城堡
];

/* ---------------- 镜 6 / 镜 19 的家村高亮圈、镜 7 的气泡 ---------------- */
const homeHL = mkAt('', -380, -170, 'wo hlr');
homeHL.style.width = '760px'; homeHL.style.height = '340px'; homeHL.style.zIndex = '790';   // 高亮圈压在路面之上、篱笆之下
const BUBS = [0, 1, 2].map(() => {
  const d = document.createElement('div'); d.className = 'bub';
  d.innerHTML = '<svg width="84" height="62" viewBox="0 0 84 62"><circle cx="24" cy="30" r="6" fill="#3b2a5e"/><circle cx="42" cy="30" r="6" fill="#3b2a5e"/><circle cx="60" cy="30" r="6" fill="#3b2a5e"/></svg>';
  world.appendChild(d); return d;
});
