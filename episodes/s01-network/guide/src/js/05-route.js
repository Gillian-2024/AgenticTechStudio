(function(){
'use strict';
// scene 4 (shots 15-20): the season route. 8 station boards in two columns (1-4 left, 5-8 right) zig-zag
// down the middle of the frame; a dashed route links them in order. Lights follow the voice.
const G=window.__GD,{T,K,C,R,$,GY,c01,lerp,eio,eo,eback,bump,win,BK,div,mount}=G;
const sc=$('sc4');
const NM=['网中之网','数据包','IP地址','路由','DNS','三次握手','TCP和UDP','HTTPS'];
const corner=div('corner','','第一季 · 八站路线',sc);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='route';sc.appendChild(svg);
const path=document.createElementNS('http://www.w3.org/2000/svg','path');
path.setAttribute('fill','none');path.setAttribute('stroke','#b9b3c4');path.setAttribute('stroke-width','12');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-dasharray','2 26');
svg.appendChild(path);
// column x (board left) and row y (board top); station centres for the route
const COL=[80,480], ROW=[300,468,636,804];
const POS=NM.map((_,i)=>({x:COL[i<4?0:1],y:ROW[i%4]}));
const ctr=i=>[POS[i].x+195,POS[i].y+75];
{let d='';for(let i=0;i<8;i++){const [x,y]=ctr(i);d+=(i?' L':'M')+x+' '+y;}path.setAttribute('d',d);}
const st=NM.map((n,i)=>div('st','left:'+POS[i].x+'px;top:'+POS[i].y+'px','<div class="no">'+(i+1)+'</div><div class="nm">'+n+'</div><div class="ep">第 '+(i+1)+' 集</div>',sc));
// small Bit at the bottom: watches the route, then waves goodbye and runs to station 1
const bSh=div('shadow','',null,sc);
const bit=mount(K.bit.svg('bt4',{scale:1.6,body:'#c7bfd6'}),sc);
const site=mount(K.castle.svg('st4',{kind:'site',scale:.6}),sc);
// light-up times: 8 stations spread over 一站站走 (shot 15), then highlight groups 16/17/18, all green at 清楚
const on15=i=>lerp(T.st15,T.walk15+.25,i/7);
const HI=[[0,T.a16],[1,T.c16],[2,T.a17],[3,T.b17],[4,T.c17],[5,T.a18],[6,T.b18],[7,T.c18]];
const groupEnd=i=>i<2?T.e16:i<5?T.e17:T.e18;
G.renderRoute=function(t){
 if(!G.sceneOn(sc,t,T.s15-.1,G.TOTAL+1))return;
 G.setCard(corner,t,T.s15,G.TOTAL+1,-40);
 st.forEach((el,i)=>{
  const ta=on15(i), u=c01((t-ta)/.35);
  if(t<ta-.01){el.style.visibility='hidden';return;}el.style.visibility='';
  const hiT=HI[i][1], hi=t>=hiT-.05&&t<groupEnd(i), ok=t>=T.ok19-.05;
  el.className='st'+(ok?' ok':hi?' hi':' on');
  const pop=bump(c01((t-hiT+.05)/.4))+(ok?bump(c01((t-T.ok19-i*.05)/.4)):0);
  el.style.transform='scale('+((.6+.4*eback(u))*(1+.12*pop)).toFixed(3)+')';
 });
 // route draws through the lit stations
 const lit=st.filter((_,i)=>t>=on15(i)).length;
 path.setAttribute('stroke',t>=T.ok19?C.green:C.ink);path.style.opacity='0';
 {const L=[0];for(let i=1;i<8;i++){const a=ctr(i-1),b=ctr(i);L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  const k=Math.max(0,lit-1),tot=L[7];path.style.clipPath='';path.setAttribute('stroke-dashoffset','0');
  path.setAttribute('d',(function(){let d='';for(let i=0;i<Math.max(1,lit);i++){const [x,y]=ctr(i);d+=(i?' L':'M')+x+' '+y;}return d;})());}
 // big castle opens at 发生了什么 (shot 19 end of route)
 K.castle.pose(site,{x:820,y:GY,flagWave:t,gateOpen:t>=T.what19?1:0,scale:t>=T.s19?1:0.0001});
 // Bit: faces us; in 19 cheers on 清楚; in 20 waves on 准备, turns and runs left toward station 1 on 第一集
 let x=540,y=GY;
 const p=K.compose({x:0,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,6)),R.idleBreath(t,6));
 if(t<T.s19){p.headTurn=-.3;p.headTilt=4*Math.sin(t*2);}
 if(t>=T.ok19&&t<T.s20){Object.assign(p,K.compose(p,R.cheer(c01((t-T.ok19)/1.1),2)));}
 const run=c01((t-T.ep20)/.9);
 if(t>=T.ep20){x=lerp(540,300,eio(run));p.scale=Math.max(0,1-eio(c01((run-.4)/.6)));p.headTurn=-1;p.lean=-8;p.y=-24*Math.abs(Math.sin((t-T.ep20)*10));p.eyes='happy';p.tag='';}
 bit.parentNode.style.top=y+'px';p.x=x;K.bit.pose(bit,p);
 G.wave(bit,G.win(t,T.ready20-.1,T.ep20+.1,.2),t);
 if(p.scale!==undefined&&p.scale<.12)bit.style.display='none';bSh.hidden=x<-100||(p.scale!==undefined&&p.scale<.12);bSh.style.transform='translate('+x.toFixed(1)+'px,'+(y+2)+'px) scale(1.6)';
};
G.sfx=()=>({click:[T.enter,...NM.map((_,i)=>on15(i))],ding:[T.ok19]});
})();
