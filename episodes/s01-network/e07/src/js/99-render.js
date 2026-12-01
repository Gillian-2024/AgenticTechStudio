(function(){
'use strict';
const G=window.__E07, {T,S,K,C,R,$,TOTAL,clamp,c01,lerp,eio,eo,eback,bump,win,L,TR,BK}=G;
// fixed camera: ground lines never move on screen; focus is done by dimming the other lane
// focus camera: shots 6-10 push in on the TCP lane, 11-12 on the UDP lane; the focused ground lands on y 1270
// wide: whole world x1.15 anchored on the lower ground (y 1270 never moves); focus: x1.7, the lane's ground lands on 1270,
// camera pans home side -> site side; every input is continuous in t so the pan never jumps
const KW=1.15, KZ=1.9;
function focus(t){return {a:win(t,T.s6-.1,T.s11,.45), b:win(t,T.s11,T.s13,.45)};}
function cxA(t){return 340+320*eio((t-T.open8+.9)/.8)-160*eio((t-T.reply8+.3)/.7);}
function cxB(t){return 340+160*eio((t-T.s12+.2)/.7);}
function camFor(t,g,w){const k=lerp(KW,KZ,w), cx=g===G.GA?cxA(t):cxB(t);
 const ax=lerp(490,cx,w), ay=lerp(G.GB,g,w), X=540-ax*k, Y=1270-ay*k;
 return 'translate('+X.toFixed(2)+'px,'+Y.toFixed(2)+'px) scale('+k.toFixed(4)+')';}
function laneDim(t,i){const f=focus(t);return 1-(i===1?f.a:f.b);}
function setTag(el,t,a,b,sc){const w=win(t,a,b,.25);el.hidden=w<=.001;if(el.hidden)return;el.style.opacity=w.toFixed(3);el.style.transform='scale('+(.6+.4*eback(c01((t-a)/.35))).toFixed(3)+')';}
const stage=$('stage');
G.L.forEach(l=>{l.sign.__s=l.sign;l.siteSign.__s=l.siteSign;});
G.sceneTexts=[...G.L.flatMap(l=>[l.sign,l.siteSign,...l.host.querySelectorAll('text')])];
function render(t){
 t=clamp(t,0,TOTAL);
 G.blobEls.forEach((el,i)=>{const b=G.BLOBS[i];el.style.transform='translate('+(Math.sin(t/b[4]*2)*24).toFixed(1)+'px,'+(Math.cos(t/b[4]*1.6)*18).toFixed(1)+'px)';});
 G.cloudEls.forEach((el,i)=>{el.style.transform='translateX('+(Math.sin(t/G.CLOUDS[i][3]*2+i)*30).toFixed(1)+'px)';});
 G.renderPhone(t);
 {const ph=$('phoneScene'),full=!ph.hidden&&Number(ph.style.opacity)>=.02;L.forEach(l=>l.host.style.visibility=full?'hidden':'');$('hudW').style.visibility=full?'hidden':'';}
 // castles, gate
 L.forEach((l,i)=>{
  {const f=focus(t),w=i===0?f.a:f.b;l.host.style.opacity=laneDim(t,i).toFixed(3);l.host.style.visibility=laneDim(t,i)<.01?'hidden':l.host.style.visibility;l.host.style.transform=camFor(t,l.g,w);}
  K.castle.pose(l.home,{x:G.HX,y:l.g-95});
  K.castle.pose(l.site,{x:G.SX,y:l.g-95,flagWave:t+i,flagText:''});
  const pitOn=t>=T.pit-.3;const pu=c01((t-T.pit+.3)/.4);
  [l.pit,l.lip].forEach(e=>{e.hidden=!pitOn;e.style.transform='scale('+eback(pu).toFixed(3)+')';});
 });
 // gate: guard only reads the tag; nods in shot 10; peeks at the letter in shot 19
 {const g=L[0].gate;const ok=t>=T.s10&&t<T.s11;const peek=t>=T.letter19-.3;
  K.gate.pose(g,K.compose({x:G.GATE_X,y:G.GA+2,signLines:['203.* → 大城堡','192.* → 你家'],signHi:t>=T.gate6&&t<T.s7?0:-1,swing:ok?.6*eio(c01((t-T.s10)/.4)):0,
   bob:ok?Math.sin((t-T.s10)*8)*.6:0,eyes:peek&&t>=T.see19?'wide':''},BK(K.idle(t,40)),peek?{look:1,headTilt:14*eio(c01((t-T.letter19+.3)/.4))}:null));}
 // clerks
 const cp=G.clerkPoses(t);
 K.clerk.pose(L[0].clerkH,cp.hT);K.clerk.pose(L[0].clerkS,cp.sT);K.clerk.pose(L[1].clerkH,cp.hR);K.clerk.pose(L[1].clerkS,cp.sR);
 // mice
 const grn=G.greenOn(t);
 TR.forEach((tr,i)=>{const P=G.tripPose(tr,t,i);
  if(P&&grn&&P.state==='normal'){P.p.envState='ok';}
  if(P&&tr.bit&&t>=T.letter19){const u=c01((t-T.see19+.2)/.4);P.p=K.compose(P.p,{eyes:'wide',mouth:'o',squash:.15*u,headTurn:-1*u,flap:0});}
  G.applyTrip(tr,P);
  if(P)tr.el.style.filter=grn&&P.state==='normal'?'drop-shadow(0 0 10px #3f9a5f)':tr.el.style.filter;
 });
 {const f=focus(t);$('hudW').style.transform=f.a>=f.b?camFor(t,G.GA,f.a):camFor(t,G.GB,f.b);}
 G.renderBoards(t);G.renderQueue(t);G.renderRecap(t);
 // fixed labels
 setTag(G.tagTCP,t,T.tcp-.05,T.s8+.3);setTag(G.tagUDP,t,T.udp-.05,T.s12+.3);
 setTag(G.tagStable,t,T.s17+.1,T.s18+.05);setTag(G.tagNoWait,t,T.s17+.4,T.s18+.05);
 // shot 9 ordering slots at the site
 {const on=t>=T.s9&&t<T.s10+.3, w=win(t,T.s9,T.s10+.3,.25);
  const arr=r=>t>=r.t0+r.d*Math.abs(r.end-G.FROM)/Math.abs(G.TO-G.FROM);
  const txt=t>=T.order9?['4','5','6']:['4',arr(TR[14])?'5':'',arr(TR[13])?'6':''];
  G.slots.forEach((s,i)=>{s.hidden=!on;if(!on)return;s.style.opacity=w.toFixed(3);s.textContent=txt[i];
   s.style.borderStyle=txt[i]?'solid':'dashed';s.style.borderColor=t>=T.order9?C.green:txt[i]?C.ink:'#b9b3c4';});}
 {const a=win(t,T.reply8-.2,T.s9-.05,.2),b=win(t,T.s9-.05,T.re6+.6,.2),r=G.reply;r.hidden=a+b<=.001;r.textContent=b>a?'要 5':'要 4';r.style.opacity=Math.max(a,b).toFixed(3);r.style.borderColor=b>a?C.red:C.ink;}
 // shot 19 peek
 {const w=win(t,T.letter19-.15,TOTAL+1,.15);G.peek.hidden=w<=.001;G.peek.style.opacity=w.toFixed(3);
  G.peek.querySelector('b').style.color=t>=T.see19-.1?C.red:C.ink;}
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);
 // scenery text baked into kit parts (desk labels, flag, home sign) stays only while fully inside the text safe box
 {const sr=stage.getBoundingClientRect(),z=sr.width/1080;G.sceneTexts.forEach(e=>{e.style.visibility='';const r=e.getBoundingClientRect();if(!r.width)return;
  const x0=(r.left-sr.left)/z,x1=(r.right-sr.left)/z,y0=(r.top-sr.top)/z,y1=(r.bottom-sr.top)/z;
  if(x0<60||x1>890||y0<200||y1>1460||((e===e.__s)&&t>=T.s13&&t<T.s15+.2))e.style.visibility='hidden';});}
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
G.render=render;
window.__sfx=()=>({fall:TR.filter(r=>r.fall!=null).map(r=>r.fall),click:[...TR.filter(r=>r.dir>0).map(r=>r.t0-.1).filter(x=>x>0)].sort((a,b)=>a-b),ding:[T.order9]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);
 const lostA=TR.filter(r=>r.lane===0&&r.fall!=null&&t>=r.fall).length, lostB=TR.filter(r=>r.lane===1&&r.fall!=null&&t>=r.fall).length;
 return {order:[lostA,lostB,t>=T.order9?'4,5,6':'',t>=T.re5?'resent':'']};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const tt=(now-t0)/1000;render(tt);if(tt<TOTAL)requestAnimationFrame(loop);}
window.seek=function(x){stopped=true;render(Number(x)||0);};
render(0);requestAnimationFrame(loop);
})();
