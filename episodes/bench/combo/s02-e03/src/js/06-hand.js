/* 06-hand — 写卡的人：全季只露出一只手，握着笔。笔尖是原点，方便对准正在写的字。 */
$('hand').innerHTML = '<svg width="360" height="560" viewBox="-120 -500 360 560" style="overflow:visible;position:absolute;left:-120px;top:-500px">' +
  '<g transform="rotate(18)">' +
  '<rect x="34" y="-520" width="104" height="240" rx="22" fill="#8f86a8" stroke="' + INK + '" stroke-width="6"/>' +
  '<rect x="34" y="-300" width="104" height="36" rx="10" fill="#fdf3e1" stroke="' + INK + '" stroke-width="5"/>' +
  '<ellipse cx="42" cy="-218" rx="70" ry="56" fill="#f6d2b8" stroke="' + INK + '" stroke-width="6"/>' +
  '<rect x="-22" y="-150" width="26" height="150" rx="12" fill="' + PURPLE + '" stroke="' + INK + '" stroke-width="5"/>' +
  '<path d="M-22 0 L9 0 L-6 26 Z" fill="' + INK + '"/>' +
  '<rect x="-34" y="-214" width="76" height="34" rx="17" fill="#f6d2b8" stroke="' + INK + '" stroke-width="5"/>' +
  '<rect x="-30" y="-176" width="66" height="30" rx="15" fill="#f6d2b8" stroke="' + INK + '" stroke-width="5"/>' +
  '</g></svg>';
const HAND = $('hand');
/* o: {on, x, y, rot, wob}  rot 为笔的整体倾角，wob 是写字时的轻微抖动幅度 */
function renderHand(t, o) {
  vis(HAND, !!o.on);
  if (!o.on) return;
  const wob = o.wob || 0;
  HAND.style.transform = 'translate(' + (o.x + wob * Math.sin(t * 26)).toFixed(1) + 'px,' + (o.y + wob * 0.6 * Math.cos(t * 19)).toFixed(1) + 'px) rotate(' + (o.rot || 0).toFixed(2) + 'deg) scale(' + (o.scale || 0.85).toFixed(3) + ')';
  HAND.style.opacity = (o.alpha == null ? 1 : o.alpha).toFixed(3);
}
