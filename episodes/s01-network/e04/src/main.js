(function(){
'use strict';
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE), W=(s,p,n)=>BT.at(s,p,n||0);
const K=S01Kit, C=K.C, R=MouseRig;
// full blinks read as closed eyes (no squashed-to-a-line eye residue)
const noSliver=f=>(el,p)=>{if(p&&p.blink>.45&&(!p.eyes||p.eyes==='open'||p.eyes==='wide'))p=Object.assign({},p,{eyes:'happy',blink:0});else if(p&&p.blink>0)p=Object.assign({},p,{blink:Math.min(p.blink,.45)});if(p&&p.eyes==='closed')p=Object.assign({},p,{eyes:'happy'});return f(el,p);};
K.gate.pose=noSliver(K.gate.pose.bind(K.gate));K.bit.pose=noSliver(K.bit.pose.bind(K.bit));
const $=id=>document.getElementById(id);
const stage=$('stage');
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
addEventListener('resize',fit);fit();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),c01=x=>clamp(x,0,1),lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>{x=c01(x);return 1-Math.pow(1-x,3);};
const eback=x=>{x=c01(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
const GY=1250;                        // ground line: fixed screen height at every zoom
const BIG='203.0.113.8', TAG2='203.0.113.25', TAG3='203.0.113.61';
const GS=1.1, BS=1.3;                // gate scale, bit scale (world)
const D=[360,-740,-1840,-2940,-4040], CX=-5300;   // doors and the big castle (world x)
const ROWS=['203 开头 → 左','198 开头 → 右','其他 → 直走'];

/* ---------------- key times (all from the timeline) ---------------- */
const T={
 w0:S(1).start+1.45, run0:S(1).start+.35,
 s2:S(2).start, p1:W(3,'只有')-.2, p1out:S(4).start,
 tip:S(4).start+.05, armHalf:W(5,'能'),
 bend:W(6,'门卫'), env:W(6,'信封'), plateHi:W(6,'门牌'),
 p2:S(7).start, match:W(7,'对'), p2out:S(8).start, go:W(8,'左边'),
 d2look:S(10).start+.1, d2hi:W(10,'也'), d2sw:W(10,'只管'), d2run:W(10,'站')-.1,
 cut:[S(11).start+.02,W(11,'接'),W(11,'像')],
 m2in:S(12).start, m2look:W(12,'门牌'), m2hi:W(12,'查'), m2sw:W(12,'指'), yawn:W(12,'完事'),
 c13:S(13).start, inC:W(13,'送进'), ok:W(13,'对得上'),
 back:S(14).start+.05, gateIn:S(14).start+.5, mapB:S(14).start+.7, gray:S(14).start+.95,
 p3:S(15).start, frame:W(15,'一类'), many:W(15,'门牌'),
 m16:S(16).start, jam:W(16,'堵'), notes:W(16,'通报'), fix:W(16,'改掉'),
 p4:S(17).start, newB:W(17,'跟着'),
 m18:S(18).start, flashD:W(18,'规划'), route:W(18,'信'),
 c19:S(19).start, url:W(19,'网址'), shake:W(19,'不是')
};
T.m2run=T.m2sw+.15; T.m3=T.yawn+.15; T.d1ret=T.go+1.9;

/* ---------------- bit path in the world ---------------- */
const STOPK=380, STOP1=D[0]+STOPK;
function bitWX(t){
 if(t<T.go)return lerp(1500,STOP1,eio((t-T.run0)/1.25));
 if(t<T.d2run)return lerp(STOP1,D[1]+STOPK,eio((t-T.go)/(S(10).start+.15-T.go)));
 if(t<T.cut[0])return lerp(D[1]+STOPK,D[1]-700,eio((t-T.d2run)/.7));
 for(let k=2;k>=0;k--)if(t>=T.cut[k]&&t<(k<2?T.cut[k+1]:T.c13))return lerp(D[2+k]+STOPK,D[2+k]-700,eio((t-T.cut[k]-.05)/.6));
 if(t<T.c19)return t<T.back+.4?lerp(CX+700,CX+330,eio((t-T.c13-.1)/1.0)):lerp(CX+330,CX,eio((t-T.back-.4)/.35));
 return STOP1;}
function bitMoving(t){const a=[[T.run0,T.run0+1.25],[T.go,S(10).start+.15],[T.d2run,T.d2run+.7],[T.c13+.1,T.c13+1.1],[T.back+.4,T.back+.75]];
 T.cut.forEach(c=>a.push([c+.05,c+.65]));for(const w of a)if(t>w[0]&&t<w[1])return (t-w[0])/(w[1]-w[0])*((w[1]-w[0])*5);return -1;}

/* ---------------- camera (continuous; ground pinned) ---------------- */
// [t0, dur, scale, cx | fn(t)] ; dur .001 = hard cut (only while covered or on a cut)
const FO=205,ZS=1.22, follow=t=>bitWX(t)-STOPK+FO;
const CAM=[[0,.001,ZS,D[0]+FO],[T.go-.25,.9,ZS,follow],[T.cut[0],.001,ZS,D[2]+FO],[T.cut[1],.001,ZS,D[3]+FO],[T.cut[2],.001,ZS,D[4]+FO],
 [T.c13,.001,1.22,CX+170],[T.c19,.001,ZS,D[0]+FO]];
function camAt(t){let s=ZS,cx=D[0]+FO;
 for(const k of CAM){if(t<k[0])break;const e=eio((t-k[0])/k[1]),tg=typeof k[3]==='function'?k[3](t):k[3];s=lerp(s,k[2],e);cx=lerp(cx,tg,e);}
 return {s,cx};}
const sx=(x,c)=>540+(x-c.cx)*c.s, sy=(y,c)=>GY+(y-GY)*c.s;

/* ---------------- build ---------------- */
const world=$('world');
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;(host||world).appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}
function vis(el,on){el.style.visibility=on?'':'hidden';}
// ground: road band + stones (world, wide => exempt from frame audit)
div('', 'position:absolute;left:-7000px;top:'+(GY-4)+'px;width:9000px;height:70px;background:#e6bd86;border-bottom:6px solid #d9a86c');
div('', 'position:absolute;left:-7000px;top:'+(GY+90)+'px;width:9000px;height:300px;background:radial-gradient(ellipse 22px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/190px 60px');
// props row below the subtitle (world y GY+300 -> screen ~1640)
const PROP=['<svg width="90" height="44" viewBox="0 0 90 44"><ellipse cx="45" cy="30" rx="40" ry="13" fill="#cdb79a" stroke="#3b2a5e" stroke-width="4"/></svg>',
 '<svg width="90" height="50" viewBox="0 0 90 50"><path d="M10 48 Q18 10 26 48 M30 48 Q40 4 48 48 M52 48 Q64 14 70 48" fill="none" stroke="#8fa868" stroke-width="7" stroke-linecap="round"/></svg>',
 '<svg width="110" height="70" viewBox="0 0 110 70"><rect x="8" y="30" width="70" height="36" rx="5" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/><path d="M8 32 L43 52 L78 32" fill="none" stroke="#3b2a5e" stroke-width="4"/><rect x="30" y="8" width="70" height="36" rx="5" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4" transform="rotate(8 65 26)"/></svg>'];
const props=[];for(let i=0;i<40;i++){const x=1400-i*170;props.push({x,el:div('', 'position:absolute;left:'+(x-45)+'px;top:'+(GY+(i%2?240:300))+'px',PROP[i%3])});}
// bushes between doors (decoration)
const bushes=[];for(let i=0;i<10;i++){const x=900-i*620;bushes.push({x,el:div('', 'position:absolute;left:'+(x-70)+'px;top:'+(GY-70)+'px;width:140px;height:74px;border-radius:70px 70px 10px 10px;background:#c3cfa9;border:5px solid #9fb07e;z-index:-1')});}
// doors
const gates=D.map((x,i)=>({x,el:mount(K.gate.svg('door'+i,{scale:GS}))}));
// arrow on the road (shot 8)
const arrow=div('', 'position:absolute;left:'+(D[0]-260)+'px;top:'+(GY+8)+'px;width:200px;height:50px',
 '<svg width="200" height="50" viewBox="0 0 200 50"><path d="M10 25 L60 2 V16 H190 V34 H60 V48 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/></svg>');
// big castle + plate
const castle=mount(K.castle.svg('castle',{kind:'site',scale:1.1}));
const cplate=div('chip','left:'+(CX-175)+'px;top:'+(GY-215)+'px;width:350px;font-size:42px;padding:8px 0;white-space:nowrap',BIG);
// mice
function mkBit(id,body){const sh=div('shadow');const host=div('host','top:'+GY+'px');return {sh,el:mount(K.bit.svg(id,{scale:BS,body}),host)};}
const B1=mkBit('bit','#c7bfd6'), B2=mkBit('bit2','#c7bfd6'), B3=mkBit('bit3','#c7bfd6');

/* map (wide view): a winding road up to the castle */
const map=div('panel','background:linear-gradient(180deg,#e6eefb 0%,#f4ecf6 10%,#e9ecd8 18%,#dfe6c4 28%,#cfdcaf 100%)',null,stage);stage.insertBefore(map,$('hud'));
const mz=div('', 'position:absolute;left:0;top:0;width:1080px;height:1860px;transform-origin:680px 1300px',null,map);
const MP=[[820,1420],[680,1300],[300,1130],[760,980],[320,830],[720,690],[520,650]];
const mroads=MP.slice(0,-1).map((p,i)=>mount(K.road.svg('mr'+i,{width:46}),mz));
const detour=mount(K.road.svg('mdet',{width:46}),mz);
const mdoors=MP.slice(1,6).map((p,i)=>mount(K.gate.svg('md'+i,{scale:.75,sign:false}),mz));
const mcastle=mount(K.castle.svg('mcastle',{kind:'site',scale:.8}),mz);
const mbitH=div('host',null,null,mz);const mbit=mount(K.bit.svg('mbit',{scale:.6}),mbitH);
const notes=[0,1,2].map(i=>div('', 'position:absolute;left:0;top:0;width:44px;height:32px;margin:-16px 0 0 -22px;border-radius:5px;background:#fffaf0;border:4px solid #3b2a5e',
 '<div style="position:absolute;left:7px;top:7px;width:22px;height:4px;background:#b9b3c4"></div><div style="position:absolute;left:7px;top:15px;width:16px;height:4px;background:#b9b3c4"></div>',mz));
const jamX=div('', 'position:absolute;left:0;top:0;width:0;height:0','<svg width="80" height="80" viewBox="-40 -40 80 80" style="position:absolute;left:-40px;top:-40px"><circle r="32" fill="#f8d4cf" stroke="#d9483a" stroke-width="6"/><path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#d9483a" stroke-width="8" stroke-linecap="round"/></svg>',mz);

/* close-up panel (shots 3, 7, 15, 17): own wall + floor, ground pinned at GY */
const panel=div('panel','background:linear-gradient(180deg,#e6eefb 0%,#f4ecf6 60%,#f8ecd6 100%)',
 '<div style="position:absolute;left:0;top:'+GY+'px;width:1080px;height:670px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 90px,#e0b57c 90px 96px);border-top:10px solid #d9a86c"></div>',stage);
stage.insertBefore(panel,$('hud'));
function board(host,x,y,w,fs,rh,id){const b=div('board','left:'+x+'px;top:'+y+'px;width:'+w+'px;padding:24px 26px;font-size:'+fs+'px',null,host);
 const rows=ROWS.map((r,i)=>div('row','height:'+rh+'px;line-height:'+rh+'px;padding:0 18px;margin:'+(i?8:0)+'px 0 0',
  i===0?'<span class="pre" style="border-radius:8px;padding:0 6px"><b style="color:#3d7bd9">203</b> 开头</span> → <span class="dir">左</span>':r,b));
 return {b,rows};}
const pA=div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px',null,panel);
div('', 'position:absolute;left:506px;top:900px;width:28px;height:'+(GY-900)+'px;background:#d6b896;border:5px solid #3b2a5e;border-bottom:none',null,pA);
const bA=board(pA,160,540,720,56,104);
const many=[['203.0.113.8',330,300],['203.0.113.25',690,300],['203.0.113.77',330,400],['203.0.113.140',690,400]].map(m=>({x:m[1],y:m[2],el:div('chip','left:0;top:0;width:260px;font-size:34px;padding:6px 0;margin:-32px 0 0 -130px',m[0],pA)}));
const pB=div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px',null,panel);
const bOld=board(pB,180,380,680,46,84), bNew=board(pB,180,830,680,46,84);
div('', 'position:absolute;left:506px;top:1160px;width:28px;height:'+(GY-1160)+'px;background:#d6b896;border:5px solid #3b2a5e;border-bottom:none',null,pB);
const strike=div('', 'position:absolute;left:0;top:0;height:8px;border-radius:4px;background:#d9483a',null,bOld.rows[0]);
const darrow=div('', 'position:absolute;left:470px;top:722px;width:100px;height:96px','<svg width="100" height="96" viewBox="0 0 100 96"><path d="M30 4 H70 V48 H94 L50 92 L6 48 H30 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>',pB);
bOld.b.style.borderColor=C.gray;bOld.b.style.color=C.gray;bOld.b.querySelector('b').style.color=C.gray;
bNew.rows[0].querySelector('.dir').textContent='直走';

/* HUD chip: the envelope plate, enlarged (fixed screen spots per scene) */
const hchip=div('chip','left:0;top:0;width:330px;font-size:48px;padding:8px 0;margin:-42px 0 0 -165px;white-space:nowrap;transform-origin:50% 50%','',$('hud'));
$('hud').insertBefore(hchip,$('sub'));

/* ---------------- poses ---------------- */
function walk(k){if(k<0)return {};const a=Math.abs(Math.sin(k*Math.PI));return {y:-a*22,squash:-.08*a,tailPhase:22*Math.sin(k*Math.PI)};}
function tagColor(el,mode){const r=el.querySelector('[data-part="tag"]'),tx=el.querySelector('[data-part="tagText"]');
 const m={blue:[C.blueSoft,C.blue],yellow:[C.yellowSoft,C.yellow],green:[C.greenSoft,C.green]}[mode];r.setAttribute('fill',m[0]);r.setAttribute('stroke',m[1]);tx.setAttribute('fill',mode==='green'?C.green:C.blue);}
function placeBit(B,p,on){if(on){const c=camAt(curT),x=sx(p.x,c);if(x<200||x>740)p=Object.assign({},p,{tag:''});}vis(B.el,on);vis(B.sh,on);if(!on)return;K.bit.pose(B.el,p);
 const s=R.shadow(p);B.sh.style.left=s.x+'px';B.sh.style.top=GY+'px';B.sh.style.transform='scale('+(s.scaleX*1.1*(p.scale||1)).toFixed(3)+','+(s.scaleY*(p.scale||1)).toFixed(3)+')';B.sh.style.opacity=(s.opacity*(p.opacity==null?1:p.opacity)).toFixed(3);}
function bitPose(t){
 const x=bitWX(t),d=[{x,y:0,tag:BIG,envShow:1},R.idleBreath(t,3),R.blinkAt(t,3)];
 const mv=bitMoving(t);d.push(walk(mv));
 if(mv>=0&&t<T.c19)d.push({headTurn:-.7});
 if(t<T.go){
  const lu=K.local(t,T.run0+1.2,.4);if(lu!=null)d.push({squash:.18*bump(lu)});
  if(t>T.w0&&t<T.tip)d.push({headTurn:-.5,headTilt:-8});
  const tp=K.local(t,T.tip,S(5).start-T.tip);   // tiptoe at the sign, then look back at the long road, droop
  if(tp!=null){const up=bump(c01(tp/.55));d.push({y:-20*up,squash:-.18*up,headTilt:-12*up});
   const lb=eio((tp-.45)/.3);d.push({headTurn:-lb,headTilt:14*lb,mouth:lb>.5?'flat':'',eyes:''});}
  if(t>=S(5).start&&t<S(6).start)d.push({headTurn:-.6,headTilt:-8,eyes:'wide'});
  if(t>=S(6).start)d.push({headTurn:-.5,headTilt:-6});
  const hp=K.local(t,T.env-.1,.4);if(hp!=null)d.push({squash:-.15*bump(hp),y:-12*bump(hp)});
 }
 if(t>=T.c13&&t<T.c19){if(t>T.c13+1.1&&t<T.back)d.push({headTilt:-10,headTurn:-.2});
  const hu=K.local(t,T.ok,.5);if(hu!=null)d.push({y:-30*bump(hu),squash:-.15*bump(hu),eyes:'happy'});
  if(t>T.ok+.5&&t<T.back)d.push({eyes:'happy'});
  const lb=K.local(t,T.back,.4);if(lb!=null)d.push({headTurn:.9*bump(lb),headTilt:-8*bump(lb)});
  const fade=c01((t-T.back-.55)/.2);d.push({opacity:1-fade});}
 if(t>=T.c19){const up=K.local(t,T.url-.15,.45);if(up!=null)d.push({y:-28*bump(up),squash:-.16*bump(up)});
  d.push({headTilt:-10,headTurn:-.4});if(t>T.shake)d.push({eyes:'wide',mouth:'o'});}
 const p=K.compose(...d);
 p._tag=t>=T.ok&&t<T.c19?'green':(t>=T.plateHi-.05&&t<T.p2out?'yellow':'blue');return p;}
function gatePose(i,t){
 const g={x:D[i],y:GY,signLines:ROWS,signHi:-1,state:'normal'},d=[g,K.idle(t,11+i*7)];
 const point=(a,b,dir)=>{const u=win(t,a,b,.3);if(u>0)d.push({armRaise:.8*u,look:dir*u});};
 const swing=(a,b,dir)=>{const o=eio((t-a)/.45)*(1-eio((t-b)/.45));if(o>0)d.push({swing:dir*o});};
 if(i===0){
  if(t<T.go)d.push({look:.7});
  if(t>=T.s2&&t<T.p1)d.push({headTilt:6,look:.3});
  const ah=K.local(t,T.armHalf,S(6).start-T.armHalf+.3);if(ah!=null)d.push({armRaise:.5*eio(c01(ah/.25))*(1-eio((ah-.9)/.1))});
  const bd=win(t,T.bend,T.p2+.4,.35);if(bd>0)d.push({bob:-bd,headTilt:12*bd,look:.3*bd});
  if(t>=T.match-.1&&t<T.d1ret)d.push({signHi:0,state:'focus'});
  point(T.go-.35,T.go+1.1,-1);swing(T.go-.2,T.d1ret,-1);
  if(t>=T.c19){d.push({look:.6});const sh=K.local(t,T.shake-.1,TOTAL-T.shake+.1);if(sh!=null)d.push({look:.9*Math.sin(sh*(TOTAL-T.shake)*9)*(1-sh*.3),headTilt:4*Math.sin(sh*(TOTAL-T.shake)*9),eyes:'closed'});}
 }
 if(i===1){if(t>=T.d2look&&t<T.d2run+.6)d.push({look:.8,headTilt:8,bob:-.5});if(t>=T.d2hi&&t<T.cut[0])d.push({signHi:0,state:'focus'});
  point(T.d2sw,T.d2run+.8,-1);swing(T.d2sw,T.d2run+1.0,-1);}
 if(i>=2&&i<=4){const c=T.cut[i-2],e=i<4?T.cut[i-1]:T.m2in;
  if(t>=c&&t<e)d.push({signHi:0,state:'focus',look:.6});point(c+.05,e,-1);swing(c+.05,e+.2,-1);}
 if(i===4&&t>=T.m2in){
  if(t>=T.m2in+.5&&t<T.m2run)d.push({look:.8});
  const lk=win(t,T.m2look,T.m2hi+.3,.25);if(lk>0)d.push({bob:-.7*lk,headTilt:10*lk});
  if(t>=T.m2hi&&t<T.yawn)d.push({signHi:0,state:'focus'});
  point(T.m2sw,T.yawn,-1);swing(T.m2sw,T.yawn+.1,-1);
  const yw=K.local(t,T.yawn,.9);if(yw!=null)d.push({headTilt:-14*bump(yw),eyes:'closed',bob:.8*bump(c01(yw/.5))});
  if(t>=T.yawn+.9)d.push({bob:-.6,eyes:'happy',look:.4});}
 return K.compose(...d);}

/* ---------------- state ---------------- */
function hops(t){if(t<T.go+.3)return 0;if(t<T.d2run+.3)return 1;if(t<T.cut[0]+.3)return 2;if(t<T.cut[1]+.3)return 3;if(t<T.cut[2]+.3)return 4;if(t<T.inC)return 5;return 'in';}
function rowDir(t){return t>=T.fix+.2?'直走':'左';}

/* ---------------- render ---------------- */
let curT=0;
function render(t){
 t=clamp(t,0,TOTAL);curT=t;
 const c=camAt(t);
 world.style.transform='translate(540px,'+GY+'px) scale('+c.s.toFixed(4)+') translate('+(-c.cx).toFixed(1)+'px,'+(-GY)+'px)';
 const on=(x0,x1)=>sx(x1,c)>-20&&sx(x0,c)<1100;
 // clouds drift
 ['cl0','cl1','cl2'].forEach((id,i)=>{$(id).style.translate=(Math.sin(t*.25+i*2)*30).toFixed(1)+'px '+(Math.cos(t*.2+i)*8).toFixed(1)+'px';});
 bushes.forEach(b=>vis(b.el,on(b.x-75,b.x+75)));
 props.forEach(b=>vis(b.el,sx(b.x-60,c)>0&&sx(b.x+60,c)<1080));
 // doors
 gates.forEach((g,i)=>{vis(g.el,on(g.x-280,g.x+360));K.gate.pose(g.el,gatePose(i,t));const bd=g.el.querySelector('[data-part="board"]');if(bd){bd.setAttribute('transform','translate(0,-330) scale(1.28)');const bx=sx(g.x+195,c),bo=c01((768-bx)/60)*c01((bx-182)/60);bd.style.opacity=bo.toFixed(3);bd.style.display=bo<.02?'none':'';const po=g.el.querySelector('[data-part="post"]');if(po){po.style.opacity=bo.toFixed(3);po.style.display=bo<.02?'none':'';}}const pr=g.el.querySelector('[data-part="post"] rect');pr.setAttribute('y','-300');pr.setAttribute('height','300');});
 const aw=win(t,T.go-.3,T.d1ret,.25);vis(arrow,aw>0&&on(D[0]-260,D[0]-60));arrow.style.opacity=aw.toFixed(3);arrow.style.transform='translateX('+(-14*Math.sin(t*8)*aw).toFixed(1)+'px)';
 // castle
 const cOn=t>=T.c13&&t<T.c19;vis(castle,cOn);vis(cplate,cOn);
 if(cOn){K.castle.pose(castle,{x:CX,y:GY,state:t>=T.ok?'ok':'normal',flagWave:t,gateOpen:t>=T.back+.3?1:0});
  const g=t>=T.ok;cplate.style.background=g?C.greenSoft:C.blueSoft;cplate.style.borderColor=g?C.green:C.blue;cplate.style.color=g?C.green:C.blue;
  cplate.style.transform='scale('+((1+.05*bump(c01((t-T.ok)/.4)))/c.s).toFixed(3)+')';}
 // main bit
 const bp=bitPose(t);
 const b1on=(t>=T.w0-.1&&t<T.d2run+.75)||(t>=T.cut[0]&&t<T.c13&&t<T.cut[2]+.7)||(t>=T.c13&&t<T.back+.8)||t>=T.c19;
 placeBit(B1,bp,b1on&&on(bp.x-100,bp.x+100));tagColor(B1.el,bp._tag);
 // second and third mice (shot 12)
 const m2x=t<T.m2run?lerp(D[4]+900,D[4]+STOPK,eio((t-T.m2in-.05)/.8)):lerp(D[4]+STOPK,D[4]-700,eio((t-T.m2run)/.7));
 const m2on=t>=T.m2in&&t<T.c13&&on(m2x-100,m2x+100);
 const m2mv=(t>T.m2in&&t<T.m2in+.85)?(t-T.m2in)*5:(t>T.m2run&&t<T.m2run+.7?(t-T.m2run)*5:-1);
 const p2=K.compose({x:m2x,y:0,tag:TAG2},R.idleBreath(t,6),R.blinkAt(t,6),walk(m2mv),{headTurn:m2mv>=0?-.7:-.3,headTilt:-6});
 placeBit(B2,p2,m2on);tagColor(B2.el,t>=T.m2look-.05&&t<T.m2run?'yellow':'blue');
 const m3x=lerp(D[4]+900,D[4]+STOPK,eio((t-T.m3)/.7)),m3on=t>=T.m3&&t<T.c13&&on(m3x-100,m3x+100);
 const m3mv=t>T.m3&&t<T.m3+.7?(t-T.m3)*5:-1;
 placeBit(B3,K.compose({x:m3x,y:0,tag:TAG3},R.idleBreath(t,8),walk(m3mv),{headTurn:-.5}),m3on);
 // map
 const mapW=Math.max(1-eio((t-T.w0+.35)/.4),win(t,T.mapB,T.p3+.4,.3),win(t,T.m16,T.p4+.4,.001),win(t,T.m18-.05,T.c19,.001+.0));
 const mOn=mapW>.001;map.style.visibility=mOn?'':'hidden';map.style.opacity=mapW.toFixed(3);
 if(mOn){const zi=t<T.w0+.2?eio((t-.95)/.85):0;const jz=0;
  if(jz>0){const m=K.road.at({from:MP[3],to:MP[4],bend:40},.5);mz.style.transformOrigin=m.x.toFixed(1)+'px '+m.y.toFixed(1)+'px';mz.style.transform='scale('+(1+jz).toFixed(3)+')';}
  else{mz.style.transformOrigin='680px 1300px';mz.style.transform='translateY('+(60+95*zi).toFixed(1)+'px) scale('+(1+.3*zi).toFixed(3)+')';}
  const routeU=c01((t-T.route)/1.0);
  mroads.forEach((r,i)=>{let st='normal';
   if(t>=T.gray&&t<T.m18)st='gray';
   if(i===3&&t>=T.jam&&t<T.m18)st='bad';
   if(t>=T.m18&&i!==3&&routeU*5>i-(i>3?1:0))st='focus';
   if(t>=T.m18&&i===3)st='gray';
   K.road.pose(r,{from:MP[i],to:MP[i+1],bend:i%2?40:-40,progress:1,state:st,dash:t});});
  const dt=c01((t-T.fix)/.7);K.road.pose(detour,{from:MP[3],to:MP[5],bend:-230,progress:t>=T.m18?1:(t>=T.m16?dt:0),state:t>=T.m18?'focus':'focus',dash:t});
  mdoors.forEach((g,i)=>{let st='normal';if(t>=T.gray+i*.1&&t<T.m18)st='gray';
   const fl=t>=T.m18?win(t,T.flashD+i*.12,T.flashD+i*.12+.5,.15):0;if(fl>.5)st='focus';
   if(i===2&&t>=T.m16&&t<T.m18&&win(t,T.fix-.1,T.fix+.9,.15)>.5)st='focus';
   K.gate.pose(g,K.compose({x:MP[i+1][0],y:MP[i+1][1],state:st,swing:i===2&&t>=T.m16&&t<T.m18?.6*eio((t-T.fix)/.5):0},K.idle(t,30+i)));});
  K.castle.pose(mcastle,{x:MP[6][0],y:MP[6][1],state:t>=T.mapB&&t<T.m16||t>=T.m18+1.4?'ok':'normal',flagWave:t});
  // tiny bit on the map
  let mp=null;
  if(t<T.w0+.5){const k=eio((t-.15)/1.2);mp=K.road.at({from:MP[0],to:MP[1],bend:-40},k);}
  else if(t>=T.mapB&&t<T.m16)mp={x:MP[6][0]+60,y:MP[6][1]};
  else if(t>=T.m18){const seg=[0,1,2,4,5],u=routeU*seg.length,k=Math.min(seg.length-1,Math.floor(u)),s=seg[k];
   mp=s===4?K.road.at({from:MP[3],to:MP[5],bend:-230},u-k):K.road.at({from:MP[s],to:MP[s+1],bend:s%2?40:-40},Math.min(1,u-k));if(routeU>=1)mp={x:MP[6][0]+60,y:MP[6][1]};}
  vis(mbitH,!!mp);if(mp){mbitH.style.top=mp.y.toFixed(1)+'px';K.bit.pose(mbit,K.compose({x:mp.x,y:0,tag:''},walk(t<T.w0+.5||(t>=T.m18&&routeU<1)?t*4:-1)));}
  // notes fly to door 3, jam mark
  notes.forEach((n,i)=>{const from=MP[[2,4,5][i]],to=MP[3],u=K.local(t,T.notes+i*.15,.7);vis(n,u!=null&&t<T.m18);if(u!=null){
   n.style.left=lerp(from[0],to[0],eio(u)).toFixed(1)+'px';n.style.top=(lerp(from[1]-90,to[1]-90,eio(u))-80*bump(u)).toFixed(1)+'px';n.style.transform='rotate('+(20*Math.sin(u*6))+'deg)';}});
  const jw=c01((t-T.jam)/.35);vis(jamX,t>=T.jam&&t<T.m18);if(jw>0){const m=K.road.at({from:MP[3],to:MP[4],bend:40},.5);jamX.style.left=m.x+'px';jamX.style.top=m.y+'px';jamX.style.transform='scale('+(eback(jw)*(1+.12*Math.sin((t-T.jam)*7))*1.3).toFixed(3)+')';}
 }
 // close-up panel
 const pW=Math.max(win(t,T.p1,T.p1out+.35,.35),win(t,T.p2,T.p2out+.3,.35),win(t,T.p3,T.m16,.001),win(t,T.p4,T.m18,.001));
 const pOn=pW>.001;panel.style.visibility=pOn?'':'hidden';panel.style.opacity=pW.toFixed(3);
 const useB=t>=T.p4&&t<T.m18;vis(pA,pOn&&!useB);vis(pB,pOn&&useB);
 if(pOn&&!useB){
  const rowIn=[W(3,'一块'),W(3,'小路'),W(3,'标牌')];
  bA.rows.forEach((r,i)=>{const u=t<T.p2-.3?c01((t-rowIn[i]+.15)/.3):1;r.style.opacity=u.toFixed(3);r.style.transform='translateX('+((1-eo(u))*-40).toFixed(1)+'px)';
   const hi=i===0&&t>=T.match&&t<T.p2out+.4;r.style.background=hi?C.yellowSoft:'';r.style.boxShadow=hi?'inset 0 0 0 4px '+C.yellow:'';});
  const fr=c01((t-T.frame)/.35),pre=bA.rows[0].querySelector('.pre');
  pre.style.boxShadow=t>=T.p3&&fr>0?'0 0 0 '+(6*eback(fr)).toFixed(1)+'px '+C.yellow:'';pre.style.background=t>=T.p3&&fr>0?C.yellowSoft:'';
  bA.b.style.transform='scale('+(t>=T.p3?1:1)+')';
  many.forEach((m,i)=>{const u=c01((t-T.many-i*.16)/.5);const show=t>=T.p3&&u>0;vis(m.el,show);if(show){
   m.el.style.left=lerp(510,m.x,eo(u)).toFixed(1)+'px';m.el.style.top=(lerp(480,m.y,eo(u))).toFixed(1)+'px';m.el.style.transform='scale('+lerp(.3,1,eback(u)).toFixed(3)+')';}});
 }
 if(pOn&&useB){
  const su=eio((t-T.p4-.35)/.4);strike.style.left='190px';strike.style.top='38px';strike.style.width=(su*130).toFixed(1)+'px';vis(strike,su>0.02);
  const nu=c01((t-T.newB)/.4);bNew.b.style.opacity=(.25+.75*nu).toFixed(3);
  const hi=nu>.5;bNew.b.style.borderColor=hi?C.yellow:C.ink;bNew.rows[0].style.background=hi?C.yellowSoft:'';bNew.rows[0].style.boxShadow=hi?'inset 0 0 0 4px '+C.yellow:'';
  bNew.b.style.transform='scale('+(1+.04*bump(nu)).toFixed(3)+')';darrow.style.transform='translateY('+(8*Math.sin(t*5)).toFixed(1)+'px)';}
 world.style.visibility=(pW>=.15||mapW>=.15)?'hidden':'';
 gates.forEach(g=>{const bd=g.el.querySelector('[data-part="board"]');if(bd)bd.style.visibility=pOn?'hidden':'';});
 // HUD chip
 let ch=null;
 if(t>=T.env&&t<T.p2out+.35){
  const e={x:sx(bp.x+60,c),y:sy(GY-30,c)},A={x:540,y:440},P={x:640,y:440};
  const u=eo((t-T.env)/1.0),m=eio((t-T.p2-.05)/.7),o=1-eio((t-T.p2out)/.3);
  ch={x:lerp(lerp(Math.min(e.x,720),A.x,eio(c01((u-.45)/.55))),P.x,m),y:lerp(lerp(e.y,A.y,eo(c01(u/.6))),P.y,m)-50*bump(m),s:lerp(.45,1,u)*(1+.1*bump(c01((t-T.plateHi)/.4))),o,txt:BIG,mode:t>=T.plateHi-.05?'yellow':'blue'};
 }else if(t>=T.ok-.6&&t<T.back+.4){const e={x:sx(bp.x+60,c),y:sy(GY-30,c)},A={x:475,y:470},u=eo((t-T.ok+.6)/.5);
  ch={x:lerp(e.x,A.x,u),y:lerp(e.y,A.y,u)-50*bump(u),s:lerp(.35,1,u)*(1+.12*bump(c01((t-T.ok)/.4))),o:1-eio((t-T.back)/.35),txt:BIG,mode:t>=T.ok?'green':'blue'};
 }else if(t>=T.url-.15){const e={x:sx(bp.x+60,c),y:sy(GY-30,c)},A={x:540,y:600},u=eo((t-T.url+.15)/.5);
  const ux=eio(c01((u-.55)/.45));ch={x:lerp(e.x,A.x,ux),y:lerp(e.y-120,A.y,u),s:lerp(.35,1,ux),o:c01(u/.25),txt:'example.com',mode:'paper'};}
 vis(hchip,!!ch&&ch.o>.01);
 if(ch){hchip.textContent=ch.txt;hchip.style.left=ch.x.toFixed(1)+'px';hchip.style.top=ch.y.toFixed(1)+'px';hchip.style.transform='scale('+ch.s.toFixed(3)+')';hchip.style.opacity=ch.o.toFixed(3);
  const M={blue:[C.blueSoft,C.blue,C.blue],yellow:[C.yellowSoft,C.yellow,C.blue],green:[C.greenSoft,C.green,C.green],paper:[C.paper,C.ink,C.blue]}[ch.mode];
  hchip.style.background=M[0];hchip.style.borderColor=M[1];hchip.style.color=M[2];}
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);sub.style.transform='translateX(-50%)';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
window.__sfx=()=>({click:[T.match,T.go-.2,T.d2sw,...T.cut.map(x=>x+.05),T.m2sw,T.fix],ding:[T.ok]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);return {order:[hops(t),t>=T.ok?'green':'blue',rowDir(t)]};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
