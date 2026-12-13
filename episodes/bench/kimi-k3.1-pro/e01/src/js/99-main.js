(() => {
let stopped=false;
function modelAt(t){t=A.clamp(Number(t)||0,0,A.TOTAL);const s=TIMELINE.shots.find(q=>t>=q.start&&(t<q.end||q.shot===TIMELINE.shots.length));const fn=s&&A.scenes[s.shot];return fn?fn(t):A.base(t)}
function render(t){const m=modelAt(t);A.apply(m);return m}
window.seek=t=>{stopped=true;render(t)};
window.__state=t=>{const m=modelAt(t),s=TIMELINE.shots.find(q=>m.t>=q.start&&(m.t<q.end||q.shot===TIMELINE.shots.length));return{order:[],shot:s&&s.shot,cam:m.cam,bit:{x:m.bit.x,y:m.bit.y,vis:m.bit.vis},gates:Object.fromEntries(Object.entries(m.gates).map(([k,v])=>[k,{state:v.state,swing:v.swing}]))}};
window.__sfx=()=>({click:[A.W(3,'靠门'),A.W(12,'路由器'),A.S(13).start+.35,A.W(18,'没有')],ding:[A.W(16,'互联网')]});
render(0);const t0=performance.now();(function loop(){if(stopped)return;render(((performance.now()-t0)/1000)%A.TOTAL);requestAnimationFrame(loop)})();
})();
