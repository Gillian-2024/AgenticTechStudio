(function(){
/* scene sCode (shots 18-20): the workbench dims and a code panel floats up with the six lines of Python that
   were actually run; a terminal prints the four output lines; then a finished sandwich lands on the bench
   with a ding and turns green. */
const {S,T,XF2,scene,div,grp,room,wallDecor,bench,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,GREEN,SFX,PROP_SVG}=E5;
const CODE=['<b>def</b> <u>make_sandwich</u>():','    print("放面包")','    print("放生菜")','    print("盖上")','','<u>make_sandwich</u>()','print("上桌")'];
const OUT=['放面包','放生菜','盖上','上桌'];
const SAND='<svg width="320" height="230" viewBox="0 0 320 230" style="position:absolute;left:-160px;top:-115px">'+
 '<ellipse cx="160" cy="196" rx="146" ry="26" fill="#fffaf0" stroke="#3b2a5e" stroke-width="7"/>'+
 '<path d="M46 176 Q34 128 78 120 L242 120 Q286 128 274 176 Z" fill="#e8b06a" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M40 152 Q22 130 50 120 L270 120 Q298 130 280 152 Z" fill="#9ccf7e" stroke="#3b2a5e" stroke-width="6"/>'+
 '<rect x="56" y="100" width="208" height="26" rx="11" fill="#e8605a" stroke="#3b2a5e" stroke-width="6"/>'+
 '<path d="M50 102 L270 102 L254 78 L66 78 Z" fill="#ffd36b" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/>'+
 '<path d="M48 82 Q36 40 82 32 L238 32 Q284 40 272 82 Z" fill="#e8b06a" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/></svg>';
scene('sCode',[[S(18).start,S(21).start,XF2]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:1390,cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:620,w:1680,depth:670,floor:1390});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 const dim=div('dim','',el);
 const code=div('code','left:0;top:0;height:556px;margin:-278px 0 0 -410px',el,'<div class="bar"><i style="left:22px"></i><i style="left:54px;background:#e8605a"></i><i style="left:86px;background:#8fd0a6"></i></div>');
 const cl=CODE.map((h,i)=>h===''?null:div('ln','top:'+(70+i*66)+'px',code,h));
 const term=div('term','left:0;top:0;height:340px;margin:-170px 0 0 -410px',el,'<div class="bar"></div>');
 const tl=OUT.map((h,i)=>div('ln','top:'+(66+i*66)+'px',term,h));
 const sand=div('','position:absolute;left:0;top:0;width:0;height:0',el,SAND);
 const ring=div('','position:absolute;left:-190px;top:-140px;width:380px;height:280px;border:9px solid '+GREEN+';border-radius:26px;box-shadow:0 0 26px 10px rgba(63,154,95,.35);opacity:0',sand);
 const tick=div('tick','',el,'✓');
 SFX.click.push(T.code18,T.def18,T.name18);
 SFX.tick.push(T.l1,T.l2,T.l3,T.l4);
 SFX.ding.push(T.ding20);
 return (t)=>{
  const k=eio((t-S(18).start)/(S(21).end-S(18).start)),s=1+.03*k,px=475,py=900;
  const dk=c01((t-S(18).start)/.5),out=c01((t-S(20).start+.05)/.4);
  rm.amb(t,1-.8*dk*(1-.72*out));
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the bench dims, then the sandwich scene lets the light back in
  dim.style.opacity=(.62*dk*(1-.72*out)).toFixed(3);
  // the two panels float up during the lead-in so the bench is never left empty; the lines still land on 「代码」
  const cu=(t-S(18).start-.2)/.45,ck=cu<=0?0:cu>=1?1:eo(cu);
  put(code,475,578+60*(1-ck),{s:1,op:ck*(1-.84*out)});
  cl.forEach((l,i)=>{if(!l)return;const u=(t-(T.code18-.1+i*.07))/.22;l.style.opacity=c01(u).toFixed(3);});
  // 「def」 and 「名字」 light up their tokens
  const d1=bump(c01((t-T.def18)/.5)),d2=bump(c01((t-T.name18)/.5));
  code.querySelectorAll('b').forEach(e=>{e.style.background=d1>0?'rgba(242,182,50,'+(.35*d1).toFixed(3)+')':'transparent';});
  code.querySelectorAll('u').forEach((e,i)=>{if(i===0)e.style.background=d2>0?'rgba(143,208,166,'+(.4*d2).toFixed(3)+')':'transparent';});
  // the terminal prints the four output lines, each one flashes
  put(term,475,1030+40*(1-ck),{s:1,op:ck*(1-.45*out)});
  tl.forEach((l,i)=>{const tt=[T.l1,T.l2,T.l3,T.l4][i],u=(t-tt)/.16,fl=bump(c01((t-tt)/.35));
   l.style.opacity=c01(u).toFixed(3);l.style.color=fl>0?'#fdf3e1':'#8fd0a6';});
  // 「一次」: the sandwich lands with a ding; 「三明治」: it turns green
  const su=(t-T.ding20)/.3,sk=su<=0?0:su>=1?1:eback(su),gk=c01((t-T.sand20)/.35);
  put(sand,475,640,{s:Math.max(.2,sk),op:su<=0?0:1});
  ring.style.opacity=(gk*.95).toFixed(3);
  put(tick,700,560,{s:Math.max(.2,eback(c01((t-T.sand20)/.3))),op:t<T.sand20?0:1});
 };
});
})();
