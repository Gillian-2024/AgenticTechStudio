(function(){
/* scene C (shots 6-8): pixels flip into a long 0/1 tape, scissors cut it evenly, each piece rolls into a numbered envelope,
   mice line up and take one each; label 数据包 on Bit's envelope, nickname 派克队 above the group */
const {S,T,K,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,PHOTO_URL,BITS,mkBit,poseBit,idleP,FURS,BIT_FUR,XF,HUD,$,SFX}=E2;
const N=5, PW=134, GAP=12, TAPE_Y=860, ENV_Y=1290, BIT=2;
const px=i=>E2.RX+(i-2)*(PW+GAP);          // piece centre after the cut
const MX=[160,322,484,646,808];
const GR=[4,5], CW=720/GR[0], CH=480/GR[1];
scene('sC',[[S(6).start,S(9).start+XF,XF]],el=>{
 const cam=div('cam','',el);
 div('sky','height:1300px',cam);
 for(let r=0;r<6;r++)for(let i=0;i<5;i++)div('', 'position:absolute;left:'+(-180+i*300+(r%2)*150)+'px;top:'+(80+r*190)+'px;width:270px;height:160px;border-radius:14px;background:#efdcbc;opacity:.55',cam);
 div('', 'position:absolute;left:-400px;top:'+GY+'px;width:1880px;height:1400px;background:#c98a5a repeating-linear-gradient(180deg,transparent 0 120px,rgba(122,84,46,.25) 120px 126px);border-top:14px solid #a8693a',cam);
 groundProps(cam,['env','book'],9);
 // photo grid: each cell flips to show a bit
 const grid=div('', 'position:absolute;left:138px;top:400px;width:720px;height:480px;transform-origin:50% 0',cam);
 const cells=[];for(let r=0;r<GR[1];r++)for(let c=0;c<GR[0];c++){const d=div('cell','left:'+(c*CW)+'px;top:'+(r*CH)+'px;width:'+CW+'px;height:'+CH+'px;font-size:54px',grid);
  d.style.backgroundImage=PHOTO_URL;d.style.backgroundSize='720px 480px';d.style.backgroundPosition=(-c*CW)+'px '+(-r*CH)+'px';cells.push({d,r,c,b:BITS[r*GR[0]+c]});}
 // tape pieces (start joined), each 4 bits
 const pieces=[...Array(N)].map((_,i)=>div('', 'position:absolute;left:0;top:0;width:'+PW+'px;height:96px;margin:-48px 0 0 -'+PW/2+'px;background:#fff1c7;border:5px solid #f2b632;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:38px;letter-spacing:2px;color:#3b2a5e;font-variant-numeric:tabular-nums',cam,BITS.slice(i*4,i*4+4).join('')));
 const scis=div('scis','',cam,'<svg width="120" height="120" viewBox="-60 -60 120 120" style="position:absolute;left:-60px;top:-60px;overflow:visible"><g data-b="a"><path d="M0 0 L54 -10" stroke="#9a94a6" stroke-width="12" stroke-linecap="round"/><circle cx="-22" cy="10" r="16" fill="none" stroke="#d9483a" stroke-width="9"/></g><g data-b="b"><path d="M0 0 L54 10" stroke="#b9b3c4" stroke-width="12" stroke-linecap="round"/><circle cx="-22" cy="-10" r="16" fill="none" stroke="#d9483a" stroke-width="9"/></g><circle r="5" fill="#3b2a5e"/></svg>');
 const bA=scis.querySelector('[data-b="a"]'), bB=scis.querySelector('[data-b="b"]');
 // envelopes waiting on the table
 const envs=[...Array(N)].map((_,i)=>{const h=div('host','left:'+px(i)+'px;top:'+ENV_Y+'px',cam);h.innerHTML=K.envelope.svg('eC'+i,{scale:1.4});return h.firstChild;});
 const mice=MX.map((x,i)=>mkBit(cam,{scale:1,body:i===BIT?BIT_FUR:FURS[i+1]}));
 const cuts=[1,2,3,4].map(k=>lerp(T.cut7,T.cutEnd7-.2,(k-1)/3));
 cuts.forEach(c=>SFX.click.push(c+.12));
 const rollT=i=>T.roll7+i*.12, numT=i=>T.num7+i*.1, takeT=i=>T.take8-.25+Math.abs(i-2)*.08;
 return (t)=>{
  const c=camKeys(t,[[T.mice8-.2,1.2,1,540]],1,540);cam.style.transform=camT(c);
  // grid -> flip cells left-to-right, then fold into the tape (shot 6)
  const gk=eio((t-T.unroll6)/.9);
  cells.forEach((o,k)=>{const fu=c01((t-T.flip6-.1-(o.c*.07+o.r*.05))/.35), sx=Math.abs(Math.cos(Math.PI*fu));
   const back=fu>.5;o.d.style.backgroundImage=back?'none':PHOTO_URL;o.d.textContent=back?o.b:'';o.d.className='cell'+(back?' on':' ph');
   o.d.style.transform='scaleX('+Math.max(.04,sx).toFixed(3)+')';o.d.style.display=gk>=.98?'none':'';o.d.style.opacity=(1-gk).toFixed(3);});
  grid.style.transform='translateY('+(gk*(TAPE_Y-580)).toFixed(1)+'px) scale('+(1-.3*gk).toFixed(3)+','+(1-.7*gk).toFixed(3)+')';
  // tape appears as the grid folds; slides in from the left like a ribbon
  pieces.forEach((d,i)=>{
   const show=eio((t-T.unroll6-.9-i*.08)/.45); let x=E2.RX+(i-2)*(PW+4), y=TAPE_Y, sc=1, rot=0, op=show;
   const cutK=i===0?eio((t-cuts[0])/.3):eio((t-cuts[i-1])/.3);
   x=lerp(E2.RX+(i-2)*(PW+4),px(i),cutK);
   const rk=eio((t-rollT(i))/.45);   // roll down into envelope
   if(rk>0){y=lerp(TAPE_Y,ENV_Y-50,rk)-60*bump(rk);sc=1-.65*rk;rot=0;}
   if(rk>=.99)op=0;
   d.style.display=op>.01?'':'none';
   if(op>.01){d.style.opacity=op.toFixed(3);d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg) scale('+sc.toFixed(3)+')';d.style.borderColor=rk>0?'#f2b632':'#f2b632';}
  });
  // scissors travel along the tape and snip at each cut
  let sx=-1;for(let k=0;k<4;k++){const a=cuts[k]-.3,b=cuts[k];if(t>=a-.15&&t<b+.25){sx=lerp(E2.RX+(k-1.5)*PW-PW*.6,E2.RX+(k-1.5)*PW,eio((t-a)/.3));}}
  const sv=t>=cuts[0]-.45&&t<cuts[3]+.3;scis.style.display=sv?'':'none';
  if(sv){if(sx<0){const k=cuts.findIndex(c=>t<c);sx=E2.RX+((k<0?3:k)-1.5)*PW-PW*.6;}
   let o=0;for(const cc of cuts){const u=(t-cc+.18)/.3;if(u>0&&u<1)o=Math.max(o,bump(u));}
   const ang=26*(1-o);bA.setAttribute('transform','rotate('+(-ang)+')');bB.setAttribute('transform','rotate('+ang+')');
   scis.style.transform='translate('+sx.toFixed(1)+'px,'+(TAPE_Y-95).toFixed(1)+'px) rotate(90deg)';}
  // envelopes: pop in on 「信封」, flap closes after the roll, number stamp on 「写」
  envs.forEach((e,i)=>{const pi=(t-T.env7+.25-i*.06)/.35, tk=eio((t-takeT(i))/.4);
   const fl=1-eio((t-rollT(i)-.35)/.25), op=1-tk;
   K.envelope.pose(e,{x:0,y:0,scale:pi<=0?0:eback(pi),opacity:op,flap:t<rollT(i)-.3?eio((t-T.env7)/.3):fl,tag:t>=numT(i)?String(i+1):'',envState:t>=numT(i)&&t<numT(i)+.4?'focus':''});});
  // mice walk in from the sides on shot 8, pick up their envelope
  mice.forEach((m,i)=>{const seed=i*3+11, wk=eio((t-T.mice8-Math.abs(i-2)*.07)/.7), from=i<2?-200:i>2?1280:540;
   let p=K.compose({x:lerp(i===2?484:from,MX[i],wk),letter:'none'},idleP(t,seed));
   if(i===2)p.scale=eback((t-T.mice8)/.4);
   if(wk<1&&i!==2)p=K.compose(p,{y:-12*Math.abs(Math.sin(wk*14)),lean:6*(i<2?1:-1)});
   const tk=(t-takeT(i))/.4;p.envShow=eio(tk);if(tk>0&&tk<1)p=K.compose(p,{squash:.2*bump(tk),headTilt:-8*bump(tk)});
   p.tag=t>=takeT(i)+.2&&wk>=1?String(i+1):'';
   const cheer=(t-T.team8)/.7;if(cheer>0&&cheer<1)p=K.compose(p,{y:-40*bump(cheer),eyes:'happy'});
   p.envState=i===BIT&&t>=T.pk8-.1?'focus':'';
   p.tailPhase=40+.25*(p.tailPhase||0);   // tail curls up behind the body: off the neighbour's envelope and off the frame edge
   p.opacity=t<T.mice8?0:1;
   poseBit(m,p,GY);});
 };
});
// HUD labels for shot 8: fixed positions, fade in/out only
HUD.push(t=>{
 const pk=$('pk'),q=$('pkq'),a=E2.win(t,T.pk8-.15,S(9).start,.25),b=E2.win(t,T.team8,S(9).start,.25);
 pk.hidden=a<=.01;pk.style.opacity=a.toFixed(3);pk.style.transform='translate(300px,905px) translateY('+(16*(1-eo(a))).toFixed(1)+'px)';
 q.hidden=b<=.01;q.style.opacity=b.toFixed(3);q.style.transform='translate(410px,790px) scale('+(.9+.1*eback(b)).toFixed(3)+')';
});
})();
