/* 03-stage — 世界布局常量、作坊背景（房梁 / 吊灯 / 窗 / 货架）、字幕下方的地面道具。 */
const L = {
  hook: { bit: HOOK_X + 300, pile: HOOK_X + 560, sq: HOOK_X + 740 },
  /* 循环场景：松鼠和计数器要完整留在画面里（左侧留 60px 以上），环路整体右移，给松鼠让出位置 */
  loop: { sq: LOOP_X + 180, cx: LOOP_X + 620, cy: 1205, rx: 160, ry: 70, frog: LOOP_X + 945, rack: LOOP_X + 960 },
  codeX: LOOP_X + 540,                      // 两张代码卡的中心（要落在文字安全框 x≤890 以内）
  bench: { x: BENCH_X + 580, cards: [BENCH_X + 480, BENCH_X + 580, BENCH_X + 680] },
  bitEnd: BENCH_X + 240,
};
/* 环形路线上的点：φ 以度计，0°=右，90°=前（靠近镜头），180°=左，270°=后 */
const ringPt = (phi) => { const a = (phi * Math.PI) / 180; return { x: L.loop.cx + L.loop.rx * Math.cos(a), y: L.loop.cy + L.loop.ry * Math.sin(a) }; };
const ST1 = 180, ST2 = 270, ST3 = 360, FRONT = 450;   // 第一张 / 第二张 / 第三张卡 / 回到开头的箭头

/* ---------- 作坊背景：每个场景一套（房梁、吊灯、窗、货架），镜头外的直接隐藏 ---------- */
const DECO = [];
[HOOK_X, LOOP_X, BENCH_X].forEach((ox, k) => {
  const beam = mk('wdeco', '<div class="beam"></div>'); beam.style.left = ox + 'px'; beam.style.top = '300px';
  DECO.push({ el: beam, x: ox + 540, hw: 540, y: 332, hh: 34, beam: true });
  [150, 1010].forEach((lx, i) => {
    const lamp = mk('wdeco', '<div class="lamp"><i></i><b></b><u></u></div>');
    DECO.push({ el: lamp, x: ox + lx, hw: 96, y: 529, hh: 168, lamp: i + k * 2 });
  });
  const win = mk('wdeco', '<div class="win"></div>'); win.style.left = (ox + 40) + 'px'; win.style.top = '600px';
  DECO.push({ el: win, x: ox + 145, hw: 115, y: 715, hh: 125 });
  const shelf = mk('wdeco', '<div class="shelf"><svg width="220" height="96" viewBox="0 0 220 96" style="position:absolute;left:0;top:0">' +
    '<rect x="16" y="26" width="44" height="52" rx="10" fill="#d6b896" stroke="#3b2a5e" stroke-width="4"/><rect x="22" y="18" width="32" height="12" rx="5" fill="#9a94a6" stroke="#3b2a5e" stroke-width="4"/>' +
    '<rect x="76" y="34" width="40" height="44" rx="8" fill="#f5b3c3" stroke="#3b2a5e" stroke-width="4"/><rect x="82" y="26" width="28" height="12" rx="5" fill="#9a94a6" stroke="#3b2a5e" stroke-width="4"/>' +
    '<path d="M134 78 Q132 44 152 40 Q172 44 170 78 Z" fill="#ecc58f" stroke="#3b2a5e" stroke-width="4"/><path d="M142 42 q10 -12 20 0" stroke="#3b2a5e" stroke-width="4" fill="none"/>' +
    '<rect x="184" y="46" width="26" height="32" rx="6" fill="#c7bfd6" stroke="#3b2a5e" stroke-width="4"/></svg></div>');
  shelf.style.left = (ox + 830) + 'px'; shelf.style.top = '380px';
  DECO.push({ el: shelf, x: ox + 940, hw: 115, y: 428, hh: 52 });
});

/* ---------- 字幕下方的地面道具：两排，沿世界横向铺开 ---------- */
const PROP_SVG = {
  sack: '<svg width="130" height="118" viewBox="0 0 130 118"><path d="M22 112 Q10 60 30 34 L100 34 Q120 60 108 112 Z" fill="#f6dcc0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M30 34 Q65 22 100 34" stroke="#3b2a5e" stroke-width="5" fill="none"/><path d="M44 34 Q52 14 65 18 Q78 14 86 34" fill="#f6dcc0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><rect x="44" y="62" width="42" height="26" rx="6" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/></svg>',
  basket: '<svg width="150" height="112" viewBox="0 0 150 112"><path d="M24 52 Q34 26 56 30 Q70 12 92 30 Q120 28 126 52 Z" fill="#e9b872" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M16 52 H134 L122 104 H28 Z" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M22 68 H128 M26 86 H124 M56 52 L52 104 M94 52 L98 104" stroke="#3b2a5e" stroke-width="4" opacity=".5"/></svg>',
  jar: '<svg width="104" height="120" viewBox="0 0 104 120"><rect x="14" y="36" width="76" height="76" rx="18" fill="#f5b3c3" stroke="#3b2a5e" stroke-width="5"/><rect x="22" y="18" width="60" height="20" rx="8" fill="#d6b896" stroke="#3b2a5e" stroke-width="5"/><rect x="28" y="58" width="48" height="30" rx="8" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/></svg>',
  plates: '<svg width="150" height="96" viewBox="0 0 150 96"><ellipse cx="75" cy="78" rx="66" ry="14" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><ellipse cx="75" cy="60" rx="66" ry="14" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><ellipse cx="75" cy="42" rx="66" ry="14" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><ellipse cx="75" cy="42" rx="38" ry="7" fill="#e4e0ea" stroke="#3b2a5e" stroke-width="4"/></svg>',
  crate: '<svg width="140" height="112" viewBox="0 0 140 112"><rect x="12" y="18" width="116" height="88" rx="8" fill="#d6b896" stroke="#3b2a5e" stroke-width="5"/><path d="M12 46 H128 M12 76 H128 M46 18 V106 M94 18 V106" stroke="#3b2a5e" stroke-width="4" opacity=".55"/></svg>',
  pin: '<svg width="170" height="72" viewBox="0 0 170 72"><rect x="34" y="22" width="102" height="28" rx="14" fill="#e9b872" stroke="#3b2a5e" stroke-width="5"/><rect x="8" y="28" width="26" height="16" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/><rect x="136" y="28" width="26" height="16" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/></svg>',
};
const PROP_ROWS = [[1570, 'sack', 'basket', 'jar', 'plates', 'crate', 'pin'], [1745, 'crate', 'pin', 'plates', 'sack', 'basket', 'jar']];
const PROPS = [];
[HOOK_X, LOOP_X, BENCH_X].forEach((ox) => PROP_ROWS.forEach(([y, ...kinds], r) => kinds.forEach((k, i) => PROPS.push({ x: ox + 120 + i * 285 + (r ? 130 : 0), y, k }))));
PROPS.forEach((p, i) => {
  const d = document.createElement('div'); d.className = 'prop'; d.innerHTML = PROP_SVG[p.k];
  d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; $('wprops').appendChild(d);
  const sh = document.createElement('div'); sh.className = 'pshadow'; sh.style.left = p.x + 'px'; sh.style.top = (p.y + 96) + 'px'; sh.style.width = '124px';
  $('wprops').insertBefore(sh, d); p.el = d; p.sh = sh; p.i = i;
});

function renderStage(t, c) {
  const vx = viewX(c), vy = viewY(c);
  DECO.forEach((d) => {
    if (d.beam) {                                    // 房梁：按镜头可见范围裁切，推近时也铺满
      const x0 = Math.max(d.x - d.hw, vx[0] + 2), x1 = Math.min(d.x + d.hw, vx[1] - 2);
      const on = x1 - x0 > 8 && d.y - d.hh >= vy[0] - 1 && d.y + d.hh <= vy[1] + 1;
      d.el.style.visibility = on ? '' : 'hidden';
      if (on) { d.el.style.left = f1(x0) + 'px'; d.el.style.width = f1(x1 - x0) + 'px'; }
      return;
    }
    const on = d.x - d.hw >= vx[0] - 1 && d.x + d.hw <= vx[1] + 1 && d.y - d.hh >= vy[0] - 1 && d.y + d.hh <= vy[1] + 1;
    d.el.style.visibility = on ? '' : 'hidden';
    if (on && d.lamp != null) {                      // 吊灯：慢慢呼吸的暖光
      const k = 0.5 + 0.5 * Math.sin(t * 1.3 + d.lamp * 2.1);
      d.el.style.transform = 'translate(' + f1(d.x) + 'px,364px) rotate(' + f2(1.6 * Math.sin(t * 0.9 + d.lamp)) + 'deg)';
      d.el.lastChild.style.opacity = f3(0.55 + 0.35 * k);
    }
  });
  PROPS.forEach((p) => {
    const on = p.x - 80 >= vx[0] - 1 && p.x + 80 <= vx[1] + 1 && p.y - 10 >= vy[0] - 1 && p.y + 112 <= vy[1] + 1;
    p.el.style.visibility = on ? '' : 'hidden'; p.sh.style.visibility = on ? '' : 'hidden';
  });
}
