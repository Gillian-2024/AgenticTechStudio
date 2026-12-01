(function(){
'use strict';
const G=window.__E07, {T,K,C,R,c01,lerp,eio,eo,bump,BK}=G;
function hop(u,n){if(u==null||u<=0||u>=1)return null;const k=u*n*Math.PI;return {y:-Math.abs(Math.sin(k))*14,squash:-.08*Math.abs(Math.sin(k)),tailPhase:22*Math.sin(k)};}
G.hop=hop;
// pose of one trip at time t; returns null when not on screen
function tripPose(tr,t,i){
 const {FROM,TO,PIT_X}=G;
 const pre=tr.bit?.9:.15;                          // fade in at the castle door
 if(t<tr.t0-pre)return null;
 const x0=tr.dir>0?FROM:TO, x1=tr.end;
 const dist=Math.abs(x1-x0), full=Math.abs(TO-FROM), d=tr.d*dist/full;
 let u=c01((t-tr.t0)/d), x=lerp(x0,x1,u), op=c01((t-tr.t0+pre)/pre);
 const ex=[R.idleBreath(t,i),BK(R.blinkAt(t,i))];
 let state='normal',y=0,sc=1;
 if(tr.fall!=null&&t>=tr.fall){                    // drops into the pit, turns red, then fades to gray
  x=PIT_X;const k=c01((t-tr.fall)/.35);y=26*eio(k);sc=1-.35*eio(k);
  const g=c01((t-tr.fall-.9)/1.2);state=g>.5?'gray':'bad';
  ex.push({eyes:'wide',mouth:'o'});
  op*=1-c01((t-tr.fall-2.4)/.6);
 }else if(u>0&&u<1){const lb=tr.lookBack!=null?bump(c01((t-tr.lookBack)/.8)):0;ex.push(hop(u,Math.max(3,Math.round(6*dist/full))),{headTurn:.8*tr.dir*(1-2*lb)});}
 else if(u>=1){ // arrived: walk into the castle unless it stays
  if(!tr.keep)op*=1-c01((t-tr.t0-d)/.25);
  else if(t>tr.keepTo)op*=1-c01((t-tr.keepTo)/.3);
 }
 if(op<.02)return null;
 const letter=tr.dir<0?'tcp':(tr.lane===0?'tcp':'udp');
 return {p:K.compose({x,y,envShow:1,tag:(tr.bit&&!(u>0&&u<1))?G.SITE_IP:'',letter,letterText:'',opacity:op,envState:state},...ex),sc,state,x};
}
G.tripPose=tripPose;
function applyTrip(tr,P){
 if(!P){tr.el.style.display='none';tr.sh.style.opacity=0;return;}
 const p=Object.assign({},P.p);
 if(P.sc!==1)p.scale=(p.scale||1)*P.sc;
 K.bit.pose(tr.el,p);
 tr.el.style.filter=P.state==='bad'?'sepia(1) saturate(4) hue-rotate(-40deg)':P.state==='gray'?'grayscale(1) opacity(.8)':'';
 const s=R.shadow(p);tr.sh.style.left=s.x+'px';tr.sh.style.transform='scale('+(s.scaleX*.45).toFixed(3)+','+(s.scaleY*.45).toFixed(3)+')';tr.sh.style.opacity=(s.opacity*(p.opacity==null?1:p.opacity)*(P.state==='normal'?1:0)).toFixed(3);
}
G.applyTrip=applyTrip;
// green flash on all live mice in shot 10
G.greenOn=t=>t>=T.s10+.2&&t<T.s11-.1;

/* ---------------- clerks ---------------- */
const stampAt=(t,list)=>{for(const s of list){const u=K.local(t,s-.25,.8);if(u!=null)return K.clerk.stamp(u);}return null;};
G.clerkPoses=function(t){
 const {L}=G;
 // stamps happen ~0.3s before each send from that side
 const homeA=G.TR.filter(r=>r.lane===0&&r.dir>0).map(r=>r.t0-.1), homeB=G.TR.filter(r=>r.lane===1&&r.dir>0).map(r=>r.t0-.1);
 const siteA=G.TR.filter(r=>r.lane===0&&r.dir<0).map(r=>r.t0-.1);
 const look=(a,b)=>t>=a&&t<b;
 // home turtle
 const hT=[BK(K.idle(t,20))],sT=[BK(K.idle(t,21))],hR=[BK(K.idle(t,22))],sR=[BK(K.idle(t,23))];
 hT.push(stampAt(t,homeA));hR.push(stampAt(t,homeB));sT.push(stampAt(t,siteA));
 if(look(T.s4,T.s5+.2)){hT.push({look:1,headTilt:8,eyes:'wide'});hR.push({look:1,headTilt:8,eyes:'wide'});}
 let shY=0;if(look(T.shrug-.1,T.shrug+.9)){const u=(t-T.shrug+.1)/1.0,b=bump(u);shY=-16*b;hR.push({headTilt:-16*b,earFlop:b,look:-.8*b,eyes:'happy',mouth:'smile'});}
 const hi=(a,b)=>t>=a&&t<b?'focus':'';
 const tcpHi=hi(T.tcp-.05,T.s8)||hi(T.s6+.05,T.tstamp+.5), udpHi=hi(T.udp-.05,T.s12);
 if(look(T.s10,T.s11)){const u=(t-T.s10)/1.4;hT.push({headTilt:12*bump(c01(u*2)),eyes:'happy'});sT.push({headTilt:12*bump(c01(u*2-.5)),eyes:'happy'});}
 // site turtle counts (shot 8) and orders (shot 9)
 if(look(T.open8,T.reply8))sT.push({headTilt:6*Math.sin(t*8),look:.5*Math.sin(t*3)});
 if(look(T.s12,T.s13))sR.push({eyes:'happy'});
 return {
  hT:K.compose({x:G.HX,y:L[0].g,state:tcpHi,letterText:''},...hT),
  sT:K.compose({x:G.SX,y:L[0].g,state:'',letterText:''},...sT),
  hR:K.compose({x:G.HX,y:L[1].g+shY,state:udpHi},...hR),
  sR:K.compose({x:G.SX,y:L[1].g,letter:t>=T.s12},...sR)
 };
};
})();
