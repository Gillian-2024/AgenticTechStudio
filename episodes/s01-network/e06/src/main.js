(function(){
'use strict';
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BK=(o)=>{if(o&&o.blink)o.blink=Math.min(o.blink,.55);return o;};
const BT=VoiceBeats(TIMELINE), W=(s,p,n)=>BT.at(s,p,n||0);
const K=S01Kit, C=K.C, R=MouseRig;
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
const GY=1240;                                   // ground line: fixed screen height at every zoom
const HOME_X=375, SITE_X=677, RAB_X=990;        // castles (world x)
const HOME_D=468, SITE_D=640, MID=555;           // where the bit stops
let CAMC={s:1.9,cx:565};
const scr=(x,y)=>[540+(x-CAMC.cx)*CAMC.s,GY+(y-GY)*CAMC.s];    // world -> screen at the current camera (HUD anchors)
const HOME_IP='192.168.1.23', SITE_IP='203.0.113.8';

/* ---------------- key times (all from the timeline) ---------------- */
const T={
 dash:W(1,'真正'), halt:W(1,'真正')+.35, no2:W(2,'不'), back2:W(2,'进门')+.1,
 st3:W(3,'喊'), n0:W(3,'在'), run3:W(3,'吗')-.05,
 open4:S(4).start+.15, st4:W(4,'回'), n1:W(4,'在'), run4:W(4,'你')+.02,
 st5:W(5,'这边'), run5:W(5,'回')+.02, n2:W(5,'在'), green:W(5,'在')+.12,
 ret6:S(6).start+.08, tcp:W(6,'TCP'), glow0:W(6,'乌龟'), glow1:W(6,'它'), st6:W(6,'信盖'), tuck:W(6,'塞进'), tagHi:W(6,'信封',1), arrow:W(6,'地址'),
 fl7:[W(7,'这'),W(7,'三'),W(7,'声')],
 s8:S(8).start, s9:S(9).start, run9:W(9,'不是'), tilt9:W(9,'一'), q10:W(10,'不'),
 s11:S(11).start, run11:W(11,'喊'), q11:W(11,'大城堡'), run12:W(12,'第三'), ok12:W(12,'收到'),
 s13:S(13).start, b100:W(13,'起始'), b300:W(13,'编号'), s14:S(14).start, s15:S(15).start,
 lift16:W(16,'就'), shake16:W(16,'喊'), s17:S(17).start, s18:S(18).start, rstamp:W(18,'打'), urun:W(18,'电话'), look18:W(18,'好像')
};
T.bOk=T.b300+.25; T.f0=T.s14+.1; T.f1=T.s14+.45; T.gate=T.s14+.7;

/* ---------------- tracks: [t0, dur, value], evaluated as a continuous chain ---------------- */
function chain(list,t,v0){let v=v0;for(const k of list){if(t<k[0])break;v=lerp(v,k[2],eio((t-k[0])/k[1]));}return v;}
const BIT=[[T.dash,.3,560],[T.back2,.65,HOME_D],[T.run3,.5,SITE_D],[T.run4,.5,HOME_D],[T.run5,.5,SITE_D],[T.ret6,.6,HOME_D],
 [T.s8+.08,.58,SITE_D],[T.s8+.7,.58,HOME_D],[T.s8+1.32,.58,SITE_D],[T.s9-.08,.45,HOME_D],[T.run9,.55,SITE_D],
 [T.run11,.6,HOME_D],[T.run12,.6,SITE_D],[T.s13+.1,.8,MID],[T.s15-.2,.5,455],[T.s18,.6,780]];
const RUNS=BIT.filter(k=>k[1]>.2&&k[1]<.7);       // trips with a hop cycle
const bitX=t=>chain(BIT,t,HOME_D);
// camera: [t0,dur,scale,cx]; screen = 540+(x-cx)*s, y = GY+(y-GY)*s (ground pinned)
// follow: lagged average of the bit position (deterministic, continuous in t)
function follow(t){let a=0;for(let i=0;i<6;i++)a+=bitX(t-i*.07);a/=6;return lerp(560,570,(a-HOME_D)/(SITE_D-HOME_D));}
// [t0,dur,scale,cx|null]; null = follow the bit; every blend starts from the current value, so no jumps
const CAM=[[S(6).start,.8,1.75,560],[S(8).start,.6,1.9,null],[T.s13,.8,1.75,560],[T.s15-.1,.7,1.75,560],[T.s18+.05,1.0,1.6,830]];
function camAt(t){let s=1.9,cx=follow(t);for(const k of CAM){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,k[3]==null?follow(t):k[3],e);}return {s,cx};}

/* ---------------- build ---------------- */
const world=$('world');
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;(host||world).appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}
div('', 'position:absolute;left:-3000px;top:'+(GY+30)+'px;width:8000px;height:300px;background:radial-gradient(ellipse 22px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/190px 60px');
const road=div('', 'position:absolute;left:'+(HOME_D-40)+'px;top:'+(GY+6)+'px;width:'+(SITE_D-HOME_D+80)+'px;height:18px;border-radius:9px;background:#e3b97f');
const rabbitC=mount(K.castle.svg('rabC',{kind:'home',scale:.9}));
const home=mount(K.castle.svg('home',{kind:'home',scale:1}));
const site=mount(K.castle.svg('site',{kind:'site',scale:.8}));
// door leaves over the big castle gate (open slowly in shot 14)
const GW=76*.8, GH=100*.8;
const leaves=[0,1].map(i=>div('', 'position:absolute;left:'+(SITE_X-GW/2+i*GW/2)+'px;top:'+(GY-GH)+'px;width:'+(GW/2)+'px;height:'+GH+'px;background:#d9a86c;border:3px solid #3b2a5e;border-radius:'+(i?'0 30px 0 0':'30px 0 0 0')+';transform-origin:'+(i?'100%':'0')+' 50%'));
const plate=div('', 'position:absolute;left:'+(SITE_X-60)+'px;top:'+(GY-152)+'px;width:120px;height:28px;border-radius:7px;background:#dbe8fb;border:3px solid #3d7bd9;text-align:center;font-size:17px;line-height:22px;font-weight:900;color:#3d7bd9;white-space:nowrap',SITE_IP);
const clerkH=mount(K.clerk.svg('clerkH',{kind:'tcp',scale:.55}));
const clerkS=mount(K.clerk.svg('clerkS',{kind:'tcp',scale:.55}));
const clerkR=mount(K.clerk.svg('clerkR',{kind:'udp',scale:.5}));
const CH=[HOME_X,GY-118],CSs=[SITE_X+55,GY-2];
const lg=[$('lg0'),$('lg1')];world.appendChild(lg[0]);world.appendChild(lg[1]);
const LG=[[440,GY-200],[640,GY-150]];LG.forEach((p,i)=>{lg[i].style.left=p[0]+'px';lg[i].style.top=(p[1]-50)+'px';});
lg.forEach(l=>{l.style.width='70px';l.style.height='50px';l.style.marginLeft='-35px';l.style.borderWidth='3px';l.firstChild.style.fontSize='24px';l.firstChild.style.lineHeight='32px';});
$('close').style.cssText='position:absolute;left:'+SITE_X+'px;top:'+(GY-186)+'px;margin-left:-48px;width:96px;padding:1px 0;border-radius:7px;background:#fffaf0;border:3px solid #3b2a5e;text-align:center;font-size:17px;font-weight:800;color:#3b2a5e;white-space:nowrap';
// three-trip arrows (shot 8) and the tag -> plate pointer (shot 6)
const svgNS='http://www.w3.org/2000/svg';
const arrows=div('', 'position:absolute;left:0;top:0;width:0;height:0','<svg width="1" height="1" style="overflow:visible;position:absolute"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#f2b632"/></marker>'+
 '<marker id="ahb" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#3d7bd9"/></marker></defs>'+
 [0,1,2].map(i=>'<path id="ar'+i+'" fill="none" stroke="#f2b632" stroke-width="6" stroke-linecap="round" marker-end="url(#ah)"/>').join('')+
 '<path id="ptr" fill="none" stroke="#3d7bd9" stroke-width="6" stroke-dasharray="12 12" stroke-linecap="round" marker-end="url(#ahb)"/></svg>');
const AR=[[HOME_D,SITE_D,GY+20],[SITE_D,HOME_D,GY+34],[HOME_D,SITE_D,GY+48]];
// runners (shots 15-17) behind the bit, then the bit, then the UDP mouse
const FUR=['#d6b896','#b4c3d6'];
const LANE=-40; // runners use a back lane so they never cross the bit or the clerk
const runners=FUR.map((c,i)=>{const sh=div('shadow');const el=mount(K.bit.svg('run'+i,{scale:.5,body:c}),div('host','top:'+(GY+LANE)+'px'));return {el,sh};});
const bitSh=div('shadow');
const bit=mount(K.bit.svg('bit',{scale:.85,body:'#c7bfd6'}),div('host','top:'+GY+'px'));
const udpSh=div('shadow');
const udp=mount(K.bit.svg('udpm',{scale:.55,body:'#dcbccb'}),div('host','top:'+GY+'px'));
world.appendChild($('close')); // sign on the top layer

/* ---------------- poses ---------------- */
function hop(u,n){if(u==null||u<=0||u>=1)return null;const k=u*n*Math.PI;return {y:-Math.abs(Math.sin(k))*18,squash:-.08*Math.abs(Math.sin(k)),tailPhase:22*Math.sin(k)};}
function shadowAt(sh,p,k,lane){const s=R.shadow(p);sh.style.left=s.x+'px';sh.style.top=(GY+(lane||0))+'px';sh.style.transform='scale('+(s.scaleX*k).toFixed(3)+','+(s.scaleY*k).toFixed(3)+')';sh.style.opacity=(s.opacity*(p.opacity==null?1:p.opacity)).toFixed(3);}
// envelope contents: which trip carries a letter, and where it is addressed
function carry(t){ // returns {letter, tag, flap, letterOut}
 const toSite=bitX(t+.001)>=bitX(t-.001)?null:null; // unused
 let letter='',flap=0,out=0;
 const inW=(a,b)=>t>=a&&t<b;
 if(inW(T.st3+.45,T.open4+.5)||inW(T.st4+.45,T.st5+.3)||inW(T.st5+.4,T.ret6)||t>=T.tuck+.05&&t<T.s13+.1)letter='tcp';
 // site clerk opens the first letter on arrival
 const o4=K.local(t,T.open4,.5);if(o4!=null){flap=bump(o4)*1.6;out=bump(o4);}
 const tu=K.local(t,T.tuck-.25,.75);if(tu!=null){flap=Math.min(1,bump(tu)*1.6);out=t<T.tuck+.05?0:1-eio((t-T.tuck-.05)/.3);}
 const tag=bitDest(t)===HOME_D?HOME_IP:SITE_IP;
 return {letter,flap:Math.min(1,flap),letterOut:out,tag};}
function bitDest(t){let d=MID;for(const k of BIT){if(t<k[0])break;d=k[2];}
 // while standing, address the next trip
 for(const k of BIT){if(k[0]>t&&k[1]>.2){return k[2];}}return d;}
function bitPose(t){
 const x=bitX(t),c=carry(t);
 const d=[R.idleBreath(t,3),BK(R.blinkAt(t,3))];
 let run=null;for(const k of RUNS){const u=K.local(t,k[0],k[1]);if(u!=null)run={u,dir:Math.sign(k[2]-bitX(k[0]-.001))};}
 if(run){d.push(hop(run.u,4),{headTurn:.8*run.dir,lean:5*run.dir*bump(run.u)});}
 const du=K.local(t,T.dash,.3);if(du!=null)d.push({lean:10*bump(du),headTurn:.9,squash:-.1*bump(du)});
 if(t>=T.halt&&t<T.back2)d.push({headTurn:-1,eyes:'wide',mouth:'o',squash:.12*bump(c01((t-T.halt)/.25))+.08*bump(c01((t-T.no2)/.3))});
 if(t>=T.back2&&t<T.back2+.65)d.push(hop((t-T.back2)/.65,4),{headTurn:-.8});
 const mu=K.local(t,T.s13+.1,.8);if(mu!=null)d.push(hop(mu,5),{headTurn:-.6});
 if(t>=T.s15&&t<T.s18)d.push({eyes:'happy',y:-8*Math.abs(Math.sin((t-T.s15)*4))});
 if(t>=T.s18){const lu=eio((t-T.look18+.4)/.4);d.push({headTurn:lu,headTilt:-8*lu,eyes:lu>.5?'wide':'',mouth:lu>.5?'o':''});}
 return K.compose({x,y:0,envShow:1,tag:c.tag,letter:c.letter,flap:c.flap,letterOut:c.letterOut},...d);}
function applyBit(el,sh,p,k,lane){K.bit.pose(el,p);shadowAt(sh,p,k,lane);}
// clerk stamping windows
const STH=[T.st3,T.st5,T.st6],STS=[T.st4];
function clerkPose(t,seed,stamps,extra){const d=[BK(K.idle(t,seed)),{letterText:'',deskText:'TCP'}];
 for(const s of stamps){const u=K.local(t,s,.6);if(u!=null)d.push(K.clerk.stamp(u));}
 return K.compose({y:0},...d,...(extra||[]));}

/* ---------------- render ---------------- */
/* number stays in its card until the flying copy clears the card bottom */
const FLYOUT=.12;
function vis(el,on){el.style.visibility=on?'':'hidden';}
function setNote(i,o){const n=$('n'+i);n.hidden=!(o.show>0);if(!o.show)return;n.style.opacity=o.show.toFixed(3);
 n.style.transform='scale('+(o.scale||1).toFixed(3)+')';n.style.background=o.state==='ok'?C.greenSoft:o.state==='focus'?C.yellowSoft:C.paper;
 n.style.borderColor=o.state==='ok'?C.green:o.state==='focus'?C.yellow:C.ink;}
function noteState(t,i){
 const tin=[T.n0,T.n1,T.n2][i];if(t<tin-.08)return {show:0};
 const pop=eback(c01((t-tin+.08)/.35));
 let state=t>=T.green?'ok':'normal',show=1,scale=lerp(.4,1,pop);
 // shot 7: flash in sequence; shot 8: each trip
 scale+=.1*bump(c01((t-T.fl7[i])/.35));
 scale+=.08*bump(c01((t-(T.s8+.08+i*.62))/.58));
 // replay (shots 9-12): revert to plain, show only the shouts so far
 if(t>=T.s9&&t<T.s13){const on=[T.s9,T.s11,T.run12-.1][i];state='normal';show=t>=on?1:.3;
  if(t>=on&&t<on+.4)scale+=.1*bump(c01((t-on)/.4));if(t>=T.ok12)state='ok';}
 // shot 16: lift the first note
 const lw=win(t,T.lift16-.15,T.shake16+.9,.25);if(lw>.5)state='focus';
 if(t>=T.s18)show*=1-eio((t-T.s18)/.35);
 return {show,scale,state};}
function render(t){
 t=clamp(t,0,TOTAL);
 const c=camAt(t);CAMC=c;
 world.style.transform='translate(540px,'+GY+'px) scale('+c.s.toFixed(4)+') translate('+(-c.cx).toFixed(1)+'px,'+(-GY)+'px)';
 $('flash').hidden=true;
 // castles
 const hf=1-eio((t-T.s18)/.5);
 K.castle.pose(home,{x:HOME_X,y:GY,label:'你家',opacity:hf});
 const go=eio((t-T.gate)/1.2);
 K.castle.pose(site,{x:SITE_X,y:GY,flagWave:t,gateOpen:go>0?1:0,flagText:''});
 {const q=scr(SITE_X,GY-390*.8),e=$('flagL');e.style.left=Math.min(q[0]+20,700)+'px';e.style.top=(q[1]-30)+'px';}
 leaves.forEach((l,i)=>{const s=1-.92*go;l.style.transform='scaleX('+s.toFixed(3)+')';vis(l,s>.05);});
 const rp=K.local(t,T.s18+1.05,.45);vis(rabbitC,t>=T.s18+1.05);K.castle.pose(rabbitC,K.compose({x:RAB_X,y:GY,label:''},rp!=null?K.popIn(rp):null));
 // clerks
 const glow=win(t,T.glow0,T.glow1+.3,.2);
 const hx=[];if(t>=T.s15&&t<T.s18&&!(t>T.lift16-.2&&t<T.shake16+.9)){const u=((t-T.s15)/.75)%1;hx.push(K.clerk.stamp(u));}
 if(t>=T.tilt9&&t<T.s11)hx.push({headTilt:14*eio((t-T.tilt9)/.3)});
 if(t>=T.s18)hx.push({look:eio((t-T.look18+.4)/.4)*1.2});
 const lean=win(t,T.halt-.15,T.back2+.3,.25);if(lean>0)hx.push({look:1.3*lean,headTilt:-8*lean});
 K.clerk.pose(clerkH,K.compose(clerkPose(t,7,STH,hx),{x:CH[0]+14*lean,y:CH[1]-34*lean,state:glow>.5?'focus':'normal'}));
 const sx=[];if(t>=T.q11&&t<T.ok12)sx.push({look:-1,headTilt:-10});
 const sk=K.local(t,T.shake16,.8);if(sk!=null)sx.push({look:1.2*Math.sin(sk*Math.PI*4),eyes:'happy'});
 if(t>=T.ok12&&t<T.s13)sx.push({eyes:'happy'});
 if(t>=T.s18)sx.push({look:eio((t-T.look18+.4)/.4)*1.2});
 K.clerk.pose(clerkS,K.compose(clerkPose(t,9,STS,sx),{x:CSs[0],y:CSs[1],state:glow>.5?'focus':'normal'}));
 if(hf<.01)clerkH.style.display='none';else if(hf<1)clerkH.style.opacity=hf.toFixed(3);
 [clerkH,clerkS].forEach(e=>e.style.filter=glow>0?'drop-shadow(0 0 '+(16*glow).toFixed(1)+'px #f2b632)':'');
 vis(clerkR,t>=T.s18+1.25);
 const ru=K.local(t,T.rstamp,.55);K.clerk.pose(clerkR,K.compose({x:RAB_X,y:GY-80,deskText:'',letterText:'',earFlop:.4*Math.sin(t*5)},BK(K.idle(t,13)),ru!=null?K.clerk.stamp(ru):{stamped:t>T.rstamp}));
 // ledgers (shot 14)
 const L=[t>=T.f0+.55?'100':'',t>=T.f1+.55?'300':''];
 lg.forEach((l,i)=>{const on=t>=T.s14-.05&&t<T.s18+.3;l.style.opacity=(1-c01((t-T.s18)/.3)).toFixed(3);vis(l,on);if(!on)return;const u=K.local(t,T.s14-.05+i*.15,.4);l.style.transform='scale('+(u!=null?K.popIn(u).scale:1).toFixed(3)+')';
  if(l.firstChild.textContent!==L[i])l.firstChild.textContent=L[i];});
 [['fly',T.f0,[205,610],scr(LG[0][0],LG[0][1]-25)],['fly2',T.f1,[475,610],scr(LG[1][0],LG[1][1]-25)]].forEach(([id,t0,a,b])=>{const u=(t-t0)/.55,e=$(id);e.hidden=!(u>0&&u<1);if(e.hidden)return;
  const k=eio(u),y=lerp(a[1],b[1],k)-20*bump(u);e.hidden=y<400;e.style.left=lerp(a[0],b[0],k)+'px';e.style.top=y+'px';});
 vis($('close'),t>=T.s15);$('close').style.transform='scale('+(K.popIn(c01((t-T.s15-.1)/.4)).scale||0.0001).toFixed(3)+')';
 // arrows
 [0,1,2].forEach(i=>{const p=$('ar'+i),a=AR[i],u=eio((t-(T.s8+.08+i*.62))/.55),on=t>=T.s8&&t<T.s9;vis(p,on&&u>0);if(!on||u<=0)return;
  const x1=lerp(a[0],a[1],u);p.setAttribute('d','M'+a[0]+' '+a[2]+' L'+x1.toFixed(1)+' '+a[2]);});
 const pw=win(t,T.arrow,S(7).start+.3,.25),ptr=$('ptr');vis(ptr,pw>0);
 if(pw>0){const ex=HOME_D+36,ey=GY-30,px=SITE_X,py=GY-124,g=eo((t-T.arrow)/.45);const mx=lerp(ex,px,g),my=lerp(ey,py,g);
  ptr.setAttribute('d','M'+ex+' '+ey+' Q'+((ex+px)/2)+' '+(Math.min(ey,py)-120)+' '+mx.toFixed(1)+' '+my.toFixed(1));ptr.setAttribute('stroke-width',4);ptr.style.strokeDashoffset=(-t*30).toFixed(1);ptr.style.opacity=pw.toFixed(3);}
 const ph=win(t,T.tagHi,S(6).end,.2);plate.style.background=ph>.5?C.blue:'#dbe8fb';plate.style.color=ph>.5?C.paper:C.blue;
 // bit
 const bp=bitPose(t);applyBit(bit,bitSh,bp,1);
 const tg=bit.querySelector('[data-part="tag"]'),tt=bit.querySelector('[data-part="tagText"]');tg.setAttribute('fill',ph>.5?C.blue:C.blueSoft);tt.setAttribute('fill',ph>.5?C.paper:C.blue);
 // runners: even go home -> site (into the open gate), odd come back out
 runners.forEach((r,i)=>{const P=1.5,u0=(t-T.s15-.2-i*.75)/P,u=u0-Math.floor(u0);
  let on=t>=T.s15+.2+i*.75,op=on?Math.min(c01(u/.1),c01((1-u)/.12)):0;if(t>=T.s18)op*=1-eio((t-T.s18)/.4);
  const fw=true,x=lerp(500,SITE_X,u);
  if(op<.02){r.el.style.display='none';r.sh.style.opacity=0;return;}
  const p=K.compose({x,y:0,envShow:1,tag:fw?SITE_IP:HOME_IP,letter:'tcp',opacity:op},hop(u,6),{headTurn:fw?.8:-.8},BK(R.blinkAt(t,20+i)));
  applyBit(r.el,r.sh,p,.7,LANE);});
 // UDP mouse (shot 18): rabbit stamps, mouse runs off to the right without waiting
 const uu=(t-T.urun)/.9,uop=t>=T.rstamp+.3?Math.min(c01((t-T.rstamp-.3)/.2),1-c01((uu-.75)/.25)):0;
 if(uop<.02){udp.style.display='none';udpSh.style.opacity=0;}
 else{const p=K.compose({x:lerp(RAB_X-40,1090,eio(c01(uu))),y:0,envShow:1,tag:'',letter:'udp',opacity:uop},hop(c01(uu),5),{headTurn:.9});applyBit(udp,udpSh,p,.8);}
 // HUD: notes, TCP tags, bubbles
 for(let i=0;i<3;i++)setNote(i,noteState(t,i));
 [[T.b100,T.f0,'n0'],[T.b300,T.f1,'n1']].forEach(([t0,tf,id])=>{const b=$(id).querySelector('.num'),u=c01((t-t0+.05)/.35);b.style.visibility=u>0&&t<tf+FLYOUT?'':'hidden';b.style.transform='scale('+(.4+.6*eback(u)).toFixed(3)+')';});
 {const b=$('n2').querySelector('.badge'),u=c01((t-T.bOk+.05)/.35);b.hidden=!(u>0);b.style.transform='scale('+(.4+.6*eback(u)).toFixed(3)+')';}
 const tw=win(t,T.tcp-.05,S(7).end,.25);['tcp0','tcp1'].forEach((id,i)=>{const e=$(id);e.hidden=tw<=.01;e.style.opacity=tw.toFixed(3);const a=i?scr(CSs[0]-60,CSs[1]-140):scr(CH[0],CH[1]-150);e.style.top=(a[1]-(i?120:30))+'px';e.style.left=Math.min(a[0],820)+'px';
  e.style.transform='scale('+(.6+.4*eback(c01((t-T.tcp+.05)/.35))).toFixed(3)+')';});
 const bubs=[[0,T.q10-.05,T.s11,'？',''],[1,T.q11-.05,T.s13,t>=T.ok12?'✓':'？',t>=T.ok12?'ok':''],[2,T.halt-.05,T.back2+.3,'！','big']];
 bubs.forEach(([i,a,b,s,cls])=>{const e=$('bub'+i),w=win(t,a,b,.2);e.hidden=w<=.01;if(e.hidden)return;e.textContent=s;e.className='bub'+(cls?' '+cls:'');
  const q=i===1?scr(CSs[0]-40,CSs[1]-140):scr(CH[0]+(i===2?60:40),CH[1]-150);e.style.left=clamp(q[0],120,830)+'px';e.style.top=(q[1]-(i===2?190:150))+'px';e.style.opacity=w.toFixed(3);
  const pu=Math.max(c01((t-a)/.35),i===1?c01((t-T.ok12+.02)/.35):0);e.style.transform='scale('+(.5+.5*eback(pu)).toFixed(3)+')';});
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);sub.style.transform='translateX(-50%)';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
function notesShown(t){return [T.n0,T.n1,T.n2].filter(x=>t>=x-.08).length;}
window.__sfx=()=>({click:[T.st3+.21,T.st4+.21,T.st5+.21,T.st6+.21,T.b100,T.b300,T.rstamp+.21],ding:[T.green]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);const b=[T.b100,T.b300].filter(x=>t>=x-.05).length;
 return {order:[notesShown(t),b,t>=T.f0+.55?'100':'',t>=T.f1+.55?'300':'',t>=T.gate?'open':'closed']};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
