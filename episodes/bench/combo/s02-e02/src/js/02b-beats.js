/* 02b-beats — 动作时刻表（代码与等号、跑程序、面包、recap、收尾）。 */
Object.assign(T, {
  /* 代码与等号：镜 12–17 */
  codeIn: W(12, '程序') - 0.1, eqGlow: W(12, '等号'),        // 代码条浮起；等号先亮
  wordsIn: S(13).start + 0.2, crossEq: W(13, '等于') + 0.25, keep: W(13, '装'),  // 相等 / 赋值
  fiveYellow: W(14, '算出'), arrow0: W(14, '多少'), arrow1: W(14, '装'), cardFlash: W(14, '多少', 1),
  code2: W(15, 'x = x + 1'), boxRight: W(15, '先'), tagBlue: W(15, '右边'),       // 先算右边
  copy0: W(16, '5'), copy1: W(16, '得') - 0.1,               // 5 的副本飞到右边
  plus2: W(16, '得') - 0.05, to6: W(16, '6'),                // +1 落下，变成 6
  back0: W(16, '再'), back1: W(16, 'x') + 0.15,              // 6 落回同一个 x 盒
  backC: W(16, '再') + 0.62 * (W(16, 'x') + 0.15 - W(16, '再')),   // 回程先落到比特手边（接住），再由手推进卡槽
  tagStill: W(17, '名字'), swap: W(17, '值变'), tagFlash: W(17, '了'),            // 名字没变，值变了
  /* 跑程序：镜 18–19 */
  run: W(18, '跑'), termIn: W(18, '屏幕') - 0.1, six: W(18, '6'),
  glow: S(19).start + 0.05, raise6: S(19).start + 0.28, fade5: S(19).start + 0.45,
  /* 面包：镜 20–21 */
  count1: W(20, '几'), count2: W(20, '片'), count3: W(20, '面包'),
  put3: W(20, '记') - 0.05, put3e: W(20, '盒子') + 0.2,
  c3pop: W(20, '面包') + 0.36, c3grab: W(20, '记') - 0.02,      // 「3」卡从数好的面包堆里蹦出来 → 落进比特手里（抓握点对齐）
  flipCard: W(21, '后面'), walkB0: S(21).start + 0.15, walkB1: W(21, '开盒'),
  openB: W(21, '开盒') + 0.1, lookB: W(21, '看'), nodB: W(21, '眼'), closeB: S(21).end - 0.25,
  /* recap 与收尾：镜 22–24 */
  recapIn: S(22).start + 0.1, l1: W(22, '贴'), l2: W(22, '能'), l3: W(22, '盒子'),
  recapOut: S(23).start, cardFlip: S(23).start + 0.3, lidClose: S(23).start + 0.55, walk1: S(23).start + 0.85,
  walk2: S(24).start + 0.05, arrive: S(24).start + 1.15, chin: W(24, '比特'), qmark: W(24, '判断'),
});
