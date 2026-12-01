(function(){
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE);
const W=(shot,ph,n)=>BT.at(shot,ph,n||0);   // time a phrase is spoken
const R=MouseRig;
const stage=document.getElementById('stage');
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
// vertical layout: world/hook coords stay in the 1920x1080 design space; stage centred on x=540, row ~860px wide (text alone stays in the safe box)
const SX=540, SYW=1065, KW=.78, SYH=1020, KH=1;
addEventListener('resize',fit);fit();
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), c01=x=>clamp(x,0,1);
const lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>{x=c01(x);return 1-Math.pow(1-x,3);};
const eback=x=>{x=c01(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const INK='#3b2a5e';
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));

/* ---------------- background ---------------- */
const BLOBS=[[180,330,360,'#ffe1bd',7.3],[930,260,320,'#fbd6c6',8.9],[880,1150,280,'#ffe8c9',6.1],[200,1500,240,'#f6dcc0',9.7]];
const blobEls=BLOBS.map(b=>{const d=document.createElement('div');d.className='blob';
 d.style.cssText='left:'+(b[0]-b[2])+'px;top:'+(b[1]-b[2])+'px;width:'+2*b[2]+'px;height:'+2*b[2]+'px;background:radial-gradient(circle,'+b[3]+' 0%,'+b[3]+' 45%,rgba(248,236,214,0) 70%)';
 $('bg').appendChild(d);return d;});
for(let r=0;r<14;r++)for(let i=0;i<26;i++){const d=document.createElement('div');d.className='board';d.style.left=(-1400+i*340+(r%2)*170)+'px';d.style.top=(880+r*78)+'px';$('world').insertBefore(d,$('zone'));}
/* ---------------- mice ---------------- */
const VALS=[5,2,4,6,1,3];
const FUR={5:'#c7bfd6',2:'#d6b896',4:'#b4c3d6',6:'#dcbccb',1:'#c3cfa9',3:'#d6c79c'};
const FUR2={1:'#d9c3a5',2:'#bcc9b7',3:'#cdbfdc',4:'#e0c2b4',5:'#b9c7d9',6:'#d8cfa2'};
const DX=190, FLOOR=820, slotX=i=>960+(i-2.5)*DX;
const DEMO_OFF=2700, slotX2=i=>slotX(i)+DEMO_OFF;
// far props on the floor + lamp pools (repeat for the demo row)
const PROPS=[['spool',520,1330],['book',810,1330],['teacup',1110,1330],['yarn',1400,1330],['button',660,1520],['cheese',960,1520],['berry',1260,1520]];   // below the subtitle band (y 1350-1440 on screen)   // symmetric about x=960, all ~130x100
const PROP_SVG={cheese:'<svg width="130" height="100" viewBox="0 0 150 115"><path d="M8 88 L140 88 L140 44 L60 8 Z" fill="#ffd36b" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><circle cx="96" cy="64" r="11" fill="#f2b84a"/><circle cx="62" cy="46" r="7" fill="#f2b84a"/></svg>',
 spool:'<svg width="130" height="100" viewBox="-20 0 150 115"><rect x="16" y="8" width="78" height="14" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/><rect x="26" y="22" width="58" height="66" fill="#ff9a8a" stroke="#3b2a5e" stroke-width="6"/><rect x="16" y="88" width="78" height="14" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/></svg>',
 book:'<svg width="130" height="100" viewBox="0 0 150 115"><rect x="10" y="52" width="130" height="40" rx="6" fill="#d9776a" stroke="#3b2a5e" stroke-width="6"/><rect x="18" y="60" width="112" height="10" fill="#fffaf0"/><rect x="20" y="14" width="112" height="40" rx="6" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6"/><rect x="28" y="22" width="96" height="10" fill="#fffaf0"/><rect x="104" y="14" width="10" height="40" fill="#3b2a5e" opacity=".35"/></svg>',
 yarn:'<svg width="130" height="100" viewBox="0 0 130 100"><circle cx="60" cy="52" r="42" fill="#e98fae" stroke="#3b2a5e" stroke-width="6"/><path d="M26 34 Q60 52 96 36 M20 56 Q60 74 100 54 M34 84 Q62 60 74 12" stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M98 70 Q118 78 112 94 Q104 98 124 96" stroke="#e98fae" stroke-width="6" fill="none" stroke-linecap="round"/></svg>',
 button:'<svg width="130" height="100" viewBox="0 0 130 100"><circle cx="65" cy="52" r="42" fill="#7fb7a4" stroke="#3b2a5e" stroke-width="6"/><circle cx="65" cy="52" r="28" fill="none" stroke="#3b2a5e" stroke-width="4" opacity=".45"/><circle cx="54" cy="41" r="6" fill="#3b2a5e"/><circle cx="76" cy="41" r="6" fill="#3b2a5e"/><circle cx="54" cy="63" r="6" fill="#3b2a5e"/><circle cx="76" cy="63" r="6" fill="#3b2a5e"/></svg>',
 teacup:'<svg width="130" height="100" viewBox="0 0 130 100"><ellipse cx="58" cy="88" rx="52" ry="9" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M18 30 H98 Q96 80 58 82 Q20 80 18 30 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M97 42 Q122 42 118 58 Q114 72 92 66" fill="none" stroke="#3b2a5e" stroke-width="6"/><ellipse cx="58" cy="30" rx="40" ry="7" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/><path d="M46 18 q-6 -8 0 -14 M66 18 q-6 -8 0 -14" stroke="#c9b79a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
 berry:'<svg width="130" height="100" viewBox="0 0 130 100"><path d="M65 96 Q22 70 26 40 Q30 22 65 26 Q100 22 104 40 Q108 70 65 96 Z" fill="#e8605a" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M44 30 L65 14 L86 30 L74 34 L65 24 L56 34 Z" fill="#6fae5e" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="3.5" fill="#ffe9a8"/><circle cx="78" cy="50" r="3.5" fill="#ffe9a8"/><circle cx="64" cy="64" r="3.5" fill="#ffe9a8"/><circle cx="52" cy="74" r="3.5" fill="#ffe9a8"/><circle cx="76" cy="74" r="3.5" fill="#ffe9a8"/></svg>',
 crumbs:'<svg width="120" height="40" viewBox="0 0 120 40"><circle cx="20" cy="24" r="9" fill="#f2c27a" stroke="#3b2a5e" stroke-width="4"/><circle cx="58" cy="16" r="6" fill="#f2c27a" stroke="#3b2a5e" stroke-width="4"/><circle cx="92" cy="28" r="8" fill="#f2c27a" stroke="#3b2a5e" stroke-width="4"/></svg>'};
const propEls=[],rugEls=[];
[0,DEMO_OFF].forEach(o=>{PROPS.forEach(([k,x,y])=>{const d=document.createElement('div');d.className='prop';d.innerHTML=PROP_SVG[k];d.style.left=(x+o)+'px';d.style.top=y+'px';$('world').insertBefore(d,$('zone'));
  const sh=document.createElement('div');sh.className='pshadow';sh.style.left=(x+o)+'px';sh.style.top=(y+90)+'px';sh.style.width='130px';$('world').insertBefore(sh,d);propEls.push(d,sh);});
 const rug=document.createElement('div');rug.className='rug';rug.style.left=(slotX(0)-200+o)+'px';rug.style.width=(slotX(5)-slotX(0)+380)+'px';$('world').insertBefore(rug,$('zone'));rugEls.push(rug);
 const pool=document.createElement('div');pool.className='pool';pool.style.left=(960+o-760)+'px';$('world').insertBefore(pool,$('zone'));});

function mkMouse(host,id,body){const w=document.createElement('div');w.innerHTML=R.svg(id,{body});const el=w.firstChild;$(host).appendChild(el);
 const sh=document.createElement('div');sh.className='shadow';$('shadows').appendChild(sh);return {el,sh};}
const mice={},demo={};
VALS.forEach(v=>mice[v]=mkMouse('mice','m'+v,FUR[v]));
[1,2,3,4,5,6].forEach(v=>demo[v]=mkMouse('mice2','d'+v,FUR2[v]));
// hook peeker (no sign)
$('peek').innerHTML=R.svg('pk',{body:'#c7bfd6',sign:false,scale:.95});
const peekEl=$('pk');

/* ---------------- beat-timed insertions: step out -> bigger ones slide right -> walk into the gap ---------------- */
// Each event: v steps out (lands on 「出列」), each bigger mouse slides one slot right (lands on its word), v steps back in (lands on intoT).
const OUT_D=.45, IN_D=.45;
const LIFT=395, LSC=.08;   // lifted mouse rises above the row (clears a neighbour's sign top + bob) and grows 8%
const mkEv=(v,outT,shifts,intoT)=>({v,outT,shifts:shifts.map(([w,land,d])=>({v:w,land,d,t0:land-d})),intoT});
const EV=[
 mkEv(2,W(8,'出列'),[[5,W(8,'挪'),.55]],W(8,'插')),
 mkEv(4,W(9,'出列'),[[5,W(9,'挪'),.55]],W(9,'插')),
 mkEv(1,W(11,'出列'),[[6,W(11,'四只'),.5],[5,W(11,'全往'),.4],[4,W(11,'右'),.32],[2,W(11,'挪'),.25]],W(11,'挪')+.3),
 mkEv(3,W(13,'出列'),[[6,W(13,'6'),.45],[5,W(13,'5'),.42],[4,W(13,'4'),.4]],W(13,'插'))];
EV.forEach(e=>{e.t0=e.outT-OUT_D*.8;e.t1=e.intoT+IN_D*.25;});
// logical array: changes when the inserter lands in its slot
function orderAt(t){const o=VALS.slice();for(const e of EV){if(t<e.intoT)break;const j=o.indexOf(e.v),k=j-e.shifts.length;o.splice(j,1);o.splice(k,0,e.v);}return o;}
function evAt(t){for(const e of EV)if(t>=e.t0&&t<e.t1)return e;return null;}
// physical placement: {x, fwd 0..1, slide bob} for every mouse
function placeAt(t){const e=evAt(t);const base=e?(()=>{const o=VALS.slice();for(const f of EV){if(f===e)break;const j=o.indexOf(f.v),k=j-f.shifts.length;o.splice(j,1);o.splice(k,0,f.v);}return o;})():orderAt(t);
 const P={};base.forEach((v,i)=>P[v]={x:slotX(i),fwd:0,slide:0,dir:0,idx:i});
 if(!e)return {P,e};
 const j=base.indexOf(e.v);let moved=0;
 e.shifts.forEach(sh=>{const u=c01((t-sh.t0)/sh.d),q=P[sh.v];q.x+=DX*eio(u);q.slide=bump(u);q.dir=1;moved+=eio(u);});
 const iq=P[e.v];
 const out=eo((t-e.t0)/(OUT_D*.75));
 const tA=Math.max(...e.shifts.map(sh=>sh.land+.12)), dE=e.intoT+.08, dS=Math.min(dE-.22,Math.max(e.intoT-.34,tA));
 const back=eio((t-dS)/(dE-dS));
 iq.fwd=out*(1-back);
 // stays out in front, tracking the gap as it opens (walks a beat behind each slide)
 let lagMoved=0;e.shifts.forEach(sh=>{lagMoved+=eio((t-sh.t0-.12)/sh.d);});
 iq.x=slotX(j)-DX*Math.max(lagMoved,e.shifts.length*back);
 iq.walk=0;iq.dir=-1;
 return {P,e};}

const OUTL=[ // [inserter, compared, show, hide]
 ...EV.flatMap(e=>e.shifts.map(sh=>[e.v,sh.v,sh.t0-.25,sh.land+.12])),
 [4,2,W(9,'2 比 4')-.05,W(9,'插')-.2],
 [6,5,W(10,'6')-.1,W(10,'不动')+.3],
 [3,2,W(13,'插')-.35,S(13).end-.2]];
const ACTIVE=[[W(7,'出列'),S(8).end-.15,2],[S(9).start+.1,S(9).end-.25,4],[S(10).start+.1,S(10).end-.3,6],[S(11).start+.1,S(12).end-.3,1],[S(13).start+.1,S(13).end-.2,3]];
function activeAt(t){for(const a of ACTIVE)if(t>=a[0]&&t<a[1])return a;return null;}
const ZONE_EV=[[W(7,'出列'),2],[S(9).start+.1,3],[S(10).start+.1,4],[S(11).start+.1,5],[S(13).start+.1,6]];
const RP0=W(15,'左边'), RP1=W(15,'插'), RPstep=k=>RP0+k*(RP1-RP0)/5;
const CHEER0=S(14).start+.08;   // silent shot 14: everyone cheers
function zoneN(t){let n=0,prev=0,k=1;for(const [et,v] of ZONE_EV){if(t>=et){prev=n;n=v;k=eio((t-et)/.6);}}
 let z=lerp(prev,n,k);
 if(t>=RP0-.4&&t<S(15).end+.5){
  if(t<RP0)z=lerp(6,1,eio((t-RP0+.4)/.4));else{let m=1;for(let s=1;s<6;s++)if(t>=RPstep(s))m=s+1;const ls=RPstep(m-1);z=m===1?1:lerp(m-1,m,eio((t-ls)/.35));}}
 return z;}
const LOOKS=[ // [t0,t1,mouse,dir]
 [W(7,'出列'),S(7).end-.2,2,-1],[W(7,'出列')+.1,S(7).end-.2,5,1],
 ...EV.map(e=>[e.t0,e.intoT,e.v,-1]),
 [W(9,'2 比 4')-.1,W(9,'插'),2,1],
 [W(10,'6')-.1,W(10,'不动'),6,-1],[W(10,'6'),W(10,'不动'),5,1]];
const NOD4=[W(9,'小')-.05,.5];
const PUFF6=[W(10,'大')-.1,1.15];
const CHECK6=W(10,'不动')+.05;
const STARE=[S(12).start+.02,S(12).end-.05];   // silent shot 12: others stare at 1
const FLIP0=W(18,'插入')-.1;
const CH={1:'★',2:'插',3:'入',4:'排',5:'序',6:'★'};

/* shot 6: run-in from the right (the peeker looked right) + cards become signs */
const RUN0=W(6,'六只')-.15, RUN_D=1.0, runStart=i=>RUN0+(5-i)*.1;
const runOff=i=>{const k=c01((t_run-runStart(i))/RUN_D);return (1-eo(k))*1800;};let t_run=0;
function runXs(t){const k=c01((t-RUN0)/(RUN_D+.5));const off=(1-eo(k))*200;return [0,1,2,3,4,5].map(i=>slotX(i)+(i<3?-off:off));}
const runZoom=t=>lerp(.8,1,eio((t-RUN0+.25)/(RUN_D+.75)));   // world eases from 80% to 100% while the mice converge, so nobody leaves the frame
const MAT0=RUN0-.55;   // felt fades out completely before the mice trot in
const FLY0=W(6,'老鼠')-.1, FLY_D=.62, flyStart=k=>FLY0-.05, flyEnd=k=>flyStart(k)+FLY_D;

/* shot 16 demo row */
const D_LOOK0=W(16,'看'), D_END=W(16,'挪');
const DSTEP=(D_END-D_LOOK0)/5.2;
const dLook=j=>D_LOOK0+.05+(j-1)*DSTEP;
const dGreen=i=>i===0?D_LOOK0:dLook(i)+.45;
function zone2N(t){if(t<S(16).start-.5)return 0;let n=1;
 for(let j=1;j<=5;j++){const tn=dGreen(j);if(t>=tn)n=lerp(j,j+1,eio((t-tn)/.3));}
 return n;}
const BOW0=S(17).start+.02;

const GAPS=TIMELINE.shots.slice(0,-1).map((s,i)=>{const n=TIMELINE.shots[i+1];return s.line?[s.vo_end+.08,n.line?n.vo_start:n.start]:null;}).filter(g=>g&&g[1]-g[0]>.6);
function gapAt(t){for(const g of GAPS)if(t>=g[0]&&t<g[1])return {u:(t-g[0])/(g[1]-g[0]),g};return null;}
/* ---------------- camera (world) ---------------- */
const CAM=[ // [t0,dur,scale,cx,cy]
 [S(7).start+.1,1.1,1.3,slotX(.5),600],
 [W(7,'空位')+.05,1.0,1,960,540],
 [S(8).start+.05,.8,1.42,slotX(.5),610],
 [S(9).start+.1,.9,1.3,slotX(1),610],
 [S(10).start+.1,.9,1.38,slotX(2.5),610],
 [S(11).start+.02,.5,1.3,slotX(3.6),610],
 [S(12).start+.05,.95,1,960,540],
 [S(13).start+.05,.8,1.26,slotX(4.3),600],
 [S(13).end-.55,.9,1,960,540],
 [S(15).start+.1,1.6,1.06,960,560],
 [S(16).start-.1,1.3,1,960+DEMO_OFF,540],
 [S(17).start+.3,.9,1,960,540],
 [S(18).start+.1,1.4,1.04,960,560]];
// vertical: soften push-ins so the whole row stays inside the safe box (timings unchanged)
CAM.forEach(k=>{k[2]=1+(k[2]-1)*.4;});
// keep the whole row (or demo row) on screen at any push-in
function camFit(c){const off=clamp((c.cx-960)/DEMO_OFF,0,1)*DEMO_OFF,   // continuous, so the pan between rows never snaps
 L=slotX(0)-172+off,Rr=slotX(5)+64+off;   // tail tip .. last sign's number
 // Centre the bodies on x=540 and scale the row so the last sign's number stays inside the text safe box (x<=885)
 const cBody=(slotX(0)+slotX(5))/2+off,half=Math.max(cBody-L,Rr-cBody);
 let S=c.s*KW;const maxS=Math.min((865-SX)/(Rr-cBody),(SX-40)/(cBody-L));if(S>maxS){S=maxS;c.s=S/KW;}
 const lo=Rr-(865-SX)/S,hi=L+(SX-40)/S;c.cx=Math.abs(c.s*KW-maxS)<.005?cBody:clamp(c.cx,lo,Math.max(lo,hi));
 // floor line pinned to one screen height at every zoom (push-ins grow upward from the floor, never bob)
 c.cy=FLOOR-FLOOR_SY/(c.s*KW);
 return c;}
const FLOOR_SY=(FLOOR-540)*KW;
const FOLLOW=[[EV[2].t0,EV[2].t1+.3,1],[EV[3].t0,EV[3].t1+.3,3]];
function camAt(t){let s=1,cx=960,cy=540;
 for(const k of CAM){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,k[3],e);cy=lerp(cy,k[4],e);}
 if(t<S(7).start)s*=runZoom(t);
 const gp=gapAt(t);if(gp)s*=1+.035*Math.sin(Math.PI*.5*gp.u)*(1-eio((gp.u-.75)/.25));
 for(const f of FOLLOW){const w=win(t,f[0],f[1],.4);if(w>0){const fx=mainPose(f[2],t-.12).x;cx=lerp(cx,fx,w*.25);}}
 return camFit({s,cx,cy});}

/* ---------------- main-row pose ---------------- */
function mainPose(v,t){
 const L=placeAt(t), Q=L.P[v], idx=Q.idx, seed=v*7+1;
 let slideD=null;
 if(Q.slide>0)slideD={y:-12*Q.slide,lean:7*Q.slide*Q.dir,squash:-.1*Q.slide,signLagX:-14*Q.slide,signTilt:-8*Q.slide,tailPhase:-14*Q.slide};
 if(L.e&&v===L.e.v&&Q.fwd>0){slideD={y:-5*Math.sin(t*5)*Q.fwd,lean:-3*Q.fwd,tailPhase:48*Q.fwd,squash:-.06*Q.fwd};}
 for(const e of EV){if(e.v!==v)continue;const lu=(t-e.intoT-.06)/.3;if(lu>0&&lu<1){slideD=Object.assign(slideD||{},{squash:.22*Math.sin(Math.PI*lu)*(1-lu*.4),signLagY:8*Math.sin(Math.PI*lu)});}}
 let look=null;for(const l of LOOKS){if(l[2]===v&&t>=l[0]&&t<=l[1]){look=R.lookAt((t-l[0])/(l[1]-l[0]),l[3]);break;}}
 // shot 12: everyone but 1 snaps round to stare, jaw dropped; 1 puffs a little
 let stare=null;const su=R.local(t,STARE[0]+(v===1?0:idx*.05),STARE[1]-STARE[0]-(v===1?0:idx*.05));
 if(su!=null){if(v===1)stare=R.puffChest(su);else{const w=eio(su/.18)*(1-eio((su-.85)/.15));
  stare={headTurn:-w,headTilt:-5*w,eyes:w>.3?'wide':'',mouth:w>.3?'o':'',squash:.18*bump(c01(su/.25)),lean:-4*w};}}
 const nd=v===4?R.local(t,NOD4[0],NOD4[1]):null;
 const pf=v===6?R.local(t,PUFF6[0],PUFF6[1]):null;
 const ch=R.local(t,CHEER0+idx*.06,1.1);
 const rp=replayHop(v,idx,t);
 const ru=(t-RUN0)/(RUN_D+.5);
 let run=null;
 if(ru<1){const k=c01(ru);run={x:runXs(t)[VALS.indexOf(v)]-slotX(VALS.indexOf(v)),y:-Math.abs(Math.sin(k*Math.PI*5))*34*(1-k),lean:(VALS.indexOf(v)<3?12:-12)*(1-k),squash:-.15*(1-k),eyes:'wide',headTurn:(VALS.indexOf(v)<3?1:-1)*(1-k)};}
 else if(ru<1.35){const a=(ru-1)/.35;run={squash:.5*Math.sin(Math.PI*a)*(1-a*.5),lean:6*Math.sin(Math.PI*a)};}
 const p=R.compose({x:slotX(idx)},R.idleBreath(t,seed),R.blinkAt(t,seed),look,stare,
  nd!=null?{headTilt:9*bump(nd),squash:.15*bump(nd)}:null,pf!=null?R.puffChest(pf):null,
  ch!=null?R.cheer(ch,2):null,ch!=null?{signLagX:-10*bump(ch)}:null,rp,run,slideD,gapSettle(t,idx));
 p.x=Q.x+(run&&run.x?run.x:0);p._fwd=Q.fwd;p._op=Math.min(eo(c01((t-RUN0)/.55)),1);   // mat opacity < .3 by FLY0+.4
 p._z=Q.fwd>0?4:Q.slide>0?1:2;p._idx=idx;
 return p;}

function gapSettle(t,idx){const gp=gapAt(t);if(!gp)return null;const d=gp.g[1]-gp.g[0];const u=(t-gp.g[0]-idx*.05)/(d*.6);
 if(u<=0||u>=1)return null;return {y:-14*Math.sin(Math.PI*u),squash:u<.15?.3*(u/.15):-.08*Math.sin(Math.PI*u),signLagY:-6*Math.sin(Math.PI*(u-.1)),eyes:'happy'};}
function replayHop(v,idx,t){const s=RPstep(idx);if(idx===0)return null;const u=R.local(t,s-.1,.5);return u!=null?R.cheer(u,1):null;}

function mainSign(v,t,idx,act,nZ){
 let text='',state='idle',raise=1,flip=1;
 const k=VALS.indexOf(v);
 if(t>=flyEnd(k))text=String(v);
 if(t<flyEnd(k))flip=0;else if(k===5)flip=Math.min(1,eback((t-flyEnd(k))/.3));
 raise=1;
 if(t>=W(7,'出列')-.6&&idx<Math.round(nZ))state='sorted';
 if(act&&act[2]===v)state='active';
 if(t>=CHEER0+idx*.06)state='sorted';
 if(t>=RP0-.4&&t<S(15).end){state=idx<Math.floor(zoneN(t)+.5)?'sorted':'idle';}
 const q=(t-FLIP0-idx*.12)/.45;
 if(q>=0&&t>=flyEnd(k)){flip=Math.cos(Math.PI*c01(q));if(q>=.5)text=CH[v];}
 return {signText:text||' ',signState:state,signRaise:raise,signFlip:flip===0?.02:flip,_noStick:t<flyEnd(k)};}

/* ---------------- demo row ---------------- */
function demoPose(v,t){const i=v-1,seed=v*13+5;let look=null,nod=null,bow=null;
 if(i>=1){const t0=dLook(i);const u=R.local(t,t0,Math.min(.75,DSTEP*1.6));if(u!=null){look=R.lookAt(u,-1);
   const nu=R.local(t,t0+.3,.3);if(nu!=null)nod={headTilt:8*Math.sin(Math.PI*nu),squash:.18*Math.sin(Math.PI*nu)};}}
 const bu=R.local(t,BOW0+i*.04,.5);
 if(bu!=null){const b=bump(bu);bow={squash:.35*b,headTilt:16*b,eyes:b>.3?'happy':'',signLagY:20*b};}
 const ex=c01((t-BOW0-.45-i*.03)/.7);
 const p=R.compose({x:slotX2(i)+eio(ex)*1500},R.idleBreath(t,seed),R.blinkAt(t,seed),look,nod,bow,
  ex>0&&ex<1?{y:-Math.abs(Math.sin(ex*Math.PI*4))*30,lean:10,headTurn:1}:null);
 p.signText=String(v);p.signState=t>=dGreen(i)?'sorted':'idle';
 p._z=2;return p;}

function applyMouse(m,p){R.pose(m.el,p);
 const Pp=m.el.__rigParts;if(Pp&&Pp.arm){const fl=Math.abs(p.signFlip==null?1:p.signFlip);Pp.sign.setAttribute('visibility',fl<.08?'hidden':'visible');
  Pp.arm.setAttribute('visibility',p._noStick?'hidden':'visible');}m.el.style.zIndex=p._z||2;m.el.dataset.lifted=(p._fwd||0)>0?'1':'';m.el.style.opacity=p._op==null?1:p._op;m.sh.style.visibility=p._op===0?'hidden':'visible';const fw=p._fwd||0;
 if(fw>0)m.el.style.transform+=' translate(0px,'+(-LIFT*fw).toFixed(1)+'px) scale('+(1+LSC*c01(fw*2-1)).toFixed(3)+')';m.el.style.transformOrigin='160px 440px';
 const s=R.shadow(p),k=1-.45*fw;m.sh.style.left=s.x+'px';m.sh.style.transform='scale('+(s.scaleX*k).toFixed(3)+','+(s.scaleY*k).toFixed(3)+')';m.sh.style.opacity=s.opacity*(1-.5*fw);}

const hlEls=[0,1].map(k=>{const d=document.createElement('div');d.className='hl '+(k?'cmp':'ins');$('hls').appendChild(d);return d;});
function renderOutline(t,P){let cur=null,w=0;for(const o of OUTL){const ww=win(t,o[2],o[3],.18);if(ww>w){w=ww;cur=o;}}
 hlEls.forEach((el,k)=>{if(!cur||w<.01){el.hidden=true;return;}el.hidden=false;const v=cur[k],p=P[v];
  const pop=eback((t-cur[2])/.35),fw=p._fwd||0;el.style.left=(p.x+15-80)+'px';el.style.opacity=w;
  el.style.transform='translateY('+(-LIFT*fw).toFixed(1)+'px) scale('+((.85+.15*pop)*(1+LSC*c01(fw*2-1))).toFixed(3)+')';});}

/* ---------------- hook: hand of cards (shots 1-5) ---------------- */
// Hook cards: 7 3 9 2 5 (5 is the card the hand is inserting in shot 1) + one spare in the hand for shot 6.
const HV=[7,3,9,2,5];
const HSUIT={7:'♠',3:'♥',9:'♣',2:'♦',5:'♥'};
const cardEls=[];
for(let k=0;k<6;k++){const d=document.createElement('div');d.className='card';d.innerHTML='<i></i><span></span>';$('cards').appendChild(d);cardEls.push(d);}
// shot 3 sorting moves (insertion sort on 7 3 9 2 5): 3 lands on 「张」, 2 on 「找」, 5 on 「插」
const HORD=[[7,3,9,2,5],[3,7,9,2,5],[2,3,7,9,5],[2,3,5,7,9]];
const HMOV=[3,2,5], HD=.42, HLF=.75;
const HE=[W(3,'张'),W(3,'找'),W(3,'插')].map((l,k)=>({v:HMOV[k],t0:l-HLF*HD,d:HD,land:l}));
function handOrder(t){let o=HORD[0],act=null;
 HE.forEach((e,k)=>{if(act)return;if(t>=e.t0+e.d)o=HORD[k+1];else if(t>=e.t0)act={e,u:(t-e.t0)/e.d,from:o,to:HORD[k+1]};});
 return {o,act};}
const INS0=S(1).vo_start, INS1=W(1,'扑克')-.06;            // shot 1: card 5 slides into the fan, lands on 「扑克」
function hookCam(t){const K=[[0,S(1).end,1.04,540,1020],[S(2).start,.45,1.0,540,1020],[S(3).start,.6,1.05,540,1020],
  [S(4).start+.05,.6,1.0,540,1020],[S(5).start+.1,1.3,1.0,540,1020],[S(6).start,.3,1,540,1020]];
 let s=1,cx=540,cy=1020;for(const k of K){if(t<k[0])break;const e=k[1]<.01?1:(k===K[0]?(t-k[0])/k[1]:eio((t-k[0])/k[1]));s=lerp(s,k[2],c01(e));cx=lerp(cx,k[3],c01(e));cy=lerp(cy,k[4],c01(e));}
 return {s,cx,cy};}
const fanPos=slot=>{const a=(slot-2)*13*Math.PI/180;return {x:540+600*Math.sin(a),y:1480-600*Math.cos(a),r:(slot-2)*13};};
const rowPos=slot=>({x:540+(slot-2)*142,y:860,r:0});
const BOUNCE=W(4,'对');
// world-space (hook coords) layout of the 5 hook cards before they fly
function hookCardW(v,t){const C=handOrder(t);const fb=eio((t-S(2).start-.05)/.55);   // fan → flat row
 const at=slot=>{const f=fanPos(slot),r=rowPos(slot);return {x:lerp(f.x,r.x,fb),y:lerp(f.y,r.y,fb),r:lerp(f.r,r.r,fb)};};
 let slot=C.o.indexOf(v),p=at(slot),sy=1,lift=0,sc=1,glow=0,face=1;
 if(C.act){const a=C.act.from.indexOf(v),b=C.act.to.indexOf(v),u=C.act.u,pa=at(a),pb=at(b);
  if(v===C.act.e.v){if(u<.2){const k=eo(u/.2);p=pa;lift=-40*k;sc=1+.08*k;glow=k;}
   else if(u<HLF){const q=(u-.2)/(HLF-.2);p={x:lerp(pa.x,pb.x,eio(q)),y:lerp(pa.y,pb.y,eio(q)),r:lerp(pa.r,pb.r,eio(q))};lift=-40-150*Math.sin(Math.PI*q);p.r-=8*Math.sin(Math.PI*q);sc=1.08;glow=1;}
   else{const q=(u-HLF)/(1-HLF),d=eio(c01(q/.45));p=pb;lift=-40*(1-d);sc=1+.08*(1-d);glow=1-d;
    if(q>.45){const bq=(q-.45)/.55;sy=1-.1*Math.sin(Math.PI*c01(bq/.4));lift-=14*Math.sin(Math.PI*c01((bq-.35)/.65));}}}
  else{const q=c01((u-.2)/(HLF-.2));p={x:lerp(pa.x,pb.x,eio(q)),y:lerp(pa.y,pb.y,eio(q)),r:lerp(pa.r,pb.r,eio(q))};}}
 // shot 1: card 5 travels from the hand into the end of the fan
 // shot 1: card 5 slides in from off the table (lifted + glowing), lands in the fan, settles with a small bounce
 if(v===5&&t<INS1+.3){const u=c01((t-INS0)/(INS1-INS0)),f=fanPos(4);
  if(t<INS1){const m=eio(u);p={x:lerp(1300,f.x,m),y:lerp(1180,f.y,m)-90*Math.sin(Math.PI*u),r:lerp(24,f.r,m)};lift=-40;sc=1.08;glow=1;}
  else{const q=(t-INS1)/.3,d=eio(c01(q/.45));lift=-40*(1-d);sc=1+.08*(1-d);glow=1-d;
   if(q>.45){const bq=(q-.45)/.55;sy=1-.1*Math.sin(Math.PI*c01(bq/.4));lift-=14*Math.sin(Math.PI*c01((bq-.35)/.65));}}}
 // messy spread in shot 2, tidied while sorting in shot 3
 const messy=fb*(1-eio((t-S(3).start-.1)/1.9));
 p.r+=messy*((slot-2)*2+(slot%2?3:-3));p.y+=messy*(slot%2?22:-16);
 const bk=(t-BOUNCE-slot*.06)/.45;if(bk>0&&bk<1){lift-=60*Math.sin(Math.PI*bk);sy*=bk<.15?.9:1.04;}
 return {x:p.x,y:p.y+lift,r:p.r,sy,sc,glow};}
function toScreen(p,hc){return {x:SX+(p.x-hc.cx)*hc.s,y:SYH+(p.y-hc.cy)*hc.s,s:hc.s};}
const SPARE=[540,1100];
let lastSnap=null;
const fu0=(k,t)=>(t-flyStart(k))/FLY_D;
function renderCards(t,P){
 const show=t<flyEnd(5)+.05;$('cards').hidden=!show;const mf=eio((t-MAT0)/.5);$('mat').hidden=mf>=1;
 $('mat').style.opacity=1-mf;
 if(!show){return;}
 const hc=hookCam(t);
 $('mat').style.transform='translate('+SX+'px,'+SYH+'px) scale('+hc.s+') translate('+(-hc.cx)+'px,'+(-hc.cy)+'px)';
 const sorted=HORD[3];
 for(let k=0;k<6;k++){const el=cardEls[k];
  // card k ends up on mouse VALS[k]; before that it is a hook card (k<5: sorted hand order), k=5 = spare in the hand
  const hv=k<5?sorted[k]:null;
  let base,sy=1;
  let sc=1,glow=0;
  if(hv!=null){const w=hookCardW(hv,t);base=toScreen(w,hc);base.r=w.r;sy=w.sy;sc=w.sc;glow=fu0(k,t)>0?0:w.glow;}
  else{base=toScreen({x:SPARE[0],y:SPARE[1]},hc);base.r=0;sy=eback((t-RUN0)/.4);}
  let sx=base.x,syy=base.y,w=136*hc.s,h=190*hc.s,fs=96*hc.s,rot=base.r,op=1,flipX=1,label=hv!=null?hv:'',suit=hv!=null?HSUIT[hv]:'';
  if(hv==null){op=0;w*=Math.max(.02,sy);h*=Math.max(.02,sy);sy=1;}
  const fu=(t-flyStart(k))/FLY_D;
  if(fu>0){const kk=eio(fu),v=VALS[k],pm=P[v],cam=camAt(t),tx=SX+(pm.x+38-cam.cx)*cam.s*KW,ty=SYW+(FLOOR-302-cam.cy)*cam.s*KW;
   sx=lerp(sx,tx,kk);syy=lerp(syy,ty,kk)-160*Math.sin(Math.PI*c01(fu));w=lerp(w,128*cam.s*KW,kk);h=lerp(h,108*cam.s*KW,kk);fs=lerp(fs,74*cam.s*KW,kk);
   rot=lerp(rot,0,kk)+5*Math.sin(Math.PI*c01(fu));flipX=Math.abs(Math.cos(Math.PI*c01(fu*1.6)));if(fu*1.6>=1)flipX=1;if(fu*1.6>=.5){label=v;suit='';}}
  el.style.boxShadow=glow>0.01?'0 0 0 '+(6*glow).toFixed(1)+'px rgba(255,122,47,'+glow.toFixed(2)+'),0 0 '+(28*glow).toFixed(0)+'px '+(8*glow).toFixed(0)+'px rgba(255,122,47,'+(.5*glow).toFixed(2)+'),0 '+(12+14*glow).toFixed(0)+'px 0 rgba(59,42,94,.18)':'';
  el.style.width=w+'px';el.style.height=h+'px';el.style.fontSize=fs+'px';el.style.borderRadius=(18*Math.min(1.3,w/128))+'px';
  const sp=el.querySelector('span'),ic=el.querySelector('i');if(sp.textContent!==String(label))sp.textContent=String(label);
  if(ic.textContent!==suit){ic.textContent=suit;ic.style.color=(suit==='♥'||suit==='♦')?'#d9483a':INK;}
  ic.style.fontSize=(30*w/136)+'px';
  el.style.zIndex=k;
  el.style.transform='translate('+(sx-w/2).toFixed(1)+'px,'+(syy-h/2).toFixed(1)+'px) rotate('+rot.toFixed(2)+'deg) scale('+(Math.max(.04,flipX)*sc).toFixed(3)+','+(sy*sc).toFixed(3)+')';
  el.style.opacity=fu>=1?0:op;el.style.visibility=(flipX<.35||fu>=1||op<=0)?'hidden':'visible';}
 // "click" snap flash on each landing
 const snaps=[[INS1,5],...HE.map(e=>[e.land,e.v])];let sn=null;for(const s of snaps)if(t>=s[0]-.02&&t<s[0]+.32)sn=s;
 const se=$('snap');if(sn){const p=toScreen(hookCardW(sn[1],t),hc),u=(t-sn[0])/.32;se.hidden=false;
  se.style.transform='translate('+(p.x-110)+'px,'+(p.y-150)+'px) scale('+(hc.s*(.7+.6*eo(u)))+')';se.style.opacity=1-u;}else se.hidden=true;
}

/* ---------------- hook peeker mouse (shots 4-5) ---------------- */
const PK_IN=S(4).start+.3, PK_BLINK=W(4,'排序'), PK_LOOK=W(5,'电脑')-.15, PK_OUT=S(6).start-.55;  // leave with the table, never linger beside the run-in
function renderPeek(t){const el=$('peek');
 const rise=eback((t-PK_IN)/.45)*(1-eio((t-PK_OUT)/.35));el.hidden=rise<=.001;if(el.hidden)return;
 el.style.transform='translate(230px,'+(1548+60-300*rise).toFixed(1)+'px)';
 const b=(t>=PK_BLINK&&t<PK_BLINK+.14)?bump((t-PK_BLINK)/.14):0;
 const look=t>=PK_LOOK?eio((t-PK_LOOK)/.35):0;
 R.pose(peekEl,R.compose({},R.idleBreath(t,3),{blink:b,headTurn:look-.35*(1-look),headTilt:14*look+4*Math.sin(t*3)*(1-look),x:30*eo(look),
  eyes:t>=PK_LOOK+.2?'wide':'',mouth:t>=PK_LOOK+.2?'o':'smile',lean:12*look}));}

/* ---------------- HUD labels ---------------- */
function fadeEl(el,t,a,b,r){const w=win(t,a,b,r||.3);el.style.opacity=w;el.hidden=w<=0.001;return w;}
const on=(t,tw)=>t>=tw-.08;
const LABELS=[
 [S(8).start+.2,S(8).end-.05,t=>'<b>2</b> 出列'+(on(t,W(8,'挪'))?' · <em>5</em> 往右挪':'')+(on(t,W(8,'插'))?' · 插入':'')],
 [S(9).start+.15,W(9,'2 比 4')-.1,t=>'<b>4</b> 出列'+(on(t,W(9,'挪'))?' · <em>5</em> 往右挪':'')],
 [W(9,'2 比 4')-.1,S(9).end-.05,t=>'<em>2</em> &lt; <b>4</b>'+(on(t,W(9,'插'))?' → 插这儿':'')],
 [S(10).start+.15,S(10).end-.05,t=>'<b>6</b> &gt; <em>5</em>'+(on(t,W(10,'不动'))?' → 不动':'')],
 [S(11).start+.15,S(12).end-.05,t=>{let n=0;for(const sh of EV[2].shifts)if(t>=sh.land)n++;return '<b>1</b> 出列 · 往右挪 <b>'+n+'</b> 只';}],
 [S(13).start+.15,S(13).end-.05,t=>{const g=EV[3].shifts.map(sh=>on(t,sh.land)?'<em>'+sh.v+'</em>':'<s>'+sh.v+'</s>');
   return '<b>3</b> 出列 · 右挪 '+g.join(' ')+(on(t,W(13,'插'))?' → 插在 2 后':'');}],
 [RP0-.1,S(15).end-.05,()=>'左边 <g>一直是排好的</g>'],
 [W(16,'谁')-.1,S(16).end-.05,()=>'本来就排好 右挪 <em>0</em> 次']];
const dingRays=[];for(let i=0;i<10;i++){const d=document.createElement('div');d.className='ray';$('ding').appendChild(d);dingRays.push(d);}

// 「已排好」: hugs the zone's top-left corner (12px gap); if that would touch the lifted sign or the compare card, drops to just under the zone's bottom-left corner
const LAB_Y=700,ZTOP=430,ZBOT=860,LGAP=12,LABH=50;
const rectHit=(a,b)=>a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b;
function placeLab(el,zx,cam,P){if(el.hidden)return;   // fixed spot: just above the zone's top-left at the resting camera, never moves
 const c=camFit({s:1,cx:zx>slotX(5)?960+DEMO_OFF:960,cy:540}),S=c.s*KW,x=Math.max(60,SX+(zx-c.cx)*S),y=LAB_Y;
 el.style.transform='translate('+x.toFixed(1)+'px,'+(y-438).toFixed(1)+'px)';}
function render(t){
 t=clamp(t,0,TOTAL);
 {const gw=win(t,S(6).start-.4,S(7).start+.8,.6),g=$('glow');g.hidden=gw<=.001;g.style.opacity=gw*(.8+.1*Math.sin(t*2.2));}
 {const rv=c01((t-RUN0)/.6);rugEls.forEach(e=>{e.style.opacity=rv;e.style.visibility=rv<=0?'hidden':'visible';});}
 {const pv=c01((t-S(6).end)/.5);propEls.forEach(e=>{e.style.opacity=pv;e.style.visibility=pv<=0?'hidden':'visible';});}
 $('bar').style.width=(t/TOTAL*1080)+'px';
 let line='',sw=0;for(const s of TIMELINE.shots){for(const c of (s.subs||[])){if(t>=c.t0&&t<c.t1){line=c.text;sw=Math.min(c01((t-c.t0)/.08),c01((c.t1-t)/.08));}}}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);sub.style.transform='translateX(-50%)';
 const cam=camAt(t);
 blobEls.forEach((el,i)=>{const b=BLOBS[i];el.style.transform='translate('+(Math.sin(t/b[4]*2)*24)+'px,'+(Math.cos(t/b[4]*1.6)*18)+'px) scale('+(1+.06*Math.sin(t*6.28/b[4]))+')';el.style.opacity=.75+.25*Math.sin(t*6.28/b[4]+i);});
 $('bg').style.transform='translate('+(-(cam.cx-960)*.08)+'px,'+(-(cam.cy-540)*.25)+'px) scale('+(1+(cam.s-1)*.25)+')';
 $('world').style.transform='translate('+SX+'px,'+SYW+'px) scale('+cam.s*KW+') translate('+(-cam.cx)+'px,'+(-cam.cy)+'px)';
 const act=activeAt(t),nZ=zoneN(t);
 const P={};
 VALS.forEach(v=>{const p=mainPose(v,t);Object.assign(p,mainSign(v,t,p._idx,act,nZ));P[v]=p;applyMouse(mice[v],p);});
 [1,2,3,4,5,6].forEach(v=>{const q=demoPose(v,t),sx=SX+(q.x-cam.cx)*cam.s*KW;applyMouse(demo[v],q);demo[v].el.style.visibility=demo[v].sh.style.visibility=(sx>1080+140||sx<-140)?'hidden':'';});   // parked / exited demo mice are hidden (no stacked off-screen signs)
 renderCards(t,P);
 renderPeek(t);
 renderOutline(t,P);
 const z=$('zone'),zv=nZ>.02&&t<S(16).start+.8;z.hidden=!zv;z.style.left=(slotX(0)-100)+'px';z.style.width=Math.max(0,nZ*DX+32)+'px';
 z.style.opacity=c01(nZ*2)*(1-c01((t-S(16).start)/.6));
 const ZSW=S(16).start+.55;const zl=$('zlab');zl.hidden=true;zl.style.opacity=z.style.opacity;
 placeLab(zl,slotX(0)-100,cam,P);
 const n2=zone2N(t),z2=$('zone2');z2.hidden=n2<.02||t>S(17).start+.6;z2.style.left=(slotX2(0)-100)+'px';z2.style.width=Math.max(0,n2*DX+32)+'px';
 z2.style.opacity=1-c01((t-S(17).start)/.5);
 const zl2=$('zlab2');zl2.hidden=true;zl2.style.opacity=z2.style.opacity;
 placeLab(zl2,slotX2(0)-100,cam,P);
 const ar=$('arrow');if(act){const w=win(t,act[0],act[1],.25),Q=P[act[2]];ar.hidden=false;ar.style.opacity=w;
  ar.style.transform='translate('+(Q.x+38)+'px,'+(FLOOR-372-(LIFT+30)*(Q._fwd||0)+Math.sin(t*6)*4)+'px) scale('+(.6+.4*eo(w))+')';}else ar.hidden=true;
 const ck=$('check');ck.hidden=t<CHECK6||t>S(10).end;ck.style.left=(P[6].x+38)+'px';ck.style.top=(FLOOR-520)+'px';
 ck.style.opacity=1-c01((t-S(10).end+.3)/.3);ck.style.transform='scale('+eback((t-CHECK6)/.4)+') rotate('+(-12*(1-eo((t-CHECK6)/.5)))+'deg)';
 // shot 14 "ding": rays burst above the row
 const du=(t-CHEER0-.05)/.7,dg=$('ding');dg.hidden=!(du>0&&du<1);
 if(!dg.hidden){dg.style.transform='translate('+(SX+(960-cam.cx)*cam.s*KW)+'px,'+(SYW+(300-cam.cy)*cam.s*KW)+'px) scale('+(cam.s*KW).toFixed(3)+')';
  dingRays.forEach((r,i)=>{const a=i*36;r.style.transform='rotate('+a+'deg) translateY('+(-60-200*eo(du))+'px) scaleY('+(1-du)+')';r.style.opacity=1-du;});}
 // title (shots 4-5), rules (shot 7), end card (shot 18)
 const tw=fadeEl($('title'),t,W(4,'插入')-.15,S(6).start+.35,.3);$('title').style.transform='translateY('+(1-eo(tw))*30+'px)';
 {const uk=eo((t-W(4,'排序'))/.5),ue=$('title').querySelector('u');ue.style.display=540*uk<2?'none':'';ue.style.transform='scaleX('+uk+')';}
 const lg=$('legend');const lw=win(t,S(13).end-.45,S(16).start-.2,.4);lg.style.display=lw<=.001?'none':'';lg.style.opacity=lw;
 fadeEl($('rules'),t,S(7).start+.2,S(7).end-.05,.3);
 const chipT=[W(7,'出列'),W(7,'出列'),W(7,'空位')];
 [...$('rules').children].forEach((c,i)=>{const k=(t-chipT[i]+.1)/.4;c.style.opacity=c01(k*2);c.style.transform='translateY('+(1-eback(k))*-40+'px) scale('+(.85+.15*eback(k))+')';});
 const ew=fadeEl($('endcard'),t,W(18,'你'),TOTAL+1,.45);$('endcard').style.transform='translateX(-50%) translateY('+(1-eo(ew))*-50+'px)';
 const cmp=$('cmp');let cw=0,html='';for(const L of LABELS){const w=win(t,L[0],L[1],.22);if(w>cw){cw=w;html=L[2](t);}}
 cmp.innerHTML=html;cmp.hidden=cw<=.001;cmp.style.opacity=cw;cmp.style.transform='translateY('+(1-eo(cw))*24+'px)';
 const aw=win(t,S(8).start+.2,S(15).end-.05,.3),arr=$('arr');arr.hidden=aw<=.001;arr.style.opacity=aw;
 if(aw>0){const o=orderAt(t);arr.innerHTML='[ '+o.map(v=>act&&act[2]===v?'<b>'+v+'</b>':v).join(', ')+' ]';}
}
window.__sfx=()=>({click:[...HE.map(e=>e.land)],ding:[CHEER0+.05]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);
 const hand=handOrder(t).o.slice();
 if(t>=S(16).start&&t<S(17).end)return {order:[1,2,3,4,5,6],row:'sorted-demo',swaps:0,hand};
 return {order:orderAt(t),hand};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
