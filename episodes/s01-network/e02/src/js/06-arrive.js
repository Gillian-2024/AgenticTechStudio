(function(){
/* scene E (shots 12-13, 15): in front of the big castle. Mice burst in out of order (3 1 5 2 4), numbers above heads;
   they line up 1..5, envelopes open, pieces join into one tape, the tape flips back into the photo (green). Shot 15: cheer + ding. */
const {S,T,K,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,win,GY,PHOTO_URL,BITS,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF,SFX}=E2;
const ARR=[3,1,5,2,4];                       // arrival order (packet numbers)
const SLOT=n=>E2.RX+12+(n-3)*150;   // +12: left-most mouse keeps a margin from the frame edge                  // sorted slot for packet n
const MESS={};ARR.forEach((n,k)=>MESS[n]=SLOT(k+1));  // land in arrival order, left to right: 3 1 5 2 4
const LANE_Y={3:0,1:0,5:0,2:0,4:0};
const FUR={1:FURS[1],2:FURS[2],3:BIT_FUR,4:FURS[4],5:FURS[5]};
const TAPE_Y=450, PH=[630,420];
const arrT=k=>T.arr12+.15+k*((T.mess12-T.arr12)/4.2);   // k-th arrival
const SORT_D=.5, sortT=n=>T.sort13-.05+(n-1)*.04, SORTED=sortT(5)+SORT_D;
const openT=n=>T.open13-.2+(n-1)*.06;
let ORDER_AT=()=>[];
scene('sE',[[S(12).start,S(14).start+XF,XF],[S(15).start,S(16).start+XF,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo','height:1300px',cam);
 const clouds=[[60,240],[760,330],[400,150]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass','height:1400px',cam);
 groundProps(cam,['tuft','env','peb'],12);
 const ch=div('host','left:540px;top:'+(GY-40)+'px',cam);ch.innerHTML=K.castle.svg('cE',{kind:'site',scale:1.3});const castle=ch.firstChild, flag=castle.querySelector('[data-part="flag"]');
 div('', 'position:absolute;left:-300px;top:'+(GY-30)+'px;width:1680px;height:90px;border-radius:40px;background:#ecc58f;border-top:6px solid #d9a86c;border-bottom:6px solid #d9a86c',cam);
 const pieces=[1,2,3,4,5].map(n=>div('', 'position:absolute;left:0;top:0;width:134px;height:80px;margin:-40px 0 0 -67px;background:#fff1c7;border:5px solid #f2b632;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px;letter-spacing:3px;color:#3b2a5e;font-variant-numeric:tabular-nums',cam,BITS.slice((n-1)*4,n*4).join('')));
 const photo=div('photo','left:'+(540-PH[0]/2)+'px;top:'+(TAPE_Y-PH[1]/2)+'px;width:'+PH[0]+'px;height:'+PH[1]+'px;background-image:'+PHOTO_URL,cam);
 const rays=div('', 'position:absolute;left:540px;top:'+TAPE_Y+'px;width:0;height:0',cam);
 const rayEls=[...Array(12)].map(()=>div('ray','',rays));
 const mice={};[1,2,3,4,5].forEach(n=>mice[n]=mkBit(cam,{scale:.95,body:FUR[n]}));
 const nbs={};[1,2,3,4,5].forEach(n=>nbs[n]=div('nb','width:72px;height:72px;margin:-36px 0 0 -36px;line-height:62px;font-size:40px',cam,String(n)));
 SFX.ding.push(T.cheer15+.05);
 ARR.forEach((n,k)=>SFX.click.push(arrT(k)+.32));
 ORDER_AT=t=>{if(t>=SORTED)return [1,2,3,4,5];return ARR.filter((n,k)=>t>=arrT(k)+.3);};
 return (t)=>{
  const c=camKeys(t,[[T.ok13-.2,1.0,1,540]],1,540);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(castle,{flagWave:t,state:t>=T.photo13?'ok':'',gateOpen:t<T.sort13?1:0});
  // flag steps aside while the pieces fly up, back once the photo is whole
  flag.style.opacity=c01(1-c01((t-openT(1)+.1)/.2)+c01((t-T.photo13-.4)/.3)).toFixed(3);
  const tapeK=eio((t-T.join13)/.45), flipK=c01((t-T.photo13+.05)/.5);
  [1,2,3,4,5].forEach(n=>{
   const k=ARR.indexOf(n), a=(t-arrT(k))/.55, seed=n*7;
   // burst out of the gate, skid to the messy spot, then walk to the sorted slot
   const gx=540, mx=MESS[n], sx=SLOT(n);
   let x=a<=0?gx:lerp(gx,mx,eo(a)), y=0;
   const sk=(t-sortT(n))/SORT_D, moves=Math.abs(sx-mx)>1;if(sk>0)x=lerp(mx,sx,eio(sk));
   let p=K.compose({x,tag:String(n),letter:'none'},idleP(t,seed));
   p.scale=a<=0?0:Math.min(1,.4+.6*eo(a*1.6));
   if(a>0&&a<1)p=K.compose(p,runCycle(a*18,1-a),{lean:(mx<gx?-1:1)*8*(1-a)});
   const land=(t-arrT(k)-.5)/.25;if(land>0&&land<1)p=K.compose(p,{squash:.3*bump(land)});
   if(sk>0&&sk<1&&moves)p=K.compose(p,{y:-(sx>mx?110:30)*bump(sk),lean:(sx>mx?8:-8)});   // right-movers hop over, left-movers duck under: the swap reads clearly
   const op=(t-openT(n))/.3;p.flap=c01(op*1.5);p.envState=t>=openT(n)&&t<T.photo13?'focus':'';
   const ch=(t-T.cheer15-(n%2)*.08)/1.1;if(ch>0&&ch<1)p=K.compose(p,R.cheer(ch,2));
   if(t>=T.photo13)p.eyes='happy';
   p.tailPhase=40+.25*(p.tailPhase||0);   // tail curls up behind the body: off the neighbour's envelope and off the frame edge
   if(Math.abs(x-540)>720)p.opacity=0;
   poseBit(mice[n],p,GY);
   // number badge above head: fixed height above the ground, follows the mouse in x only
   const bw=win(t,arrT(k)+.15,openT(1)+.05,.2)*(Math.abs(x-540)<720?1:0), bd=nbs[n];
   bd.style.display=bw>.01?'':'none';
   if(bw>.01){bd.style.opacity=bw.toFixed(3);bd.style.transform='translate('+x.toFixed(1)+'px,'+(GY-300+(sk>0&&sk<1&&moves?(sx>mx?-130:0)*bump(sk):0)).toFixed(1)+'px) scale('+(.8+.2*eback(bw)).toFixed(3)+')';
    bd.style.borderColor=t>=SORTED?'#3f9a5f':'#f2b632';bd.style.background=t>=SORTED?'#d7f0d9':'#fff1c7';}
   // the piece rises out of the envelope and joins into the tape
   const pu=eio((t-openT(n)-.15)/.45), pd=pieces[n-1];
   const ex=SLOT(n)+38, ey=GY-90, tx=E2.RX+(n-3)*140;
   const px=lerp(lerp(ex,SLOT(n),pu),tx,tapeK), py=lerp(ey,TAPE_Y+60,pu)-lerp(0,60,tapeK);
   const pv=pu>.01&&flipK<.5;pd.style.display=pv?'':'none';
   if(pv){pd.style.opacity=(pu*(1-c01(flipK*2))).toFixed(3);pd.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) scale('+(lerp(.5,1,pu)).toFixed(3)+','+Math.max(.05,1-2*flipK).toFixed(3)+')';pd.style.borderRadius=tapeK>.9?'0':'10px';}
  });
  // flip: tape squashes, photo grows back, border turns green
  const pv=flipK>.5;photo.style.display=pv?'':'none';
  if(pv){const f2=(flipK-.5)*2;photo.style.transform='scale('+(.95+.05*eback(f2)).toFixed(3)+','+Math.max(.05,eback(f2)).toFixed(3)+')';photo.style.borderColor='#3f9a5f';
   const g=1+.04*bump(c01((t-T.cheer15)/.5));photo.style.boxShadow='0 0 0 '+(10*g).toFixed(1)+'px rgba(63,154,95,.25)';}
  const du=(t-T.cheer15-.05)/.8;rays.style.display=du>0&&du<1?'':'none';
  if(du>0&&du<1)rayEls.forEach((r,i)=>{r.style.transform='rotate('+(i*30)+'deg) translateY('+(-PH[1]/2-30-120*eo(du)).toFixed(1)+'px) scaleY('+(1-du).toFixed(3)+')';r.style.opacity=(1-du).toFixed(3);});
 };
});
const R=E2.R;
E2.state=t=>({order:ORDER_AT(t)});
})();
