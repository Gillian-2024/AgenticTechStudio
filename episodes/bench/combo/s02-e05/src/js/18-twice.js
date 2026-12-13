(function(){
/* scene sTwice (shot 16): two workbenches light up the same 「做三明治」 card one after the other. Bit goes to the
   same booklet twice; each time the cover flips open and shut and a green tick lands on it. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,setCard,shelf,booklet,mkBit,poseBitAt,idleP,put,putX,mkArm,armTo,runCycle,fitBit,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R}=E5;
const SHT={x:490,y:540,w:240,h:760,rows:3};                       // a narrow shelf for this wide framing
const tierY=i=>SHT.y+40+((SHT.h-40)/3)*(i+1)-18-120+2;
const BKA={x:150,y:938},BKB={x:810,y:938};                        // the two cards on the two benches
const TAP={x:522,y:1080};
const CX=540,CY=940,CS=.92;                                      // one camera for the whole shot
scene('sTwice',[[S(16).start,S(17).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:20,top:1000,w:280,depth:90,floor:1300});
 bench(cam,{x:740,top:1000,w:280,depth:90,floor:1300});
 const cA=icard(cam,{w:150,h:100,txt:'做三明治',fs:30}),cB=icard(cam,{w:150,h:100,txt:'做三明治',fs:30});
 shelf(cam,SHT);
 const bks=['擦桌子','烧水','做三明治'].map((n,i)=>{const b=booklet(cam,{w:200,h:240,name:n,pages:true});return b;});
 const ticks=[div('tick','',cam,'✓'),div('tick','',cam,'✓')];
 const bit=mkBit(cam,{});
 const arm=mkArm(el);
 SFX.click.push(T.call16a,T.ck16a,T.call16b,T.ck16b);
 const tapT=[T.call16a+.3,T.call16b+.3];
 return (t)=>{
  rm.amb(t);
  const tx=540-CX*CS,ty=960-CY*CS,s=CS;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the two cards light up in turn
  setCard(cA,t>=T.call16a&&t<T.call16b?'yel':'');setCard(cB,t>=T.call16b?'yel':'');
  put(cA.el,BKA.x,BKA.y,{r:-4,s:1+.06*bump(c01((t-T.call16a)/.3))});
  put(cB.el,BKB.x,BKB.y,{r:4,s:1+.06*bump(c01((t-T.call16b)/.3))});
  // the booklet on the bottom tier: its cover flips open and shut on each call
  bks.forEach((b,i)=>put(b.el,610,tierY(i),{s:1}));
  const o1=(t-tapT[0])/.2,o2=(t-tapT[1])/.2;
  const open=Math.max(bump(c01(o1)),bump(c01(o2)));
  bks[2].cover.style.transformOrigin='0 50%';
  bks[2].cover.style.transform='scale('+Math.max(.2,1-open).toFixed(3)+',1)';
  // one green tick per call, on the booklet
  [[T.ck16a,560],[T.ck16b,660]].forEach(([tt,x],i)=>{const u=(t-tt)/.3,k=u<=0?0:u>=1?1:eback(u);
   put(ticks[i],x,1052,{s:Math.max(.2,k),op:u<=0?0:1});});
  // Bit: steps to the shelf, taps, steps back — twice
  const st=(a,b)=>eio((t-a)/(b-a));
  const k1=st(T.call16a,T.call16a+.3),b1=st(T.ck16a+.1,T.ck16a+.45),k2=st(T.call16b,T.call16b+.3),b2=st(T.ck16b+.1,T.ck16b+.45);
  const x=306+34*(k1-b1)+34*(k2-b2);
  const moving=(k1>0&&k1<1)||(b1>0&&b1<1)||(k2>0&&k2<1)||(b2>0&&b2<1);
  const ph=(t-T.call16a)*18;
  const reach=Math.max(bump(c01(o1)),bump(c01(o2)));
  const p=R.compose({x:0},idleP(t,7),{headTurn:t<T.call16b?-.6:.8,headTilt:-2},
   moving?runCycle(ph,.7):null,{lean:3*reach});
  poseBitAt(bit,x,1300,p,1);
  const sx=x+34*1.6,sy=1300-96*1.6;
  armTo(arm,bit,p,x,1300,1,lerp(sx+66,TAP.x,reach),lerp(sy+54,TAP.y,reach),1,{tx:tx,ty:ty,s});
 };
});
})();
