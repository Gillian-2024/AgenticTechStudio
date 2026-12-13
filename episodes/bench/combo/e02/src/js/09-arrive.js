(function(){
/* scene I (shots 18-21): in front of the big castle. The mice burst in out of order (5 2 4 1 3) and their numbers light up;
   they line up by number, the envelopes open and the 0/1 stretches hang in the air; the stretches join into one tape,
   the tape turns back into the photo (green); cheer + ding, the camera pulls back and the 网站 flag rises */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,win,GY,PHOTO_URL,bits,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF,SFX}=E2;
const ARR=[5,2,4,1,3];                                   // arrival order (packet numbers)
const SLOT=n=>470+(n-3)*155;                            // sorted slot for packet n
const MESS={};ARR.forEach((n,k)=>MESS[n]=SLOT(k+1));     // land left to right in arrival order
const FUR={1:FURS[1],2:FURS[2],3:BIT_FUR,4:FURS[4],5:FURS[5]};
const TAPE_Y=495, PH=[700,470], PY=230, HOVER=880;
const arrT=k=>T.arr18+.15+k*((T.mess18-T.arr18)/4.2);
const SORT_D=.5, sortT=n=>T.sort19-.05+(n-1)*.04, SORTED=sortT(5)+SORT_D;
const openT=n=>T.open19-.2+(n-1)*.06;
let ORDER_AT=()=>[];
scene('sI',[[S(18).start,S(22).start+XF,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[60,240],[760,330],[400,150]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 groundProps(cam,['tuft','env','peb'],12);
 const ch=div('host','left:540px;top:'+(GY-40)+'px',cam);ch.innerHTML=K.castle.svg('cI',{kind:'site',scale:1.3});const castle=ch.firstChild, flag=castle.querySelector('[data-part="flag"]');
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const pieces=[1,2,3,4,5].map(n=>div('tape','left:0;top:0;width:140px;height:80px;margin:-40px 0 0 -70px;font-size:36px',cam,bits(n-1,4)));
 const photo=div('photo','left:'+(540-PH[0]/2)+'px;top:'+PY+'px;width:'+PH[0]+'px;height:'+PH[1]+'px;background-image:'+PHOTO_URL,cam);
 const rays=div('','position:absolute;left:540px;top:'+(PY+PH[1]/2)+'px;width:0;height:0',cam);
 const rayEls=[...Array(12)].map(()=>div('ray','',rays));
 const mice={},nbs={},cards={};
 [1,2,3,4,5].forEach(n=>{mice[n]=mkBit(cam,{scale:.95,body:FUR[n]});
  nbs[n]=div('nb','width:72px;height:72px;margin:-36px 0 0 -36px;line-height:62px;font-size:40px',cam,String(n));
  cards[n]=div('ncard','width:44px;height:44px;margin:-22px 0 0 -22px;font-size:26px;line-height:34px',cam,String(n));});
 SFX.ding.push(T.cheer21+.05);
 ARR.forEach((n,k)=>SFX.click.push(arrT(k)+.32));
 ORDER_AT=t=>{if(t>=SORTED)return [1,2,3,4,5];return ARR.filter((n,k)=>t>=arrT(k)+.3);};
 return (t)=>{
  const c=camKeys(t,[[T.cheer21+.1,1.0,.9,540]],1,540);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(castle,{flagWave:t,state:t>=T.photo20?'ok':'',gateOpen:t<T.sort19?1:0});
  // the flag steps aside while the stretches fly up, then rises on the cheer
  const fk=eio((t-T.cheer21)/.5), hide=c01(1-c01((t-openT(1)+.1)/.2)+c01((t-T.photo20-.3)/.3));
  flag.style.opacity=(hide*(.35+.65*fk)).toFixed(3);
  flag.setAttribute('transform','translate(3,'+(-416+70*(1-fk)).toFixed(1)+')');
  const tapeK=eio((t-T.join20)/.45), flipK=c01((t-T.photo20+.05)/.5);
  [1,2,3,4,5].forEach(n=>{
   const k=ARR.indexOf(n), a=(t-arrT(k))/.55, seed=n*7;
   const gx=540, mx=MESS[n], sx=SLOT(n);
   let x=a<=0?gx:lerp(gx,mx,eo(a)), y=0;
   const sk=(t-sortT(n))/SORT_D, moves=Math.abs(sx-mx)>1;if(sk>0)x=lerp(mx,sx,eio(sk));
   let p=K.compose({x,tag:' ',letter:'none'},idleP(t,seed));
   p.scale=a<=0?0:Math.min(1,.4+.6*eo(a*1.6));
   if(a>0&&a<1)p=K.compose(p,runCycle(a*18,1-a),{lean:(mx<gx?-1:1)*8*(1-a)});
   const land=(t-arrT(k)-.5)/.25;if(land>0&&land<1)p=K.compose(p,{squash:.3*bump(land)});
   if(sk>0&&sk<1&&moves)p=K.compose(p,{y:-(sx>mx?110:30)*bump(sk),lean:(sx>mx?8:-8)});   // right-movers hop over, left-movers duck under
   const op=(t-openT(n))/.3;p.flap=c01(op*1.5);p.envState=t>=openT(n)&&t<T.photo20?'focus':'';
   const ch2=(t-T.cheer21-(n%2)*.08)/1.1;if(ch2>0&&ch2<1)p=K.compose(p,R.cheer(ch2,2));
   if(t>=T.photo20)p.eyes='happy';
   p.tailPhase=40+.25*(p.tailPhase||0);
   if(Math.abs(x-540)>720)p.opacity=0;
   poseBit(mice[n],p,GY);
   // number badge above the head: fixed height above the ground, follows the mouse in x only
   const bw=win(t,arrT(k)+.15,T.join20+.1,.2)*(Math.abs(x-540)<720?1:0), bd=nbs[n], pulse=1+.18*bump(c01((t-T.nb18)/.4));
   bd.style.display=bw>.01?'':'none';
   if(bw>.01){bd.style.opacity=bw.toFixed(3);bd.style.transform='translate('+x.toFixed(1)+'px,'+(GY-290+(sk>0&&sk<1&&moves?(sx>mx?-130:0)*bump(sk):0)).toFixed(1)+'px) scale('+((.8+.2*eback(bw))*pulse).toFixed(3)+')';
    bd.style.borderColor=t>=SORTED?'#3f9a5f':'#f2b632';bd.style.background=t>=SORTED?'#d7f0d9':'#fff1c7';}
   // the number card rides on the envelope corner
   const cd=cards[n];cd.style.display=a>0?'':'none';
   if(a>0)cd.style.transform='translate('+(x+78).toFixed(1)+'px,'+(GY-65+(p.y||0)).toFixed(1)+'px)';
   // the stretch rises out of the envelope, hangs in the air, then joins the tape
   const pu=eio((t-openT(n)-.15)/.45), pd=pieces[n-1];
   const ex=SLOT(n)+38, ey=GY-90, tx=540+(n-3)*140;
   const px=lerp(lerp(ex,SLOT(n),pu),tx,tapeK), py=lerp(lerp(ey,HOVER,pu),TAPE_Y,tapeK);
   const pv=pu>.01&&flipK<.5;pd.style.display=pv?'':'none';
   if(pv){pd.style.opacity=(pu*(1-c01(flipK*2))).toFixed(3);pd.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) scale('+(lerp(.5,1,pu)).toFixed(3)+','+Math.max(.05,1-2*flipK).toFixed(3)+')';pd.style.borderRadius=tapeK>.9?'0':'10px';}
  });
  // flip: the tape squashes flat, the photo grows back, the border turns green
  const pv=flipK>.5;photo.style.display=pv?'':'none';
  if(pv){const f2=(flipK-.5)*2;photo.style.transform='scale('+(.95+.05*eback(f2)).toFixed(3)+','+Math.max(.05,eback(f2)).toFixed(3)+')';photo.style.borderColor='#3f9a5f';
   const g=1+.04*bump(c01((t-T.cheer21)/.5));photo.style.boxShadow='0 0 0 '+(10*g).toFixed(1)+'px rgba(63,154,95,.25)';}
  const du=(t-T.cheer21-.05)/.8;rays.style.display=du>0&&du<1?'':'none';
  if(du>0&&du<1)rayEls.forEach((r,i)=>{r.style.transform='rotate('+(i*30)+'deg) translateY('+(-PH[1]/2-30-120*eo(du)).toFixed(1)+'px) scaleY('+(1-du).toFixed(3)+')';r.style.opacity=(1-du).toFixed(3);});
 };
});
E2.state=t=>({order:ORDER_AT(t)});
})();
