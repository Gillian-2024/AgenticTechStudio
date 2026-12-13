/* 04-world — 作坊背景：墙、地面、窗、两张桌子、墙上搁板、货架、主轴立柱、盘子架、地面道具。
   全部画进一张背景图（一个 #bg 元素），镜头推近拉远时不会产生出框残影。带文字的元件不放进背景。 */
const BX0 = -900, BY0 = -800, BW = 3200, BH = 3200;      // 世界范围
function bgSvg() {
  const k = INK;
  let s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + BW + '" height="' + BH + '" viewBox="' + BX0 + ' ' + BY0 + ' ' + BW + ' ' + BH + '">';
  /* 墙 + 墙裙 + 顶线 */
  s += '<rect x="' + BX0 + '" y="' + BY0 + '" width="' + BW + '" height="' + (GROUND - BY0) + '" fill="#dcd6e0"/>';
  s += '<rect x="' + BX0 + '" y="960" width="' + BW + '" height="' + (GROUND - 960) + '" fill="#cdc6d4"/>';
  s += '<rect x="' + BX0 + '" y="952" width="' + BW + '" height="12" fill="#b9b1c4"/>';
  for (let x = BX0; x < BX0 + BW; x += 260) s += '<rect x="' + x + '" y="990" width="6" height="230" fill="#c2bacb" opacity=".7"/>';
  /* 窗：窗框 + 天空 + 远山 */
  s += '<g><rect x="820" y="250" width="220" height="310" rx="10" fill="#bfe0f5" stroke="' + k + '" stroke-width="8"/>' +
    '<path d="M820 480 Q870 430 920 470 T1040 450 V560 H820 Z" fill="#8fb39a"/><circle cx="980" cy="320" r="26" fill="#ffd36b"/>' +
    '<path d="M930 250 V560 M820 405 H1040" stroke="' + k + '" stroke-width="6"/><rect x="806" y="556" width="248" height="18" rx="6" fill="#b9b1c4" stroke="' + k + '" stroke-width="5"/></g>';
  /* 主轴立柱（齿轮和绿灯是单独的元件） */
  s += '<rect x="420" y="250" width="80" height="' + (GROUND - 250) + '" fill="#b9b3c4" stroke="' + k + '" stroke-width="6"/>' +
    '<rect x="404" y="236" width="112" height="34" rx="8" fill="#9a94a6" stroke="' + k + '" stroke-width="6"/>' +
    '<rect x="404" y="' + (GROUND - 40) + '" width="112" height="40" rx="8" fill="#9a94a6" stroke="' + k + '" stroke-width="6"/>' +
    '<path d="M440 420 H480 M440 520 H480 M440 760 H480 M440 880 H480" stroke="' + k + '" stroke-width="5" opacity=".5"/>';
  /* 地面 + 木板缝 */
  s += '<rect x="' + BX0 + '" y="' + GROUND + '" width="' + BW + '" height="' + (BY0 + BH - GROUND) + '" fill="#ecc58f"/>';
  s += '<rect x="' + BX0 + '" y="' + GROUND + '" width="' + BW + '" height="14" fill="#d9a86c"/>';
  for (let y = GROUND + 90; y < BY0 + BH; y += 110) s += '<rect x="' + BX0 + '" y="' + y + '" width="' + BW + '" height="5" fill="#dcae74" opacity=".75"/>';
  for (let x = BX0; x < BX0 + BW; x += 210) s += '<rect x="' + x + '" y="' + GROUND + '" width="5" height="400" fill="#dcae74" opacity=".55"/>';
  /* 桌子：桌面 + 桌腿 + 桌裙 */
  const table = (x0, x1, top) => '<rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="26" rx="6" fill="' + WOOD + '" stroke="' + k + '" stroke-width="5"/>' +
    '<rect x="' + (x0 + 18) + '" y="' + (top + 26) + '" width="' + (x1 - x0 - 36) + '" height="34" fill="' + WOOD_D + '" stroke="' + k + '" stroke-width="5"/>' +
    '<rect x="' + (x0 + 26) + '" y="' + (top + 60) + '" width="30" height="' + (GROUND - top - 60) + '" fill="' + WOOD_D + '" stroke="' + k + '" stroke-width="5"/>' +
    '<rect x="' + (x1 - 56) + '" y="' + (top + 60) + '" width="30" height="' + (GROUND - top - 60) + '" fill="' + WOOD_D + '" stroke="' + k + '" stroke-width="5"/>';
  s += table(180, 820, 1060) + table(950, 1750, 1060);
  /* 墙上搁板（订单木牌站在上面） */
  s += '<rect x="1060" y="520" width="340" height="22" rx="5" fill="' + WOOD + '" stroke="' + k + '" stroke-width="5"/>' +
    '<path d="M1090 542 v40 l30 -40 Z M1370 542 v40 l-30 -40 Z" fill="' + WOOD_D + '" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>';
  /* 盘子架（多出来的空盘推回这里）：两根立柱 + 一层搁板，搁板上已经叠着两只空盘 */
  s += '<rect x="1600" y="940" width="130" height="18" rx="5" fill="' + WOOD + '" stroke="' + k + '" stroke-width="5"/>' +
    '<rect x="1600" y="940" width="16" height="120" fill="' + WOOD_D + '" stroke="' + k + '" stroke-width="5"/>' +
    '<rect x="1714" y="940" width="16" height="120" fill="' + WOOD_D + '" stroke="' + k + '" stroke-width="5"/>' +
    '<ellipse cx="1665" cy="932" rx="50" ry="13" fill="' + PAPER + '" stroke="' + k + '" stroke-width="4"/>' +
    '<ellipse cx="1665" cy="922" rx="50" ry="13" fill="' + PAPER + '" stroke="' + k + '" stroke-width="4"/>';
  /* 货架（墙角的旧货架）：三层，隔板上放几本蓝封面小册子 */
  s += '<rect x="-560" y="520" width="360" height="730" rx="8" fill="#c9a377" stroke="' + k + '" stroke-width="6"/>' +
    '<rect x="-536" y="544" width="312" height="180" fill="#e8d7bd"/><rect x="-536" y="744" width="312" height="180" fill="#e8d7bd"/>' +
    '<rect x="-536" y="944" width="312" height="180" fill="#e8d7bd"/>';
  const book = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + c + '" stroke="' + k + '" stroke-width="4"/>' +
    '<rect x="' + (x + 8) + '" y="' + (y + 12) + '" width="' + (w - 16) + '" height="18" rx="4" fill="#dbe8fb" stroke="' + k + '" stroke-width="3"/>';
  s += book(-520, 590, 62, 134, C.blue) + book(-452, 604, 56, 120, '#8fb4ea') + book(-330, 584, 66, 140, C.blue) + book(-258, 600, 58, 124, '#8fb4ea');
  s += book(-520, 790, 66, 134, '#8fb4ea') + book(-330, 784, 62, 140, C.blue) + book(-262, 800, 60, 124, C.blue);
  s += book(-452, 980, 64, 144, C.blue) + book(-262, 990, 62, 134, '#8fb4ea');
  /* 地面道具：木箱、纸箱、卡片堆（填满字幕下方） */
  const crate = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#d6b896" stroke="' + k + '" stroke-width="5"/>' +
    '<path d="M' + x + ' ' + (y + h / 2) + ' h' + w + ' M' + (x + w / 2) + ' ' + y + ' v' + h + '" stroke="' + k + '" stroke-width="4" opacity=".45"/>';
  for (let i = 0; i < 12; i++) {
    const x = -700 + i * 250 + (i % 2 ? 40 : 0), y = 1420 + (i % 3) * 90, w = 130 + (i % 3) * 26, h = 110 + (i % 2) * 30;
    s += crate(x, y, w, h);
    if (i % 2) s += '<rect x="' + (x + 30) + '" y="' + (y - 44) + '" width="92" height="44" rx="6" fill="' + PAPER + '" stroke="' + k + '" stroke-width="4"/>' +
      '<path d="M' + (x + 44) + ' ' + (y - 22) + ' h64" stroke="' + PURPLE + '" stroke-width="6" stroke-linecap="round"/>';
  }
  return s + '</svg>';
}
const bgEl = mk('bgHost', '<div id="bg" style="position:absolute;left:' + BX0 + 'px;top:' + BY0 + 'px;width:' + BW + 'px;height:' + BH + 'px;background-size:' + BW + 'px ' + BH + 'px;background-repeat:no-repeat"></div>');
bgEl.style.backgroundImage = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(bgSvg()) + '")';
