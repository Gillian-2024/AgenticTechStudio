(function(){
/* scene sCarry (shot 12, silent): Bit walks to the shelf with the name card and pulls the 「做三明治」 booklet
   out of its slot; the other two booklets stay on the shelf. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,putX,mkShelf,mkArm,armTo,runCycle,icard,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY,SHHOME}=E5;
const X0=290,X1=330;
const OUT={x:560,y:1080,r:-8};             // where the booklet ends up, held by Bit
scene('sCarry',[[S(12).start,S(13).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 const card=icard(cam,{w:170,h:100,txt:'做三明治',fs:32});
 const arm=mkArm(el);
 SFX.click.push(T.pull12);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(12).start)/(S(12).end-S(12).start)),s=1+.06*k,px=520,py=1100;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // walk
  const w0=T.walk12,w1=T.pull12-.07,wk=eio((t-w0)/(w1-w0)),moving=t>w0&&t<w1,ph=(t-w0)*20;
  const x=lerp(X0,X1,wk);
  const p=R.compose({x:0},idleP(t,7),{headTurn:.85,headTilt:-3},moving?runCycle(ph,1):null,{lean:3});
  poseBitAt(bit,x,1300,p,1);
  // the name card rides in front of Bit
  put(card.el,x-52,1150+(moving?-6*Math.abs(Math.sin(ph)):0),{r:-8,s:1});
  // the booklet slides out of its slot on 「抽出」
  const pu=(t-T.pull12)/.36,pk=pu<=0?0:pu>=1?1:eo(pu);
  sh.place(0);sh.place(1);
  const bx=lerp(SHHOME(2).x,OUT.x,pk),by=lerp(SHHOME(2).y,OUT.y,pk);
  put(sh.bk[2].el,bx,by,{r:lerp(0,OUT.r,pk),s:1});
  // the paw: rests at Bit's side, then takes the booklet's left edge and pulls
  const sx=x+34*1.6,sy=1300-96*1.6;
  const rk=eio((t-(T.pull12-.2))/.2);
  const hx=lerp(sx+66,bx-92,rk),hy=lerp(sy+54,by+108,rk);
  armTo(arm,bit,p,x,1300,1,hx,hy,1,{tx:tx,ty:ty,s});
 };
});
})();
