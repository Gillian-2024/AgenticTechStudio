(function(){
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE);
const W=(shot,ph,n)=>BT.at(shot,ph,n||0);
const K=S01Kit, C=K.C;
const stage=document.getElementById('stage');
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
addEventListener('resize',fit);fit();
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), c01=x=>clamp(x,0,1), lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>{x=c01(x);return 1-Math.pow(1-x,3);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const hash=K.hash;
const SAFE={x0:60,x1:890,y0:200,y1:1460};
const SCX=540, SCY=1270;  // camera y = ground line of the subject; it maps to screen y 1270, so zooms keep the ground fixed

/* ---------------- world layout (world px = screen px at camera scale 1) ---------------- */
const world=$('world');
const H={x:200,y:1110}, SC={x:880,y:1110}, CO={x:540,y:470}, VR={x:1720,y:1000}, SITE={x:2150,y:600};
const G1={x:540,y:820}, G2={x:1300,y:1060}, G3={x:1935,y:800};
const MAINV=[H,SC,CO,VR,SITE];
// big ground sheet: covers the screen at the widest zoom
const ground=document.createElement('div');ground.id='ground';world.appendChild(ground);
const objs=[];   // cullable world objects {el,x,y,hw,up,dn}
function addObj(el,x,y,hw,up,dn){const o={el,x,y,hw,up,dn};objs.push(o);return o;}
function mk(html,cls){const d=document.createElement('div');d.className=cls||'wo';d.innerHTML=html;world.appendChild(d);return d;}
function z(el,y){el.style.zIndex=String(1000+Math.round(y));}

// network nodes: jittered grid, keep clear of the main villages and gates
const NET=[];
for(let r=0;r<5;r++)for(let c=0;c<7;c++){
 const x=-800+c*500+(hash(r*7+c)-.5)*240, y=-300+r*500+(hash(r*7+c+40)-.5)*240;
 if([...MAINV,G1,G2,G3].some(p=>Math.hypot(p.x-x,p.y-y)<400))continue;
 NET.push({x,y,houses:2+Math.floor(hash(r*7+c+90)*2)});}
const ALLV=[...MAINV,...NET];
// edges
const EDGES=[];
const ekey=(a,b)=>[ALLV.indexOf(a),ALLV.indexOf(b)].sort((p,q)=>p-q).join('-');
const seen={};
function addEdge(a,b,gate,main){const k=ekey(a,b);if(seen[k])return;seen[k]=1;EDGES.push({a,b,gate,main});}
[H,SC,CO].forEach(v=>addEdge(G1,v,null,true));   // hub: three roads out of the first gate
addEdge(SC,VR,G2,true);addEdge(VR,SITE,G3,true);
NET.forEach(n=>{const near=ALLV.filter(v=>v!==n).map(v=>({v,d:Math.hypot(v.x-n.x,v.y-n.y)})).sort((p,q)=>p.d-q.d).slice(0,2);
 near.forEach(({v,d})=>{if(d>760)return;const m={x:(n.x+v.x)/2,y:(n.y+v.y)/2};
  const gate=[G1,G2,G3].some(g=>Math.hypot(g.x-m.x,g.y-m.y)<220)?null:m;addEdge(n,v,gate,false);});});
// roads
EDGES.forEach((e,i)=>{const d=mk(K.road.svg('rd'+i,{width:e.main?34:26}),'wo road');d.style.zIndex='5';e.road=d.firstChild;});
// gates
const GATES=[];
function mkGate(id,p,sc,main){const d=mk(K.gate.svg(id,{scale:sc,sign:false,guard:false}));z(d,p.y);const g={el:d.firstChild,p,sc,main};g.o=addObj(d,p.x,p.y,100*sc,300*sc,10);GATES.push(g);return g;}
const gG1=mkGate('g1',G1,.8,true), gG2=mkGate('g2',G2,.8,true), gG3=mkGate('g3',G3,.8,true);
EDGES.forEach((e,i)=>{if(e.gate&&!e.main)e.g=mkGate('gn'+i,e.gate,.5,false);});
EDGES.forEach(e=>{if(e.main&&e.gate===G2)e.g=gG2;if(e.main&&e.gate===G3)e.g=gG3;});

// villages (kit) for school / company / network; home is castles in a fence
const VIL=[];
function mkVillage(id,p,houses,sc){const d=mk(K.village.svg(id,{houses,scale:sc}));z(d,p.y-30);const v={el:d.firstChild,p,sc};v.o=addObj(d,p.x,p.y,(70+houses*70)/2*sc+70*sc,150*sc,70*sc);VIL.push(v);return v;}
const vS=mkVillage('vS',SC,3,1.4), vC=mkVillage('vC',CO,3,1.4), vR=mkVillage('vR',VR,3,1.1);
NET.forEach((n,i)=>{n.v=mkVillage('vn'+i,n,n.houses,1);});
// flags for school (book) and company (briefcase)
const FLAG_SVG={book:'<svg width="150" height="240" viewBox="0 0 150 240"><rect x="10" y="0" width="8" height="240" rx="4" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 l12 34 h-118 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M48 24 q18 -6 30 4 q12 -10 30 -4 v36 q-18 -6 -30 4 q-12 -10 -30 -4 Z" fill="#dbe8fb" stroke="#3d7bd9" stroke-width="4" stroke-linejoin="round"/><path d="M78 28 v36" stroke="#3d7bd9" stroke-width="4"/></svg>',
 bag:'<svg width="150" height="240" viewBox="0 0 150 240"><rect x="10" y="0" width="8" height="240" rx="4" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 l12 34 h-118 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><rect x="50" y="26" width="58" height="38" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="4"/><path d="M68 26 v-7 h22 v7" fill="none" stroke="#3b2a5e" stroke-width="4"/><path d="M50 42 h58" stroke="#3b2a5e" stroke-width="3"/></svg>'};
function mkFlag(kind,x,y){const d=mk(FLAG_SVG[kind],'wo flag');d.style.left=(x-14)+'px';d.style.top=(y-240)+'px';d.style.transformOrigin='14px 240px';z(d,y);addObj(d,x+60,y,80,240,0);return d;}
const flS=mkFlag('book',SC.x+250,SC.y-30), flC=mkFlag('bag',CO.x+250,CO.y-30);
// home: ground disc, back fence, three castles with device icons, front fence, sign
const home={};
home.ring=mk('','wo ring');home.ring.style.cssText+=';left:'+(H.x-330)+'px;top:'+(H.y-150)+'px;width:660px;height:260px';home.ring.style.zIndex='6';
home.disc=mk('','wo disc');home.disc.style.cssText+=';left:'+(H.x-310)+'px;top:'+(H.y-140)+'px;width:620px;height:240px';home.disc.style.zIndex='7';
home.fb=mk(K.fence.svg('fb',{width:520}));home.fb.style.left=(H.x-260)+'px';home.fb.style.top=(H.y-95)+'px';z(home.fb,H.y-95);
const ICON={phone:'<rect x="-11" y="-20" width="22" height="38" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><circle cx="0" cy="11" r="2.5" fill="#3b2a5e"/>',
 pc:'<rect x="-20" y="-20" width="40" height="27" rx="3" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-26 14 h52 l-5 -7 h-42 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/>',
 tv:'<rect x="-22" y="-18" width="44" height="30" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-12 12 l-6 9 M12 12 l6 9" stroke="#3b2a5e" stroke-width="4" stroke-linecap="round"/>'};
home.castles=[['phone',-175],['pc',0],['tv',175]].map(([ic,dx],i)=>{const d=mk(K.castle.svg('hc'+i,{kind:'home',scale:.62}));
 const el=d.firstChild;const pl=el.querySelector('[data-part="plate"]');if(pl)pl.remove();
 el.querySelector('[data-part="castleBody"]').insertAdjacentHTML('beforeend','<g transform="translate(0,-92) scale(1.25)">'+ICON[ic]+'</g>');
 const p={x:H.x+dx,y:H.y-10+(i===1?-14:0)};z(d,p.y);return {el,p};});
home.ff=mk(K.fence.svg('ff',{width:560}));home.ff.style.left=(H.x-280)+'px';home.ff.style.top=(H.y+48)+'px';z(home.ff,H.y+48);
home.sign=mk('<div class="plank">你家</div><div class="post"></div>','wo signw');home.sign.style.left=(H.x-300)+'px';home.sign.style.top=(H.y-260)+'px';z(home.sign,H.y+120);
addObj(home.fb,H.x,H.y-95,280,80,10);addObj(home.ff,H.x,H.y+48,300,80,10);
// big castle (site)
const siteD=mk(K.castle.svg('site',{kind:'site',scale:.8}));z(siteD,SITE.y);const siteEl=siteD.firstChild;siteEl.querySelectorAll('rect[width="6"][height="104"]').forEach(r=>{r.setAttribute('x','-4');r.setAttribute('width','8');});
const siteO=addObj(siteD,SITE.x,SITE.y,190,360,10);

/* ---------------- mice ---------------- */
function mkMouse(id,sc,body){const wrap=document.createElement('div');wrap.className='mm';wrap.innerHTML=K.bit.svg(id,{scale:sc,body:body||'#c7bfd6'});
 const sh=document.createElement('div');sh.className='msh';sh.style.width=(150*sc)+'px';sh.style.marginLeft=(-75*sc)+'px';sh.style.height=(22*sc)+'px';sh.style.top=(-11*sc)+'px';
 wrap.insertBefore(sh,wrap.firstChild);world.appendChild(wrap);return {wrap,el:wrap.querySelector('svg'),sc};}
function poseMouse(m,p,x,y,vis){if(!vis){m.wrap.style.display='none';return;}m.wrap.style.display='';m.wrap.style.top=y.toFixed(1)+'px';m.wrap.style.left='0px';z(m.wrap,y+1);
 K.bit.pose(m.el,Object.assign({tag:' '},p,{x}));m.wrap.firstChild.style.left=x.toFixed(1)+'px';
 m.el.querySelectorAll('[data-eye]').forEach(e=>{e.style.display=e.getAttribute('opacity')==='0'?'none':'';});
 m.el.querySelectorAll('[data-part="eyes"]').forEach(e=>{const mm=/scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform')||'');e.style.display=mm&&+mm[1]<.5?'none':'';});
 m.el.querySelectorAll('[data-part="flapUp"],[data-part="flapDown"]').forEach(e=>{const mm=/scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform')||'');if(mm&&+mm[1]<.1)e.style.display='none';});}
const bit=mkMouse('bit',.5);
const FUR=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#c7bfd6'];
const locals=[];[H,SC,CO].forEach((v,i)=>{for(let k=0;k<2;k++)locals.push({m:mkMouse('lm'+i+k,.26,FUR[(i*2+k)%6]),v,k,seed:i*2+k});});
const train=[0,1,2,3,4].map(i=>mkMouse('tr'+i,.32,FUR[i]));

/* ---------------- hud elements ---------------- */
const qc=$('qc');qc.insertAdjacentHTML('afterbegin',K.castle.svg('qcs',{kind:'site',scale:1}));const qcEl=qc.firstChild;
qcEl.querySelectorAll('[data-part="castleBody"] [stroke]').forEach(n=>n.setAttribute('stroke-dasharray','14 10'));
const DOTS=[];for(let i=0;i<26;i++){const d=document.createElement('div');d.className='dot';qc.appendChild(d);DOTS.push({d,a:hash(i+3)*6.283,r:180+hash(i+9)*260,y0:-60-hash(i+5)*300,s:10+hash(i+7)*14});}

/* ---------------- timing ---------------- */
const T3=S(3).start, SPLIT=T3;
const GROW0=W(3,'用')-.15, GROW1=W(3,'起来')+.3;
const NET_ORDER=NET.slice().sort((a,b)=>Math.hypot(a.x-G1.x,a.y-G1.y)-Math.hypot(b.x-G1.x,b.y-G1.y));
const L0=S(12).vo_start, L1=W(12,'多')+.2;
NET_ORDER.forEach((n,k)=>{n.lit=L0+(L1-L0)*k/Math.max(1,NET_ORDER.length-1);});
MAINV.forEach(v=>v.lit=-1);SITE.lit=L0+(L1-L0)*.55;VR.lit=L0+(L1-L0)*.3;
EDGES.forEach(e=>{e.lit=Math.max(e.a.lit,e.b.lit);});
const growOrder=EDGES.slice().sort((p,q)=>Math.hypot((p.a.x+p.b.x)/2-700,(p.a.y+p.b.y)/2-850)-Math.hypot((q.a.x+q.b.x)/2-700,(q.a.y+q.b.y)/2-850));
growOrder.forEach((e,k)=>{e.g0=GROW0+(GROW1-GROW0-.35)*k/Math.max(1,growOrder.length-1);});
ALLV.forEach(v=>{v.pop=SPLIT+.22+.5*c01(Math.hypot(v.x-700,v.y-850)/1700)+.08*hash(v.x*.01+v.y*.013);});
const G1OPEN=S(10).start, G2FLASH=W(11,'穿过门')-.45, G2OPEN=W(11,'穿过门');
const XHIT=W(15,'没有'), CRUMB=XHIT+.3;
const DING=W(13,'互联网');

/* ---------------- bit path ---------------- */
const P1={x:-260,y:1112}, P0={x:H.x-175+20,y:H.y-30};
const roadPt=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)});
const BEND=roadPt(VR,SITE,.22);
const BK=[ // [t, x, y]  bit waypoints (eased per segment)
 [S(4).start+.05,P0.x,P0.y],[S(4).start+.5,P1.x,P1.y],
 [G1OPEN+.15,P1.x,P1.y],[G1OPEN+.45,360,1000],[G1OPEN+.7,G1.x,G1.y+12],[S(10).end-.28,770,1040],
 [S(11).start+.1,770,1040],[G2FLASH+.05,G2.x-110,G2.y+6],[G2OPEN+.08,G2.x-110,G2.y+6],[S(11).end-.05,G2.x+120,G2.y-2],
 [S(16).start,G2.x+120,G2.y-2],[S(16).start+.6,VR.x-80,VR.y+40],[S(16).end-.05,BEND.x,BEND.y]];
function bitPos(t){if(t<=BK[0][0])return {x:BK[0][1],y:BK[0][2],v:0};
 for(let i=0;i<BK.length-1;i++){const a=BK[i],b=BK[i+1];if(t<b[0]){const u=(t-a[0])/(b[0]-a[0]),moving=Math.hypot(b[1]-a[1],b[2]-a[2])>1;
  return {x:lerp(a[1],b[1],eio(u)),y:lerp(a[2],b[2],eio(u)),v:moving?bump(u):0,dir:Math.sign(b[1]-a[1]),u};}}
 const l=BK[BK.length-1];return {x:l[1],y:l[2],v:0};}
// train path for shot 18
const TP=[{x:H.x,y:H.y-20},{x:G1.x,y:G1.y+10},{x:SC.x,y:SC.y-20},{x:G2.x,y:G2.y+8},{x:VR.x,y:VR.y-10},{x:G3.x,y:G3.y+8},{x:SITE.x,y:SITE.y-4}];
const TL=[0];for(let i=1;i<TP.length;i++)TL.push(TL[i-1]+Math.hypot(TP[i].x-TP[i-1].x,TP[i].y-TP[i-1].y));
function trainAt(d){d=clamp(d,0,TL[TL.length-1]);for(let i=1;i<TP.length;i++)if(d<=TL[i]){const k=(d-TL[i-1])/(TL[i]-TL[i-1]);return roadPt(TP[i-1],TP[i],k);}return TP[TP.length-1];}
const TR0=S(18).vo_start, TR1=S(18).end-.1, TRD=.28, TSPEED=(TL[TL.length-1])/(TR1-TR0-4*TRD);
const trainD=(t,i)=>Math.max(0,(t-TR0-i*TRD))*TSPEED;

/* ---------------- camera: [t0, dur, scale, cx(t), cy(t)] applied in order, each easing from wherever the previous left it ---------------- */
const WIDE={s:.5,x:700,y:1600};
const camFollow11=t=>bitPos(t).x+60, camFollow18=t=>clamp(trainAt(trainD(t,1)).x,470,1800), camFollow18y=t=>trainAt(trainD(t,1)).y+40;
const CAM=[
 [S(4).start,.7,1.25,150,1110],
 [S(6).start,.6,1.5,110,1110],
 [S(7).start+.05,.8,.86,520,1110],
 [S(9).start+.05,.8,1.35,540,880],
 [S(10).start,.5,1.1,560,1060],
 [S(11).start,.5,1.15,camFollow11,1080],
 [S(12).start+.05,1.0,.55,WIDE.x,1524],
 [S(13).start+.05,1.2,.52,WIDE.x,1568],
 [S(16).start,1.0,.5,1150,1760],
 [S(17).start,.7,.9,380,1120],
 [S(18).start,.6,.85,camFollow18,camFollow18y],
 [S(19).start,.8,1.35,2000,930]];
const V=(v,t)=>typeof v==='function'?v(t):v;
function camAt(t){let ls=Math.log(WIDE.s),x=WIDE.x,y=WIDE.y;
 for(const k of CAM){if(t<k[0])break;const u=eio((t-k[0])/k[1]);ls=lerp(ls,Math.log(k[2]),u);x=lerp(x,V(k[3],t),u);y=lerp(y,V(k[4],t),u);}
 return {s:Math.exp(ls),x,y};}
let cam={s:1,x:0,y:0};
const scr=(x,y)=>({x:(x-cam.x)*cam.s+SCX,y:(y-cam.y)*cam.s+SCY});
function cull(o){const a=scr(o.x-o.hw,o.y-o.up),b=scr(o.x+o.hw,o.y+o.dn);const off=b.x<-10||a.x>1090||b.y<-10||a.y>1930;if(off)o.el.style.display='none';else if(o.el.style.display==='none')o.el.style.display='';return !off;}

/* ---------------- hook net (canvas, screen space) ---------------- */
const net=$('net'),ctx=net.getContext('2d');
const NN=[];const NS=78;for(let j=-1;j<=25;j++)for(let i=-1;i<=14;i++)NN.push({i,j,x:i*NS+12+(j%2)*NS/2,y:j*NS-20});
function nodePos(n,t){return {x:n.x+5*Math.sin(t*1.7+n.j*.6),y:n.y+6*Math.sin(t*1.3+n.i*.7)};}
const wideScr=(x,y)=>({x:(x-WIDE.x)*WIDE.s+SCX,y:(y-WIDE.y)*WIDE.s+SCY});
NN.forEach(n=>{let best=null,bd=1e9;ALLV.forEach(v=>{const p=wideScr(v.x,v.y-30),d=Math.hypot(p.x-n.x,p.y-n.y);if(d<bd){bd=d;best=v;}});n.c=best;});
ALLV.forEach(v=>{const m=NN.filter(n=>n.c===v);v.cx=m.reduce((s,n)=>s+n.x,0)/Math.max(1,m.length);v.cy=m.reduce((s,n)=>s+n.y,0)/Math.max(1,m.length);});
const CENTER=NN.reduce((b,n)=>Math.hypot(n.x-540,n.y-960)<Math.hypot(b.x-540,b.y-960)?n:b,NN[0]);
function drawNet(t){ctx.clearRect(0,0,1080,1920);if(t>=SPLIT+.75)return false;
 const pre=t<SPLIT;let zs=1,fx=540,fy=960;
 if(pre){zs=t<S(2).start?1+.06*c01(t/S(1).end):1.06+.3*eio((t-S(2).start)/.8);fx=lerp(540,CENTER.x,eio((t-S(2).start)/.8)*(t>=S(2).start?1:0));fy=lerp(960,CENTER.y,eio((t-S(2).start)/.8)*(t>=S(2).start?1:0));}
 const u=pre?0:c01((t-SPLIT)/.5), k=1-.85*eo(u), al=pre?1:1-c01((t-SPLIT-.25)/.5);
 if(al<=0.01)return false;
 const P=NN.map(n=>{let p=nodePos(n,t);if(!pre){const v=n.c,tx=wideScr(v.x,v.y-30);p={x:tx.x+(p.x-v.cx)*k,y:tx.y+(p.y-v.cy)*k};}
  else p={x:(p.x-fx)*zs+540,y:(p.y-fy)*zs+960};return p;});
 const idx={};NN.forEach((n,q)=>idx[n.i+','+n.j]=q);
 ctx.globalAlpha=al;ctx.lineWidth=pre?3*zs:2.5;ctx.strokeStyle='rgba(140,170,215,.75)';ctx.shadowColor='rgba(120,170,255,.8)';ctx.shadowBlur=10;
 ctx.beginPath();
 NN.forEach((n,q)=>{[[1,0],[0,1],[n.j%2?1:0,1]].forEach(([di,dj])=>{const r=idx[(n.i+di)+','+(n.j+dj)];if(r==null)return;const m=NN[r];if(!pre&&m.c!==n.c)return;
  ctx.moveTo(P[q].x,P[q].y);ctx.lineTo(P[r].x,P[r].y);});});
 ctx.stroke();ctx.shadowBlur=14;ctx.fillStyle='rgba(190,210,240,.95)';
 NN.forEach((n,q)=>{ctx.beginPath();ctx.arc(P[q].x,P[q].y,(pre?5*zs:4),0,6.283);ctx.fill();});
 if(pre&&t>=S(2).start+.35){const q=NN.indexOf(CENTER),f=.5+.5*Math.sin((t-S(2).start-.35)*12);ctx.shadowColor='rgba(242,182,50,.9)';ctx.shadowBlur=30;ctx.fillStyle=C.yellow;
  ctx.beginPath();ctx.arc(P[q].x,P[q].y,(10+8*f)*zs,0,6.283);ctx.fill();ctx.strokeStyle='rgba(242,182,50,.6)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(P[q].x,P[q].y,(26+18*f)*zs,0,6.283);ctx.stroke();}
 ctx.globalAlpha=1;ctx.shadowBlur=0;return true;}

/* ---------------- render ---------------- */
const sub=$('sub'),lab9=$('lab9'),card13=$('card13');
const LAB0=W(9,'就是')-.1, LAB1=S(9).end-.4, CARD0=W(13,'互联网')-.1, CARD1=S(13).end-.05;
function subAt(t){for(const s of TIMELINE.shots)for(const c of (s.subs||[]))if(t>=c.t0&&t<c.t1)return c.text;return '';}
function gateFlash(g,t){ // returns state
 if(g===gG1){if(t>=W(9,'一扇')-.25&&t<S(9).end)return 'focus';if(t>=S(17).vo_start&&t<W(17,'连起来')+.5)return 'focus';}
 if(g===gG2&&t>=G2FLASH&&t<G2OPEN+.5)return 'focus';
 return null;}
function render(t){
 t=clamp(t,0,TOTAL);
 cam=camAt(t);
 world.style.transform='translate('+(SCX-cam.x*cam.s).toFixed(2)+'px,'+(SCY-cam.y*cam.s).toFixed(2)+'px) scale('+cam.s.toFixed(4)+')';
 // hook dark + net
 const darkA=t<SPLIT?1:1-c01((t-SPLIT)/.4);$('dark').style.opacity=darkA.toFixed(3);$('dark').hidden=darkA<.01;
 net.hidden=!drawNet(t);
 // roads
 EDGES.forEach(e=>{const pr=eio((t-e.g0)/.35);const lit=t>=e.lit&&t>=S(12).start-.01;const fl=t>=e.lit&&t<e.lit+.45&&!e.main&&t>=S(12).start;
  const mainOn=e.main&&t>=S(6).start&&(e.gate!==G3&&e.gate!==G2||t>=S(10).start||t>=e.lit);
  K.road.pose(e.road,{from:[e.a.x,e.a.y-20],to:[e.b.x,e.b.y-20],progress:pr,state:fl?'focus':(lit||mainOn)?'normal':'gray',dash:0});
  if(pr>0){const a=scr(Math.min(e.a.x,e.b.x),Math.min(e.a.y,e.b.y)),b=scr(Math.max(e.a.x,e.b.x),Math.max(e.a.y,e.b.y));
   if(b.x<-20||a.x>1100||b.y<-20||a.y>1940)e.road.style.display='none';}});
 // gates
 GATES.forEach((g,i)=>{const e=EDGES.find(x=>x.g===g);const born=g===gG1?GROW0+.1:e?e.g0+.17:GROW0;let sc=K.popIn((t-born)/.35).scale;
  const lit=g.main?(t>=S(6).start):t>=(e?e.lit:0)&&t>=S(12).start;
  let st=gateFlash(g,t)||(lit?'normal':'gray');
  if(!g.main&&e&&t>=e.lit&&t<e.lit+.45&&t>=S(12).start)st='focus';
  let sw=0;
  if(g===gG1){sw=t<S(11).start?K.gate.swingTo((t-G1OPEN)/.35,0,1).swing:K.gate.swingTo((t-S(11).start-.2)/.35,1,0).swing;if(t<G1OPEN)sw=0;}
  if(g===gG2&&t>=G2OPEN)sw=K.gate.swingTo((t-G2OPEN)/.35,0,1).swing;
  if(t>=S(16).start&&t<S(17).start&&!g.main){const ph=S(16).start+.05+hash(i*3.1)*.75;if(t>=ph&&t<ph+.45){st='focus';sw=Math.sin(Math.PI*c01((t-ph)/.45))*(hash(i)>.5?1:-1);}}
  K.gate.pose(g.el,{x:g.p.x,y:g.p.y,scale:sc,state:st,swing:sw});g.el.querySelectorAll('[data-part="leaf"] circle').forEach(c=>{c.style.display=Math.abs(sw)>.6?'none':'';});
  if(sc>.02)cull(g.o);});
 // villages
 VIL.forEach(v=>{const node=v.p;let sc=K.popIn((t-node.pop)/.4).scale;let st=t>=node.lit&&t>=S(12).start?'normal':'gray';
  if(v===vS||v===vC){const pt=v===vS?W(7,'学校'):W(7,'公司');if(t>=pt-.1){st='normal';sc*=1+.18*bump(c01((t-pt+.1)/.4));}}
  if(v===vR&&t>=S(10).start&&t<S(12).start)st='gray';
  if(!(v===vS||v===vC)&&t>=node.lit&&t<node.lit+.4&&t>=S(12).start)st='focus';
  if(sc<.15){v.el.style.display='none';return;}
  K.village.pose(v.el,{x:node.x,y:node.y,scale:v.sc*sc,state:st,label:''});if(sc>.02)cull(v.o);});
 // flags
 [[flS,W(7,'学校')],[flC,W(7,'公司')]].forEach(([d,pt])=>{const s=K.popIn((t-pt+.05)/.4).scale;d.style.display=s<.35?'none':'';d.style.transform='scale('+s.toFixed(3)+')';});
 // home
 const hs=K.popIn((t-H.pop)/.4).scale, homeLit=t>=S(6).start;
 [home.disc,home.fb,home.ff].forEach(d=>{d.style.display=hs<.02?'none':'';d.style.transformOrigin=(d===home.disc?'310px 140px':'50% 100%');d.style.transform='scale('+hs.toFixed(3)+')';});
 K.fence.pose(home.fb.firstChild,{x:0,y:0,state:homeLit?'normal':'gray'});K.fence.pose(home.ff.firstChild,{x:0,y:0,state:homeLit?'normal':'gray'});
 home.castles.forEach((c,i)=>{K.castle.pose(c.el,{x:c.p.x,y:c.p.y,scale:hs,state:homeLit?'normal':'gray'});});
 const ringA=Math.max(win(t,S(6).vo_start+.3,S(6).end,.25),win(t,S(17).vo_start,W(17,'连起来')+.5,.2));
 home.ring.style.opacity=ringA.toFixed(3);home.ring.hidden=ringA<.01;
 // "你家" sign: a plank on the fence, shown only while it sits wholly inside the text safe box
 {const sa=K.popIn((t-W(6,'你家')+.05)/.4).scale;const a=scr(H.x-300,H.y-260),b=scr(H.x-300+150,H.y-260+64);
  const inside=Math.min(a.x-SAFE.x0,SAFE.x1-b.x,a.y-SAFE.y0,SAFE.y1-b.y);const op=c01(inside/30)*(t>=S(6).start?1:0)*(1-win(t,S(14).start,S(16).start,.3));
  home.sign.style.display=sa<.02||op<.05?'none':'';home.sign.style.opacity=op.toFixed(3);home.sign.style.transform='scale('+sa.toFixed(3)+')';}
 // site castle
 {const sc=K.popIn((t-SITE.pop)/.4).scale;const lit=t>=SITE.lit&&t>=S(12).start;
  const fa=scr(SITE.x+3*.8,SITE.y-430*.8),fb=scr(SITE.x+153*.8,SITE.y-360*.8);
  const inside=fa.x>=SAFE.x0+4&&fb.x<=SAFE.x1-4&&fa.y>=SAFE.y0&&fb.y<=SAFE.y1&&t>=S(12).start;
  K.castle.pose(siteEl,{x:SITE.x,y:SITE.y,scale:.8*sc/.8*1,state:lit?'normal':'gray',flagText:inside?'网站':' ',flagWave:t});
  siteEl.style.transform=siteEl.style.transform.replace(/scale\([^)]*\)/,'scale('+sc.toFixed(3)+')');if(sc>.02)cull(siteO);}
 // bit
 {const bp=bitPos(t);let p=K.compose({eyes:'open',mouth:'smile'},idlePose(t,1));
  let vis=t>=S(4).start;
  if(t<S(4).end+.1&&t>=S(4).start){const u=(t-S(4).start)/(S(4).end-S(4).start);p=K.compose(p,{lean:-8*bump(c01(u*2)),headTilt:10*bump(c01((u-.55)/.25))-6*bump(c01((u-.8)/.2)),blink:bump(c01((u-.35)/.15)),headTurn:-.4});}
  if(t>=S(5).start-.05&&t<S(6).end){const u=c01((t-S(5).start+.05)/.35);p=K.compose(p,{headTurn:eio(u),eyes:t<W(5,'门')+.3?'wide':''});}
  if(bp.v>0){p=K.compose(p,{y:-26*Math.abs(Math.sin(bp.u*Math.PI*5))*bp.v,lean:10*(bp.dir||1)*bp.v,headTurn:bp.dir||1,squash:-.1*bp.v});}
  if(t>=S(10).end-.28&&t<S(10).end+.05)p=K.compose(p,{headTurn:-1,headTilt:-6});
  if(t>=S(17).start)p=K.compose(p,{headTurn:1});
  if(t>=S(19).start){const u=c01((t-S(19).start)/.5);p=K.compose(p,{squash:.12*eio(u),eyes:t>W(19,'到底')?'wide':'',mouth:t>W(19,'到底')?'o':'',headTilt:t>W(19,'过去')?-8*eio((t-W(19,'过去'))/.3):0});}
  {const sx=scr(bp.x,bp.y).x;if(sx>1010||sx<75)vis=false;}
  poseMouse(bit,p,bp.x,bp.y,vis);
  {const wa=vis?c01((.75-cam.s)/.12):0,q=scr(bp.x,bp.y);const hl=$('bitHL');hl.hidden=wa<.02;if(!hl.hidden){hl.style.opacity=wa.toFixed(3);hl.style.transform='translate('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px) scale('+(1+.06*Math.sin(t*5)).toFixed(3)+')';}}
  if(vis){// behind the first castle while peeking: keep its z below the castle
   if(t<S(4).start+.3)z(bit.wrap,home.castles[0].p.y-5);}}
 // villagers (shot 8)
 locals.forEach(l=>{const a=K.popIn((t-S(8).start-.05*l.seed)/.35).scale*(1-eio((t-S(8).end+.25)/.3));
  const ph=(t-S(8).start)*2.4+l.seed*1.3, hw=(l.v===H?150:150);
  const x=l.v.x+(l.k?-1:1)*(40+hw*Math.sin(ph)), y=l.v.y+(l.v===H?10:20)+(l.k?18:-4);
  const dir=Math.sign(Math.cos(ph))*(l.k?-1:1);
  const p=K.compose(idlePose(t,l.seed+5),{y:-16*Math.abs(Math.sin(ph*3)),lean:8*dir,headTurn:dir,scale:a,envShow:1});
  poseMouse(l.m,p,x,y,a>.02);});
 // train (shot 18)
 train.forEach((m,i)=>{const d=trainD(t,i),done=d>=TL[TL.length-1]-10;const on=t>=TR0+i*TRD&&t<S(19).start+.1&&!done;
  const p0=trainAt(d),p1=trainAt(d+5),dir=Math.sign(p1.x-p0.x)||1;
  const a=c01((t-TR0-i*TRD)/.15);
  const p=K.compose(idlePose(t,i+20),{y:-22*Math.abs(Math.sin(d/38)),lean:9*dir,headTurn:dir,opacity:a});
  const sx=scr(p0.x,p0.y).x;
  poseMouse(m,p,p0.x,p0.y+(i%2?10:-4),on&&a>.01&&sx>60&&sx<1020);});
 // question castle + X + crumbs (screen space)
 {const on=t>=S(14).start&&t<S(16).start;qc.hidden=!on;
  if(on){const sc=K.popIn((t-S(14).vo_start)/.45).scale*(1+.12*eio((t-S(14).vo_start)/(S(14).end-S(14).vo_start)));
   const gone=c01((t-CRUMB)/.15);K.castle.pose(qcEl,{x:540,y:1180,scale:sc,state:'gray',flagText:'?',flagWave:t,opacity:1-gone});
   const xs=K.popIn((t-XHIT)/.25).scale,xa=1-gone;const xx=$('xx');xx.hidden=xs<.02||xa<.02;xx.style.opacity=xa.toFixed(3);xx.style.transform='translate(540px,900px) scale('+xs.toFixed(3)+')';
   const cu=c01((t-CRUMB)/.5);DOTS.forEach(o=>{o.d.hidden=cu<=0||cu>=1;if(o.d.hidden)return;const r=o.r*eo(cu);
    o.d.style.width=o.d.style.height=o.s+'px';o.d.style.transform='translate('+(540+Math.cos(o.a)*r-o.s/2).toFixed(1)+'px,'+(1180+o.y0+Math.sin(o.a)*r*.6+120*cu*cu-o.s/2).toFixed(1)+'px)';o.d.style.opacity=(1-cu).toFixed(3);});}
  $('dim').style.opacity=((.35+.3*c01((t-XHIT+.4)/.3))*win(t,S(14).start,CRUMB+.6,.4)).toFixed(3);}
 // labels (fixed screen positions)
 {const a=win(t,LAB0,LAB1,.18);lab9.hidden=a<.02;if(!lab9.hidden){lab9.style.opacity=a.toFixed(3);lab9.style.transform='translateX(-50%) scale('+(.85+.15*eo((t-LAB0)/.25)).toFixed(3)+')';}}
 {const a=win(t,CARD0,CARD1,.2);card13.hidden=a<.02;if(!card13.hidden){card13.style.opacity=a.toFixed(3);card13.style.transform='scale('+(.9+.1*eo((t-CARD0)/.3)).toFixed(3)+')';}}
 const s=subAt(t);sub.textContent=s;sub.hidden=!s;sub.style.transform='translateX(-50%)';
 {const f=$('fore');f.style.backgroundPosition=(-(cam.x*cam.s)%480).toFixed(1)+'px 0,'+(-(cam.x*cam.s*.8)%360).toFixed(1)+'px 0';}
 $('bar').style.width=(1080*t/TOTAL).toFixed(1)+'px';
}
function idlePose(t,seed){const i=K.idle(t,seed);return {squash:.03*i.breath,blink:0,eyes:'open',headTurn:i.look};}
function win(t,a,b,r){return eio((t-a)/r)*(1-eio((t-b+r)/r));}

window.__sfx=()=>({click:[G1OPEN,G2OPEN,XHIT],ding:[DING]});
window.__state=t=>({order:[],cam:camAt(clamp(Number(t)||0,0,TOTAL))});
let stopped=false;
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);
const t0=performance.now();
(function loop(){if(stopped)return;const t=(performance.now()-t0)/1000;render(t%TOTAL);requestAnimationFrame(loop);})();
})();
