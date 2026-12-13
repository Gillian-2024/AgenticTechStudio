(function(){
/* scene sTap (shot 10): Bit walks to the shelf and taps the cover of 「做三明治」 on 「名字」; on 「调用」 the
   booklet opens by itself and its blue tag flashes. Bit's arm is a two-bone IK arm drawn above the booklet. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,putX,mkShelf,mkArm,armTo,runCycle,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY}=E5;
const X0=300,X1=340;                    // Bit walks from X0 to X1 (just left of the shelf)
const TAP={x:BK.x-80,y:tierY(2)-90};    // where the paw touches the cover (upper left, clear of the tag)
scene('sTap',[[S(10).start,S(11).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 const arm=mkArm(el);
 SFX.click.push(T.tap10,T.call10);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(10).start)/(S(10).end-S(10).start)),s=1+.08*k,px=560,py=1100;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // Bit scurries to the shelf, then reaches out
  const w0=S(10).start+.05,w1=T.tap10-.24,wk=eio((t-w0)/(w1-w0)),moving=t>w0&&t<w1;
  const x=lerp(X0,X1,wk);
  const ph=(t-w0)*18;
  const reach=(t-(T.tap10-.24))/.24,rk=reach<=0?0:reach>=1?1:eo(reach);
  const back=(t-(T.tap10+.1))/.4,bk2=back<=0?0:back>=1?1:eio(back);
  const handK=rk*(1-bk2);
  const p=R.compose({x:0},idleP(t,7),{headTurn:.85,headTilt:-4},
   moving?runCycle(ph,1):null,
   {lean:4*handK,chestPuff:.15*handK});
  poseBitAt(bit,x,1300,p,1);
  // the paw: hangs at Bit's side, reaches up to the cover, taps, comes back
  const sx=x+34*1.6,sy=1300-96*1.6;
  const hx=lerp(sx+66,sx+(TAP.x-(X1+34*1.6)),handK)+(moving?10*Math.sin(ph):0),hy=lerp(sy+54,TAP.y,handK);
  armTo(arm,bit,p,x,1300,1,hx,hy,1,{tx:tx,ty:ty,s});
  // the booklet: the tag flashes on 「调用」, then the cover opens by itself
  for(let i=0;i<3;i++)sh.place(i);
  const o=(t-T.call10-.25)/.3,ok=o<=0?0:o>=1?1:eio(o);
  sh.bk[2].cover.style.transformOrigin='0 50%';
  sh.bk[2].cover.style.transform='scale('+Math.max(.2,1-ok).toFixed(3)+',1)';
  sh.bk[2].cover.style.opacity=(1-c01((ok-.55)/.45)).toFixed(3);
  sh.bk[2].tag.style.transform='scale('+(1+.2*bump(c01((t-T.call10)/.5))).toFixed(3)+')';
  const g=bump(c01((t-T.call10)/.5));
  sh.glow(2,g);
 };
});
})();
