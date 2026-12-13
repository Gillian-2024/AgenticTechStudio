/* 09-shots — 节拍表：所有时刻由 timeline 的 words 推导，不写死秒数。 */
const T = {
  tap: W(1, '输错'), err: W(1, '密码'),
  gray2: W(2, '举灰旗'), turn2: W(2, '否'),
  look3: W(3, '回答'), blink3: W(3, '或者'),
  green4: W(4, '绿旗'), signL4: W(4, '走这条'), deckR4: W(4, '走那条'),
  look5: W(5, '谁'),
  write6: W(6, '岔口上'), ask6: W(6, '问题'),
  stampY7: W(7, '是'), stampN7: W(7, '否'),
  insert8: W(8, '写'), glow8: W(8, '好'),
  green9: W(9, '是'), deckR9: W(9, '比特'), step9: W(9, '翻'),
  gray10: W(10, '否'), deckL10: W(10, '另一叠'),
  boxGlow12: W(12, '算'),
  expr13: W(13, '比如'), stamp13: W(13, '一片'), flag13: W(13, '面包'),
  code14: W(14, '写'), hl14: W(14, '两条路'), out14: W(14, '写好'),
  exec15: W(15, '还差'), tick15: W(15, '一片'),
  n16: W(16, '三片'), out16: W(16, '三明治'),
  flip18a: W(18, '犹豫'), flip18b: W(18, '心情'),
  link20: W(20, '岔口'),
  stack22: W(22, '一百'), look22: W(22, '一百', 1),
};
/* 岔口两叠卡的文字：钩子段演密码（提示错误），正片演面包（还差 1 片 / 做三明治） */
const TXT = { err: ['', '', '提示错误'], gray: ['', '', '还差 1 片'], green: ['', '', '做三明治'] };
const X_L = 450, X_R = 650, X_END = 600;          // 比特在岔口的三个站位
/* 场景分区：每段用哪种画面 */
const SCENES = [
  ['phone', 0], ['fork', S(2).start], ['big', S(6).start], ['fork', S(9).start], ['shelf', S(12).start],
  ['code', S(14).start], ['fork', S(15).start], ['shelf', S(16).start], ['code', T.out16 - 0.3],
  ['fork', S(17).start], ['split', S(20).start], ['fork', S(21).start],
];
const sceneAt = (t) => { let k = SCENES[0][0]; for (const s of SCENES) if (t >= s[1]) k = s[0]; return k; };
/* 硬切点（转场本身就是离场）：在这些时刻闪一下。镜 20→21 改成手机退场 + 全景淡入的过渡，不闪 */
const T21 = S(21).start;
const CUTS = SCENES.slice(1).map((s) => s[1]).filter((t) => t !== T21);
/* 镜头：岔口全景只做纵向倾斜和横移（横向缩放会把右叠卡上的字推出文字安全框） */
function camAt(t) {
  let cx = 540, cy = 960;
  const up = eio(prog(t, S(5).start + 0.1, S(5).start + 1.1));       // 镜 5 抬头看向高处的写卡的手
  if (t >= S(5).start && t < S(6).start) cy = lerp(960, 880, up);
  if (t >= S(2).start && t < S(5).start) cy = 950;
  if (t >= S(20).start && t < S(21).start) cx = -22;                  // 镜 20：灰旗那叠在右半屏
  if (t >= S(21).start) cx = lerp(-22, 540, eio(prog(t, S(21).start + 0.1, S(21).start + 1.15)));
  return { s: 1, cx, cy };
}
/* 执行过的卡（业务状态）：灰旗那叠第 1 张 → 绿旗那叠第 1、2 张 */
const EXEC1 = T.exec15, EXEC2 = S(17).start + 0.1, EXEC3 = S(19).start + 1.3;
function orderAt(t) { return t < EXEC1 ? [] : t < EXEC2 ? ['否-1'] : t < EXEC3 ? ['否-1', '是-1'] : ['否-1', '是-1', '是-2']; }
