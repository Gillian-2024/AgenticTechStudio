/* 05-desk — 钩子段（镜 1–5）：墙上的泛黄旧纸页 + 桌上的旧日志本（飞蛾、1947 标签、手写旁注）。 */
const PAPER_X = 280, PAPER_Y = 260, PAPER_W = 520, PAPER_H = 680;   // 旧纸页（世界坐标）
const BOOK_X = 520, BOOK_Y = 600, BOOK_W = 280, BOOK_H = 450;      // 日志本右页
const paperEl = mk('deskLayer', '<div class="paper"><div class="bugtxt">bug</div><div class="ckt"></div><div class="foot">1870s</div></div>');
paperEl.style.left = PAPER_X + 'px'; paperEl.style.top = PAPER_Y + 'px';
/* 电路草图：电池 + 灯泡 + 导线，三处小字 bug */
const cktEl = paperEl.querySelector('.ckt');
cktEl.innerHTML = '<svg width="220" height="220" viewBox="0 0 220 220" style="overflow:visible">' +
  '<path d="M20 60 H90 M120 60 H200 V150 H110 M80 150 H20 Z" fill="none" stroke="#6b6257" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M90 40 V80 M120 40 V80" stroke="#6b6257" stroke-width="6" stroke-linecap="round"/>' +
  '<circle cx="110" cy="150" r="22" fill="none" stroke="#6b6257" stroke-width="6"/><path d="M100 150 h20 M110 140 v20" stroke="#6b6257" stroke-width="4"/>' +
  '<g data-bug="0"><text x="60" y="34" font-size="30" fill="#6b6257" style="font-family:Kaiti SC,STKaiti,Georgia,serif;font-weight:700">bug</text></g>' +
  '<g data-bug="1"><text x="150" y="120" font-size="30" fill="#6b6257" style="font-family:Kaiti SC,STKaiti,Georgia,serif;font-weight:700">bug</text></g>' +
  '<g data-bug="2"><text x="40" y="200" font-size="30" fill="#6b6257" style="font-family:Kaiti SC,STKaiti,Georgia,serif;font-weight:700">bug</text></g></svg>';
const bugTxt = paperEl.querySelector('.bugtxt'), footEl = paperEl.querySelector('.foot');
const cktBugs = [...cktEl.querySelectorAll('[data-bug]')];
const bugSpots = cktBugs.map((g) => g.querySelector('text'));

const bookEl = mk('deskLayer', '<div class="book"><div class="spine"></div><div class="tag"><span>1947</span></div>' +
  '<div class="mothbox"></div><div class="note"></div><div class="cover"><span>日志本</span></div></div>');
bookEl.style.left = BOOK_X + 'px'; bookEl.style.top = BOOK_Y + 'px';
const bookMoth = mk(bookEl.querySelector('.mothbox'), '<svg width="218" height="129" viewBox="-78 -58 156 92" style="overflow:visible;position:absolute;left:0;top:0">' + MOTH_MARKUP + '</svg>');
const tagEl = bookEl.querySelector('.tag'), coverEl = bookEl.querySelector('.cover');
/* 手写旁注：逐字亮起 */
const NOTE_LINES = ['first actual case of', 'bug being found'];
const noteEl = bookEl.querySelector('.note'), noteChars = [];
NOTE_LINES.forEach((line) => { const d = document.createElement('div'); d.className = 'nl'; line.split('').forEach((ch) => { const sp = document.createElement('span'); sp.textContent = ch; d.appendChild(sp); noteChars.push(sp); }); noteEl.appendChild(d); });

function renderDesk(t, c) {
  /* 旧纸页：镜 1 起就在，日志本压住它的右下角 */
  const pOn = inFrame(PAPER_X, PAPER_Y, 0, PAPER_W, 0, PAPER_H, c);
  vis(paperEl, pOn);
  if (pOn) {
    const g = c01((t - T.bugGlow) / 0.35);
    bugTxt.style.color = g > 0 ? 'rgb(' + Math.round(lerp(107, 176, g)) + ',' + Math.round(lerp(98, 122, g)) + ',' + Math.round(lerp(87, 40, g)) + ')' : '#6b6257';
    bugTxt.style.textShadow = g > 0 ? '0 0 ' + (26 * g).toFixed(0) + 'px rgba(242,182,50,' + (0.85 * g).toFixed(2) + ')' : 'none';
    bugTxt.style.transform = 'scale(' + (1 + 0.08 * bump(c01((t - T.bugGlow) / 0.5))).toFixed(3) + ')';
    const fo = c01((t - T.foot4) / 0.3);
    vis(footEl, safeY(PAPER_Y + 45, c, 30) && safeX(PAPER_X + 390, c, 80));
    footEl.style.color = fo > 0 ? 'rgb(' + Math.round(lerp(107, 176, fo)) + ',' + Math.round(lerp(98, 122, fo)) + ',' + Math.round(lerp(87, 40, fo)) + ')' : '#6b6257';
    footEl.style.textShadow = fo > 0 ? '0 0 ' + (20 * fo).toFixed(0) + 'px rgba(242,182,50,' + (0.8 * fo).toFixed(2) + ')' : 'none';
    const ck = c01((t - T.ckt4) / 0.4);
    cktEl.style.opacity = ck > 0.01 ? ck.toFixed(3) : '0';
    cktEl.style.transform = 'translate(0,' + (16 * (1 - eo(ck))).toFixed(1) + 'px) scale(' + (0.75 * (0.85 + 0.15 * eback(ck))).toFixed(3) + ')';
    cktBugs.forEach((gp, i) => { const b = c01((t - T.bugs4[i]) / 0.22); gp.setAttribute('opacity', b > 0.01 ? '1' : '0'); bugSpots[i].setAttribute('fill', b > 0.5 ? '#b07a28' : '#6b6257'); });
  }
  /* 日志本：飞蛾 + 1947 标签 + 旁注；镜 5 合上 */
  const bOn = inFrame(BOOK_X, BOOK_Y, 0, BOOK_W, 0, BOOK_H, c);
  vis(bookEl, bOn);
  if (bOn) {
    const wg = bump(c01((t - T.mothWiggle) / 0.5));
    poseMoth(bookMoth, { flap: 0.25 * wg + 0.15 * Math.sin(t * 2.2) * 0.2, peek: 0 });
    const nk = c01((t - T.note0) / (T.note1 - T.note0)), n = noteChars.length;
    noteChars.forEach((sp, i) => { sp.style.opacity = (i / n < nk ? 1 : 0.16).toFixed(2); });
    const cl = eio((t - T.close5) / 0.5);
    vis(coverEl, cl > 0.001);
    coverEl.style.transform = 'perspective(1400px) rotateY(' + (180 * (1 - cl)).toFixed(1) + 'deg)';
    tagEl.style.opacity = (1 - cl).toFixed(3);
    noteEl.style.opacity = (1 - cl).toFixed(3);
    bookMoth.style.opacity = (1 - cl).toFixed(3);
  }
}
