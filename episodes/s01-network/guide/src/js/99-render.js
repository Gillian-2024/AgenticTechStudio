(function(){
'use strict';
const G=window.__GD,{T,TOTAL,clamp,c01,$}=G;
function render(t){
 t=clamp(t,0,TOTAL);
 G.blobEls.forEach((el,i)=>{const b=G.BLOBS[i];el.style.transform='translate('+(Math.sin(t/b[4]*2)*24).toFixed(1)+'px,'+(Math.cos(t/b[4]*1.6)*18).toFixed(1)+'px)';});
 G.cloudEls.forEach((el,i)=>{el.style.transform='translateX('+(Math.sin(t/G.CLOUDS[i][3]*2+i)*30).toFixed(1)+'px)';});
 ['renderHook','renderTour','renderCast','renderRoute'].forEach(k=>G[k]&&G[k](t));
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity='1';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
G.render=render;
window.__sfx=()=>(G.sfx?G.sfx():{click:[T.enter],ding:[T.ok19]});
window.__state=t=>({order:[]});
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const tt=(now-t0)/1000;render(tt);if(tt<TOTAL)requestAnimationFrame(loop);}
window.seek=function(x){stopped=true;render(Number(x)||0);};
render(0);requestAnimationFrame(loop);
})();
