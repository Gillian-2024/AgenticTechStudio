/* ---- bit: talks to camera ---- */
const WORDS=[];TIMELINE.shots.forEach(s=>(s.words||[]).forEach(w=>WORDS.push(w)));
function talking(t){for(const w of WORDS)if(t>=w.t&&t<w.t+w.d*.75)return bump((t-w.t)/(w.d*.75));return 0;}
// where the bit stands per section: [t, x, y(feet), scale]
const BITPOS=[[0,540,1330,2.1],[T.s4-.25,830,1320,1.5],[T.s9,790,1330,1.6],[T.s11,830,1320,1.5],[T.s14,790,1330,1.6],[T.s16,830,1320,1.5],
 [T.s18,880,1300,1.15],[T.s21,660,1330,2.0]];
function bitAt(t){let p=BITPOS[0].slice(1);for(const k of BITPOS){if(t<k[0])break;const e=eio((t-k[0])/.5);p=[lerp(p[0],k[1],e),lerp(p[1],k[2],e),lerp(p[2],k[3],e)];}return p;}
// hand offset (rig units, relative to rest position 0,-78)
function handAt(t){
 let hx=0,hy=0;
 const sc=c01((t-T.s9)/.4)*(1-c01((t-T.s11+.3)/.3))+c01((t-T.s14)/.4)*(1-c01((t-T.s16+.3)/.3)); // hand on chin
 hx+=-14*sc;hy+=-28*sc;
 const pt=c01((t-T.s19)/.35)*(1-c01((t-T.s20)/.3)); // point at the grid
 hx+=-70*pt;hy+=-60*pt;
 const hg=c01((t-T.s20)/.35)*(1-c01((t-T.s21)/.3)); // hug album
 hx+=-30*hg;hy+=10*hg;
 const wv=c01((t-T.xia)/.3); // wave
 hx+=62*wv+10*wv*Math.sin((t-T.shen)*14);hy+=-40*wv+8*wv*Math.cos((t-T.shen)*14);
 const pr=bump(c01((t-T.s2)/(T.s3-T.s2))); // hold up album
 hx+=40*pr;hy+=-70*pr;
 return [hx,hy];
}
function poseBit(t){
 const [x,y,s]=bitAt(t), id=K.idle(t,3), tk=talking(t);
 const sit=t<T.s2?1:0;
 const think=(t>=T.s9&&t<T.s11)||(t>=T.s14&&t<T.s16);
 const relief=bump(c01((t-T.done)/1.0));
 const hop=bump(c01((t-T.ji)/.45))*(t<T.s3?1:0)+bump(c01((t-T.jie+.1)/.45));
 let eyes='',mouth=tk>.35?'o':'smile';
 if(relief>.4&&t<T.s2)eyes='closed';
 if(t>=T.ren&&t<T.s11||t>=T.suo&&t<T.s16)eyes='wide';
 if(t>=T.enter&&t<T.s19+.5||t>=T.xia)eyes=tk>.35?'':'happy';
 const p=K.compose({x:x,y:-18*hop,envShow:t<T.s21?1:1-c01((t-T.s21)/.35),tag:'',letter:''},
  {breath:id.breath,blink:eyes?0:Math.min(id.blink,.55),look:think?0:id.look*.5},
  {headTilt:think?-10:relief*-6,eyes:eyes,mouth:mouth,squash:sit*.15+.2*bump(c01((t-T.ji+.12)/.2))});
 bitHost.style.top=y.toFixed(1)+'px';
 bitHost.style.left='0';
 K.bit.pose(bit,K.compose(p,{scale:s}));
 const [hx,hy]=handAt(t);if(hand)hand.setAttribute('transform','translate('+hx.toFixed(1)+','+hy.toFixed(1)+')');
 bitSh.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+(s*1.1*(1-.25*c01(hop))).toFixed(3)+',1)';
 // hat on the last shot
 const hu=c01((t-T.xia-.2)/.4);hat.hidden=hu<=0;
 if(!hat.hidden){hat.style.transform='translate('+x.toFixed(1)+'px,'+(y-s*168).toFixed(1)+'px) scale('+(s*.75*eback(hu)).toFixed(3)+')';}
 return {x,y,s};
}
