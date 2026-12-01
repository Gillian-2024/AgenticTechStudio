(function(){
'use strict';
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE), W=(s,p,n)=>BT.at(s,p,n||0);
const K=S01Kit, C=K.C, R=MouseRig;
const _cmp=S01Kit.compose;const KC=(...a)=>{const o=_cmp(...a);if(o&&o.blink>.6)o.blink=.6;return o;};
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
const GY=1250,BS=1.4;                       // ground line: fixed screen height at every zoom
const PLATE0='192.168.1.23', PLATE1='192.168.8.57', BIG='203.0.113.8';
const BIT_X=370, HOME_X=620, POST_X=400, CAFE_X=1880, CAFE_GATE=2220, GATE_X=-900, DOORS_X=-2170;

/* ---------------- key times (all from the timeline) ---------------- */
const T={
 flash:S(3).start, plateIn:W(3,'挂'), run4:S(4).start+.06, tagUp:W(5,'这'), ip:W(6,'IP'),
 tagFly:W(7,'信封'), write:W(7,'写'), link:W(7,'信使'),
 pIn:S(8).start, seg:[W(8,'分'),W(8,'四'),W(8,'段'),W(8,'段')+.18], tick:W(8,'每'), tickVal:W(8,'二五五'),
 cnt0:W(9,'一共'), cnt1:W(9,'个')+.05, cntShow:W(9,'算'),
 lab4:W(10,'不'), v6:W(10,'更'), lab6:W(10,'IPv'),
 back:S(11).start+.12, pOut:S(12).start, chg:W(12,'变'),
 move:W(13,'比如'), gTag:W(13,'门牌'), swap:W(13,'换',1),
 home:S(14).start, pre:W(14,'开头'), fence:W(14,'只'),
 toGate:S(15).start, big:W(15,'村口'), retag0:W(15,'全家')+.6, note:W(15,'大门牌'),
 pat:S(16).start+.18, leave:S(16).start+.75, doors:S(17).start+.05, ask:W(17,'每')
};
T.retag1=T.note+.55;

/* ---------------- camera (continuous; ground pinned) ---------------- */
// [t0, dur, scale, cx]
const CAM=[[.2,1.9,1.1,540],[S(2).start+.05,1.0,1.6,560],[T.flash,.18,1.42,508],[T.run4,.6,1.42,508],[T.tagUp,.7,1.42,508],
 [T.tagFly,.9,1.42,508],[T.pIn+.1,.3,1.42,508],[T.move,1.35,1.0,2025],
 [T.home,.001,1.25,525],[T.toGate,.001,1.15,-945],[T.retag0-.35,.5,1.15,-945],[T.leave-.1,.7,1.3,-930]];
function bitWX(t){ // bit world x (also drives the follow camera)
 if(t<T.toGate)return lerp(1000,BIT_X,eio((t-T.run4)/.62));
 if(t<T.leave)return lerp(-1640,-1170,eio((t-(T.toGate+.25))/1.35));
 return lerp(-1170,DOORS_X,eio((t-T.leave)/2.1));}
function camAt(t){let s=1,cx=540;
 for(const k of CAM){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,k[3],e);}
 const fw=eio((t-(T.leave-.1))/.6);if(fw>0)cx=lerp(cx,bitWX(t)+(t<T.leave+1.4?-60:0)*(1-eio((t-T.leave-1.2)/.8)),fw);
 return {s,cx};}
const sx=(x,c)=>540+(x-c.cx)*c.s, sy=(y,c)=>GY+(y-GY)*c.s;

/* ---------------- build ---------------- */
const world=$('world');
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;(host||world).appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}
// ground details in world (move with the camera), floor below is screen-space
div('', 'position:absolute;left:-4000px;top:'+GY+'px;width:9000px;height:700px;background:repeating-linear-gradient(90deg,rgba(217,168,108,0) 0 170px,rgba(217,168,108,.35) 170px 176px)');
div('', 'position:absolute;left:-4000px;top:'+(GY+40)+'px;width:9000px;height:300px;background:radial-gradient(ellipse 22px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/190px 60px')
// scene 1: phone on a desk
const desk=div('', 'position:absolute;left:-200px;top:'+GY+'px;width:1480px;height:700px;background:#c98a5a repeating-linear-gradient(180deg,transparent 0 120px,rgba(122,84,46,.25) 120px 126px);border-top:14px solid #a8693a');
const phone=div('', 'position:absolute;left:390px;top:'+(GY-610)+'px;width:300px;height:580px;transform-origin:150px 580px');
phone.innerHTML='<div style="position:absolute;inset:0;border-radius:44px;background:#3b2a5e;box-shadow:0 18px 0 rgba(59,42,94,.18)"></div>'+
 '<div id="pscr" style="position:absolute;left:16px;top:16px;right:16px;bottom:16px;border-radius:32px;background:linear-gradient(160deg,#9cc3f2,#dbe8fb 55%,#fff1c7)">'+
 [0,1,2,3,4,5,6,7].map(i=>'<div style="position:absolute;left:'+(28+(i%3)*80)+'px;top:'+(120+Math.floor(i/3)*90)+'px;width:56px;height:56px;border-radius:16px;background:'+['#f5b3c3','#c3cfa9','#fffaf0','#c7bfd6','#ecc58f','#fffaf0','#b4c3d6','#f2b632'][i]+';opacity:.9"></div>').join('')+
 '<div style="position:absolute;left:84px;top:40px;width:100px;height:22px;border-radius:11px;background:rgba(59,42,94,.25)"></div></div>'+
 '<div id="pplate" style="position:absolute;left:40px;top:430px;width:220px;height:70px;border-radius:14px;background:#fff1c7;border:6px solid #f2b632;text-align:center;font-size:32px;font-weight:900;color:#3d7bd9;line-height:58px">'+PLATE0+'</div>'+
 '<div id="pside" style="position:absolute;inset:0;border-radius:44px;background:linear-gradient(90deg,#4a3a70,#5d4c86 50%,#4a3a70);opacity:0"></div>';
const stand=div('', 'position:absolute;left:470px;top:'+(GY-40)+'px;width:140px;height:40px;border-radius:12px 12px 0 0;background:#8a6a48');
// scene 2: home village
const fenceWrap=div('', 'position:absolute;left:0;top:0;width:0;height:0');
const fence=mount(K.fence.svg('fence',{width:820}),fenceWrap);
const houses=[305,515,720].map((x,i)=>({x,el:mount(K.castle.svg('h'+i,{kind:'home',scale:.95})),ip:['192.168.1.2','192.168.1.5','192.168.1.9'][i]}));
const hplates=houses.map(h=>div('plate small','position:absolute;left:'+(h.x-84)+'px;top:'+(GY-240)+'px;width:168px;text-align:center;font-size:26px;font-weight:900;padding:6px 0;border-radius:12px;background:#dbe8fb;border:4px dashed #3d7bd9;color:#3d7bd9;white-space:nowrap','<b style="color:#3d7bd9">192.168</b><span style="color:#5a6f9a">'+h.ip.slice(7)+'</span>'));
const castle=mount(K.castle.svg('castle',{kind:'home',scale:1.6}));
const post=div('', 'position:absolute;left:0;top:0;width:0;height:0');
post.innerHTML='<div style="position:absolute;left:-7px;top:-300px;width:14px;height:300px;border-radius:6px;background:#a8693a;border:4px solid #3b2a5e"></div>'+
 '<div id="plate" style="position:absolute;left:-118px;top:-340px;width:236px;height:64px;border-radius:14px;background:#dbe8fb;border:5px solid #3d7bd9;transform-origin:118px 0"><div id="plateT" style="position:absolute;left:0;right:0;top:9px;text-align:center;font-size:31px;font-weight:900;color:#3d7bd9;white-space:nowrap"></div></div>';
// held tag (shot 5) and the dashed link (shot 7)
const htag=div('', 'position:absolute;left:0;top:0;width:180px;height:56px;margin:-28px 0 0 -90px;border-radius:12px;background:#dbe8fb;border:5px solid #3d7bd9;transform-origin:90px 28px;text-align:center;font-size:30px;font-weight:900;color:#3d7bd9;line-height:46px;white-space:nowrap','');
htag.style.zIndex=5;
const link=div('', 'position:absolute;left:0;top:0;width:0;height:0','<svg width="1" height="1" style="overflow:visible;position:absolute"><path id="linkP" fill="none" stroke="#3d7bd9" stroke-width="5" stroke-dasharray="12 12" stroke-linecap="round"/></svg>');
// scene 3: cafe village
const cafeV=mount(K.village.svg('cafeV',{houses:4,fence:false,scale:1.5}));
const cafeCup=div('', 'position:absolute;left:2370px;top:'+(GY-120)+'px;width:0;height:0','<div style="position:absolute;left:-60px;top:20px;width:120px;height:14px;border-radius:6px;background:#a8693a;border:4px solid #3b2a5e"></div><div style="position:absolute;left:-8px;top:34px;width:16px;height:86px;background:#8a6a48;border:3px solid #3b2a5e"></div><svg width="120" height="110" viewBox="0 0 120 110" style="position:absolute;left:-60px;top:-55px"><path d="M14 30 H86 Q84 92 50 94 Q16 92 14 30 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M85 42 Q112 42 108 60 Q104 76 80 70" fill="none" stroke="#3b2a5e" stroke-width="6"/><path d="M38 20 q-8 -10 0 -18 M60 20 q-8 -10 0 -18" stroke="#c9b79a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>');
cafeV.parentNode.style.zIndex=-1;cafeCup.style.zIndex=-1;
const cafeGate=mount(K.gate.svg('cafeGate',{scale:1.1,sign:false}));
// scene 4: village gate with the big plate + guard's notebook
const gate=mount(K.gate.svg('gate',{scale:1.5,sign:false}));
const bigP=div('', 'position:absolute;left:'+(GATE_X-150)+'px;top:'+(GY-470)+'px;width:300px;height:84px;border-radius:18px;background:#dbe8fb;border:6px solid #3d7bd9;box-shadow:0 10px 0 rgba(59,42,94,.15);transform-origin:150px 0','<div style="position:absolute;left:0;right:0;top:11px;text-align:center;font-size:44px;font-weight:900;color:#3d7bd9;white-space:nowrap">'+BIG+'</div>');
const note=div('', 'position:absolute;left:'+(GATE_X+190)+'px;top:'+GY+'px;width:0;height:0',
 '<svg width="160" height="150" viewBox="0 0 160 150" style="position:absolute;left:-80px;top:-150px;overflow:visible"><rect x="22" y="70" width="116" height="80" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/><path d="M22 96 H138 M22 122 H138" stroke="#3b2a5e" stroke-width="3" opacity=".35"/>'+
 '<path d="M10 66 L80 54 L150 66 L150 30 L80 18 L10 30 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M80 18 V54" stroke="#3b2a5e" stroke-width="4"/>'+
 '<path d="M24 36 L66 30 M24 46 L66 40" stroke="#b9b3c4" stroke-width="4" stroke-linecap="round"/><path id="noteL" d="M94 32 L138 38" stroke="#3d7bd9" stroke-width="5" stroke-linecap="round" stroke-dasharray="48" stroke-dashoffset="48"/></svg>');
// scene 5: five doors
const DOORS=[[-235,0],[-118,-60],[0,-84],[118,-60],[235,0]];
const roads=DOORS.map((d,i)=>mount(K.road.svg('road'+i,{width:26})));
const doors=DOORS.map((d,i)=>mount(K.gate.svg('door'+i,{scale:.5,sign:false,guard:false})));
// the bit (world) + shadow
const bitSh=div('shadow');
const bitHost=div('host','top:'+GY+'px');
const bit=mount(K.bit.svg('bit',{scale:BS,body:'#c7bfd6'}),bitHost);
// close-up panel (shots 8-11): own wall + floor, ground pinned at GY
const panel=div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:linear-gradient(180deg,#e6eefb 0%,#f4ecf6 60%,#f8ecd6 100%)',
 '<div style="position:absolute;left:0;top:'+GY+'px;width:1080px;height:670px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 90px,#e0b57c 90px 96px);border-top:10px solid #d9a86c"></div>',$('stage'));
$('stage').insertBefore(panel,$('hud'));
const pz=div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px '+GY+'px',null,panel);pz.appendChild($('lab4'));pz.appendChild($('lab6'));
const v4=div('', 'position:absolute;left:90px;top:440px;width:770px;height:150px;transform-origin:0 0',null,pz);
const segs=[192,168,1,23].map((v,i)=>{const d=div('', 'position:absolute;left:'+(i*200)+'px;top:0;width:170px;height:150px;border-radius:22px;background:#dbe8fb;border:6px solid #3d7bd9;transform-origin:85px 150px','<div style="position:absolute;left:0;right:0;top:30px;text-align:center;font-size:76px;font-weight:900;color:#3d7bd9">'+v+'</div>',v4);
 const dot=i<3?div('', 'position:absolute;left:'+(i*200+177)+'px;top:118px;width:16px;height:16px;border-radius:8px;background:#3d7bd9',null,v4):null;
 const tk=div('', 'position:absolute;left:'+(i*200+5)+'px;top:178px;width:160px;height:70px',
  '<div style="position:absolute;left:0;right:0;top:0;height:10px;border-radius:5px;background:#c7bfd6"></div><div class="mk" style="position:absolute;left:0;top:-8px;width:8px;height:26px;margin-left:-4px;border-radius:4px;background:#3d7bd9"></div>'+
  '<div style="position:absolute;left:-6px;top:22px;font-size:28px;font-weight:700;color:#5a6f9a">0</div><div style="position:absolute;right:-12px;top:22px;font-size:28px;font-weight:700;color:#5a6f9a">255</div>',v4);
 return {d,dot,tk,v};});
const v6=div('', 'position:absolute;left:90px;top:700px;width:770px;height:150px;border-radius:22px;border:6px solid #3d7bd9;background:#dbe8fb;text-align:center;font-size:50px;line-height:64px;padding-top:8px;font-weight:900;color:#3d7bd9;white-space:nowrap','<div>2001:0db8:85a3:0000</div><div>0000:8a2e:0370:7334</div>',pz);
const bitPHost=div('host','top:'+GY+'px',null,pz);
const bitP=mount(K.bit.svg('bitP',{scale:1.5,body:'#c7bfd6'}),bitPHost);
const bitPSh=div('shadow',null,null,pz);bitPSh.style.top=GY+'px';

/* ---------------- poses ---------------- */
function walk(u,n){if(u<=0||u>=1)return {};const k=u*n*Math.PI;return {y:-Math.abs(Math.sin(k))*22,squash:-.08*Math.abs(Math.sin(k)),lean:4*Math.sin(k*2)*0,tailPhase:22*Math.sin(k)};}
function bitPose(t){
 const x=bitWX(t),base={x,y:0,envShow:1};
 let tag='',tagSolid=true;
 if(t<T.toGate){tag=t>=T.write&&t>=T.tagFly+.55?PLATE0:'';}
 else{const mid=T.retag0+(T.retag1-T.retag0)*.5;tag=t<T.retag0?PLATE0:t<mid?'':BIG;tagSolid=t>=T.pat+.15;}
 const d=[R.idleBreath(t,3),R.blinkAt(t,3)];
 if(t<T.toGate){
  d.push(walk((t-T.run4)/.62,4),{headTurn:-.8*(1-eio((t-T.run4-.6)/.3)),lean:-6*bump(c01((t-T.run4)/.62))});
  const lu=K.local(t,T.run4+.5,S(4).end-T.run4-.4);   // look up, jaw drop
  if(lu!=null){const w=eio(lu/.3);d.push({headTilt:-14*w,eyes:w>.4?'wide':'',mouth:w>.4?'o':'',squash:.15*bump(c01(lu/.25))});}
  const hu=K.local(t,T.tagUp-.05,.6);if(hu!=null)d.push({squash:-.12*bump(hu),y:-10*bump(hu),eyes:'wide'});
  if(t>=T.tagUp+.5&&t<T.tagFly)d.push({headTilt:-8,headTurn:.3});
  const su=K.local(t,T.tagFly+.4,.5);if(su!=null)d.push({squash:.22*bump(su),eyes:'happy'});
  if(t>=T.link&&t<T.pIn)d.push({headTurn:-.5,headTilt:-6});
 }else{
  if(t<T.leave)d.push(walk((t-(T.toGate+.25))/1.35,6),{headTurn:.7*(1-eio((t-T.toGate-1.5)/.3))});
  const pu=K.local(t,T.pat,.35);if(pu!=null)d.push({squash:.3*bump(pu),eyes:'happy'});
  if(t>T.pat+.4&&t<T.leave)d.push({eyes:'happy'});
  if(t>=T.leave){d.push(walk((t-T.leave)/2.1,10),{headTurn:-.8*(1-eio((t-T.leave-2.0)/.3))});
   const s0=T.leave+2.1,hu=K.local(t,s0,TOTAL-s0);   // hesitate: look left, right, left
   if(hu!=null){const k=(t-s0);d.push({headTurn:.75*Math.sin(k*2.6),headTilt:-10*eio(k/.6),squash:.12*bump(c01(k/.3)),mouth:k>1.4?'o':'',eyes:k>1.4?'wide':''});}}
 }
 return Object.assign(KC(base,...d),{tag,_solid:tagSolid});}
function applyBit(el,sh,p,show){el.style.visibility=show?'':'hidden';sh.style.visibility=show?'':'hidden';if(!show)return;
 K.bit.pose(el,p);const tg=el.querySelector('[data-part="tag"]');tg.setAttribute('stroke-dasharray',p._solid?'none':'7 5');
 const s=R.shadow(p);sh.style.left=s.x+'px';sh.style.top=GY+'px';sh.style.transform='scale('+(s.scaleX*1.2).toFixed(3)+','+s.scaleY.toFixed(3)+')';sh.style.opacity=s.opacity;}
function castleX(t){return lerp(HOME_X,CAFE_X,eio((t-T.move)/1.3));}
function plateText(t){return t>=T.swap+.17?PLATE1:PLATE0;}

/* ---------------- render ---------------- */
function vis(el,on){el.style.visibility=on?'':'hidden';}
function render(t){
 t=clamp(t,0,TOTAL);
 const c=camAt(t);
 world.style.transform='translate(540px,'+GY+'px) scale('+c.s.toFixed(4)+') translate('+(-c.cx).toFixed(1)+'px,'+(-GY)+'px)';
 
 const preA=1-eio((t-T.flash+.15)/.35),pre=preA>0;
 // flash cut
 const fu=(t-T.flash+.06)/.36,fl=$('flash');fl.hidden=true;fl.style.opacity=fu<.3?fu/.3:1-(fu-.3)/.7;
 // scene 1
 vis(desk,false);vis(phone,pre);vis(stand,pre);[desk,phone,stand].forEach(e=>e.style.opacity=preA.toFixed(3));$('floor').style.background=pre&&preA>.5?'#c98a5a repeating-linear-gradient(180deg,transparent 0 120px,rgba(122,84,46,.25) 120px 126px)':'#ecc58f';$('floor').style.borderTopColor=pre&&preA>.5?'#a8693a':'#d9a86c';$('bgA').style.opacity=preA.toFixed(3);$('props').style.opacity=(1-preA).toFixed(3);
 if(pre){const tu=eio((t-S(2).start-.1)/.8);$('pside').style.opacity='0';
  const pg=win(t,W(1,'门牌号')-.05,S(2).start+.2,.12);$('pplate').style.opacity=pg.toFixed(3);$('pplate').style.transform='scale('+(.7+.3*eback(c01((t-W(1,'门牌号')+.05)/.3)))+')';
  $('pscr').style.filter='brightness('+(1+.08*Math.sin(t*3))+')';}
 // scene 2: castle + post plate
 const pFull=t>=T.pIn+.45&&t<T.pOut+.45,cOn=t>=T.flash-.15&&t<T.home&&!pFull, cX=castleX(t);
 const ci=K.local(t,T.flash+.04,.45);
 vis(castle,cOn);vis(post,cOn);const cfa=t>=T.pOut?eio((t-T.pOut-.45)/.3).toFixed(3):'1';const cin=(1-preA).toFixed(3);castle.style.opacity=t>=T.pOut?cfa:cin;post.style.opacity=t>=T.pOut?cfa:cin;
 if(cOn){const mv=K.local(t,T.move,1.3),hop=mv!=null?Math.abs(Math.sin(mv*Math.PI*3))*16*(1-mv*.3):0;
  const flashY=Math.max(win(t,T.ip-.05,T.ip+.9,.15),win(t,T.chg-.05,T.chg+.9,.15));
  K.castle.pose(castle,KC({x:cX,y:GY-hop,state:flashY>.5?'focus':'normal'},ci!=null?K.popIn(ci):null,mv!=null?{rot:3*Math.sin(mv*Math.PI*6)*(1-mv)}:null));
  const pu=c01((t-T.plateIn)/.4),px=cX-(HOME_X-POST_X);post.style.left=px+'px';post.style.top=(GY-hop)+'px';
  post.style.transform='scale('+(pu<=0?0:lerp(.35,1,eback(pu))).toFixed(3)+')';post.style.transformOrigin='0 0';vis(post,cOn&&pu>0&&!(t>T.gTag-.1&&t<T.swap-.25));
  const pl=$('plate'),sw=K.local(t,T.swap-.05,.45),fy=sw!=null?Math.abs(Math.cos(Math.PI*sw)):1;
  pl.style.transform='scaleY('+Math.max(.22,fy).toFixed(3)+')';$('plateT').textContent=plateText(t);
  pl.style.background=flashY>.5?C.yellowSoft:'#dbe8fb';pl.style.borderColor=flashY>.5?C.yellow:'#3d7bd9';}
 // held tag (shot 5) -> flies onto the envelope (shot 7)
 const bp=bitPose(t);
 const hOn=t>=T.tagUp&&t<T.tagFly+.55;htag.textContent=t>=T.write?PLATE0:'';vis(htag,hOn);
 if(hOn){const u=eo((t-T.tagUp)/.55),fu2=eio((t-T.tagFly)/.55);
  const x0=bp.x+40,y0=GY-150,x1=BIT_X+150,y1=GY-120,ex=bp.x+48*BS,ey=GY-36*BS;
  const x=lerp(lerp(x0,x1,u),ex,fu2),y=lerp(lerp(y0,y1,u)-60*bump(u),ey,fu2)-90*bump(fu2),s=lerp(lerp(.5,1.1,u),.95,fu2);
  htag.style.left=x+'px';htag.style.top=y+'px';htag.style.transform='scale('+s.toFixed(3)+') rotate('+(-6*fu2+3*Math.sin(t*3)*(1-fu2))+'deg)';}
 // link line envelope tag -> plate
 const lw=win(t,T.link,T.pIn+.4,.3),lk=$('linkP');vis(link,lw>0&&cOn);
 if(lw>0){const ex=bp.x+48*BS+95,ey=GY-36*BS-60,px=POST_X-118,py=GY-308,gu=eo((t-T.link)/.5);
  const mx=lerp(ex,px,gu),my=lerp(ey,py,gu);lk.setAttribute('d','M'+ex.toFixed(1)+' '+ey.toFixed(1)+' Q'+((ex+px)/2)+' '+(Math.min(ey,py)-40)+' '+mx.toFixed(1)+' '+my.toFixed(1));lk.style.strokeDashoffset=(-t*30).toFixed(1);}
 // bit in world
 const bOn=(t>=T.run4&&t<T.pIn+.2)||t>=T.toGate+.2;
 applyBit(bit,bitSh,bp,bOn);
 // home village (shot 14)
 const hv=t>=T.home&&t<T.toGate;vis(fenceWrap,hv);
 houses.forEach((h,i)=>{const u=K.local(t,T.home+.1+i*.12,.5);vis(h.el,hv);vis(hplates[i],hv);
  if(hv){const pp=u!=null?K.popIn(u):{};K.castle.pose(h.el,KC({x:h.x,y:GY,label:'',state:'normal'},pp,{scale:1}));
   hplates[i].style.transform='scale('+(u!=null?K.popIn(u).scale:1).toFixed(3)+')';
   const hi=win(t,T.pre,T.toGate+.2,.25);hplates[i].firstChild.style.background=hi>.5?C.yellowSoft:'';}});
 if(hv){K.fence.pose(fence,{x:115,y:GY-20});const g=win(t,T.fence,T.toGate+.4,.3);fenceWrap.style.filter=g>0?'drop-shadow(0 0 '+(14*g).toFixed(1)+'px #f2b632) drop-shadow(0 0 '+(6*g).toFixed(1)+'px #f2b632)':'';}
 // cafe village (shot 13)
 const cv=t>=T.move&&t<T.home;vis(cafeV,cv);vis(cafeCup,cv);vis(cafeGate,cv);
 if(cv){K.village.pose(cafeV,{x:1960,y:GY-235,label:'',scale:.85});
  const gu=K.local(t,T.gTag-.15,T.swap+.9-T.gTag);
  let gp={armRaise:0,tagText:PLATE1};if(gu!=null){const r=eio(c01(gu/.25))*(1-eio((gu-.82)/.18));gp={armRaise:r,tagText:PLATE1,eyes:gu>.5&&gu<.85?'happy':'',bob:.5*bump(c01((gu-.5)/.25))};}
  K.gate.pose(cafeGate,KC({x:CAFE_GATE,y:GY,look:-.6},K.idle(t,11),gp));}
 // village gate (shots 15-16)
 const gf=1-eio((t-T.leave+.15)/.35),gv=t>=T.toGate&&gf>.001;vis(gate,gv);gate.style.opacity=gf.toFixed(3);note.style.opacity=gf.toFixed(3);vis(bigP,gv);bigP.style.opacity=(1-eio((t-T.leave+.2)/.2)).toFixed(3);vis(note,gv);
 if(gv){const ru=K.local(t,T.retag0,T.retag1-T.retag0+.4);
  let gp={look:.5};if(ru!=null)gp=Object.assign(K.gate.retag(ru,PLATE0,BIG),{look:.5});
  const pu=K.local(t,T.pat,.35);if(pu!=null)gp={armRaise:.7*bump(pu),tagText:'',bob:.8*bump(pu),eyes:'happy',look:.5};
  K.gate.pose(gate,KC({x:GATE_X,y:GY,swing:0},K.idle(t,21),gp));
  const bu=c01((t-T.big)/.45);bigP.style.transform='scale('+(bu<=0?0:lerp(.35,1,eback(bu))).toFixed(3)+')';vis(bigP,gv&&bu>0&&t<T.leave);
  $('noteL').style.strokeDashoffset=(48*(1-eio((t-T.note)/.5))).toFixed(1);}
 // five doors (shot 17)
 const dv=t>=T.doors+.3;
 DOORS.forEach((d,i)=>{const u=K.local(t,T.doors+.3+i*.09,.5);vis(doors[i],dv);vis(roads[i],dv);if(!dv)return;
  K.gate.pose(doors[i],KC({x:DOORS_X+d[0],y:GY-150+d[1]*1.6,state:'gray',swing:[-.6,-.3,0,.3,.6][i]*eio((t-T.ask)/.4)},u!=null?K.popIn(u):(t<T.doors?{scale:0}:null)));
  K.road.pose(roads[i],{from:[DOORS_X,GY+70],to:[DOORS_X+d[0],GY-154+d[1]*1.6],bend:d[0]*.12,progress:eo((t-T.doors-.15-i*.06)/.6),state:'gray'});});
 // close-up panel
 const pin=eio((t-T.pIn)/.25),pout=eio((t-T.pOut)/.45),pOn=pin>0&&pout<1;
 panel.style.visibility=pOn?'':'hidden';panel.style.opacity=(pin*(1-pout)).toFixed(3);
 if(pOn){pz.style.transform='none';
  const v6u=eio((t-T.v6)/.5);v6.style.opacity=v6u.toFixed(3);
  vis(v6,t>=T.v6+.01);
  segs.forEach((s,i)=>{const u=c01((t-T.seg[i]+.08)/.45);s.d.style.transform='translateY('+(-30*bump(u)).toFixed(1)+'px) scale('+(1+.12*bump(u)).toFixed(3)+')';
   s.d.style.borderColor=u>0&&u<1?C.yellow:'#3d7bd9';
   const tu=c01((t-T.tick-i*.14)/.35);s.tk.style.opacity=(tu*(1-c01((t-T.lab4)/.3))).toFixed(3);vis(s.tk,tu>0&&t<T.lab4+.3);
   const mv=eio((t-T.tickVal-i*.08)/.5);s.tk.querySelector('.mk').style.left=(160*lerp(0,s.v/255,mv)).toFixed(1)+'px';});
  const tb=Math.min(T.back,T.v6-1.0),bx=lerp(540,330,eio((t-tb)/1.0)),bk=K.local(t,tb,1.0),bs=lerp(1.9,1.05,eio((t-tb)/1.0));
  const pp=KC({x:bx,y:0,envShow:1,tag:PLATE0},R.idleBreath(t,5),R.blinkAt(t,5),{headTilt:-10,headTurn:-.4},
   bk!=null?{y:-46*Math.abs(Math.sin(bk*Math.PI*2)),squash:.2*Math.abs(Math.cos(bk*Math.PI*2))*bump(bk),eyes:'wide',mouth:'o'}:null,
   t>T.cnt1-.1&&t<T.lab4?{eyes:'wide',mouth:'o'}:null,{scale:bs});
  K.bit.pose(bitP,pp);bitP.querySelector('[data-part="tag"]').setAttribute('stroke-dasharray','none');
  const s2=R.shadow(pp);bitPSh.style.left=s2.x+'px';bitPSh.style.transform='scale('+(s2.scaleX*1.1*bs).toFixed(3)+','+(s2.scaleY*bs).toFixed(3)+')';}
 // HUD: card, counter, labels
 const cw=win(t,T.ip,S(6).end,.25),cd=$('card');cd.hidden=cw<=.001;cd.style.opacity=cw;cd.style.transform='scale('+(.6+.4*eback(c01((t-T.ip)/.4)))+')';
 const kw=win(t,T.cntShow,T.lab4,.25),ct=$('counter');ct.hidden=kw<=.001;ct.style.opacity=kw;
 if(kw>0){const u=c01((t-T.cnt0)/(T.cnt1-T.cnt0)),n=u>=1?4294967296:Math.floor(Math.pow(2,32*eo(u)))-1;ct.textContent=String(Math.max(0,n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  ct.style.color=u>=1?C.blue:'#3b2a5e';ct.style.transform='scale('+(1+.08*bump(c01((t-T.cnt1)/.35)))+')';}
 [['lab4',T.lab4],['lab6',T.lab6]].forEach(([id,t0])=>{const w=win(t,t0,T.pOut,.25),e=$(id);e.hidden=w<=.001;e.style.opacity=w;});
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);sub.style.transform='translateX(-50%)';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
window.__sfx=()=>({click:[T.plateIn,T.write,...T.seg,T.swap+.17,T.retag0+(T.retag1-T.retag0)*.5,T.pat],ding:[T.cnt1]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);const b=bitPose(t);return {order:[t<T.flash?'phone':plateText(t),b.tag||'blank']};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
