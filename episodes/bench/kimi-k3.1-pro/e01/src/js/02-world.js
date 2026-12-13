(() => {
const {K,C,$,hash}=A,world=$('world'),objs=[];
const H={x:200,y:1110},SC={x:880,y:1110},CO={x:540,y:470},VR={x:1720,y:1000},SITE={x:2150,y:600};
const G1={x:540,y:820},G2={x:1300,y:1060},G3={x:1935,y:800},MAINV=[H,SC,CO,VR,SITE];
const ground=document.createElement('div');ground.id='ground';world.appendChild(ground);
function addObj(el,x,y,hw,up,dn){const o={el,x,y,hw,up,dn};objs.push(o);return o}
function mk(html,cls){const d=document.createElement('div');d.className=cls||'wo';d.innerHTML=html;world.appendChild(d);return d}
function z(el,y){el.style.zIndex=String(1000+Math.round(y))}
const NET=[];for(let r=0;r<5;r++)for(let c=0;c<7;c++){const x=-800+c*500+(hash(r*7+c)-.5)*240,y=-300+r*500+(hash(r*7+c+40)-.5)*240;
 if([...MAINV,G1,G2,G3].some(p=>Math.hypot(p.x-x,p.y-y)<400))continue;NET.push({x,y,houses:2+Math.floor(hash(r*7+c+90)*2)})}
const ALLV=[...MAINV,...NET],EDGES=[],seen={},ekey=(a,b)=>[ALLV.indexOf(a),ALLV.indexOf(b)].sort((p,q)=>p-q).join('-');
function addEdge(a,b,g,main,id){const k=ekey(a,b);if(seen[k])return;seen[k]=1;EDGES.push({a,b,gate:g,main,id:id||'r'+EDGES.length})}
[H,SC,CO].forEach((v,i)=>addEdge(G1,v,null,true,['home','spur','company'][i]));addEdge(SC,VR,G2,true,'middle');addEdge(VR,SITE,G3,true,'site');
NET.forEach(n=>{const near=ALLV.filter(v=>v!==n).map(v=>({v,d:Math.hypot(v.x-n.x,v.y-n.y)})).sort((p,q)=>p.d-q.d).slice(0,2);
 near.forEach(({v,d})=>{if(d>760)return;const m={x:(n.x+v.x)/2,y:(n.y+v.y)/2},gate=[G1,G2,G3].some(g=>Math.hypot(g.x-m.x,g.y-m.y)<220)?null:m;addEdge(n,v,gate,false)})});
EDGES.forEach((e,i)=>{const d=mk(K.road.svg('rd'+i,{width:e.main?34:26}),'wo road');d.style.zIndex='5';e.el=d.firstChild});
const GATES={};function mkGate(id,p,sc,main){const d=mk(K.gate.svg(id,{scale:sc,sign:id==='G1',guard:id==='G1'}));z(d,p.y);const g={el:d.firstChild,wrap:d,p,sc,main,id};g.o=addObj(d,p.x,p.y,210*sc,290*sc,10);GATES[id]=g;return g}
mkGate('G1',G1,.85,true);mkGate('G2',G2,.8,true);mkGate('G3',G3,.8,true);
EDGES.forEach((e,i)=>{if(e.gate&&!e.main)e.g=mkGate('GN'+i,e.gate,.5,false)});EDGES.forEach(e=>{if(e.main&&e.gate)e.g=GATES[e.gate===G2?'G2':'G3']});
const VIL={};function mkVillage(id,p,houses,sc){const d=mk(K.village.svg('v'+id,{houses,scale:sc}));z(d,p.y-30);const v={el:d.firstChild,wrap:d,p,sc,id};v.o=addObj(d,p.x,p.y,(70+houses*70)/2*sc+70*sc,150*sc,70*sc);VIL[id]=v;return v}
mkVillage('SC',SC,3,1.4);mkVillage('CO',CO,3,1.4);mkVillage('VR',VR,3,1.1);NET.forEach((n,i)=>n.v=mkVillage('N'+i,n,n.houses,1));
const bag='<svg width="150" height="240" viewBox="0 0 150 240"><rect x="10" y="0" width="8" height="240" rx="4" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 l12 34 h-118 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><rect x="50" y="26" width="58" height="38" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="4"/><path d="M68 26 v-7 h22 v7 M50 42 h58" fill="none" stroke="#3b2a5e" stroke-width="4"/></svg>';
const flag=mk(bag,'wo flag');flag.style.left=(CO.x+250)+'px';flag.style.top=(CO.y-270)+'px';flag.style.transformOrigin='14px 240px';z(flag,CO.y);addObj(flag,CO.x+60,CO.y-30,80,240,0);
const home={};home.ring=mk('','wo ring');home.ring.style.cssText+=';left:'+(H.x-330)+'px;top:'+(H.y-150)+'px;width:660px;height:260px';home.ring.style.zIndex='6';
home.disc=mk('','wo disc');home.disc.style.cssText+=';left:'+(H.x-310)+'px;top:'+(H.y-140)+'px;width:620px;height:240px';home.disc.style.zIndex='7';
home.fb=mk(K.fence.svg('fb',{width:520}));home.fb.style.left=(H.x-260)+'px';home.fb.style.top=(H.y-95)+'px';z(home.fb,H.y-95);
const ICON={phone:'<rect x="-11" y="-20" width="22" height="38" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><circle cx="0" cy="11" r="2.5" fill="#3b2a5e"/>',pc:'<rect x="-20" y="-20" width="40" height="27" rx="3" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-26 14 h52 l-5 -7 h-42 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/>',tv:'<rect x="-22" y="-18" width="44" height="30" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-12 12 l-6 9 M12 12 l6 9" stroke="#3b2a5e" stroke-width="4"/>'};
home.castles=[['phone',-175],['pc',0],['tv',175]].map(([ic,dx],i)=>{const d=mk(K.castle.svg('hc'+i,{kind:'home',scale:.62})),el=d.firstChild,pl=el.querySelector('[data-part="plate"]');if(pl)pl.remove();
 el.querySelector('[data-part="castleBody"]').insertAdjacentHTML('beforeend','<g data-device="'+ic+'" transform="translate(0,-92) scale(1.25)">'+ICON[ic]+'</g>');const p={x:H.x+dx,y:H.y-10+(i===1?-14:0)};z(d,p.y);return{el,wrap:d,p}});
home.ff=mk(K.fence.svg('ff',{width:560}));home.ff.style.left=(H.x-280)+'px';home.ff.style.top=(H.y+48)+'px';z(home.ff,H.y+48);
home.sign=mk('<div class="plank">你家</div><div class="post"></div>','wo signw');home.sign.style.left=(H.x-300)+'px';home.sign.style.top=(H.y-260)+'px';z(home.sign,H.y+120);
addObj(home.fb,H.x,H.y-95,280,80,10);addObj(home.ff,H.x,H.y+48,300,80,10);
const siteD=mk(K.castle.svg('site',{kind:'site',scale:.8}));z(siteD,SITE.y);siteD.firstChild.querySelectorAll('rect[width="6"][height="104"]').forEach(r=>{r.setAttribute('x','-6');r.setAttribute('width','12')});const siteO=addObj(siteD,SITE.x,SITE.y,190,360,10);
function mkMouse(id,sc,body){const wrap=document.createElement('div');wrap.className='mm';wrap.innerHTML=K.bit.svg(id,{scale:sc,body:body||'#c7bfd6'});const sh=document.createElement('div');sh.className='msh';sh.style.width=150*sc+'px';sh.style.marginLeft=-75*sc+'px';sh.style.height=22*sc+'px';sh.style.top=-11*sc+'px';wrap.insertBefore(sh,wrap.firstChild);world.appendChild(wrap);return{wrap,el:wrap.querySelector('svg'),sc}}
function poseMouse(m,p,x,y,vis){if(!vis){m.wrap.style.display='none';return}m.wrap.style.display='';m.wrap.style.top=y.toFixed(1)+'px';z(m.wrap,p.z||y+1);const pose=Object.assign({},p);delete pose.x;delete pose.y;delete pose.z;delete pose.vis;delete pose.highlight;pose.y=pose.dy||0;delete pose.dy;K.bit.pose(m.el,Object.assign({tag:' '},pose,{x}));m.wrap.firstChild.style.left=x.toFixed(1)+'px';
 m.el.querySelectorAll('[data-eye]').forEach(e=>e.style.display=e.getAttribute('opacity')==='0'?'none':'');m.el.querySelectorAll('[data-part="eyes"]').forEach(e=>{const mm=/scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform')||'');e.style.display=mm&&+mm[1]<.5?'none':''});m.el.querySelectorAll('[data-part="flapUp"],[data-part="flapDown"]').forEach(e=>{const mm=/scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform')||'');if(mm&&+mm[1]<.1)e.style.display='none'})}
const bit=mkMouse('bit',.68),FUR=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#c7bfd6'];
const locals=[0,1,2,3,4,5].map(i=>({m:mkMouse('local'+i,.34,FUR[i]),i}));
const train=[0,1,2,3,4].map(i=>mkMouse('train'+i,.48,FUR[i]));
Object.assign(A.world={},{world,objs,mk,z,cull:null,H,SC,CO,VR,SITE,G1,G2,G3,MAINV,NET,ALLV,EDGES,GATES,VIL,flag,home,siteEl:siteD.firstChild,siteO,bit,locals,train,poseMouse});
})();
