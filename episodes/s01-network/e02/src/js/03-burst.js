(function(){
/* scene B (shots 3-5): photo turns into a glowing 0/1 string, snaps into pieces, each piece goes into a mouse's envelope,
   the others run off, Bit stays, blinks, looks at its number 27, looks up */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,ei,eback,bump,c01,lerp,GY,PHOTO_URL,BITS,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,SFX}=E2;
const MX=[160,322,484,646,808], TAGS=['12','3','27','41','8'], SC=.9, BIT=2;
const SEGS=5, SEG_W=132, STRIP_Y=900;
const segX=i=>484+(i-2)*(SEG_W+14);
// each piece lands in an envelope: satchel envelope sits at about (+35,-70) from the feet at this scale
const envAt=i=>({x:MX[i]+34*SC,y:GY-62*SC});
scene('sB',[[S(3).start,S(6).start+E2.XF,0]],el=>{
 const cam=div('cam','',el);
 div('skyo','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass','height:1400px',cam);
 // far hills + home castle behind
 div('', 'position:absolute;left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px;border-radius:50% 50% 0 0;background:#d5dfbd',cam);
 const home=div('host','left:540px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cB',{kind:'home',scale:1.6});const homeEl=home.firstChild;
 // road from the castle gate to both sides
 div('', 'position:absolute;left:-300px;top:'+(GY-30)+'px;width:1680px;height:90px;border-radius:40px;background:#ecc58f;border-top:6px solid #d9a86c;border-bottom:6px solid #d9a86c',cam);
 groundProps(cam,['tuft','peb'],11);
 const glow=div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;background:#fffaf0;pointer-events:none',el);
 // photo -> strip
 const photo=div('photo','left:190px;top:520px;width:700px;height:470px;background-image:'+PHOTO_URL,cam);
 const segs=[...Array(SEGS)].map((_,i)=>{const s=div('seg','left:0;top:0;width:'+SEG_W+'px;height:72px;border-radius:12px;background:#fff1c7;border:5px solid #f2b632;box-shadow:0 0 22px rgba(242,182,50,.7);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:36px;color:#3b2a5e;letter-spacing:3px;font-variant-numeric:tabular-nums',cam,BITS.slice(i*4,i*4+4).join(''));return s;});
 const sparks=[...Array(4)].map(()=>div('', 'position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#f2b632',cam));
 const mice=MX.map((x,i)=>mkBit(cam,{scale:SC,body:i===BIT?BIT_FUR:FURS[i+1]}));
 const ring=div('', 'position:absolute;left:0;top:0;width:110px;height:84px;margin:-42px 0 0 -55px;border-radius:16px;border:6px solid #f2b632',cam);
 SFX.click.push(T.shatter, T.shatter+.12);
 return (t)=>{
  // camera: wide, then push in on Bit (ground stays put)
  const c=camKeys(t,[[T.look4-.05,1.1,1.5,484]],1,540);
  cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  // hard cut flash on 「对」
  const fl=1-c01((t-S(3).start)/.25);glow.style.display=fl>0?'':'none';glow.style.opacity=(.85*fl).toFixed(3);
  // photo dissolves into the strip between 「对」 and 「碎」
  const dk=c01((t-T.flash3)/(T.shatter-T.flash3));
  photo.style.display=dk>=1?'none':'';photo.style.opacity=(1-eio(dk)).toFixed(3);
  photo.style.transform='scale('+(1-.25*eio(dk)).toFixed(3)+',' +Math.max(.12,1-.85*eio(dk)).toFixed(3)+')';
  const brk=(t-T.shatter)/.3;   // 咔咔: pieces push apart
  segs.forEach((s,i)=>{
   const ap=eio(dk), x0=484+(i-2)*SEG_W, x1=segX(i);
   let x=lerp(x0,x1,eback(brk)), y=STRIP_Y, sc=1, op=ap;
   // fly into envelope (staggered), from 「一群」
   const fu=(t-T.pack3-i*.06)/.42, e=envAt(i);
   if(fu>0){const k=eio(fu);x=lerp(x1,e.x,k);y=lerp(STRIP_Y,e.y,k)-140*bump(c01(fu));sc=1-.85*k;}
   const vis=op>.01&&fu<1;s.style.display=vis?'':'none';
   if(vis){s.style.opacity=op.toFixed(3);s.style.transform='translate('+(x-SEG_W/2).toFixed(1)+'px,'+(y-32).toFixed(1)+'px) scale('+sc.toFixed(3)+') rotate('+(fu>0?-14*bump(c01(fu)):0).toFixed(1)+'deg)';}
  });
  sparks.forEach((d,i)=>{const u=(t-T.shatter-(i>1?.12:0))/.35,x=484+((i%2)*2-1)*(SEG_W/2+6)+(i>1?((i%2)*2-1)*(SEG_W+12):0);
   d.style.display=u>0&&u<1?'':'none';if(u>0&&u<1){d.style.transform='translate('+x.toFixed(1)+'px,'+(STRIP_Y-40*eo(u)).toFixed(1)+'px) scale('+(1-u).toFixed(3)+')';}});
  // mice: pop in under the strip on 「碎」, catch their piece, then everyone but Bit runs off
  mice.forEach((m,i)=>{
   const seed=i*5+2;let p=K.compose({x:MX[i],tag:t>=T.pack3+i*.06+.4?TAGS[i]:'',letter:'none'},idleP(t,seed));
   const pi=(t-T.shatter-.05-Math.abs(i-2)*.05)/.4;p.scale=pi<=0?0:eback(pi);
   const got=(t-T.pack3-i*.06-.38)/.3;if(got>0&&got<1)p=K.compose(p,{squash:.25*bump(got),flap:bump(got)});
   p.headTilt=(p.headTilt||0)-10*bump(c01((t-T.pack3+.2)/.6));
   if(i!==BIT){
    const dir=i<BIT?-1:1, r=(t-T.run3-(Math.abs(i-2)===1?0:.12))/1.3;
    if(r>0){const d=ei(Math.min(r,1))*0+eo(0)*0;const dist=900*(r<.25?ei(r/.25)*.15:.15+(r-.25)*1.1);
     p=K.compose(p,runCycle(dist/40,1),{lean:6*dir});p.x=MX[i]+dir*(dist-(r<.12?-14*bump(r/.12):0));
     if(r<.12)p.squash=(p.squash||0)+.25*bump(r/.12);if(Math.abs(p.x-484)>700)p.opacity=0;if(Math.abs(p.x-484)>330)p.tag='';}
   } else {
    // Bit: watches the others go (shot 4), blinks; looks down at 27 then up (shot 5)
    const lw=(t-T.run3-.1)/.5;p.headTurn=(p.headTurn||0)+(-.8*eio(lw)+1.6*eio((t-T.run3-.9)/.6))*(1-eio((t-T.down5+.1)/.3));
    const b2=(t-T.look4-.35)/.24;if(b2>0&&b2<1)p.blink=Math.max(p.blink||0,bump(b2));
    const b3=(t-T.look4-.62)/.2;if(b3>0&&b3<1)p.blink=Math.max(p.blink||0,bump(b3));
    const dn=eio((t-T.down5)/.3)*(1-eio((t-T.up5)/.35));p.headTilt+=16*dn;p.headTurn=(p.headTurn||0)+.35*dn;
    const upk=eio((t-T.up5)/.35);p.headTilt-=8*upk;p.eyes=upk>.3?'wide':'';p.mouth=upk>.3?'o':'';
    p.envState=dn>.3?'focus':'';
   }
   poseBit(m,p,GY);
  });
  // yellow frame around 27 while Bit reads it
  const rw=eio((t-T.down5)/.25)*(1-eio((t-T.up5-.1)/.3)), e=envAt(BIT);
  ring.style.display=rw>.01?'':'none';ring.style.opacity=rw.toFixed(3);ring.style.transform='translate('+(e.x+3).toFixed(1)+'px,'+(e.y+6).toFixed(1)+'px) scale('+(.9+.1*rw).toFixed(3)+')';
 };
});
})();
