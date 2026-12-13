/* Shared constants, easing and DOM helpers. Every later file is a fragment of this IIFE. */
(function () {
'use strict';
const TL = TIMELINE, TOTAL = TL.total, S = (n) => TL.shots[n - 1];
const BT = VoiceBeats(TL), W = (shot, phrase, nth) => BT.at(shot, phrase, nth || 0);
const K = S01Kit, C = K.C, R = MouseRig;
const E = K.ease, clamp = E.clamp, c01 = E.c01, lerp = E.lerp, eio = E.eio, eo = E.eo, bump = E.bump;
const $ = (id) => document.getElementById(id);
const hash = K.hash;

/* palette: sea + land. Yellow / red / green / blue / grey keep the season's meanings. */
const P = {
  sea: '#c3dbe0', sea2: '#b2d0d7', sea3: '#9fc3cc', foam: '#eef8f8',
  grass: '#a9d19b', grass2: '#8fc486', sand: '#ecc58f', rock: '#c9a877',
  wood: '#d6b896', wood2: '#c98a5a', net: '#8ea4c6', netLine: '#e6eefa',
  yellow: C.yellow, red: C.red, gray: C.gray, ink: C.ink, paper: C.paper,
};

/* screen anchor: world point (cx,cy) maps to (AX,AY); main action lives in y 400-1300. */
const AX = 540, AY = 900;
const SAFE = { x0: 60, x1: 890, y0: 200, y1: 1460 };

/* windowed envelope: 1 inside [a,b], eased in/out over r seconds at both ends. */
const win = (t, a, b, r) => eio((t - a) / r) * (1 - eio((t - b + r) / r));
/* progress of t through [a,b], clamped. */
const prog = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : c01((t - a) / (b - a)));
/* ease-out with overshoot, for pop-ins. */
const eback = (x) => { x = c01(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

const stage = $('stage');
function fit() {
  const s = Math.min(innerWidth / 1080, innerHeight / 1920);
  stage.style.transform = 'scale(' + s + ')';
  stage.style.left = ((innerWidth - 1080 * s) / 2) + 'px';
  stage.style.top = ((innerHeight - 1920 * s) / 2) + 'px';
}
addEventListener('resize', fit); fit();

function mk(tag, cls, parent, html) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  if (html != null) d.innerHTML = html;
  if (parent) parent.appendChild(d);
  return d;
}

/* world-space svg whose origin sits at its own (0,0); box = [minX,minY,w,h] in local units. */
let uid = 0;
function wsvg(parent, box, inner, scale) {
  const s = scale || 1, [x0, y0, w, h] = box, id = 'w' + (uid++);
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('id', id);
  el.setAttribute('class', 'w');
  el.setAttribute('width', w * s); el.setAttribute('height', h * s);
  el.setAttribute('viewBox', box.join(' '));
  el.style.left = (x0 * s) + 'px'; el.style.top = (y0 * s) + 'px';
  el.style.transformOrigin = (-x0 * s) + 'px ' + (-y0 * s) + 'px';
  el.innerHTML = inner;
  parent.appendChild(el);
  return el;
}
const NS = 'http://www.w3.org/2000/svg';
function nsvg(tag, attrs, parent) {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
/* place a world element; hides it when the scale or opacity collapses (no slivers, no NaN). */
function put(el, x, y, s, rot, op) {
  s = (typeof s === 'number' && isFinite(s)) ? s : 1;
  op = (typeof op === 'number' && isFinite(op)) ? op : 1;
  if (Math.abs(s) < 0.02 || op < 0.01) { el.style.display = 'none'; return false; }
  el.style.display = '';
  el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' +
    (rot ? ' rotate(' + rot.toFixed(2) + 'deg)' : '') + ' scale(' + s.toFixed(3) + ')';
  el.style.opacity = op < 1 ? op.toFixed(3) : '';
  return true;
}
/* blink, capped and skipped when the eye is small on screen, so it never squashes into a sliver */
function blinkPose(b, scale, camS) {
  if (!(b > 0) || 5.2 * scale * camS * 0.4 < 2.7) return { blink: 0 };
  return { blink: Math.min(b, 0.6) };
}
/* deterministic pseudo-random in [0,1) from an integer seed. */
const rnd = (n) => hash(n * 7.13 + 3.7);
