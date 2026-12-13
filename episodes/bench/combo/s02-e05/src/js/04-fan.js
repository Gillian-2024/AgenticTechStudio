(function(){
/* scene A2 (shots 3-4): the reveal. The card flips into a blue-cover booklet, the cover swings open and
   fourteen purple step cards fan out in two arcs; Bit, standing at the bench, is stunned and steps back. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,booklet,mkBit,poseBitAt,idleP,put,putX,putTL,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX,R}=E5;
const BX=620,BY=885,BW=260,BH=330;          // booklet standing on the bench
const FAN={cx:470,R:1389,half:14,cw:104,ch:150,apex:[400,600]};
const fanPos=i=>{const col=i%7,row=i<7?0:1,a=(-FAN.half+col*(2*FAN.half/6))*Math.PI/180;
 return {x:FAN.cx+FAN.R*Math.sin(a),y:FAN.apex[row]+FAN.R*(1-Math.cos(a)),r:(-FAN.half+col*(2*FAN.half/6))};};
scene('sFan',[[S(3).start,S(5).start,0]],el=>{
 const rm=room(el);
 wallDecor(el);
 bench(el,{x:200,top:1000,w:720,depth:90,floor:1300});
 // the card that flips into the booklet
 const cardWrap=grp(el);
 const card=icard(cardWrap,{w:380,h:220,txt:'做三明治',fs:64});
 const bk=booklet(el,{w:BW,h:BH,name:'做三明治',pages:true});
 // the stack of step cards inside the booklet (card edges), revealed when the cover swings open
 for(let i=0;i<5;i++)div('','position:absolute;left:14px;top:'+(26+i*54)+'px;width:'+(BW-68)+'px;height:40px;border-radius:8px;background:'+PAPER+';border:4px solid '+INK+';opacity:.55',bk.pages);
 const cards=STEPS.map((s,i)=>icard(el,{w:FAN.cw,h:FAN.ch,txt:s,num:String(i+1),fs:26}));
 const bit=mkBit(el,{});
 SFX.click.push(T.no3,T.fan3);
 return (t)=>{
  rm.amb(t);
  // card -> booklet flip on 「不」
  const fl=(t-T.no3)/.45,k1=eio(c01(fl*2)),k2=eio(c01(fl*2-1));
  put(cardWrap,BX,lerp(940,BY,k1),{s:1,sy:1,op:fl<.5?1:0});
  // the card turns edge-on (never thinner than 20% → no hairline) and the booklet opens out of the same edge
  card.el.style.display=fl<.5?'':'none';
  card.el.style.transform='scale('+Math.max(.2,1-k1).toFixed(3)+',1)';
  // booklet pops in, then its cover swings open on 「一本」
  const pop=1+.1*bump(c01((fl-.5)*2));
  putX(bk.el,BX,BY,{s:Math.max(.2,k2)*pop,sy:pop,op:fl>=.5?1:0});
  const ck=eio((t-T.book3)/.3);
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,1-ck).toFixed(3)+',1)';
  // fourteen cards fan out on 「小册子」
  cards.forEach((c,i)=>{
   const u=(t-T.fan3-i*.03)/.45,k=u<=0?0:u>=1?1:eio(u),p=fanPos(i);
   put(c.el,lerp(BX,p.x,k),lerp(BY,p.y,k)-70*bump(c01(u)),{r:lerp(0,p.r,k),s:lerp(.35,1,k),op:u<=0?0:1});
   const show=u>=1?1:0;c.span.style.opacity=show;const n=c.el.querySelector('.n');if(n)n.style.opacity=show;
  });
  // Bit watches, then is stunned (shot 4): ears up, half a step back, a blink
  const st=(t-T.stun4)/.35,sk=st<=0?0:st>=1?1:eback(st);
  const back=eio((t-T.back4)/.4);
  const blink=(t>=T.blink4&&t<T.blink4+.16)?bump((t-T.blink4)/.16):0;
  const p=R.compose({x:0},idleP(t,7),{headTurn:.9,headTilt:4},
   sk>0?{squash:-.22*sk,eyes:'wide',mouth:'o',headTilt:-6*sk,lean:-7*sk,tailPhase:-24*sk}:null,
   blink>0?{blink:blink}:null);
  poseBitAt(bit,lerp(320,290,back),1300,p,1);
 };
});
})();
