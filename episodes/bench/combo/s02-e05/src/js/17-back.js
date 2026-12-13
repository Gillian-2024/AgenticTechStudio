(function(){
/* scene sBack (shot 15): Bit closes the booklet, walks back along the way it came to the workbench, and the
   next card on the bench lights up yellow on 「地方」. */
const {S,T,scene,div,grp,room,wallDecor,bench,booklet,icard,setCard,mkBit,poseBitAt,idleP,put,putX,mkShelf,runCycle,fitBox,fitBit,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY,SHHOME}=E5;
const OFFX=20;                             // the shelf stands 300px further right in this wide world
const X0=640,X1=300;                        // Bit walks from the shelf back to the bench
const CARD={x:120,y:940};                   // the next card, standing on the bench
scene('sBack',[[S(15).start,S(16).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam,w:2600});
 const dc=div('','position:absolute;left:0;top:0;width:0;height:0',cam);wallDecor(dc);
 const b=bench(cam,{x:20,top:1000,w:380,depth:90,floor:1300});
 const card=icard(cam,{w:170,h:100,txt:'上桌',fs:44});
 const shw=div('','position:absolute;left:'+OFFX+'px;top:0;width:0;height:0',cam);
 const sh=mkShelf(shw);sh.bk[2].el.hidden=true;
 const bit=mkBit(cam,{});
 const bk=booklet(cam,{w:130,h:165,name:'做三明治',pages:true});
 for(let i=0;i<4;i++){const y=16+i*34;div('','position:absolute;left:12px;top:'+y+'px;width:'+(130-56)+'px;height:26px;border-radius:6px;background:'+PAPER+';border:4px solid '+INK,bk.pages);
  div('','position:absolute;left:22px;top:'+(y+9)+'px;width:60px;height:7px;border-radius:4px;background:'+PURPLE,bk.pages);}
 SFX.click.push(T.close15,T.next15);
 return (t)=>{
  rm.amb(t);
  // camera follows Bit back to the bench
  // one wide framing: the bench, Bit and the shelf all stay inside the frame
  const pk=eio((t-S(15).start)/(S(15).end-S(15).start)),cx=lerp(532,528,pk),cy=lerp(950,958,pk),s=1+.02*pk;
  const tx=540-cx*s,ty=960-cy*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  fitBox(dc,tx,ty,s,160,120,900,350);
  fitBox(shw,tx,ty,s,SHHOME(0).x-200+OFFX,540,SHHOME(0).x+200+OFFX,1300);
  sh.place(0);sh.place(1);
  // 「合上」: the cover swings shut
  const ck=eio((t-T.close15+.1)/.3);
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,ck).toFixed(3)+',1)';
  bk.cover.style.opacity=c01((ck-.5)/.4).toFixed(3);
  // Bit walks back along the same path
  const w0=T.back15-.25,w1=T.next15-.12,wk=eio((t-w0)/(w1-w0)),moving=t>w0&&t<w1,ph=(t-w0)*17;
  const x=lerp(X0,X1,wk),dir=lerp(1,-1,c01((wk-.4)/.2));   // Bit turns round as it walks back (a paper turn, no pop)
  const p=R.compose({x:0},idleP(t,7),{headTurn:.2,headTilt:-2},moving?runCycle(ph,1):null);
  poseBitAt(bit,x,1300,p,dir);
  fitBit(bit,x,1300,tx,ty,s);
  put(bk.el,x+dir*120,1215+(moving?-8*Math.abs(Math.sin(ph)):0),{r:dir*8,s:1});
  bk.el.hidden=bit.h.hidden;
  // 「地方」: the next card on the bench lights up yellow
  const u=(t-T.next15)/.3,uk=u<=0?0:u>=1?1:eo(u);
  setCard(card,uk>0?'yel':'');
  put(card.el,CARD.x,CARD.y,{r:-5,s:1+.06*bump(c01(u))});
  fitBox(card.el,tx,ty,s,CARD.x-95,CARD.y-60,CARD.x+95,CARD.y+60);
 };
});
})();
