(function(){
/* scene sRecap (shot 21): the fourteen step cards fly up and fold into the blue-cover booklet, the cover closes,
   and all that is left beside it is one card with the name on it. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,setCard,booklet,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX}=E5;
const PILE={x:210,y:900},ST={x:540,y:900};       // the deck of cards → the booklet
const CALL={x:800,y:900};
scene('sRecap',[[S(21).start,S(22).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:1390,cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:620,w:1680,depth:670,floor:1390});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 const cards=STEPS.map((s,i)=>icard(cam,{w:104,h:150,txt:s,num:String(i+1),fs:26}));
 const bk=booklet(cam,{w:220,h:280,name:'做三明治'});
 const call=icard(cam,{w:180,h:110,txt:'做三明治',fs:34});
 SFX.click.push(T.fly21,T.close21,T.call21);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(21).start)/(S(21).end-S(21).start)),s=1+.04*k,px=520,py=900;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the deck of cards lifts and flies into the booklet, one after another
  cards.forEach((c,i)=>{
   const u=(t-(T.fly21-i*.028))/.45,g=u<=0?0:u>=1?1:eio(u);
   const lr=((i*37)%13-6)*1.2;
   put(c.el,lerp(PILE.x+i*2.5,ST.x,g),lerp(PILE.y-i*2.5,ST.y-(i-6.5)*2.2,g)-90*bump(c01(u)),{r:lerp(lr,0,g),s:1});
   const show=(i===13&&t<T.close21)?1:0;c.span.style.opacity=show;const n=c.el.querySelector('.n');if(n)n.style.opacity=show;
  });
  // 「从此」: the blue cover wraps the stack and the name tag is on it
  const ck=(t-T.close21)/.32,ck2=ck<=0?0:ck>=1?1:eio(ck);
  put(bk.el,ST.x,ST.y,{s:1});
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,ck2).toFixed(3)+',1)';
  bk.cover.style.opacity=c01((ck-.35)/.5).toFixed(3);
  // 「喊」: the one call card left beside it lights up
  const cu=(t-T.call21)/.3,uk=cu<=0?0:cu>=1?1:eo(cu);
  setCard(call,uk>0?'yel':'');
  put(call.el,CALL.x,CALL.y,{r:4,s:1+.08*bump(c01(cu)),op:.55+.45*uk});
 };
});
})();
