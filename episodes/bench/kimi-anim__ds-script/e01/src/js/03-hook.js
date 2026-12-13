/* Shots 1–5: misconception, reveal, reaction, visual hand-off. */
Object.assign(SCENES,{
 1:{cam:{s:.54,x:650,y:1080},camTo:{s:.59,x:650,y:1050}},
 2:{cam:{s:.82,x:540,y:920},camTo:{s:1.02,x:540,y:900}},
 3:{cam:{s:.55,x:650,y:1100},camTo:{s:.62,x:650,y:1070}},
 4:{cam:{s:1.46,x:185,y:1100},camTo:{s:1.56,x:205,y:1100}},
 5:{cam:{s:.9,x:400,y:1100},camTo:{s:1,x:450,y:1100}}
});
const net=$('net'),nctx=net.getContext('2d'),NN=[],NS=82;
for(let j=-1;j<=24;j++)for(let i=-1;i<=14;i++)NN.push({i,j,x:i*NS+12+(j%2)*NS/2,y:j*NS-10,c:null});
function netInit(){NN.forEach(n=>{let best=ALL[0],bd=Infinity;ALL.forEach(v=>{const d=Math.hypot(v.x-650,v.y-1060);void d;
 const p={x:(v.x-650)*.56+540,y:(v.y-1060)*.56+1280},dd=Math.hypot(p.x-n.x,p.y-n.y);if(dd<bd){bd=dd;best=v;}});n.c=best;});
 ALL.forEach(v=>{const m=NN.filter(n=>n.c===v);v.nx=m.reduce((s,n)=>s+n.x,0)/Math.max(1,m.length);v.ny=m.reduce((s,n)=>s+n.y,0)/Math.max(1,m.length);});}
netInit();
const CENTER=NN.reduce((a,n)=>Math.hypot(n.x-540,n.y-850)<Math.hypot(a.x-540,a.y-850)?n:a,NN[0]);
function drawNet(t,n){nctx.clearRect(0,0,1080,1920);if(n>3)return false;
 const breaking=n===3,u=breaking?c01((t-S(3).start-.12)/Math.max(.2,W(3,'岛')-S(3).start-.12)):0;
 let alpha=n===1?.68:n===2?.97:1-eio((u-.45)/.55);if(alpha<.01)return false;
 const zoom=n===1?1+.035*c01(t/S(1).end):n===2?1.04+.22*eio((t-S(2).start)/(S(2).end-S(2).start)):1;
 const P=NN.map(q=>{let x=q.x+4*Math.sin(t*1.5+q.j),y=q.y+5*Math.cos(t*1.2+q.i);
  if(!breaking)return{x:(x-540)*zoom+540,y:(y-850)*zoom+850};
  const target=scr(q.c.x,q.c.y-45),k=1-.86*eo(u);return{x:target.x+(q.x-q.c.nx)*k+(hash(q.i*31+q.j)-.5)*100*bump(u),y:target.y+(q.y-q.c.ny)*k-80*bump(u)};});
 const idx={};NN.forEach((q,i)=>idx[q.i+','+q.j]=i);nctx.globalAlpha=alpha;nctx.lineCap='round';
 nctx.strokeStyle='rgba(158,183,211,.88)';nctx.lineWidth=n===2?4:3;nctx.shadowColor='rgba(190,215,240,.8)';nctx.shadowBlur=9;nctx.beginPath();
 NN.forEach((q,i)=>{[[1,0],[0,1],[q.j%2?1:0,1]].forEach(([di,dj])=>{const j=idx[(q.i+di)+','+(q.j+dj)];if(j==null)return;
  if(breaking&&NN[j].c!==q.c)return;nctx.moveTo(P[i].x,P[i].y);nctx.lineTo(P[j].x,P[j].y);});});nctx.stroke();
 nctx.fillStyle='#c4d5e8';NN.forEach((q,i)=>{nctx.beginPath();nctx.arc(P[i].x,P[i].y,n===2?6:5,0,Math.PI*2);nctx.fill();});
 if(n===2&&t>=W(2,'它')-.08){const i=NN.indexOf(CENTER),p=P[i],pulse=.5+.5*Math.sin(t*11);nctx.shadowColor='#f2b632';nctx.shadowBlur=30;
  nctx.fillStyle=C.yellow;nctx.beginPath();nctx.arc(p.x,p.y,13+7*pulse,0,Math.PI*2);nctx.fill();nctx.strokeStyle=C.yellow;nctx.lineWidth=5;
  nctx.beginPath();nctx.arc(p.x,p.y,32+18*pulse,0,Math.PI*2);nctx.stroke();}
 nctx.globalAlpha=1;nctx.shadowBlur=0;return true;}
function hookBit(t,n){if(n===4){const u=c01((t-S(4).start)/(S(4).end-S(4).start)),peek=eo(c01(u/.3));
  return{x:H.x-45+35*peek,y:H.y-5,scale:.9,p:K.compose(idlePose(t,4),{headTurn:-.35,headTilt:-8+13*bump(c01((u-.45)/.35)),eyes:u>.18?'wide':'open',mouth:u>.18?'o':'smile',blink:bump(c01((u-.34)/.13)),squash:.18*bump(c01(u/.22))})};}
 if(n===5){const look=eio((t-W(5,'靠'))/.4);return{x:H.x+65,y:H.y-5,scale:.7,p:K.compose(idlePose(t,7),{headTurn:look,eyes:look>.3?'wide':'open',mouth:look>.3?'o':'smile',headTilt:5*look})};}
 return null;}
