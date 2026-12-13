/* 11-hook — 钩子段：比特面前那摞从地板堆到房梁的指令卡（同一段三张卡一遍遍往上摞），镜 3「哗」地吸成两行代码。 */
const PILE_N = 14, PILE_X = L.hook.pile;
const pileEls = [];
for (let i = 0; i < PILE_N + T.pileMore.length; i++) pileEls.push(regTextBox(mk('wpile', '<div class="strip"><span>' + CARD_TXT[i % 3] + '</span></div>')));
const pileT = (i) => (i < PILE_N ? T.pile0 + (i * (T.pile1 - T.pile0)) / (PILE_N - 1) : T.pileMore[i - PILE_N]);
const PILE_Y = (i) => 1220 - i * 64;                      // 每张卡的中线高度
function renderPile(t, c) {
  for (let i = 0; i < pileEls.length; i++) {
    const el = pileEls[i], t0 = pileT(i);
    if (t < t0 || t >= S(6).start) { hideBox(el); continue; }
    const pop = eback((t - t0) / 0.28);
    const sk = t >= T.suck ? eio((t - T.suck - i * 0.012) / 0.4) : 0;   // 吸向中间
    const x = lerp(PILE_X, HOOK_X + 540, sk), y = lerp(PILE_Y(i), 610, sk);
    /* 两张代码卡弹出前，整摞卡先淡干净：卡身收尾淡出，卡上的字更早淡出，代码出现时不叠字 */
    const sc = pop * lerp(1, 0.25, sk), op = (1 - c01((sk - 0.6) / 0.4)) * (1 - c01((t - (T.codeIn - 0.1)) / 0.1));
    if (op <= 0.02 || !showIn(el, x, 155 * sc, c)) { hideBox(el); continue; }
    showBox(el);
    el.style.opacity = f3(op);
    el.__txt.style.opacity = f3(1 - c01((t - T.suck) / 0.12));
    el.style.transform = 'translate(' + f1(x - 150 * sc) + 'px,' + f1(y - 30 * sc) + 'px) scale(' + f3(sc) + ')';
  }
}
