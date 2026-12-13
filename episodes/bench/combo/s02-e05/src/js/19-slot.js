(function(){
/* scene sSlot (shot 17, silent): close-up of the cover. Under the blue name tag there is an empty slot with no
   name; a paper slip reading 三明治 is tucked into the back cover and flutters when the wind blows. Bit tilts
   its head, looks, and walks off. */
const {S,T,XF2,scene,div,grp,room,wallDecor,bench,booklet,put,putX,mkBit,poseBitAt,idleP,runCycle,fitBit,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R}=E5;
const BX=560,BY=850,BW=540,BH=660;
/* stays up for XF2 past the cut: the code scene dissolves in over it, so the frame is never just an empty bench */
scene('sSlot',[[S(17).start,S(18).start+XF2,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-200,top:1180,w:1480,depth:90,floor:1300});
 const bk=booklet(cam,{w:BW,h:BH,name:'做三明治',slot:true,pages:true});
 const slip=div('slip','width:170px;height:64px;margin:-32px 0 0 0;font-size:32px',cam,'三明治');
 const bit=mkBit(cam,{scale:1.15});
 SFX.tick.push(T.wind17);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(17).start)/(S(17).end-S(17).start)),s=1+.05*k,px=560,py=900;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  put(bk.el,BX,BY,{s:1});
  // the empty slot under the tag: it breathes so the eye goes there first
  const sl=(t-S(17).start)/.5,sk=sl<=0?0:sl<1?bump(sl):.35;
  bk.slot.style.opacity=(.55+.45*sk).toFixed(3);
  bk.slot.style.transform='scale('+(1+.03*sk).toFixed(3)+')';
  // the slip in the back cover: the wind lifts it
  const w=(t-T.wind17)/.6,wk=w<=0?0:w>=1?0:bump(w);
  const wob=w>0?Math.sin((t-T.wind17)*16)*Math.exp(-(t-T.wind17)*3.2):0;
  put(slip,BX+60,BY-BH/2+22,{r:-10-14*wk-9*wob,s:1});
  // Bit: tilts its head, looks, then walks off
  const tk=eio((t-T.tilt17)/.3),walk=eio((t-(T.tilt17+.22))/.4),moving=t>T.tilt17+.22;
  const x=lerp(300,215,walk),ph=(t-T.tilt17)*18;
  const p=R.compose({x:0},idleP(t,7),{headTurn:.7,headTilt:-14*tk*(1-walk)},moving?runCycle(ph,1):null,{headTurn:lerp(.7,-.6,walk)});
  poseBitAt(bit,x,1300,p,lerp(1,-1,c01((walk-.3)/.25)));
  fitBit(bit,x,1300,tx,ty,s);
 };
});
})();
