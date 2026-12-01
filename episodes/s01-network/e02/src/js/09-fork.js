(function(){
/* scene I (shot 18): Bit at a fork, a big castle on each side; tilts its head (no hands), looks at the blank spot on its envelope, a "?" pops up */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,mkBit,poseBit,idleP,BIT_FUR,XF}=E2;
scene('sI',[[S(18).start,E2.TOTAL+1,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo','height:1300px',cam);
 const clouds=[[100,260],[720,200],[430,380]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass','height:1400px',cam);
 // fork: road from the bottom splits to two castles
 const rs=[{from:[540,1700],to:[540,1330],bend:0},{from:[540,1330],to:[250,1150],bend:-60},{from:[540,1330],to:[810,1150],bend:60}].map((r,i)=>{const h=div('wo','',cam);h.innerHTML=K.road.svg('rI'+i,{width:60});return {el:h.firstChild,r};});
 const cs=[250,810].map((x,i)=>{const h=div('host','left:'+x+'px;top:1160px',cam);h.innerHTML=K.castle.svg('cI'+i,{kind:'site',scale:.6});return h.firstChild;});
 groundProps(cam,['tuft','peb'],10);
 const bit=mkBit(cam,{scale:1.35,body:BIT_FUR});
 const qm=div('', 'position:absolute;left:0;top:0;font-size:130px;font-weight:900;color:#3b2a5e;line-height:1;width:100px;margin-left:-50px;text-align:center;transform-origin:50% 100%',cam,'?');
 return t=>{
  const c=camKeys(t,[[S(18).start,2.6,1.06,580]],1,580);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  rs.forEach(o=>K.road.pose(o.el,Object.assign({progress:1,dash:t},o.r)));
  cs.forEach((e,i)=>K.castle.pose(e,{flagWave:t+i,flagText:'网站'}));
  const u=t-S(18).start;
  let p=K.compose({x:540,tag:'',letter:'none'},idleP(t,51));
  // look left, then right (shot start), then head tilt on 「怎么」, then down at the blank tag on 「城堡」, up on the end
  const lr=eio(u/.4)*(1-eio((u-.6)/.4)), rl=eio((u-.6)/.4)*(1-eio((t-T.scratch18)/.3));
  p.headTurn=(p.headTurn||0)-.9*lr+.9*rl;
  const tl=(t-T.scratch18)/1.0;if(tl>0)p=K.compose(p,R.shakeHead(c01(tl),1.5),{headTilt:-10*eio(tl/.3)*(1-eio((t-T.env18)/.3))});
  const dn=eio((t-T.env18)/.3)*(1-eio((t-T.env18-.9)/.3));p.headTilt=(p.headTilt||0)+18*dn;p.envState=dn>.3?'focus':'';
  const up=eio((t-T.env18-.9)/.35);p.headTilt-=6*up;p.eyes=up>.3?'wide':'';p.mouth=up>.3?'o':'';
  poseBit(bit,p,GY);
  const qw=eback((t-T.scratch18-.15)/.45);qm.style.display=qw>.01?'':'none';
  if(qw>.01)qm.style.transform='translate(640px,'+(GY-440)+'px) scale('+qw.toFixed(3)+') rotate('+(8*Math.sin(t*3)).toFixed(1)+'deg)';
 };
});
})();
