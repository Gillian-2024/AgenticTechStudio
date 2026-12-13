(function(){
/* scene L (shot 24): Bit at a fork, a castle on each side; it tilts its head (no hands on this rig), looks down at the
   blank blue tag on its envelope, and a "?" pops up — the hook for the next episode */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,mkBit,poseBit,idleP,BIT_FUR,XF}=E2;
const BS=1.6;
scene('sL',[[S(24).start,E2.TOTAL+1,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[100,260],[720,200],[430,380]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 // fork: one road from the bottom splits to two castles
 const rs=[{from:[540,1700],to:[540,1330],bend:0},{from:[540,1330],to:[250,1150],bend:-60},{from:[540,1330],to:[810,1150],bend:60}].map((r,i)=>{const h=div('wo','',cam);h.innerHTML=K.road.svg('rL'+i,{width:60});return {el:h.firstChild,r};});
 const cs=[250,810].map((x,i)=>{const h=div('host','left:'+x+'px;top:1160px',cam);h.innerHTML=K.castle.svg('cL'+i,{kind:'site',scale:.6});return h.firstChild;});
 const props=groundProps(cam,['tuft','peb'],10);
 const bit=mkBit(cam,{scale:BS,body:BIT_FUR});
 const ring=div('','position:absolute;left:0;top:0;width:150px;height:110px;margin:-55px 0 0 -75px;border-radius:18px;border:6px solid #f2b632',cam);
 const qm=div('qm','',cam,'?');
 return t=>{
  const c=camKeys(t,[[S(24).start,2.6,1.06,560]],1,560);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  rs.forEach(o=>K.road.pose(o.el,Object.assign({progress:1,dash:t},o.r)));
  cs.forEach((e,i)=>K.castle.pose(e,{flagWave:t+i,flagText:'网站'}));
  const u=t-S(24).start;
  let p=K.compose({x:540,tag:' ',letter:'none'},idleP(t,51));
  // look left, then right, then the head tilt on 「怎么」, then down at the blank tag on 「城堡」, then up at the end
  const lr=eio(u/.4)*(1-eio((u-.6)/.4)), rl=eio((u-.6)/.4)*(1-eio((t-T.scratch24)/.3));
  p.headTurn=(p.headTurn||0)-.9*lr+.9*rl;
  const tl=(t-T.scratch24)/1.0;if(tl>0)p=K.compose(p,R.shakeHead(c01(tl),1.5),{headTilt:-10*eio(tl/.3)*(1-eio((t-T.env24)/.3))});
  const dn=eio((t-T.env24)/.3)*(1-eio((t-T.env24-.9)/.3));p.headTilt=(p.headTilt||0)+18*dn;p.envState=dn>.3?'focus':'';
  const up=eio((t-T.env24-.9)/.35);p.headTilt-=6*up;p.eyes=up>.3?'wide':'';p.mouth=up>.3?'o':'';
  poseBit(bit,p,GY);
  // yellow frame on the blank blue tag while Bit looks at it
  const rw=dn, e={x:540+48*BS,y:GY-34*BS};
  ring.style.display=rw>.01?'':'none';ring.style.opacity=rw.toFixed(3);ring.style.transform='translate('+e.x.toFixed(1)+'px,'+e.y.toFixed(1)+'px) scale('+(.9+.1*rw).toFixed(3)+')';
  const qw=eback((t-T.scratch24-.15)/.45);qm.style.display=qw>.01?'':'none';
  if(qw>.01)qm.style.transform='translate(700px,'+(GY-470)+'px) scale('+qw.toFixed(3)+') rotate('+(8*Math.sin(t*3)).toFixed(1)+'deg)';
 };
});
})();
