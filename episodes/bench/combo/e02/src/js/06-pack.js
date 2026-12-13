(function(){
/* scene E (shots 11-13): each 0/1 segment rolls up and slides into a mouse's envelope, the mice shoulder them one by one
   and the number shows on the envelope corner; push in on Bit — the card 数据包 packet hangs at its envelope, Bit puffs
   its chest; then the group huddles, the nickname 派克队 floats up and every tail swishes together */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,bits,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF,HUD,$,SFX}=E2;
const MX=[166,318,470,622,774], SC=.95, BIT=2;
const SW=166, SH=60, SX=i=>60+i*SW, SY=1310;          // segments as scene P left them
const satAt=i=>({x:MX[i]+46*SC,y:GY-50*SC});            // satchel envelope centre
const cardAt=i=>({x:MX[i]+82*SC,y:GY-68*SC});           // number card on the envelope corner
const HX=i=>470+(i-2)*120;                              // huddled positions (shot 13)
scene('sE',[[S(11).start,S(14).start+E2.XF,0]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 div('hill','left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px',cam);
 const home=div('host','left:300px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cE',{kind:'home',scale:2});const homeEl=home.firstChild;
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const props=groundProps(cam,['tuft','peb'],15);
 const tree=div('','position:absolute;left:820px;top:'+(GY-250)+'px;width:150px;height:250px',cam,'<svg width="150" height="250" viewBox="0 0 150 250"><rect x="62" y="150" width="26" height="100" fill="#b9814f" stroke="#3b2a5e" stroke-width="5"/><circle cx="75" cy="100" r="70" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="40" cy="130" r="38" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="112" cy="128" r="40" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/></svg>');
 const mice=MX.map((x,i)=>mkBit(cam,{scale:SC,body:i===BIT?BIT_FUR:FURS[i+1]}));
 const segs=[...Array(5)].map((_,i)=>div('tape','left:0;top:0;width:'+SW+'px;height:'+SH+'px;margin:-'+(SH/2)+'px 0 0 -'+(SW/2)+'px;font-size:34px',cam,bits(i,4)));
 const cards=[...Array(5)].map((_,i)=>div('ncard','width:44px;height:44px;margin:-22px 0 0 -22px;font-size:26px;line-height:34px',cam,String(i+1)));
 [0,1,2,3,4].forEach(i=>SFX.click.push(T.roll11+i*.08));
 SFX.click.push(T.pk12);
 return (t)=>{
  // camera: wide, push in on Bit for the packet card, back out for the team
  // shot 12 is a close-up on Bit; shot 13 cuts back to the wide shot of the whole team
  const c=t<S(13).start?camKeys(t,[[T.push12,1.0,1.35,470]],1,540):{s:1,cx:540};cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  homeEl.querySelector('[data-part="plateText"]').style.opacity=c01((t-(S(11).start+XF))/0.15).toFixed(3);
  E2.zf(c,homeEl);clouds.forEach(d=>E2.zf(c,d));E2.zf(c,tree);
  const hud=eio((t-T.huddle13)/.6);                   // shot 13: the group closes up
  const mx=i=>lerp(MX[i],HX(i),hud);                  // where mouse i stands now (the cards ride along)
  mice.forEach((m,i)=>{
   const seed=i*4+31, pi=(t-S(11).start-.05-i*.09)/.35;
   let p=K.compose({x:mx(i),tag:' ',letter:'none',flap:t<T.env11+i*.08?1:1-eio((t-T.env11-i*.08)/.3)},idleP(t,seed));
   p.scale=pi<=0?0:eback(pi);
   const roll=(t-T.roll11-i*.08)/.4, got=roll>=1;
   const take=(t-T.take11-i*.08)/.4;if(take>0&&take<1)p=K.compose(p,{y:-26*bump(take),squash:.22*bump(take),headTilt:-8*bump(take)});
   if(i===BIT){ // Bit steps forward and puffs its chest under the 数据包 card
    const fwd=eio((t-T.push12)/.5)*(1-eio((t-S(13).start)/.5));
    p.scale=(pi<=0?0:eback(pi))*(1+.42*fwd);
    const pf=(t-T.puff12)/1.1;if(pf>0&&pf<1)p=K.compose(p,R.puffChest(pf));
    p.envState=t>=T.pk12-.15&&t<S(13).start?'focus':'';
   }
   // the others step out of the close-up so the packet card can sit on Bit's envelope
   if(i!==BIT)p.opacity=t<S(13).start?1-eio((t-T.push12+.05)/.3):1;
   // tails: curled up behind the body, then one unison swish on 「派克队」
   const sw=bump(c01((t-T.tail13)/.55));
   p.tailPhase=40+.25*(p.tailPhase||0)+34*sw;
   poseBit(m,p,GY);
  });
  segs.forEach((d,i)=>{
   const roll=(t-T.roll11-i*.08)/.4, k=roll<=0?0:roll<1?eio(roll):1, a=satAt(i);
   const vis=k<1;d.style.display=vis?'':'none';
   if(vis){const x=lerp(SX(i)+SW/2,a.x,k), y=lerp(SY,a.y,k)-60*bump(c01(roll));
    d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+lerp(1,.3,k).toFixed(3)+','+lerp(1,.75,k).toFixed(3)+') rotate('+(14*k).toFixed(1)+'deg)';}
  });
  cards.forEach((d,i)=>{
   const c0={x:SX(i)+SW/2,y:SY-SH/2-25}, c1={x:mx(i)+82*SC,y:GY-68*SC};
   const gone=c01((t-T.roll11-i*.08+.32)/.14), back=eio((t-T.env11-i*.08)/.25);   // leaves with the segment, pops onto the envelope corner
   const k=back, x=lerp(c0.x,c1.x,k), y=lerp(c0.y,c1.y,k)-40*bump(c01((t-T.env11-i*.08)/.25));
   d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(-8+8*k).toFixed(1)+'deg)';
   d.style.opacity=(t<S(13).start?(1-gone+back)*(1-eio((t-T.push12+.05)/.3)):1).toFixed(3);
  });
 };
});
// HUD: the packet card on Bit's envelope (shot 12) and the team nickname (shot 13)
HUD.push(t=>{
 const pk=$('pk'),q=$('pkq'),a=E2.win(t,T.pk12-.15,S(13).start,.25),b=E2.win(t,T.nick13-.1,S(14).start,.25);
 pk.hidden=a<=.01;pk.style.opacity=a.toFixed(3);pk.style.transform='translate(560px,1150px) translateY('+(18*(1-eo(a))).toFixed(1)+'px)';
 q.hidden=b<=.01;q.style.opacity=b.toFixed(3);q.style.transform='translate(400px,930px) scale('+(.9+.1*eback(b)).toFixed(3)+')';
});
})();
