(function(){
/* scene B (shots 3-5): the photo shatters into a glowing 0/1 string, it snaps into pieces, each piece slides into a mouse's
   envelope, the others run off; Bit is knocked about, stares after them, blinks, looks down at its own envelope,
   then holds it up to the light — a 0/1 stretch flows inside — and looks up to the right */
const {S,T,K,div,groundProps,scene,camT,camKeys,eio,eo,ei,eback,bump,c01,lerp,GY,PHOTO_URL,BITS,bits,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,SFX}=E2;
const MX=[188,365,542,719,896], SC=1.1, BIT=2;
const SEGS=5, SEG_W=132, STRIP_Y=820;
const segX=i=>542+(i-2)*(SEG_W+14);
const envAt=i=>({x:MX[i]+34*SC,y:GY-62*SC});          // where the satchel envelope sits
const RAISED={x:560,y:GY-260};                        // where Bit holds its envelope up (shots 5-6)
scene('sB',[[S(3).start,S(6).start+E2.XF,0]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 div('hill','left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px',cam);
 const tree=div('','position:absolute;left:820px;top:'+(GY-250)+'px;width:150px;height:250px',cam,'<svg width="150" height="250" viewBox="0 0 150 250"><rect x="62" y="150" width="26" height="100" fill="#b9814f" stroke="#3b2a5e" stroke-width="5"/><circle cx="75" cy="100" r="70" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="40" cy="130" r="38" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="112" cy="128" r="40" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/></svg>');
 const home=div('host','left:300px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cB',{kind:'home',scale:2});const homeEl=home.firstChild;
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const props=groundProps(cam,['tuft','peb'],11);
 const glow=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#fffaf0;pointer-events:none',el);
 // light beam for shot 5
 const light=div('light','border-left-width:130px;border-right-width:130px;border-top-width:560px;opacity:0',cam);
 // photo -> strip
 const photo=div('photo','left:190px;top:400px;width:700px;height:470px;background-image:'+PHOTO_URL,cam);
 const segs=[...Array(SEGS)].map((_,i)=>div('tape','left:0;top:0;width:'+SEG_W+'px;height:72px;margin:-36px 0 0 -'+(SEG_W/2)+'px;font-size:36px;box-shadow:0 0 22px rgba(242,182,50,.7)',cam,bits(i,4)));
 const sparks=[...Array(4)].map(()=>div('spark','',cam));
 const mice=MX.map((x,i)=>mkBit(cam,{scale:SC,body:i===BIT?BIT_FUR:FURS[i+1]}));
 // Bit's own envelope, held up to the light
 const eh=div('host','left:'+RAISED.x+'px;top:'+RAISED.y+'px',cam);eh.innerHTML=K.envelope.svg('eB',{scale:1.3});const env=eh.firstChild;
 const flow=div('bitcard','left:'+(RAISED.x-100)+'px;top:'+(RAISED.y-118)+'px;width:200px;height:54px',cam);
 const FLOW=BITS.join('')+BITS.join('');   // the bits that drift through the envelope
 const ring=div('','position:absolute;left:0;top:0;width:110px;height:84px;margin:-42px 0 0 -55px;border-radius:16px;border:6px solid #f2b632',cam);
 SFX.click.push(T.shatter, T.shatter+.12);
 return (t)=>{
  // camera: wide for the burst, push in on Bit for the reaction, closer for the envelope
  const c=camKeys(t,[[T.bump4-.1,.75,1.35,542],[S(5).start+.05,.75,1.6,542]],1,540);
  cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  E2.zf(c,homeEl);clouds.forEach(d=>E2.zf(c,d));E2.zf(c,tree);
  const fl=1-c01((t-S(3).start)/.25);glow.style.display=fl>0?'':'none';glow.style.opacity=(.85*fl).toFixed(3);
  // photo dissolves into the strip between the cut and 「碎」
  const dk=c01((t-S(3).start)/(T.shatter-S(3).start));
  photo.style.display=dk>=1?'none':'';photo.style.opacity=(1-eio(dk)).toFixed(3);
  photo.style.transform='scale('+(1-.25*eio(dk)).toFixed(3)+','+Math.max(.12,1-.85*eio(dk)).toFixed(3)+')';
  const brk=(t-T.shatter)/.3;   // 咔咔: pieces push apart
  segs.forEach((s,i)=>{
   const ap=eio(dk), x0=542+(i-2)*SEG_W, x1=segX(i);
   let x=lerp(x0,x1,eback(brk)), y=STRIP_Y, sc=1, op=ap;
   const fu=(t-T.pack3-i*.06)/.42, e=envAt(i);        // fly into the envelope, staggered, from 「一群」
   if(fu>0){const k=eio(fu);x=lerp(x1,e.x,k);y=lerp(STRIP_Y,e.y,k)-140*bump(c01(fu));sc=1-.85*k;}
   const vis=op>.01&&fu<1;s.style.display=vis?'':'none';
   if(vis){s.style.opacity=op.toFixed(3);s.style.transform='translate('+(x-SEG_W/2).toFixed(1)+'px,'+(y-36).toFixed(1)+'px) scale('+sc.toFixed(3)+') rotate('+(fu>0?-14*bump(c01(fu)):0).toFixed(1)+'deg)';}
  });
  sparks.forEach((d,i)=>{const u=(t-T.shatter-(i>1?.12:0))/.35,x=542+((i%2)*2-1)*(SEG_W/2+6)+(i>1?((i%2)*2-1)*(SEG_W+12):0);
   d.style.display=u>0&&u<1?'':'none';if(u>0&&u<1)d.style.transform='translate('+x.toFixed(1)+'px,'+(STRIP_Y-40*eo(u)).toFixed(1)+'px) scale('+(1-u).toFixed(3)+')';});
  mice.forEach((m,i)=>{
   const seed=i*5+2;let p=K.compose({x:MX[i],tag:'',letter:'none'},idleP(t,seed));
   const pi=(t-T.shatter-.05-Math.abs(i-2)*.05)/.4;p.scale=pi<=0?0:eback(pi);
   const got=(t-T.pack3-i*.06-.38)/.3;if(got>0&&got<1)p=K.compose(p,{squash:.25*bump(got),flap:bump(got)});
   p.headTilt=(p.headTilt||0)-10*bump(c01((t-T.pack3+.2)/.6));
   if(i!==BIT){
    const dir=i<BIT?-1:1, r=(t-T.run3-(Math.abs(i-2)===1?0:.12))/1.3;
    if(r>0){const dist=900*(r<.25?ei(r/.25)*.15:.15+(r-.25)*1.1);
     p=K.compose(p,runCycle(dist/40,1),{lean:6*dir});p.x=MX[i]+dir*(dist-(r<.12?-14*bump(r/.12):0));
     if(r<.12)p.squash=(p.squash||0)+.25*bump(r/.12);
     const edge=dir<0?(p.x-40)/120:(1000-p.x)/120;      // fade out before the rig box leaves the frame
     p.opacity=c01(edge);if(p.opacity<.02)p.tag='';}
   } else {
    // Bit: knocked half round by the others (hop + lean wobble + head sweep), stares after them, blinks twice, looks down
    const b=(t-T.bump4)/.55;
    if(b>0&&b<1){const w=Math.sin(b*Math.PI*3)*(1-b);p=K.compose(p,{y:-46*bump(c01(b*1.4)),squash:.3*bump(c01(b*2))-.15*bump(c01((b-.5)*2)),lean:16*w});}
    const sw=eio((t-T.bump4-.05)/.35)*(1-eio((t-T.down4+.05)/.3));
    p.headTurn=(p.headTurn||0)+.85*sw;p.eyes=(b>0&&b<1)||sw>.4?'wide':'';
    const b2=(t-T.blink4)/.22;if(b2>0&&b2<1)p.blink=Math.max(p.blink||0,bump(b2));
    const b3=(t-T.blink4-.26)/.2;if(b3>0&&b3<1)p.blink=Math.max(p.blink||0,bump(b3));
    const dn=eio((t-T.down4)/.3)*(1-eio((t-T.raise5+.15)/.3));p.headTilt+=16*dn;p.headTurn=(p.headTurn||0)-.35*dn;
    p.envState=dn>.3?'focus':'';
    // shot 5: takes the envelope off its shoulder and holds it up
    const up=eio((t-T.raise5)/.45);p.envShow=1-up;
    const lk=eio((t-T.up5)/.35);p.headTilt-=8*lk;p.headTurn=(p.headTurn||0)+.8*lk;p.eyes=lk>.3?'wide':'';p.mouth=lk>.3?'o':'';
   }
   poseBit(m,p,GY);
  });
  // yellow frame around Bit's satchel while it reads it (shot 4)
  const rw=eio((t-T.down4)/.25)*(1-eio((t-T.raise5+.1)/.3)), e=envAt(BIT);
  ring.style.display=rw>.01?'':'none';ring.style.opacity=rw.toFixed(3);ring.style.transform='translate('+(e.x+3).toFixed(1)+'px,'+(e.y+6).toFixed(1)+'px) scale('+(.9+.1*rw).toFixed(3)+')';
  // raised envelope + light beam + flowing bits (shot 5)
  const ru=(t-T.raise5)/.45, eo1=eback(ru);
  eh.style.display=ru>0?'':'none';
  if(ru>0){K.envelope.pose(env,{x:0,y:0,scale:eo1,flap:1,tag:'',letter:'none'});}
  const lw=eio((t-T.light5)/.4);light.style.display=lw>.01?'':'none';
  if(lw>.01){light.style.opacity=(.6*lw).toFixed(3);light.style.transform='translate(560px,600px) rotate(12deg)';}
  const fk=eio((t-T.light5-.1)/.4);
  flow.style.display=fk>.01?'':'none';
  if(fk>.01){flow.style.opacity=fk.toFixed(3);flow.style.transform='translateY('+(26*(1-fk)).toFixed(1)+'px)';
   flow.textContent=FLOW.slice(Math.floor(t*11)%24,Math.floor(t*11)%24+9);}
 };
});
})();
