/* 02-phone — 镜 1–2：木桌上的手机（CSS 3D）。镜 3 开头手机缩向城堡门口并淡出，接「手机变成小城堡」。 */
const PH_OUT = S(3).start + 0.36;                 // 手机层退场结束时刻
const T_SIDE = W(2, '手机') - 0.15;               // 镜 2：开始绕到侧面和底部
const T_DIM = W(2, '一块') - 0.12;                // 镜 2：背景压灰
const DOOR_X = 540, DOOR_Y = 1140;                // 城堡门口（镜头 s=1 时与屏幕坐标一致）
const PH_CY = 820;                               // 手机中心高度（留出字幕带）
function phonePose(t) {
  const push = eio(t / S(1).end);                 // 镜 1：镜头已在缓推
  const side = eio((t - T_SIDE) / 0.95);
  const morph = eio((t - S(3).start) / 0.34);
  return {
    rx: lerp(8, 60, side), ry: lerp(-14, -60, side),
    sc: lerp(lerp(1.25, 1.33, push), 1.55, side) * (1 - 0.6 * morph),
    x: DOOR_X, y: lerp(PH_CY, DOOR_Y, morph),
    op: 1 - morph,
    dim: 0.5 * eio((t - T_DIM) / 0.5),
    scr: 1 - eio((t - T_SIDE - 0.12) / 0.4),      // 转到侧面时屏幕内容淡出（只剩按键和充电口）
  };
}
function renderPhone(t) {
  const on = t < PH_OUT;
  $('phoneScene').style.visibility = on ? '' : 'hidden';
  $('world').style.visibility = t < S(3).start ? 'hidden' : '';
  if (!on) return;
  const p = phonePose(t);
  $('phone').style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotateX(' + p.rx.toFixed(2) + 'deg) rotateY(' + p.ry.toFixed(2) + 'deg) scale(' + p.sc.toFixed(4) + ')';
  $('phone').style.opacity = p.op.toFixed(3);
  $('table').style.opacity = p.op.toFixed(3);
  $('phoneDim').style.opacity = (p.dim * p.op).toFixed(3);
  $('pScr').style.opacity = p.scr.toFixed(3);
  $('phone').classList.toggle('edge', p.rx > 25);     // 侧面按键、底部充电口只在转过去之后才出现
  const sh = $('pshadow');
  sh.style.opacity = (1 - 0.35 * p.dim).toFixed(3);
}
