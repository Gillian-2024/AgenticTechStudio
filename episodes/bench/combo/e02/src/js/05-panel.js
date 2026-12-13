(function(){
/* scene P (shots 8-10): an inset scene cut into the frame — a wardrobe carried to a narrow door jams and sweats;
   it comes apart into boards, each gets a yellow number card, the boards line up at the door;
   match-cut: the boards turn into equal 0/1 segments, the panel closes and the segments drop onto the ground */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,bits,mkBit,poseBit,runCycle,idleP,FURS,SFX}=E2;
const PX=80, PY=250;                       // panel origin on screen
const FLOOR=560;                           // floor line inside the panel
const WX0=40, WX1=146, WW=260, WH=300, WB=450;   // wardrobe left edge (start / jammed), size, bottom
const BW=52, BH=300, ROWX=i=>220+i*90;     // boards: 52 wide, row positions inside the panel
const SW=166, SH=60, SX=i=>60+i*SW, SY=1310;    // final segments on the ground (screen space)
const MS=.7;
scene('sP',[[T.panel8,S(11).start,0]],el=>{
 const panel=div('panel','',el);
 div('pwall','',panel);
 for(let r=0;r<4;r++)for(let i=0;i<5;i++)div('pbrick','left:'+(20+i*170+(r%2)*85)+'px;top:'+(40+r*120)+'px;width:150px;height:100px',panel);
 div('pg','',panel);
 div('pdoor','',panel);div('pframe','',panel);div('pframe2','',panel);
 const mice=[mkBit(panel,{scale:MS,body:FURS[1]}),mkBit(panel,{scale:MS,body:FURS[3]})];
 // screen-space pieces: the wardrobe, then the boards that become segments, and their number cards
 const ward=div('ward','width:'+WW+'px;height:'+WH+'px;left:0;top:0',el);
 const drops=[0,1,2].map(()=>div('sweat','',el));
 const boards=[...Array(5)].map((_,i)=>({d:div('board','left:0;top:0;width:'+BW+'px;height:'+BH+'px',el),
  s:div('','position:absolute;left:0;top:0;width:160px;height:56px;margin:-28px 0 0 -80px;font-weight:900;font-size:34px;line-height:56px;letter-spacing:3px;text-align:center;color:#3b2a5e;opacity:0',el,bits(i,4))}));
 const cards=[...Array(5)].map((_,i)=>div('ncard','',el,String(i+1)));
 SFX.click.push(T.jam8, T.split9, T.num9, T.morph10);
 const mouseX=k=>k===0?70:700;              // where the two carriers stand after the wardrobe comes apart
 return (t)=>{
  // panel in / out
  const pin=(t-T.panel8)/.35, close=eio((t-T.slide10)/.3);
  const ps=pin<=0?0:pin<1?eback(pin):1;
  panel.style.display=ps>.01&&close<.99?'':'none';
  if(ps>.01&&close<.99){panel.style.transform='scale('+(ps*(1-.25*close)).toFixed(3)+')';panel.style.opacity=(1-close).toFixed(3);}
  // wardrobe: carried in from the left, jams at the door frame, shudders
  const ck=eio((t-T.carry8)/(T.jam8-T.carry8)), wx=lerp(WX0,WX1,ck), jam=(t-T.jam8)/.35, jk=jam<=0?0:jam<1?eback(jam):1;
  const split=t>=T.split9;
  ward.style.display=split?'none':'';
  if(!split){const sh=jam>0&&jam<1.6?Math.sin(jam*Math.PI*5)*(1-c01((jam-.2)/1.4)):0;
   ward.style.transform='translate('+(PX+wx).toFixed(1)+'px,'+(PY+WB-WH).toFixed(1)+'px) scale('+(1-.05*jk*(1-c01((jam-1)/.6))+.02*sh).toFixed(3)+',1)';}
  drops.forEach((d,i)=>{const u=(t-T.sweat8-i*.13)/.7;d.style.display=u>0&&u<1?'':'none';
   if(u>0&&u<1)d.style.transform='translate('+(PX+wx+WW-30-i*34).toFixed(1)+'px,'+(PY+WB-WH+20+i*26+60*eo(u)).toFixed(1)+'px) scale('+(1.1-.4*u).toFixed(3)+')';});
  // carriers: walk in under the wardrobe, push, then step aside once it comes apart
  mice.forEach((m,k)=>{
   const side=eio((t-T.split9-.1-k*.12)/.6);
   const x=lerp(wx+(k?210:50),mouseX(k),side), walking=ck>0&&ck<1, pushing=jam>0&&jam<1.6;
   let p=K.compose({x,tag:'',letter:'none'},idleP(t,70+k));
   if(walking)p=K.compose(p,runCycle(ck*26,1),{lean:5});
   if(pushing)p=K.compose(p,{lean:9+3*Math.sin(t*20),squash:.12,headTilt:-8});
   if(side>0&&side<1)p=K.compose(p,runCycle(side*16,1));
   poseBit(m,p,FLOOR);
  });
  // boards -> row -> segments -> ground
  boards.forEach((b,i)=>{
   const hop=(t-T.split9-i*.05)/.5, hk=hop<=0?0:hop<1?eback(hop):1;
   const mk=(t-T.morph10-i*.05)/.5, mk2=mk<=0?0:mk<1?eio(mk):1;
   const fl=(t-T.slide10)/.32, fk=fl<=0?0:fl<1?eio(fl):1;      // drop to the ground
   const spread=mk2;                                             // spread sideways while morphing, so the segments never overlap
   // stage 1: wardrobe slot -> row; stage 2: morph into a segment; stage 3: fly to the ground
   const x1=lerp(PX+WX1+i*BW+BW/2,PX+ROWX(i),hk), y1=lerp(PY+WB-BH/2,PY+FLOOR-BH/2,hk)-70*bump(c01(hop));
   const x2=lerp(x1,SX(i)+SW/2,spread), y2=lerp(y1,SY,fk)-120*bump(c01(fl));
   const w=lerp(BW,SW,mk2), h=lerp(BH,SH,mk2), rot=180*mk2;
   const vis=t>=T.split9;
   b.d.style.display=vis?'':'none';b.s.style.display=vis?'':'none';
   if(vis){b.d.style.transformOrigin='50% 50%';b.d.style.width=w.toFixed(1)+'px';b.d.style.height=h.toFixed(1)+'px';
    b.d.style.margin=(-h/2).toFixed(1)+'px 0 0 '+(-w/2).toFixed(1)+'px';
    b.d.style.transform='translate('+x2.toFixed(1)+'px,'+y2.toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg)';
    b.d.style.borderRadius=mk2>.5?'12px':'10px';
    b.d.style.background=mk2>.5?'#fff1c7':'#c98a5a';b.d.style.borderColor=mk2>.5?'#f2b632':'#3b2a5e';
    b.s.style.opacity=c01((mk2-.6)/.4).toFixed(3);b.s.style.transform='translate('+x2.toFixed(1)+'px,'+y2.toFixed(1)+'px)';}
   // number card: sticks on at 「贴」, rides the board, ends just above the segment
   const cu=(t-T.num9-i*.08)/.3, ck2=cu<=0?0:cu<1?eback(cu):1;
   const cy=y2-h/2+lerp(20,-25,mk2);
   cards[i].style.display=ck2>.01?'':'none';
   if(ck2>.01){cards[i].style.opacity=Math.min(1,ck2).toFixed(3);
    cards[i].style.transform='translate('+x2.toFixed(1)+'px,'+cy.toFixed(1)+'px) scale('+ck2.toFixed(3)+') rotate('+(-8+8*fk).toFixed(1)+'deg)';}
  });
 };
});
})();
