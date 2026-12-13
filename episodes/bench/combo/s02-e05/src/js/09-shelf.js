(function(){
/* scene sShelf (shot 7): the shelf with its three blue-tagged booklets. On 「打包」 all three are outlined one
   after another; on 「函数」 the 「做三明治」 tag flashes and the word 函数 appears beside it. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,label,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,mkShelf,SFX,R}=E5;
scene('sShelf',[[S(7).start,S(8).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 const lab=label(cam,'函数');
 SFX.click.push(T.func7);
 return (t)=>{
  rm.amb(t);
  // camera: push in on the shelf
  const k=eio((t-S(7).start)/(S(7).end-S(7).start)),s=1+.1*k,px=700,py=960;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  for(let i=0;i<3;i++)sh.place(i);
  // 「打包」: the three booklets are outlined in turn (they are the packed-up steps)
  for(let i=0;i<3;i++){const u=(t-T.pack7-i*.12)/.32;sh.glow(i,u<=0?0:u<1?bump(u):.3);}
  // 「函数」: the 做三明治 tag flashes, the word appears with an arrow pointing at it
  const f=(t-T.func7)/.4,fk=f<=0?0:f>=1?1:eback(f);
  sh.bk[2].tag.style.transform='scale('+(1+.16*bump(c01((t-T.func7)/.45))).toFixed(3)+')';
  put(lab,694,1140,{s:Math.max(.2,fk),op:f<=0?0:1,r:-4*(1-fk)});
  // Bit watches the shelf
  const p=R.compose({x:0},idleP(t,7),{headTurn:.9,headTilt:-5,lean:3});
  poseBitAt(bit,320,1300,p,1);
 };
});
})();
