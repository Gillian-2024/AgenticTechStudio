/* 02-bg — 作坊背景：后墙货架、地面木纹、地面道具、缓慢漂浮的灰尘。全部确定性。 */
const DECO = [];                                           // {el, x0, x1}：镜头横移时按可见范围隐藏
const reg = (el, x0, x1) => { DECO.push({ el, x0, x1 }); return el; };
/* 后墙两层货架（装饰，不带蓝名签：蓝签只留给变量盒子） */
const SHELF = [[80, 230, 920], [80, 400, 920]];
SHELF.forEach((s, i) => {
  /* 架板不设 z-index：#over 里的手机和手要压在后墙货架之上，架板一旦带上 z-index 就会画到它们前面 */
  reg(mk('shelfs', '<div class="shelf" style="left:' + s[0] + 'px;top:' + s[1] + 'px;width:' + s[2] + 'px"><i style="left:60px"></i><i style="right:60px"></i></div>'), s[0], s[0] + s[2]);
  const items = i === 0
    ? [[150, 96, 'crate'], [330, 84, 'jar'], [700, 110, 'sack'], [860, 92, 'crate']]
    : [[210, 78, 'jar'], [430, 98, 'crate'], [770, 80, 'jar']];
  const BASE = { crate: 110, sack: 130, jar: 104 };
  items.forEach((d) => { const p = reg(mk('shelfs', '<div class="' + d[2] + '"></div>'), d[0], d[0] + d[1]); p.style.left = d[0] + 'px'; p.style.top = (s[1] - BASE[d[2]]) + 'px'; p.style.transformOrigin = '0 100%'; p.style.transform = 'scale(' + (d[1] / BASE[d[2]]).toFixed(3) + ')'; });
});
/* 地面木纹 */
for (let i = 0; i < 16; i++) { const x = -1200 + i * 260 + (i % 3) * 60, g = reg(mk('glines', '<div class="gline"></div>'), x, x + 400); g.style.left = x + 'px'; g.style.top = (1300 + (i % 5) * 92) + 'px'; g.style.width = (180 + (i % 4) * 70) + 'px'; }
/* 地面道具：字幕下方不留空地板 */
const PROPS = [[-90, 1320, 'crate', 1.25], [130, 1400, 'sack', 1.15], [330, 1330, 'jar', 1.3], [560, 1410, 'crate', 1.1], [760, 1330, 'sack', 1.2], [940, 1400, 'jar', 1.25], [1120, 1330, 'crate', 1.2], [-330, 1400, 'jar', 1.2]];
PROPS.forEach((p) => { const el = reg(mk('props', '<div class="' + p[2] + '"></div>'), p[0], p[0] + 190); el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'; el.style.transform = 'scale(' + p[3] + ')'; el.style.transformOrigin = '0 0'; });
/* 灰尘：8 颗，各自的相位与速度，互不同步 */
const MOTES = [];
for (let i = 0; i < 8; i++) MOTES.push({ el: reg(mk('motes', '<div class="mote"></div>'), 0, 1080), x: 80 + hash(i + 1) * 920, y: 300 + hash(i + 9) * 800, sp: 0.22 + hash(i + 17) * 0.3, ph: hash(i + 23) * 6.28, r: 26 + hash(i + 31) * 34 });
function renderBg(t, c) {
  const v = viewX(c);
  DECO.forEach((d) => { d.el.style.visibility = d.x0 >= v[0] && d.x1 <= v[1] ? '' : 'hidden'; });
  MOTES.forEach((m, i) => {
    const x = m.x + m.r * Math.sin(t * m.sp + m.ph), y = m.y + m.r * 0.6 * Math.cos(t * m.sp * 0.8 + m.ph * 1.7);
    const a = 0.28 + 0.22 * Math.sin(t * m.sp * 1.7 + m.ph * 2.3);
    m.el.style.visibility = x - 12 >= v[0] && x + 12 <= v[1] ? '' : 'hidden';
    m.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (0.7 + 0.5 * hash(i + 41)).toFixed(2) + ')';
    m.el.style.opacity = a.toFixed(3);
  });
}
