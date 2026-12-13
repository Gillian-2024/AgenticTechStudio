/* 09-wall — 镜 9 的「Bug」字卡、镜 18–19 挂上墙的代码卡与玻璃瓶、镜 20 recap、镜 21 小册子。 */
const BUGCARD = { x: 1300, y: 700, w: 420, h: 110 };
const bugCardEl = mk('labLayer', '<div class="bugcard"><span>Bug · 程序里的错误</span></div>');
const fixTagEl = mk('wallLayer', '<div class="fixtag"><span>Bug 已修</span></div>');
const magWallEl = mk('labLayer', magEl('magwall', 1));
const WALL_CARD = { x: 1320, y: 180 }, WALL_JAR = { x: 1930, y: 430 }, WALL_TAG = { x: 1560, y: 470 }, HOOK = { x: 2000, y: 330 };
const bookElm = mk('charLayer', bkEl('booklet', 1));
const SHELF_BOOK = { x: -390, y: 744 }, HAND_BOOK = { x: -385, y: 1160 };

/* recap（镜 20）：屏幕空间的遮罩 + 三样并排（代码卡 / 放大镜 / 绿勾），按旁白顺序逐个高亮 */
const recapEl = mk('hud', '<div id="recap" hidden><div class="scrim"></div>' +
  '<div class="rc" id="rc0"><div class="card ok"><span class="ct">for i in range(3):</span></div><div class="rcl"><span>写错</span></div></div>' +
  '<div class="rc" id="rc1"><div class="rcmag"></div><div class="rcl"><span>找错</span></div></div>' +
  '<div class="rc" id="rc2"><div class="rcok"><svg width="120" height="120" viewBox="-60 -60 120 120"><circle r="54" fill="' + C.green + '" stroke="' + INK + '" stroke-width="7"/><path d="M-26 2 l18 22 l34 -44" stroke="' + PAPER + '" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="rcl"><span>改对</span></div></div>' +
  '<div class="rc" id="rc3"><div class="rcjar"></div></div></div>');
recapEl.querySelector('.rcmag').innerHTML = '<svg width="150" height="200" viewBox="-76 -156 152 160" style="overflow:visible">' + MAG_MARKUP + '</svg>';
recapEl.querySelector('.rcjar').innerHTML = '<svg width="120" height="170" viewBox="-58 -160 116 164" style="overflow:visible">' + JAR_MARKUP + '</svg>';
const rcEls = [0, 1, 2, 3].map((i) => recapEl.querySelector('#rc' + i));

function renderWall(t, c) {
  /* 镜 9：第四盘上方浮出字卡「Bug · 程序里的错误」，红框 */
  const bOn = t >= T.bugCard9 && t < S(11).start && inFrame(BUGCARD.x, BUGCARD.y, 0, BUGCARD.w, 0, BUGCARD.h, c);
  vis(bugCardEl, bOn);
  if (bOn) {
    const k = eback(c01((t - T.bugCard9) / 0.35)), wd = c01((t - T.bugWord9) / 0.2);
    bugCardEl.style.left = BUGCARD.x + 'px'; bugCardEl.style.top = BUGCARD.y + 'px';
    bugCardEl.style.transform = 'translate(0,' + (30 * (1 - k)).toFixed(1) + 'px) scale(' + (0.7 + 0.3 * k).toFixed(3) + ')';
    bugCardEl.style.opacity = c01((t - T.bugCard9) / 0.18).toFixed(3);
    bugCardEl.className = 'bugcard' + (wd > 0.5 ? ' hot' : '');
  }
  /* 镜 18–19：代码卡和玻璃瓶挂上墙 */
  if (t >= T.hang18a) {
    const k = eio((t - T.hang18a) / (T.hang18b - T.hang18a)), arc = 120 * Math.sin(Math.PI * k);
    const c1 = cardEls[0], j1 = jarElm;
    c1.style.left = lerp(BOARD_X + CARD_DX, WALL_CARD.x, k).toFixed(1) + 'px';
    c1.style.top = (lerp(BOARD_Y + CARD_DY[0], WALL_CARD.y, k) - arc).toFixed(1) + 'px';
    c1.style.transform = 'rotate(' + (-4 * k).toFixed(1) + 'deg)';
    c1.className = 'card ok';
    ct1.style.opacity = t < T.hang18b - 0.1 ? '0' : c01((t - T.hang18b + 0.1) / 0.2).toFixed(3);   // 飞过订单牌时不显示卡上的字
    poseJar(j1, { lid: 0, moth: 1, flap: 0.1 + 0.7 * bump(c01((t - T.flutter19) / 0.5)) });
    j1.style.transform = 'translate(' + lerp(JAR.x, WALL_JAR.x, k).toFixed(1) + 'px,' + (lerp(JAR_BASE, WALL_JAR.y, k) - arc).toFixed(1) + 'px) scale(' + lerp(1, 0.9, k).toFixed(3) + ')';
    vis(c1, inFrame(WALL_CARD.x, WALL_CARD.y, 0, CARD_W, 0, CARD_H, c) || k < 1);
    vis(j1, inFrame(WALL_JAR.x, WALL_JAR.y, -58, 58, -160, 4, c) || k < 1);
  }
  const tOn = t >= T.tag18 && inFrame(WALL_TAG.x, WALL_TAG.y, -90, 90, -30, 30, c);
  vis(fixTagEl, tOn);
  if (tOn) { fixTagEl.style.left = WALL_TAG.x + 'px'; fixTagEl.style.top = WALL_TAG.y + 'px'; fixTagEl.style.transform = 'scale(' + eback(c01((t - T.tag18) / 0.35)).toFixed(3) + ')'; }
  /* 镜 19：放大镜挂回墙上挂钩 */
  const hk = eio((t - T.hook19 - 0.1) / 0.55), hx = lerp(960, HOOK.x, hk), hy = lerp(900, HOOK.y, hk) - 60 * Math.sin(Math.PI * hk);
  const mOn = t >= T.hook19 - 0.1 && inFrame(hx, hy, -80, 80, -160, 160, c);
  vis(magWallEl, mOn);
  if (mOn) magWallEl.style.transform = 'translate(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px) rotate(' + lerp(20, 180, hk).toFixed(1) + 'deg)';
  /* 镜 21：比特从货架抽出蓝封面小册子「拆套娃」，翻开第一页还是「拆套娃」 */
  const bkOn = t >= S(21).start && inFrame(HAND_BOOK.x, HAND_BOOK.y, -146, 146, -196, 4, c);
  vis(bookElm, bkOn);
  if (bkOn) {
    const k = eio((t - T.pull21) / 0.45);
    poseBk(bookElm, { open: eio((t - T.open21) / 0.4) });
    bookElm.style.transform = 'translate(' + lerp(SHELF_BOOK.x, HAND_BOOK.x, k).toFixed(1) + 'px,' + (lerp(SHELF_BOOK.y, HAND_BOOK.y, k) - 40 * Math.sin(Math.PI * k)).toFixed(1) + 'px) rotate(' + (-8 * k).toFixed(1) + 'deg) scale(' + lerp(0.9, 1.15, k).toFixed(3) + ')';
  }
  /* 镜 20：recap */
  const rOn = t >= S(20).start && t < S(21).start;
  if (rOn) ct1.style.opacity = '0';                    // recap 期间墙上那张卡的字不参与叠字
  recapEl.hidden = !rOn;
  if (rOn) {
    const k = c01((t - S(20).start) / 0.3);
    recapEl.style.opacity = k.toFixed(3);
    rcEls.forEach((el, i) => {
      const on = t >= T.rc20[i], hi = on ? 1 - 0.45 * c01((t - T.rc20[i] - 0.45) / 0.5) : 0;
      el.style.opacity = (i === 3 ? (on ? 1 : 0) : 0.35 + 0.65 * hi).toFixed(3);
      el.style.transform = 'scale(' + (on ? 1 + 0.12 * bump(c01((t - T.rc20[i]) / 0.4)) : 0.92).toFixed(3) + ')';
    });
  }
}
