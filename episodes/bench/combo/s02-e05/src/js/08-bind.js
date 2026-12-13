(function(){
/* scene sBind (shot 6): the writer's hand gathers fourteen purple step cards into one stack, binds them into a
   thin booklet, then sticks the blue name tag on. Cards → stack → booklet are the same objects throughout. */
const {S,T,scene,div,room,wallDecor,bench,icard,booklet,put,putTL,putX,mkWriter,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX}=E5;
const ST={x:440,y:940};                 // where the stack (and later the booklet) sits
const TAGREST={x:700,y:1120,r:10};       // the name tag waiting on the bench
const TAGHOME={x:ST.x+10.5,y:ST.y-21.6};// its place on the cover (57% / 39% of a 150×196 cover)
const GRIP={x:28,y:22};                 // fingertip offset from the tag centre while carrying it
scene('sBind',[[S(6).start,S(7).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:760,w:1680,depth:400,floor:1300});
 for(let i=0;i<4;i++)div('','position:absolute;left:'+(90+i*210)+'px;top:'+(800+i*70)+'px;width:'+(400-i*70)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.2)',cam);
 const cards=STEPS.map((s,i)=>icard(cam,{w:104,h:150,txt:s,num:String(i+1),fs:26}));
 const bk=booklet(cam,{w:150,h:196,name:''});
 bk.tag.style.display='none';
 const staples=[div('staple','',cam),div('staple','',cam)];
 const tag=div('tag2','',cam,'做三明治');
 const wr=mkWriter(el);
 SFX.click.push(T.stack6,T.bind6,T.tag6+.19);
 SFX.tick.push(T.tag6-.02);
 const tPick=T.tag6-.03,tLand=T.tag6+.19;
 const hand=(t)=>{
  const a=S(6).start;
  if(t<T.stack6-.3){const k=eo((t-a)/.5);return[lerp(820,720,k),lerp(640,780,k)];}
  if(t<T.bind6-.06){const k=eio((t-(T.stack6-.3))/.5);return[lerp(720,470,k),lerp(780,890,k)];}
  if(t<T.bind6+.15){const k=(t-(T.bind6-.06))/.21;return[lerp(470,440,eio(k)),lerp(890,900+18*bump(k),eio(k))];}
  if(t<tPick){const k=eio((t-(T.bind6+.15))/(tPick-(T.bind6+.15)));return[lerp(440,TAGREST.x+GRIP.x,k),lerp(900,TAGREST.y+GRIP.y,k)];}
  if(t<tLand){const k=eio((t-tPick)/(tLand-tPick));return[lerp(TAGREST.x+GRIP.x,TAGHOME.x+GRIP.x,k),lerp(TAGREST.y+GRIP.y,TAGHOME.y+GRIP.y,k)-26*bump(k)];}
  const k=eo((t-tLand)/.34);return[lerp(TAGHOME.x+GRIP.x,820,k),lerp(TAGHOME.y+GRIP.y,640,k)];
 };
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(6).start)/(S(6).end-S(6).start)),s=1+.08*k,px=470,py=900;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  // the fourteen cards: loose on the bench → gathered into one stack on 「一叠」
  cards.forEach((c,i)=>{
   const col=i%7,row=i<7?0:1,lx=150+col*110,ly=830+row*180,lr=((i*37)%13-6)*1.6;
   const u=(t-(T.stack6-.25+i*.022))/.38,g=u<=0?0:u>=1?1:eio(u);
   put(c.el,lerp(lx,ST.x,g),lerp(ly,ST.y-(i-6.5)*2.2,g)-46*bump(c01(u)),{r:lerp(lr,0,g),s:1});
   const show=(t<T.stack6-.25||(i===13&&t>=T.stack6+.42&&t<T.bind6))?1:0;c.span.style.opacity=show;const n=c.el.querySelector('.n');if(n)n.style.opacity=show;
  });
  // binding on 「订」: the blue cover wraps the stack from the spine side
  const b=(t-T.bind6+.04)/.3,bk2=b<=0?0:b>=1?1:eio(b);
  putX(bk.el,ST.x,ST.y,{s:1,op:b>0?1:0});
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,bk2).toFixed(3)+',1)';
  staples.forEach((s,i)=>{const u=(t-T.bind6-.12)/.22,k=u<=0?0:u>=1?1:eback(u);
   put(s,ST.x-75+13,ST.y-46+i*92,{s:Math.max(.2,k),op:u<=0?0:1});});
  // the name tag: waits on the bench, is carried by the hand, lands on the cover
  const hp=hand(t);
  let tx,ty,tr;
  if(t<tPick){tx=TAGREST.x;ty=TAGREST.y;tr=TAGREST.r;}
  else if(t<tLand){tx=hp[0]-GRIP.x;ty=hp[1]-GRIP.y;tr=lerp(TAGREST.r,0,eio((t-tPick)/(tLand-tPick)));}
  else{tx=TAGHOME.x;ty=TAGHOME.y;tr=0;}
  put(tag,tx,ty,{r:tr,s:1});
  wr.set(hp[0],hp[1],t<S(6).start+.1?c01((t-S(6).start)/.15):(t>tLand?1-c01((t-tLand-.2)/.14):1),{tx:px-px*s,ty:py-py*s,s});
 };
});
})();
