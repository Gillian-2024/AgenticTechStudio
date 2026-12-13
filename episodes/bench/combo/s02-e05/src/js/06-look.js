(function(){
/* scene sLook (shot 5): the hook's closing shot. Bit turns its head to the shelf where the blue-tagged
   booklets stand; the tags light up one after another, the camera drifts toward the shelf. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,mkShelf,SFX,R}=E5;
scene('sLook',[[S(5).start,S(6).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 /* the sight line: a dotted arc from Bit's eye to the 做三明治 booklet */
 const dots=[...Array(9)].map(()=>div('','position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:'+BLUE,cam));
 SFX.tick.push(T.look5);
 return (t)=>{
  rm.amb(t);
  // camera: slow drift toward the shelf, no hard stops
  const k=eio((t-S(5).start)/(S(5).end-S(5).start)),s=1+0.07*k,px=700,py=1050;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  for(let i=0;i<3;i++)sh.place(i);
  // the three blue tags light up in turn on 「名字」
  for(let i=0;i<3;i++){const u=(t-T.look5-i*.09)/.3;sh.glow(i,u<=0?0:u<1?bump(u)*.9:.28);}
  // Bit: head turns to the shelf, a small lean toward it
  const lk=eio((t-T.look5+.1)/.45),lk2=eio((t-T.shelf5)/.4);
  const p=R.compose({x:0},idleP(t,7),{headTurn:lerp(.5,.95,lk),headTilt:lerp(0,-7,lk),lean:lerp(0,5,lk2),mouth:lk>.5?'o':'smile'});
  poseBitAt(bit,300,1300,p,1);
  // dotted sight line from the eye (≈ x 292, y 1088) to the booklet on the bottom tier
  const ex=352,ey=1088,tx=sh.home(2).x-100,ty=sh.home(2).y-20;
  dots.forEach((d,i)=>{const u=i/8,uu=c01((t-T.look5)/.5);
   const a=u*uu;if(a<=0||u>uu){d.style.opacity='0';return;}
   const x=lerp(ex,tx,u),y=lerp(ey,ty,u)-70*bump(u);
   d.style.opacity=(.85*(1-.35*u)).toFixed(3);d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';});
 };
});
})();
