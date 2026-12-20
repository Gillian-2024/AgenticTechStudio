/* Bit, deterministic character performance.
 * Public interface: window.act({x,y,scale,t,pose,u,talk,face,opacity,target}).
 * The official rig is scoped here to preserve surrounding scene globals. */
(function(){
'use strict';
const BIT_X=0,GROUND=0,BIT_SC=1,C={ink:'#373150'};
const f1=x=>x.toFixed(1), f2=x=>x.toFixed(2), num=(x,z)=>Number.isFinite(x)?x:z;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),c01=x=>clamp(x,0,1);
/* BitRig — 比特（S02 版）：沿用 S01 小老鼠的头身比例和配色，摘掉信封、系上围裙，长出两条能干活的手臂。
 * 纯姿态求值：pose(el, p) 只依赖 p，不读时间、不存状态；同一 p 两次调用像素相同。
 * 坐标：原点在两脚之间的落地点；本地单位 = world px / scale，y 负向上。
 * pose 键：x,y(脚的世界坐标) jy(离地高度，负=跳起) sq(挤压) lean tilt turn eyes blink mouth puff ear tail
 *          hL/hR(两只手的世界坐标 [wx,wy]，null=垂在身侧) op(整体透明度) */
function BitRigSvg(id, o) {
  o = Object.assign({ scale: 1.9, body: '#c7bfd6', ear: '#f5b3c3', belly: '#fff4e4', feet: '#e9a5b8', tail: '#e69aae',
    apron: '#d69a5c', apronDark: '#b0773d', ink: C.ink }, o || {});
  const k = o.ink, c = o.body;
  return '<svg id="' + id + '" class="bit-rig" width="1" height="1" style="overflow:visible;position:absolute;left:0;top:0;transform-origin:0 0" data-scale="' + o.scale + '">' +
    '<g data-part="body">' +
    '<g data-part="tail"><path d="M-52 -36 C-110 -26 -120 -96 -152 -84" stroke="' + o.tail + '" stroke-width="9" fill="none" stroke-linecap="round"/></g>' +
    '<ellipse cx="-28" cy="-6" rx="20" ry="9" fill="' + o.feet + '" stroke="' + k + '" stroke-width="4"/>' +
    '<ellipse cx="28" cy="-6" rx="20" ry="9" fill="' + o.feet + '" stroke="' + k + '" stroke-width="4"/>' +
    '<g data-part="chest"><ellipse cx="0" cy="-62" rx="66" ry="56" fill="' + c + '" stroke="' + k + '" stroke-width="5"/>' +
    '<ellipse cx="0" cy="-52" rx="40" ry="32" fill="' + o.belly + '" opacity=".65"/></g>' +
    '<g data-part="apron">' +
    '<path d="M-32 -118 L32 -118 L54 -36 Q56 -20 40 -20 L-40 -20 Q-56 -20 -54 -36 Z" fill="' + o.apron + '" stroke="' + k + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M-28 -118 L-20 -136 M28 -118 L20 -136" stroke="' + o.apronDark + '" stroke-width="8" stroke-linecap="round"/>' +
    '<rect x="-26" y="-72" width="52" height="34" rx="9" fill="' + o.apronDark + '" stroke="' + k + '" stroke-width="4"/>' +
    '<path d="M-48 -46 h96" stroke="' + k + '" stroke-width="3" opacity=".35"/></g>' +
    '<g data-part="head">' +
    '<g data-part="earL"><circle cx="-46" cy="-40" r="30" fill="' + c + '" stroke="' + k + '" stroke-width="5"/><circle cx="-46" cy="-40" r="15" fill="' + o.ear + '"/></g>' +
    '<g data-part="earR"><circle cx="46" cy="-40" r="30" fill="' + c + '" stroke="' + k + '" stroke-width="5"/><circle cx="46" cy="-40" r="15" fill="' + o.ear + '"/></g>' +
    '<ellipse cx="0" cy="0" rx="56" ry="47" fill="' + c + '" stroke="' + k + '" stroke-width="5"/>' +
    '<g data-part="face">' +
    '<g data-part="eyes">' +
    '<g data-eye="open"><circle cx="-20" cy="-6" r="8" fill="' + k + '"/><circle cx="20" cy="-6" r="8" fill="' + k + '"/><circle cx="-17" cy="-9" r="2.6" fill="#fffaf0"/><circle cx="23" cy="-9" r="2.6" fill="#fffaf0"/></g>' +
    '<g data-eye="wide"><circle cx="-20" cy="-7" r="11" fill="#fffaf0" stroke="' + k + '" stroke-width="3"/><circle cx="20" cy="-7" r="11" fill="#fffaf0" stroke="' + k + '" stroke-width="3"/><circle cx="-20" cy="-7" r="5" fill="' + k + '"/><circle cx="20" cy="-7" r="5" fill="' + k + '"/></g>' +
    '<g data-eye="happy"><path d="M-30 -4 q10 -12 20 0 M10 -4 q10 -12 20 0" stroke="' + k + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
    '<g data-eye="closed"><path d="M-29 -5 h18 M11 -5 h18" stroke="' + k + '" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
    '</g>' +
    '<circle cx="-34" cy="14" r="9" fill="#f08aa6" opacity=".45"/><circle cx="34" cy="14" r="9" fill="#f08aa6" opacity=".45"/>' +
    '<circle cx="0" cy="12" r="8" fill="#e5708f"/>' +
    '<g data-part="mouth">' +
    '<path data-mouth="smile" d="M-9 24 q9 8 18 0" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '<ellipse data-mouth="o" cx="0" cy="27" rx="6" ry="7" fill="' + k + '"/>' +
    '<path data-mouth="flat" d="M-8 26 h16" stroke="' + k + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M-24 14 l-34 -5 M-24 20 l-34 6 M24 14 l34 -5 M24 20 l34 6" stroke="' + k + '" stroke-width="3" stroke-linecap="round"/>' +
    '</g></g></g>' +
    '<g data-part="arms">' +
    '<path data-part="armL" fill="none" stroke="' + k + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path data-part="armLf" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle data-part="handL" r="12" fill="' + c + '" stroke="' + k + '" stroke-width="4"/>' +
    '<path data-part="armR" fill="none" stroke="' + k + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path data-part="armRf" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle data-part="handR" r="12" fill="' + c + '" stroke="' + k + '" stroke-width="4"/>' +
    '</g></svg>';
}

function BitRigParts(el) {
  if (el.__bp) return el.__bp;
  const q = (n) => el.querySelector('[data-part="' + n + '"]');
  const p = { body: q('body'), tail: q('tail'), chest: q('chest'), head: q('head'), face: q('face'), eyes: q('eyes'), mouth: q('mouth'),
    earL: q('earL'), earR: q('earR'), armL: q('armL'), armLf: q('armLf'), handL: q('handL'), armR: q('armR'), armRf: q('armRf'), handR: q('handR'),
    eye: {}, mouthV: {} };
  el.querySelectorAll('[data-eye]').forEach((g) => (p.eye[g.getAttribute('data-eye')] = g));
  el.querySelectorAll('[data-mouth]').forEach((g) => (p.mouthV[g.getAttribute('data-mouth')] = g));
  el.__bp = p; return p;
}

const BIT_DEF = { x: BIT_X, y: GROUND, jy: 0, sq: 0, lean: 0, tilt: 0, turn: 0, eyes: 'open', blink: 0, mouth: 'smile',
  puff: 0, ear: 0, tail: 0, hL: null, hR: null, op: 1 };
const SHOULDER = { L: [-34, -74], R: [34, -74] };
/* arm length in local units: the hanging arm (shoulder -> resting hand) is ARM_REST; it may stretch to ARM_MAX = 1.3x and no further */
const ARM_REST = 57.3, ARM_MAX = ARM_REST * 1.3;

function BitRigPose(el, pIn) {
  const p = Object.assign({}, BIT_DEF, pIn || {}), P = BitRigParts(el), s = Number(el.getAttribute('data-scale')) || 1;
  if (num(p.op, 1) < 0.01) { el.style.display = 'none'; return; }
  el.style.display = ''; el.style.opacity = num(p.op, 1) < 1 ? f2(p.op) : '';
  el.style.transform = 'translate(' + f1(p.x) + 'px,' + f1(p.y) + 'px) scale(' + s + ')';
  const sq = clamp(p.sq, -1, 1), sy = 1 - 0.3 * sq, sx = Math.pow(sy, -0.5), jy = p.jy / s;
  P.body.setAttribute('transform', 'translate(0,' + f1(jy) + ') rotate(' + f2(p.lean) + ') scale(' + f2(sx) + ',' + f2(sy) + ')');
  const puff = c01(p.puff), turn = clamp(p.turn, -1, 1);
  P.head.setAttribute('transform', 'translate(' + f1(turn * 7) + ',' + f1(-128 - puff * 10) + ') rotate(' + f2(p.tilt - puff * 6) + ')');
  P.face.setAttribute('transform', 'translate(' + f1(turn * 7) + ',0)');
  P.chest.setAttribute('transform', 'translate(0,-62) scale(' + f2(1 + 0.16 * puff) + ',' + f2(1 + 0.1 * puff) + ') translate(0,62)');
  const eyes = p.eyes in P.eye ? p.eyes : 'open';
  for (const k in P.eye) P.eye[k].setAttribute('opacity', k === eyes ? 1 : 0);
  const b = c01(p.blink), ey = eyes === 'closed' || eyes === 'happy' ? 1 : Math.max(0.22, 1 - b);
  P.eyes.setAttribute('transform', 'translate(0,-6) scale(1,' + f2(ey) + ') translate(0,6)');
  const mouth = p.mouth in P.mouthV ? p.mouth : 'smile';
  for (const k in P.mouthV) P.mouthV[k].setAttribute('opacity', k === mouth ? 1 : 0);
  const e = clamp(p.ear, -30, 30);
  P.earL.setAttribute('transform', 'rotate(' + f2(-e) + ' -46 -40)');
  P.earR.setAttribute('transform', 'rotate(' + f2(e) + ' 46 -40)');
  P.tail.setAttribute('transform', 'rotate(' + f2(clamp(p.tail, -50, 50)) + ' -52 -36)');
  // arms: shoulders follow the body transform, hands are given in world px.
  // Two segments joined at an elbow; the arm never stretches past ARM_MAX (fitReach moves the body first).
  const th = (p.lean * Math.PI) / 180, cs = Math.cos(th), sn = Math.sin(th);
  ['L', 'R'].forEach((side) => {
    const sh = SHOULDER[side], bx = sh[0] * sx, by = sh[1] * sy;
    const sxw = bx * cs - by * sn, syw = bx * sn + by * cs + jy;
    const h = p['h' + side], arm = P['arm' + side], armF = P['arm' + side + 'f'], hand = P['hand' + side];
    let hx = h ? (h[0] - p.x) / s : sh[0] * 1.7, hy = h ? (h[1] - p.y) / s : -22;
    let dx = hx - sxw, dy = hy - syw, L = Math.hypot(dx, dy) || 1;
    if (L > ARM_MAX) { hx = sxw + (dx / L) * ARM_MAX; hy = syw + (dy / L) * ARM_MAX; dx = hx - sxw; dy = hy - syw; L = ARM_MAX; }
    // elbow: droops below the shoulder-hand line, or points away from the body when the arm hangs straight
    let nx = -dy / L, ny = dx / L;
    if (ny < 0 || (Math.abs(ny) < 0.25 && nx * sh[0] < 0)) { nx = -nx; ny = -ny; }
    const bend = clamp(L * 0.17, 4, 13);
    const ex = (sxw + hx) / 2 + nx * bend, ey = (syw + hy) / 2 + ny * bend;
    const d = 'M' + f1(sxw) + ' ' + f1(syw) + ' L' + f1(ex) + ' ' + f1(ey) + ' L' + f1(hx) + ' ' + f1(hy);
    arm.setAttribute('d', d); armF.setAttribute('d', d);
    hand.setAttribute('cx', f1(hx)); hand.setAttribute('cy', f1(hy));
  });
}

const ns='http://www.w3.org/2000/svg',PI=Math.PI;
function group(parent,markup,before=null){
 const el=document.createElementNS(ns,'g');el.innerHTML=markup;parent.insertBefore(el,before);return el;
}
function init(host){
 // An independent 1x1 SVG, with an external origin at the midpoint of the feet.
 host.innerHTML=BitRigSvg((host.id||'bitLayer')+'-bit',{scale:1,apron:'#2aab93',apronDark:'#197a71'});
 const el=host.firstElementChild,p=BitRigParts(el);
 el.style.pointerEvents='none';
 const shadow=group(el,'<ellipse cx="0" cy="1" rx="70" ry="9" fill="#563039" opacity=".2"/>',p.body);
 const feet=Array.from(p.body.children).filter(n=>n.localName==='ellipse');
 const cord=group(el,'<path fill="none" stroke="#513949" stroke-width="3" stroke-linecap="round"/>',p.body);
 const handset=group(el,`
  <g stroke="#373150" stroke-width="4" stroke-linejoin="round">
   <path fill="#e34638" d="M-16 -43C14 -42 14 42 -16 43L-22 29Q-3 27 -11 -24L-23 -29Z"/>
   <path d="M2 -15 Q6 8 0 22" fill="none" stroke="#ff8372" stroke-width="3"/>
   <g id="earCap">
    <path fill="#ff5a48" d="M-9 -28Q-2 -42 -16 -50Q-20 -53 -31 -53L-32 -22L-17 -23Q-12 -24 -9 -28Z"/>
    <rect x="-39" y="-56" width="11" height="37" rx="5" fill="#ea4f42"/>
    <path d="M-24 -48Q-18 -48 -16 -44" stroke-linecap="round" stroke-width="3" fill="none" stroke="#ffb994"/>
   </g>
   <g transform="translate(-1 1) scale(1 -1)">
    <path fill="#ff5a48" d="M-9 -28Q-2 -42 -16 -50Q-20 -53 -31 -53L-32 -22L-17 -23Q-12 -24 -9 -28Z"/>
    <rect x="-39" y="-56" width="11" height="37" rx="5" fill="#ea4f42"/>
    <path d="M-24 -48Q-18 -48 -16 -44" stroke-linecap="round" stroke-width="3" fill="none" stroke="#ffb994"/>
   </g>
  </g>`);
 p.handR.parentNode.appendChild(p.handR);
 const grip=group(el,'<circle r="12" fill="#c7bfd6" stroke="#373150" stroke-width="4"/><path d="M-7 -1h5 M-6 4h4" stroke="#8d819e" stroke-width="1.8" stroke-linecap="round"/>');
 const thought=group(el,`<g stroke="#373150" stroke-width="3.4" stroke-linejoin="round">
 <path fill="#ffdd54" d="M-9 6C-10 -1 -18 -4 -18 -15A18 18 0 1 1 18 -15C18 -5 9 -2 9 6Z"/>
 <rect x="-9" y="5" width="18" height="9" rx="4" fill="#96e1db"/>
 <path d="M-8 -19L0 -9L8 -19 M0 -9V5" fill="none" stroke-width="2.5"/>
 <path d="M-11 -19Q-10 -25 -4 -26" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
 <path d="M-31 -13h6M31 -13h-6 M-19 -36l-5 -6M19 -36l5 -6 M0 -41v-7" stroke-linecap="round" fill="none"/></g>`);
 const startle=group(el,'<g fill="#ffb232" stroke="#373150" stroke-width="2.5" stroke-linejoin="round"><path d="M-15 5L-31 -8L-23 -15Z M-6 -6L-10 -32L2 -31Z M4 -4L13 -24L20 -17Z"/></g>');
 const brow=group(p.face,'<path d="M-29 -21 Q-21 -26 -14 -22 M13 -24 Q21 -30 28 -25" stroke-linecap="round" stroke-width="2.6" stroke="#373150" fill="none"/>');
 const dots=group(p.face,'<ellipse fill="#373150" cy="27" rx="8" ry="6"/><ellipse fill="#f58a91" cy="30" rx="4.6" ry="2"/>');
 const marks=group(p.body,'<path d="M-20 -157L-26 -162" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".4"/>');
 return host.__bitAct={el,p,shadow,feet,cord,handset,grip,thought,startle,brow,dots,marks};
}
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=(a,b,u)=>{const v=c01((u-a)/(b-a));return v*v*(3-2*v)};
const show=(el,yes)=>{el.style.display=yes?'':'none'};
const tr=(el,x,y,a=0,s=1)=>el.setAttribute('transform','translate('+f2(x)+' '+f2(y)+') rotate('+f2(a)+') scale('+f2(s)+')');
function gesture(pose,u,t,talk,target){
 const w=Math.sin(3.5*t),q=Math.cos(4.9*t),wave=Math.sin(PI*u);
 const p={x:0,y:0,sq:.018*Math.sin(3.4*t),lean:.95*Math.sin(2.5*t),tilt:1.6*w,turn:.58,
     tail:6*Math.sin(2.8*t-1),ear:2*w,eyes:'open',mouth:'smile',jy:0,blink:0,puff:0,
     hL:[-55+2*q,-30+3*w],hR:[56+2*q,-28+3*w]};
 let angle=null,flame=0,spark=0,stride=0,sight=0;
 switch(pose){
 case 'lift': case 'phone': case 'hesitate': case 'lower':{
  const raising=pose==='lift',down=pose==='lower',hes=pose==='hesitate';
  const v=raising?u:down?1-u:1;
  const reach=ease(.12,.88,v),wind=Math.sin(PI*ease(0,.24,v)),travel=Math.sin(PI*reach),brake=Math.sin(PI*ease(.72,1,v));
  p.hR=[lerp(85,77,reach)+16*travel+2*wind,lerp(-42,-123,reach)-8*travel+4*wind-3*brake+1.2*w];
  angle=lerp(82,-7,reach)+4*brake+2*w;
  p.lean+=lerp(6,-2,reach)+2*wind;
  p.tilt+=lerp(11,3,reach)+3*brake;
  p.turn=lerp(.75,.23,reach);
  p.hL=[-49-8*travel,-41-18*travel+2*q];
  p.sq+=.11*wind-.045*travel;
  p.ear+=8*travel;p.tail-=12*travel;
  if(hes){
   const caught=ease(.02,.13,u),toward=ease(.17,.42,u);
   p.lean-=4*caught-3*toward;
   p.tilt-=12*toward;p.turn+=.7*toward;
   p.eyes=caught>.45?'wide':'open'; p.mouth='flat';
   p.hR[0]+=6*toward; p.hR[1]+=12*toward; angle+=9*toward;
   p.hL=[-49+29*toward,-41-39*toward+2*q];
   spark=Math.sin(PI*ease(0,.53,u));sight=1;
  }else if(down){
   p.eyes=u<.58?'happy':'open';p.tilt+=2*wave;p.turn+=.16*wave;
  }else if(raising){
   p.mouth='flat';p.eyes=u<.65?'wide':'open';
  }
  break;
 }
 case 'idea':{
   const a=ease(.09,.33,u),sw=Math.sin(PI*ease(.12,.38,u));
   p.lean-=5*a;p.eyes='wide';p.tilt-=9*a;p.turn=.82;
   p.sq+=.24*Math.sin(PI*ease(0,.13,u))-.18*sw;
   p.hR=[52+30*a,-37-77*a-7*sw];p.hL=[-54-7*a,-34-16*a];
   flame=a+.17*sw;
   break;
 }
 case 'point':case 'count':{
   const point=pose==='point',a=point?ease(.04,.39,u):ease(0,.13,u);
   const r=target||[point?103:85,point?-121:-86];
   const pulse=point?Math.sin(PI*ease(.12,.52,u)):Math.sin((u*8-.25)*PI*2);
   p.tilt+=clamp((r[1]+90)*.33,-13,13)*a;
   p.lean+=a*(10+2*pulse);p.turn+=.3*a;
   p.hR=[lerp(59,r[0],a)+(point?4*pulse:0),lerp(-42,r[1],a)+(point?0:4*pulse)];
   p.hL=[-39-10*a,-36-12*a];
   p.ear+=2.8*pulse; p.tail-=8*a;p.puff=.12*a;
   break;
 }
 case 'think':{
   const a=ease(0,.27,u);
   p.turn=.15;p.tilt-=10*a;p.lean-=1.7*a;
   p.hR=[53-43*a,-37-48*a+w];p.hL=[-30,-49+q];
   p.mouth='flat';sight=.82;
   break;
 }
 case 'shock':{
   const pop=Math.sin(PI*ease(0,.42,u)),a=ease(.01,.15,u);
   p.lean-=6*a+4*pop;p.tilt-=7*a+3*pop; p.turn=.76;
   p.eyes='wide';p.mouth='o';p.jy=-6*pop;p.sq-=.17*pop;
   p.hL=[-57-31*a,-44-31*a-25*pop];p.hR=[61+23*a,-39-51*a-20*pop];
   p.tail+=19*a;p.ear-=16*pop;spark=a*(1-ease(.39,.82,u));
   break;
 }
 case 'joy':{
   const prep=Math.sin(PI*ease(0,.20,u)),a=ease(.19,.66,u),h=4*a*(1-a),land=Math.sin(PI*ease(.64,.88,u));
   p.jy=-27*h;p.sq+=.26*prep-.20*h+.18*land;
   p.eyes='happy';p.mouth='smile';p.tilt+=3*q;p.puff=h*.48;p.tail+=18*h;
   p.hL=[-71-12*h,-48-78*h];p.hR=[76+2*h,-55-84*h];
   break;
 }
 case 'walk':{
   const v=t*9.4;stride=Math.sin(v);
   p.lean+=5;p.jy=-3*(1-Math.cos(v*2));p.tilt+=1.5*Math.sin(v-1);
   p.hR=[53+13*stride,-39-7*stride];p.hL=[-53-13*stride,-39+8*stride];
   p.tail+=7*Math.sin(v-.9);
   break;
 }
 case 'lean':{
   const a=ease(0,.42,u);
   p.lean+=14*a;p.tilt-=6*a;p.turn=.9;
   p.hR=[54+28*a,-44-6*a];p.hL=[-53+21*a,-40+3*q];p.eyes='wide';
   break;
 }
 case 'wave':{
   const a=ease(0,.13,u)*(1-ease(.86,1,u));
   p.hR=[54+a*(20+15*Math.sin(PI*5*u)),-35-a*90];p.eyes='happy';p.lean-=5*a;
   break;
 }
 }
 const phase=((t+.61)%3.31+3.31)%3.31;
 p.blink=1-c01(Math.abs(phase-.1)/.084);
 if(p.blink>.8&&p.eyes==='open')p.eyes='closed';
 p.tilt+=1.05*talk;p.ear+=1.7*talk;
 return {p,angle,flame,spark,stride,sight};
}
window.act=function act(o={}){
 const host=typeof o.host==='string'?document.getElementById(o.host):o.host||document.getElementById('bitLayer');
 if(!host)throw Error('Missing #bitLayer or host element');
 const raw=host.__bitAct&&host.__bitAct.el.parentNode===host?host.__bitAct:init(host);
 const {el,p:P,shadow,feet,cord,handset,grip,thought,startle,brow,dots,marks}=raw;
 const x=num(o.x,540),y=num(o.y,1240),scale=Math.max(.01,num(o.scale,2)),face=o.face<0?-1:1;
 const t=num(o.t,0),talk=c01(num(o.talk,0)),u=c01(num(o.u,1)),pose=o.pose||'idle';
 const target=o.target?[(o.target[0]-x)/(scale*face),(o.target[1]-y)/scale]:null;
 const {p,angle,flame,spark,stride,sight}=gesture(pose,u,t,talk,target);
 p.op=c01(num(o.opacity,1));
 if(p.op<=.005){el.style.display='none';return null}
 if(o.mood==='happy')p.eyes='happy';
 if(o.mood==='wide')p.eyes='wide';
 if(o.mood==='flat')p.mouth='flat';
 BitRigPose(el,p);
 el.style.transform='translate('+f2(x)+'px,'+f2(y)+'px) scale('+face*scale+','+scale+')';
 const hasPhone=angle!==null;
 show(cord,hasPhone);show(handset,hasPhone);show(grip,hasPhone);
 show(P.handR,!hasPhone);show(marks,false);
 const hx=Number(P.handR.getAttribute('cx')),hy=Number(P.handR.getAttribute('cy'));
 if(hasPhone){
   tr(handset,hx,hy,angle);tr(grip,hx,hy,0);
   const aa=angle*PI/180,ax=hx-19*Math.cos(aa)-47*Math.sin(aa),ay=hy-19*Math.sin(aa)+47*Math.cos(aa);
   const endX=num(o.cordX,148),endY=num(o.cordY,-6);
   let d='M'+f2(ax)+' '+f2(ay)+' Q'+f2(ax+2)+' '+f2(ay+18)+' '+f2(ax+18)+' '+f2(ay+21);
   for(let n=1;n<=72;n++){
    const v=n/72,soft=Math.sin(PI*v),reel=16*PI*v;
    const xx=lerp(ax+18,endX,v)+4.1*soft*Math.sin(reel);
    const yy=lerp(ay+21,endY,v)+soft*(13+5.6*Math.cos(reel)+Math.sin(3*t));
    d+='L'+f2(xx)+' '+f2(yy);
   }
   cord.firstChild.setAttribute('d',d);
 }
 for(let j=0;j<2;j++){
   const dir=j?-1:1,lift=pose==='walk'?Math.max(0,dir*Math.cos(t*9.4)):0;
   feet[j].setAttribute('transform','translate('+f2(dir*stride*9)+' '+f2(-lift*9)+')');
 }
 show(shadow,o.shadow!==false);shadow.setAttribute('opacity',f2(1+p.jy/58));tr(shadow,0,0,0,1+p.jy/104);
 show(thought,flame>.02);tr(thought,88,-208,Math.sin(4*t)*5,flame);
 show(startle,spark>.02);tr(startle,-87,-178,-14,spark);
 show(brow,pose==='hesitate'||pose==='think'||pose==='shock'||pose==='lift');
 for(const eye of P.eye.wide.querySelectorAll('circle[r="5"]'))eye.setAttribute('transform','translate('+f2(2.5*sight)+' '+f2(-1.6*sight)+')');
 show(P.mouth,talk<.16);show(dots,talk>=.16);
 dots.setAttribute('transform','translate(0 27) scale('+f2(.74+.39*talk)+' '+f2(.25+.98*talk)+') translate(0 -27)');
 return {hand:[x+face*scale*hx,y+scale*hy],head:[x+scale*face*(p.turn*7+Math.sin(p.lean*PI/180)*128),y+scale*(-128+p.jy+32*p.sq)]};
};
})();
