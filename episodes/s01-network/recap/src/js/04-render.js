/* ---- render ---- */
const vis=(el,on)=>{el.hidden=!on;};
function pageAt(t){let cur=null;for(const pg of PAGES)if(t>=pg.t0-.01)cur=pg;return cur;}
function render(t){
 t=clamp(t,0,TOTAL);
 // world: home castle in the opening and the ending
 const open=t<T.s3+.2, endS=t>=T.s21+.3;
 home.parentNode.style.display=(open||endS)?'':'none';
 const push=1+.06*eio(t/T.s2);
 world.style.transform='scale('+(open?push:1).toFixed(4)+')';
 K.castle.pose(home,{x:open?300:330,y:GY,scale:1,label:'你家'});
 // cover (shot 2 -> 3)
 const cu=eback(c01((t-T.ji+.25)/.4));
 const cv=t>=T.s2&&t<T.s3+.4, hug=t>=T.s20&&t<T.s21+.3;
 vis(cover,(cv&&cu>.15)||hug);cover.querySelector('b').style.visibility=(hug||cu<.6)?'hidden':'';
 if(hug){const b=bitAt(t),u=eback(c01((t-T.s20)/.4))*(1-c01((t-T.s21)/.3));cover.style.transform='translate('+(b[0]-120*b[2]*.6-20).toFixed(1)+'px,'+(b[1]-b[2]*150).toFixed(1)+'px) rotate(-6deg) scale('+(.62*u).toFixed(3)+')';cover.hidden=u<=.15;}
 if(cv){const b=bitAt(t),o=t<T.s3?0:eio((t-T.s3)/(T.s4-T.s3));
  const cx=lerp(b[0]-260,280,o),cy=lerp(b[1]-b[2]*200-330,500,o);
  cover.style.transform='translate('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px) rotate('+lerp(-8+3*Math.sin(t*5),0,o).toFixed(2)+'deg) scale('+(cu*lerp(1,1.6,o)).toFixed(3)+')';}
 // album with flipping page (shot 3 page riffle, then a flip on each page change)
 const inAlbum=t>=T.s3+.35&&!(t>=T.s9&&t<T.s11)&&!(t>=T.s14&&t<T.s16)&&t<T.s18;
 vis(album,inAlbum);
 const pg=pageAt(t)||(t>=T.s4-.2&&t<T.s5?PAGES[0]:null);
 let fl=-1;
 if(t>=T.s3&&t<T.s4+.1){const u=c01((t-T.s3-.35)/(T.s4-T.s3-.25));fl=(u*4)%1;}
 else if(pg&&t<pg.t0+.45&&t>=pg.t0)fl=(t-pg.t0)/.45;
 vis(flip,fl>=0&&fl<1&&inAlbum);
 if(fl>=0&&fl<1){flip.style.transform='scaleX('+Math.max(.03,Math.abs(Math.cos(Math.PI*eio(fl)))).toFixed(3)+')';flip.style.opacity=(1-.6*c01((fl-.5)*2)).toFixed(3);}
 if(inAlbum){
  const ao=eo(c01((t-T.s3-.35)/.4));album.style.transform='translateY('+(60*(1-ao)).toFixed(1)+'px) scale('+(.92+.08*ao).toFixed(3)+')';
  const pS=(pg&&t<pg.t0)?T.s4-.2:(pg?pg.t0:0),showPg=pg&&t>=pS+.2;
  clip.style.visibility=showPg?'':'hidden';ftag.style.visibility=showPg?'':'hidden';
  if(showPg){const i=Math.floor((t-pS-.2)*CL(pg.clip).fps)%CL(pg.clip).n,s=src(pg.clip,i);if(clip.getAttribute('src')!==s)clip.setAttribute('src',s);
   if(ftag.textContent!==pg.tag)ftag.textContent=pg.tag;}
  const fu=showPg?eback(c01((t-pS-.2)/.35)):0;clip.style.opacity=showPg?c01((t-pS-.2)/.3).toFixed(3):'1';frame.style.transform='rotate('+(-1.2+.8*Math.sin(pg?pg.shot:0)).toFixed(2)+'deg) scale('+(.9+.1*fu).toFixed(3)+')';
  const cdu=pg&&t>=pg.t0?c01((t-pg.kt+.15)/.35):0;
  vis(card,cdu>.01);
  if(cdu>.01){const h=cardHTML(pg);if(card.__h!==h){card.innerHTML=h;card.__h=h;}
   card.style.opacity=c01(cdu*2).toFixed(3);card.style.transform='translateY('+(-40*(1-eo(cdu))).toFixed(1)+'px) rotate('+(1.2*(1-cdu)).toFixed(2)+'deg) scale('+(.85+.15*eback(cdu)).toFixed(3)+')';}
 }
 // quiz
 const qz=QUIZ.find(q=>t>=q.a&&t<q.b);vis(quiz,!!qz);
 if(qz){if(qtext.textContent!==qz.label)qtext.textContent=qz.label;
  const u=eback(c01((t-qz.a)/.4));qmark.style.transform='scale('+u.toFixed(3)+') rotate('+(8*Math.sin((t-qz.a)*3.2)).toFixed(2)+'deg)';
  const step=(qz.b-qz.v+ .6)/3;qdots.forEach((d,i)=>{const on=t>=qz.v-.6+i*step;d.className='qd'+(on?' on':'');d.style.transform='scale('+(1+.25*bump(c01((t-(qz.v-.6+i*step))/.3))).toFixed(3)+')';});}
 // grid
 const gOn=t>=T.s18&&t<T.s21+.3;vis(grid,gOn);
 if(gOn){const gt0=T.s18+.05,st=(T.enter-gt0)/9;
  gc.forEach((g,i)=>{const u=c01((t-gt0-i*st)/.35);g.style.opacity=c01(u*2).toFixed(3);g.style.visibility=u>0?'':'hidden';
   g.style.transform='scale('+(.6+.4*Math.min(1.02,eback(u))).toFixed(3)+')';});
  const out=c01((t-T.s21)/.3);grid.style.opacity=(1-out).toFixed(3);
  $('ghead').style.opacity=c01((t-gt0)/.3).toFixed(3);}
 // badge (series tag)
 vis($('badge'),t<T.s2||t>=T.s21+.3);
 poseBit(t);
 // subtitles
 let line='';for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1)line=q.text;
 const sub=$('sub');if(sub.textContent!==line)sub.textContent=line;sub.hidden=!line;sub.style.transform='translateX(-50%)';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
window.__sfx=()=>({click:PAGES.map(p=>p.t0+.05).concat([T.s3+.4]),ding:[T.enter]});
window.__state=t=>({order:[]});
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
