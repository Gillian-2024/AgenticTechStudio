(function(){
/* frame loop: scenes, subtitles, progress bar, seek/state hooks */
const {TOTAL,clamp,c01,SCENES,sceneOp,$,SFX}=E2;
const HUD=E2.HUD;
function render(t){
 t=clamp(t,0,TOTAL);
 for(const o of SCENES){const op=sceneOp(o,t);o.el.style.display=op<=.001?'none':'';if(op<=.001)continue;o.el.style.opacity=op<1?op.toFixed(3):'';o.render(t,op);}
 for(const h of HUD)h(t);
 let line='',sw=0;for(const s of TIMELINE.shots)for(const c of (s.subs||[]))if(t>=c.t0&&t<c.t1){line=c.text;sw=Math.min(c01((t-c.t0)/.08),c01((c.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02).toFixed(3);sub.style.transform='translateX(-50%)';
 {const bw=t/TOTAL*1080;$('bar').style.width=bw.toFixed(1)+'px';$('bar').hidden=bw<3;}
}
window.__sfx=()=>({click:SFX.click.slice().sort((a,b)=>a-b),ding:SFX.ding.slice()});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);return E2.state?E2.state(t):{};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
