/* 08-recap — 镜 19–20 的 recap（循环卡 / n 盒 / 订单牌三样并排，遮罩下逐个高亮）与镜 21 的小册子。 */
const recapEl = mk('hud', '<div id="recap" hidden><div class="scrim"></div>' +
  '<div class="rcc" id="rc0"><div class="card"><span class="ct">for i in range(<b>4</b>):</span></div></div>' +
  '<div class="rcl" id="rl0"><span>循环卡</span></div>' +
  '<div class="rca" id="rc1"></div><div class="rcl" id="rl1"><span>n 盒</span></div>' +
  '<div class="rca" id="rc2"></div><div class="rcl" id="rl2"><span>订单牌</span></div>' +
  '<div class="rca" id="rcmag"></div></div>');
const rcNum = recapEl.querySelector('#rc0 b');
const rcEls = [0, 1, 2].map((i) => recapEl.querySelector('#rc' + i));
const rlEls = [0, 1, 2].map((i) => recapEl.querySelector('#rl' + i));
const rcBox = mk('rc1', boxEl('rcbox', 1));
const rcSign = mk('rc2', signEl('rcsign', 1));
const rcMag = mk('rcmag', root('rcmagel', 'mag', [-52, -156, 104, 160], 1.5, MAG_MARKUP));
const RC_MAG = { card: { x: 540, y: 480 }, box: { x: 350, y: 1044 }, sign: { x: 700, y: 838 } };   // 镜片中心落点

const bookElm = mk('charLayer', bkEl('booklet', 1));
const SHELF_BOOK = { x: -390, y: 744 }, HAND_BOOK = { x: -385, y: 1160 };

function renderRecap(t, c) {
  /* 镜 19–20：三样并排，旁白念到哪样哪样亮；镜 20 复述「对不上 → 改掉 → 重跑」 */
  const rOn = t >= S(19).start && t < S(21).start;
  recapEl.hidden = !rOn;
  if (rOn) {
    recapEl.style.opacity = c01((t - S(19).start) / 0.3).toFixed(3);
    const fixed = t >= T.fix20;
    rcNum.textContent = fixed ? '3' : '4';
    rcEls[0].firstChild.className = 'card ' + (fixed ? 'ok' : t >= T.red20 ? 'bad' : 'focus');
    rcNum.style.color = t >= T.red20 && !fixed ? C.red : PURPLE;
    const bad = t >= T.red20 && !fixed;
    poseBox(rcBox, { val: fixed ? 3 : 4, state: bad ? 'bad' : t >= T.run20 ? 'ok' : 'normal', scale: 1.9 });
    poseSign(rcSign, { bad: bad ? 1 : 0, ok: t >= T.run20 ? 1 : 0, hint: 0, scale: 1.7 });
    rcEls.forEach((el, i) => {
      const on = t >= T.rc19[i], hi = on ? 1 - 0.45 * c01((t - T.rc19[i] - 0.45) / 0.5) : 0;
      const op = 0.35 + 0.65 * hi, sc = on ? 1 + 0.12 * bump(c01((t - T.rc19[i]) / 0.4)) : 0.92;
      el.style.opacity = op.toFixed(3); el.style.transform = 'scale(' + ((i === 0 ? 1.5 : 1) * sc).toFixed(3) + ')';
      rlEls[i].style.opacity = op.toFixed(3);
    });
    /* 放大镜从三样上扫过（镜 20） */
    const k = c01((t - T.red20) / (T.run20 - T.red20));
    const a = k < 0.5 ? RC_MAG.card : RC_MAG.box, b = k < 0.5 ? RC_MAG.box : RC_MAG.sign;
    const u = eio(k < 0.5 ? k * 2 : (k - 0.5) * 2);
    const lx = lerp(a.x, b.x, u), ly = lerp(a.y, b.y, u), rr = 30;
    const mOn = t >= T.red20 - 0.1 && t < S(21).start;
    vis(rcMag, mOn);
    if (mOn) rcMag.style.transform = 'translate(' + (lx - 198 * Math.sin(rr * Math.PI / 180)).toFixed(1) + 'px,' + (ly + 198 * Math.cos(rr * Math.PI / 180)).toFixed(1) + 'px) rotate(' + rr + 'deg) scale(' + (1.9 * eback(c01((t - T.red20 + 0.1) / 0.3))).toFixed(3) + ')';
  }
  /* 镜 21：比特从货架抽出蓝封面小册子「拆套娃」，翻开第一页还是「拆套娃」 */
  const bkOn = t >= S(21).start && inFrame(HAND_BOOK.x, HAND_BOOK.y, -146, 146, -196, 4, c);
  vis(bookElm, bkOn);
  if (bkOn) {
    const k = eio((t - T.pull21) / 0.45);
    poseBk(bookElm, { open: eio((t - T.open21) / 0.4) });
    bookElm.style.transform = 'translate(' + lerp(SHELF_BOOK.x, HAND_BOOK.x, k).toFixed(1) + 'px,' + (lerp(SHELF_BOOK.y, HAND_BOOK.y, k) - 40 * Math.sin(Math.PI * k)).toFixed(1) + 'px) rotate(' + (-8 * k).toFixed(1) + 'deg) scale(' + lerp(0.9, 1.15, k).toFixed(3) + ')';
  }
}
