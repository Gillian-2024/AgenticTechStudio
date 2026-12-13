/* 07-phone — 手机登录框：手指点「登录」，红字「密码错误」弹出。镜 1 特写，镜 20 缩到左半屏。 */
const PH = { phone: $('phone'), err: $('phone').querySelector('.err'), btn: $('phone').querySelector('.btn'), finger: $('finger'),
  pwd: $('phone').querySelectorAll('.fld')[1] };
const PH_ERR = PH.err;
/* 密码框里的光标：一直在闪，报错后边框跟着泛红 */
const CARET = document.createElement('i');
CARET.style.cssText = 'position:absolute;left:168px;top:15px;width:5px;height:38px;border-radius:2px;background:' + INK;
PH.pwd.appendChild(CARET);
function renderPhone(t, o) {
  vis($('phoneScene'), !!o.on);
  if (!o.on) return;
  $('phoneScene').style.opacity = (o.alpha == null ? 1 : o.alpha).toFixed(3);   // 镜 21 开头退场时淡出
  const s = o.scale || 1, x = o.cx - 220 * s, y = o.cy - 410 * s + (o.float || 0) * Math.sin(t * 1.9);
  PH.phone.style.transformOrigin = '0 0';
  PH.phone.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
  /* 错误红字：弹出（eback）+ 落定后轻晃一下，之后保持极轻的呼吸 */
  const e = c01(o.errU || 0), breathe = e >= 1 ? 1 + 0.025 * Math.sin(t * 4.2) : 1;
  PH_ERR.style.opacity = (e > 0 ? Math.min(1, e * 4) : 0).toFixed(3);
  PH_ERR.style.transform = 'scale(' + (e > 0 ? eback(e) * breathe : 0.02).toFixed(3) + ') translateX(' + (o.shake ? 10 * Math.sin(o.shake * Math.PI * 6) * (1 - o.shake) : 0).toFixed(1) + 'px)';
  CARET.style.opacity = Math.sin(t * 6.0) > -0.15 ? '1' : '0';
  const red = e * (0.55 + 0.45 * Math.sin(t * 5.2));
  PH.pwd.style.borderColor = e > 0 ? 'rgb(' + Math.round(lerp(228, 214, red)) + ',' + Math.round(lerp(217, 69, red)) + ',' + Math.round(lerp(198, 61, red)) + ')' : '#e4d9c6';
  /* 手指：从右下滑入 → 按下（挤压）→ 抬起退场 */
  const bx = x + (20 + 32 + 160) * s, by = y + (20 + 400 + 46) * s;
  const a = c01(o.approachU || 0), r = c01(o.retreatU || 0);
  const fx = lerp(bx + 300, bx, eo(a)) + 320 * ei(r), fy = lerp(by + 520, by, eo(a)) + 620 * ei(r);
  const press = o.press || 0;
  PH.finger.style.transform = 'translate(' + (fx - 55).toFixed(1) + 'px,' + (fy - 22 + 14 * press).toFixed(1) + 'px) rotate(' + (-18 + 6 * press).toFixed(2) + 'deg) scale(' + (1 - 0.08 * press).toFixed(3) + ')';
  PH.finger.style.opacity = (o.fingerOn === false ? 0 : 1).toFixed(2);
  PH.btn.style.transform = 'scale(' + (1 - 0.06 * press).toFixed(3) + ')';
  PH.btn.style.background = press > 0.3 ? '#2f7a48' : GREEN;
}
