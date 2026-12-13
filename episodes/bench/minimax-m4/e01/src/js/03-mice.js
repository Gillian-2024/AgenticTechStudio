/* ============ 03-mice：比特和同伴（全部用 S01Kit 的 bit：背门牌信封） ============ */
const FUR = ['#d6b896', '#b4c3d6', '#dcbccb', '#c3cfa9', '#d6c79c', '#c7bfd6'];
function mkMouse(id, sc, body) {
  const wrap = document.createElement('div'); wrap.className = 'mm';
  wrap.innerHTML = K.bit.svg(id, { scale: sc, body: body || '#c7bfd6' });
  const sv = wrap.querySelector('svg');
  // 收紧外框：老鼠只占 x -112..96、y -212..18（举牌区不用、尾巴靠 overflow 画出去），
  // 外框小一点才不会在画面边缘被算成出画；left/top 补回原点偏移，保证两脚中间仍在 (x,y)
  sv.setAttribute('viewBox', '-112 -212 208 230'); sv.setAttribute('width', 208 * sc); sv.setAttribute('height', 230 * sc);
  sv.style.left = 48 * sc + 'px'; sv.style.top = 228 * sc + 'px';
  const sh = document.createElement('div'); sh.className = 'msh';
  sh.style.width = 150 * sc + 'px'; sh.style.marginLeft = -75 * sc + 'px'; sh.style.height = 22 * sc + 'px'; sh.style.top = -11 * sc + 'px';
  wrap.insertBefore(sh, wrap.firstChild); world.appendChild(wrap);
  return { wrap, el: sv, sc };
}
/* 站在门口时排到门的后面还是前面：默认按 y 排序；经过门洞时压到门的上层，读作「穿过门」 */
function zFor(x, y, bias) {
  for (const v of VIL) if (Math.abs(x - v.gx) < 95 && y < v.gy + 45 && y > v.gy - 250) return zOf(v.y - v.ry + 20) + 12 + (bias || 0);
  return zOf(y + 1) + (bias || 0);
}
function poseMouse(m, p, x, y, vis, zy) {
  if (!vis) { m.wrap.style.display = 'none'; return; }
  m.wrap.style.display = ''; m.wrap.style.top = y.toFixed(1) + 'px'; m.wrap.style.left = '0px';
  m.wrap.style.zIndex = zy == null ? zFor(x, y) : zy;
  K.bit.pose(m.el, Object.assign({ tag: ' ' }, p, { x }));
  m.wrap.firstChild.style.left = x.toFixed(1) + 'px';
  // 眨眼压扁 / 翻盖压扁到接近 0 时直接隐藏，避免细线残影（frame_audit 的 SLIVER）
  m.el.querySelectorAll('[data-part="eyes"]').forEach((e) => {
    const mm = /scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform') || '');
    e.style.display = mm && +mm[1] < 0.5 ? 'none' : '';
  });
  m.el.querySelectorAll('[data-part="flapUp"],[data-part="flapDown"]').forEach((e) => {
    const mm = /scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform') || '');
    if (mm && +mm[1] < 0.1) e.style.display = 'none';
  });
}
/* 待机：呼吸 + 眨眼 + 轻微看向（每只 seed 不同，永不同步） */
function idlePose(t, seed) {
  const i = K.idle(t, seed);
  return { squash: 0.03 * i.breath, blink: i.blink, eyes: 'open', mouth: 'smile', headTurn: i.look };
}
/* 走路：小跳 + 前倾 + 看向前进方向 */
function walkPose(u, dir, amp) {
  const k = bump(u) * (amp == null ? 1 : amp);
  return { y: -26 * Math.abs(Math.sin(u * Math.PI * 5)) * k, lean: 9 * dir * k, headTurn: dir, squash: -0.1 * k };
}
/* 折线路径：按弧长取点 */
function poly(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = L[L.length - 1];
  return {
    pts, len,
    at(d) {
      d = clamp(d, 0, len);
      for (let i = 1; i < pts.length; i++) if (d <= L[i]) {
        const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
        return { x: lerp(pts[i - 1][0], pts[i][0], k), y: lerp(pts[i - 1][1], pts[i][1], k), dir: Math.sign(pts[i][0] - pts[i - 1][0]) || 1, k };
      }
      const l = pts[pts.length - 1]; return { x: l[0], y: l[1], dir: 1, k: 1 };
    },
  };
}
/* 关键帧路径：[[t,x,y],...]，段内 inOut 缓动，静止段不跳 */
function kfPath(K) {
  return function (t) {
    if (t <= K[0][0]) return { x: K[0][1], y: K[0][2], v: 0, dir: 1, u: 0 };
    for (let i = 0; i < K.length - 1; i++) {
      const a = K[i], b = K[i + 1];
      if (t < b[0]) {
        const u = (t - a[0]) / (b[0] - a[0]), moving = Math.hypot(b[1] - a[1], b[2] - a[2]) > 1;
        return { x: lerp(a[1], b[1], eio(u)), y: lerp(a[2], b[2], eio(u)), v: moving ? bump(u) : 0, dir: Math.sign(b[1] - a[1]) || 1, u };
      }
    }
    const l = K[K.length - 1]; return { x: l[1], y: l[2], v: 0, dir: 1, u: 1 };
  };
}
/* 耳朵一抖（rig 没有耳朵通道，单独给耳朵组一个旋转） */
function earTwitch(m, deg) {
  const e = m.el.querySelector('[data-part="ears"]'); if (e) e.setAttribute('transform', 'rotate(' + f2(deg) + ' 0 -40)');
}

const bit = mkMouse('bit', 0.72);
const locals = [0, 1].map((i) => mkMouse('lm' + i, 0.72, FUR[i]));
const teamA = [0, 1].map((i) => mkMouse('ta' + i, 0.72, FUR[i + 3]));   // 家村出去的队伍（比特带头）
const teamB = [0, 1].map((i) => mkMouse('tb' + i, 0.72, FUR[i + 1]));   // 公司出去的队伍
const teamC = [0, 1].map((i) => mkMouse('tc' + i, 0.72, FUR[i + 2]));   // 学校出去的队伍
const train = [0, 1, 2].map((i) => mkMouse('tr' + i, 0.72, FUR[(i + 4) % 6]));  // 镜 20 的信使队
const relay = [0, 1, 2].map((i) => mkMouse('rl' + i, 0.72, FUR[(i + 5) % 6]));  // 镜 18 门与门之间递老鼠
