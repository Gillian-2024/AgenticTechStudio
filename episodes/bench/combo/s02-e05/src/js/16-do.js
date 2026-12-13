(function(){
/* scene sDo (shot 14): Bit stands on the open page and works through the cards: a yellow frame boxes them one
   after another, each finished card turns grey, and the last one turns green on 「做」. */
const {S,T,scene,div,grp,room,wallDecor,mkBit,poseBitAt,idleP,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX,R}=E5;
const PG={x:480,y:950,w:840,h:780};           // the open spread
const SX=676,SY0=622,SDY=118;                 // the step cards on the right page
const stepT=i=>S(14).start+.22+i*.3;          // when the frame reaches card i
scene('sDo',[[S(14).start,S(15).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const book=div('','position:absolute;left:'+(PG.x-PG.w/2)+'px;top:'+(PG.y-PG.h/2)+'px;width:'+PG.w+'px;height:'+PG.h+'px;'+
  'background:'+PAPER+';border:8px solid '+INK+';border-radius:18px;box-shadow:0 16px 0 rgba(59,42,94,.16)',cam);
 div('','position:absolute;left:'+(PG.w/2-5)+'px;top:0;width:10px;height:100%;background:'+INK+';opacity:.35',book);
 div('','position:absolute;left:0;top:0;width:16%;height:100%;background:'+BLUE+';border-radius:10px 0 0 10px;opacity:.55',book);
 const strips=STEPS.slice(0,6).map((s,i)=>div('strip','',cam,'<b>'+(i+1)+'</b>'+s));
 const hl=div('hilite','width:400px;height:88px;margin:-44px 0 0 -200px',cam);
 const bit=mkBit(cam,{scale:1.25});
 SFX.tick.push(...[0,1,2,3,4,5].map(i=>stepT(i)));
 SFX.ding.push(T.done14);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(14).start)/(S(14).end-S(14).start)),s=1+.06*k,px=520,py=950;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the frame steps down the cards; a card turns grey when the frame leaves it, the last one turns green
  let cur=-1;for(let i=0;i<6;i++)if(t>=stepT(i))cur=i;
  strips.forEach((st,i)=>{
   const y=SY0+i*SDY;
   put(st,SX,y,{s:1});
   const done=t>=stepT(i+1)||(i===5&&t>=T.done14),green=i===5&&t>=T.done14;
   st.className='strip'+(green?' green':(done?' gray':''));
  });
  if(cur>=0){const u=(t-stepT(cur))/.18,uk=u<=0?0:u>=1?1:eback(u),y=SY0+cur*SDY;
   const pu=cur>0?(t-stepT(cur))/.18:1;                      // slide down from the previous card
   put(hl,SX,lerp(SY0+(cur-1)*SDY,y,c01(pu)),{s:lerp(.9,1,uk),op:1});
  }else put(hl,SX,SY0,{s:1,op:0});
  // Bit stands on the left page, looking at the card the frame is on
  const hop=(t-T.done14)/.4,hopk=hop<=0?0:hop<1?bump(hop):0;
  const p=R.compose({x:0},idleP(t,7),{headTurn:.9,headTilt:-2+3*Math.sin((t-S(14).start)*3.2)},
   cur>=0?{lean:3,headTilt:-2+cur*1.5}:null,
   hopk>0?{y:-26*hopk,squash:-.12*hopk,eyes:'happy',mouth:'smile'}:null);
  poseBitAt(bit,262,PG.y+PG.h/2-16,p,1);
 };
});
})();
