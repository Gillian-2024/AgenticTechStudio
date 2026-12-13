(() => {
const {K,C,$,c01,eio,eo,SCX,SCY,SAFE,subAt}=A,Wd=A.world;
let cam={s:.5,x:700,y:1600};const scr=(x,y)=>({x:(x-cam.x)*cam.s+SCX,y:(y-cam.y)*cam.s+SCY});
function cull(o){const a=scr(o.x-o.hw,o.y-o.up),b=scr(o.x+o.hw,o.y+o.dn),off=b.x<-10||a.x>1090||b.y<-10||a.y>1930;
 if(off){o.el.style.display='none';o.el.dataset.cull='1'}return!off}
function safeBox(a,b){return a.x>=SAFE.x0&&b.x<=SAFE.x1&&a.y>=SAFE.y0&&b.y<=SAFE.y1}
function apply(m){
 cam=m.cam;Wd.objs.forEach(o=>{if(o.el.dataset.cull){o.el.style.display='';delete o.el.dataset.cull}});
 worldTransform(m);A.drawHook(m);$('dim').style.opacity=m.dim.toFixed(3);
 Wd.EDGES.forEach(e=>{const q=m.roads[e.id]||{progress:0,state:'gray'};K.road.pose(e.el,{from:[e.a.x,e.a.y-20],to:[e.b.x,e.b.y-20],progress:q.progress,state:q.state,dash:m.t});
  if(q.progress>.01){const a=scr(Math.min(e.a.x,e.b.x),Math.min(e.a.y,e.b.y)),b=scr(Math.max(e.a.x,e.b.x),Math.max(e.a.y,e.b.y));if(b.x<-20||a.x>1100||b.y<-20||a.y>1940)e.el.style.display='none'}});
 Object.values(Wd.GATES).forEach(g=>{const q=m.gates[g.id]||{scale:0,state:'gray',swing:0},sc=q.scale;if(sc<.06){g.el.style.display='none';return}
  K.gate.pose(g.el,{x:g.p.x,y:g.p.y,scale:sc,state:q.state,swing:q.swing,signLines:['村内','公司 →','其他 ↗'],signHi:m.t>=A.W(12,'路由器')-.1&&m.t<A.S(12).end?1:-1});
  const post=g.el.querySelector('[data-part="post"]');if(post)post.style.display=m.gateSign&&sc>=.3?'':'none';
  g.el.querySelectorAll('[data-part="leaf"] circle').forEach(c=>c.style.display=Math.abs(q.swing)>.6?'none':'');if(sc>.02)cull(g.o)});
 Object.values(Wd.VIL).forEach(v=>{const q=m.villages[v.id]||{scale:0,state:'gray'},sc=q.scale;if(sc<.06){v.el.style.display='none';return}K.village.pose(v.el,{x:v.p.x,y:v.p.y,scale:sc,state:q.state,label:''});if(sc>.02)cull(v.o)});
 const fs=m.flags.CO||0;Wd.flag.style.display=fs<.3?'none':'';Wd.flag.style.transform='scale('+fs.toFixed(3)+') rotate('+(m.flagRot||0)+'deg)';
 applyHome(m);applySite(m);applyMice(m);applyHud(m);applyQuestion(m);
 Wd.objs.forEach(o=>{if(o.el.style.display!=='none'&&!o.el.dataset.cull)cull(o)});
 const f=$('fore');f.style.backgroundPosition=(-(cam.x*cam.s)%480).toFixed(1)+'px 0';
 $('bar').style.width=(1080*m.t/A.TOTAL).toFixed(1)+'px';
}
function worldTransform(m){Wd.world.style.transform='translate('+(SCX-cam.x*cam.s).toFixed(2)+'px,'+(SCY-cam.y*cam.s).toFixed(2)+'px) scale('+cam.s.toFixed(4)+')'}
function applyHome(m){const h=Wd.home,sc=m.home;if(sc<.06){[h.disc,h.fb,h.ff,h.sign,h.ring].forEach(d=>d.style.display='none');h.castles.forEach(c=>c.el.style.display='none');return}[h.disc,h.fb,h.ff].forEach(d=>{d.style.display=sc<.02?'none':'';d.style.transformOrigin=d===h.disc?'310px 140px':'50% 100%';d.style.transform='scale('+sc.toFixed(3)+')'});
 K.fence.pose(h.fb.firstChild,{x:0,y:0,state:m.homeState});K.fence.pose(h.ff.firstChild,{x:0,y:0,state:m.homeState});
 h.castles.forEach((c,i)=>{K.castle.pose(c.el,{x:c.p.x,y:c.p.y,scale:sc,state:m.homeDevices[i]||m.homeState});const dev=c.el.querySelector('[data-device]');if(dev){const on=m.homeWeb>0&&i===0;dev.style.filter=on?'drop-shadow(0 0 10px #3f9a5f)':'';if(i===0&&!dev.querySelector('[data-web]'))dev.insertAdjacentHTML('beforeend','<g data-web><rect x="-7" y="-15" width="14" height="4" rx="1" fill="#3d7bd9"/><path d="M-7 -7 H7 M-7 -2 H5 M-7 3 H7" stroke="#3d7bd9" stroke-width="2"/></g>');const wg=dev.querySelector('[data-web]');if(wg)wg.style.display=on?'':'none'}});
 h.ring.style.opacity=m.homeRing.toFixed(3);h.ring.hidden=m.homeRing<.01;h.ring.style.display=sc<.02?'none':'';
 const a=scr(Wd.H.x-300,Wd.H.y-260),b=scr(Wd.H.x-150,Wd.H.y-196),inside=safeBox(a,b);h.sign.style.display=sc<.02||m.homeSign<.02||!inside?'none':'';h.sign.style.opacity=m.homeSign.toFixed(3);h.sign.style.transform='scale('+sc.toFixed(3)+')'}
function applySite(m){const sc=m.site;if(sc<.3){Wd.siteEl.style.display='none';return}const a=scr(Wd.SITE.x+3*.8,Wd.SITE.y-430*.8),b=scr(Wd.SITE.x+153*.8,Wd.SITE.y-360*.8),inside=safeBox(a,b);
 K.castle.pose(Wd.siteEl,{x:Wd.SITE.x,y:Wd.SITE.y,scale:sc,state:m.siteState,flagText:inside?'网站':' ',flagWave:m.t});if(sc>.02)cull(Wd.siteO)}
function applyMice(m){const b=m.bit;Wd.poseMouse(Wd.bit,b,b.x,b.y,b.vis);
 Wd.locals.forEach(l=>{const q=m.locals[l.i];Wd.poseMouse(l.m,q||{},q?q.x:0,q?q.y:0,!!q&&q.vis)});
 Wd.train.forEach((el,i)=>{const q=m.train[i];Wd.poseMouse(el,q||{},q?q.x:0,q?q.y:0,!!q&&q.vis)});
 const hl=$('bitHL');hl.hidden=!b.vis||!b.highlight;if(!hl.hidden){const q=scr(b.x,b.y);hl.style.transform='translate('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px) scale('+(1+.06*Math.sin(m.t*5)).toFixed(3)+')'}}
function applyHud(m){const gl=$('gateLabel');gl.hidden=m.gateLabel<.02;gl.style.opacity=m.gateLabel.toFixed(3);gl.style.transform='translateX(-50%) scale('+(.88+.12*m.gateLabel).toFixed(3)+')';
 const ic=$('internetCard');ic.hidden=m.internet<.02;ic.style.opacity=m.internet.toFixed(3);ic.style.transform='translateX('+m.internetX.toFixed(1)+'px) scale('+(m.internetScale*(.9+.1*m.internet)).toFixed(3)+')';
 const cc=$('centerCard');cc.hidden=m.centerCard<.02;cc.style.opacity=m.centerCard.toFixed(3);
 const ol=$('officeLabel');ol.hidden=m.officeLabel<.02;if(!ol.hidden){const p=scr(Wd.CO.x,Wd.CO.y-245);ol.style.left=p.x.toFixed(1)+'px';ol.style.top=p.y.toFixed(1)+'px';ol.style.opacity=m.officeLabel.toFixed(3)}
 const s=subAt(m.t),sub=$('sub');sub.textContent=s;sub.hidden=!s;sub.style.transform='translateX(-50%)'}
function applyQuestion(m){const qc=$('qc');qc.hidden=m.qc<.02;if(qc.hidden)return;const q=$('qCrown');q.style.opacity=(m.qc*(1-m.qGone)).toFixed(3);q.style.transform='translateY('+(-80*(1-m.qc)).toFixed(1)+'px) scale('+(1+.1*m.qc).toFixed(3)+')';
 const xx=$('xx');xx.hidden=m.qGone<.02||m.qGone>=1;xx.style.opacity=(1-m.qGone).toFixed(3);xx.style.transform='scale('+eo(m.qGone*4).toFixed(3)+')';
 if(!qc.__dots){qc.__dots=[];for(let i=0;i<26;i++){const d=document.createElement('div');d.className='dot';qc.appendChild(d);qc.__dots.push({d,a:A.hash(i+3)*6.283,r:180+A.hash(i+9)*260,y0:-60-A.hash(i+5)*300,s:10+A.hash(i+7)*14})}}
 const u=m.qGone;qc.__dots.forEach(o=>{o.d.hidden=u<=0||u>=1;if(o.d.hidden)return;const r=o.r*eo(u);o.d.style.width=o.d.style.height=o.s+'px';o.d.style.transform='translate('+(540+Math.cos(o.a)*r-o.s/2).toFixed(1)+'px,'+(800+o.y0+Math.sin(o.a)*r*.6+120*u*u-o.s/2).toFixed(1)+'px)';o.d.style.opacity=(1-u).toFixed(3)})}
A.apply=apply;A.scr=scr;
})();
