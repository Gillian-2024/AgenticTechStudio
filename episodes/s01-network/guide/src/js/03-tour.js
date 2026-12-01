(function(){
'use strict';
// scene 2: shots 5-6 kingdom wide + Bit trots off; shots 13-14 back on Bit, crowd lines up for "出发"
const G=window.__GD,{T,K,C,R,$,GY,c01,lerp,eio,eo,eback,bump,win,BK,div,mount}=G;
const sc=$('sc2');
const addr=div('addr','','example.com',sc);
const road=mount(K.road.svg('rd',{width:40}),sc);
const home=mount(K.castle.svg('hm',{kind:'home',scale:1.3}),sc);
const site=mount(K.castle.svg('st',{kind:'site',scale:.95}),sc);
const glow=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',null,sc);
const sh=div('shadow','',null,sc);
const bit=mount(K.bit.svg('bt2',{scale:1.5,body:'#c7bfd6'}),sc);
const pk=div('name','left:475px;top:300px',"数据包",sc);
// shot 14: six friends run in from both sides and line up beside Bit
const FURS=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#c9b9a3'];
const pals=FURS.map((c,i)=>({el:mount(K.bit.svg('pl'+i,{scale:.95,body:c}),sc),sh:div('shadow','',null,sc),i}));
const SLOT=[190,295,400,680,785,890];
G.renderTour=function(t){
 const a=G.sceneOn(sc,t,T.s5-.05,T.s7+.05), b=t>=T.s13-.1&&t<T.s15+.1;
 if(!a&&!b){sc.style.visibility='hidden';return;}
 if(b){sc.style.visibility='';sc.style.opacity=G.win(t,T.s13-.1,T.s15+.1,.18).toFixed(3);}
 const wide=t<T.s13;
 addr.hidden=!wide;home.style.display=wide?'':'none';site.style.display=wide?'':'none';
 // shot 5: road grows home -> site on 网页; address bar fills in
 const grow=eio(c01((t-T.ent5)/(T.web5+.4-T.ent5)));
 if(wide){
  K.road.pose(road,{from:[190,GY-10],to:[720,GY-10],bend:-90,progress:grow,state:t>=T.web5?'focus':'normal',dash:t});
  K.castle.pose(home,{x:190,y:GY});K.castle.pose(site,{x:720,y:GY,flagWave:t,gateOpen:0});
  addr.style.opacity=c01((t-T.s5)/.3).toFixed(3);
 }else road.style.display='none';
 // Bit: shot 5 stands centre facing camera; shot 6 trots right along the road and turns back to look at us
 let x=460,y=GY,p;
 if(wide){
  const run=c01((t-T.s6)/(T.e6-T.s6)), step=t>=T.s6;
  x=lerp(460,520,eio(run));
  p=K.compose({x,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,2)),R.idleBreath(t,2));
  if(step){p.y=-26*Math.abs(Math.sin((t-T.s6)*9));p.squash=.15*Math.sin((t-T.s6)*18);p.lean=6;p.headTurn=t>=T.meet6-.1?-.8:.6;p.mouth='o';}
  if(t>=T.meet6)p.eyes='happy';
 }else{
  // shot 13: Bit points at itself on 我, scratches its head on 数据包; shot 14: "出发" pose with friends
  p=K.compose({x,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,3)),R.idleBreath(t,3));
  const sc13=G.win(t,T.pkt13-.1,T.e13+.1,.2);
  if(t>=T.pkt13&&t<T.s14){p.headTilt=10;p.mouth='flat';}
  if(t>=T.s14){p.eyes='happy';p.mouth='o';const go=c01((t-T.s14-1.2)/.3);p.y=-50*bump(c01((t-T.s14-1.3)/.6));p.squash=.3*bump(c01((t-T.s14-1.1)/.25));}
 }
 sc.style.transform='';
 bit.parentNode.style.top=y+'px';K.bit.pose(bit,p);
 sh.style.transform='translate('+x.toFixed(1)+'px,'+(y+2)+'px) scale(1.5)';
 // hands: wave in shot 5 ("从按下回车" is said to us), scratch in 13, fist up in 14
 if(wide)G.wave(bit,G.win(t,T.s5+.1,T.ent5+.9,.2),t);
 else if(t<T.s14){const sw=G.win(t,T.pkt13-.05,T.e13+.05,.2), me=G.win(t,T.me13-.05,T.pkt13,.15);
  if(sw>me)G.scratch(bit,sw,t);else G.hand(bit,-10*me,-40*me);}
 else{const up=eio(c01((t-T.s14-1.0)/.3));G.hand(bit,60*up,-170*up);}
 G.setCard(pk,t,T.pkt13-.05,T.e13+.2,-80);
 // friends
 pals.forEach(m=>{
  if(t<T.s14){m.el.style.display='none';m.sh.hidden=true;return;}
  const i=m.i, side=i<3?-1:1, t0=T.s14+i%3*.12, u=eio(c01((t-t0)/.9));
  const px=lerp(SLOT[i]-side*60,SLOT[i],u), hop=u<1?-30*Math.abs(Math.sin((t-t0)*10)):0;
  if(u<=0){m.el.style.display='none';m.sh.hidden=true;return;}
  const pp=K.compose({x:px,y:hop,scale:.95*Math.max(.12,eback(c01((t-t0)/.4)))/.95,envShow:1,tag:'',headTurn:u<1?side*-1:0,eyes:u>=1?'happy':''},R.idleBreath(t,10+i),BK(R.blinkAt(t,10+i)));
  if(t>=T.s14+1.3)pp.y=-40*bump(c01((t-T.s14-1.35-i*.03)/.55));
  m.el.parentNode.style.top=(GY+30)+'px';K.bit.pose(m.el,pp);
  const up=eio(c01((t-T.s14-1.05-i*.03)/.3));G.hand(m.el,50*up,-160*up);
  m.sh.hidden=false;m.sh.style.transform='translate('+px.toFixed(1)+'px,'+(GY+32)+'px)';
 });
 glow.style.background='';
};
})();
