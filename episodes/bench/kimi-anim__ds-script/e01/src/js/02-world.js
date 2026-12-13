/* World: islands are persistent objects; bridges and gates bind them. */
const H={x:200,y:1100,id:'home'},SC={x:880,y:1100,id:'school'},CO={x:540,y:480,id:'company'};
const VR={x:1710,y:1000,id:'relay'},SITE={x:2150,y:600,id:'site'};
const G1={x:540,y:940},G2={x:1300,y:1060},G3={x:1930,y:790};
const MAIN=[H,SC,CO],ALLMAIN=[H,SC,CO,VR,SITE];
function islandSvg(id,generic){const k=C.ink;let s='<ellipse cx="0" cy="4" rx="310" ry="42" fill="rgba(38,66,69,.18)"/>'+
 '<path data-part="cliff" d="M-310-55 Q-280 25-170 42 Q0 82 170 42 Q280 25 310-55Z" fill="#d6b896" stroke="'+k+'" stroke-width="6"/>'+
 '<ellipse data-part="shore" cx="0" cy="-55" rx="315" ry="112" fill="#ecc58f" stroke="'+k+'" stroke-width="6"/>'+
 '<ellipse data-part="turf" cx="0" cy="-70" rx="275" ry="88" fill="#c3cfa9" stroke="#6e9d69" stroke-width="5"/>'+
 '<path d="M-255-25 Q-150 15 0 6 T255-25" fill="none" stroke="#fff4e4" stroke-width="5" opacity=".65"/>';
 [[-250,-70,.8],[245,-70,.65]].forEach(([x,y,sc])=>{s+='<g transform="translate('+x+' '+y+') scale('+sc+')"><rect x="-11" y="-45" width="22" height="52" fill="#d6b896" stroke="'+k+'" stroke-width="4"/><path d="M0-110 L-38-45 H38Z M0-82 L-45-25 H45Z" fill="#3f9a5f" stroke="'+k+'" stroke-width="4" stroke-linejoin="round"/></g>';});
 s+='<ellipse cx="-100" cy="10" rx="25" ry="12" fill="#9a94a6" stroke="'+k+'" stroke-width="4"/><ellipse cx="130" cy="18" rx="18" ry="9" fill="#b9b3c4" stroke="'+k+'" stroke-width="4"/>';
 if(generic){for(let i=0;i<3;i++){const x=-105+i*105,y=-95-(i%2)*18,h=60+(i%2)*12;s+='<g><rect data-part="house" x="'+(x-34)+'" y="'+(y-h)+'" width="68" height="'+h+'" fill="#fff4e4" stroke="'+k+'" stroke-width="5"/>'+
  '<path data-part="roof" d="M'+(x-43)+' '+(y-h)+' L'+x+' '+(y-h-42)+' L'+(x+43)+' '+(y-h)+'Z" fill="#d6b896" stroke="'+k+'" stroke-width="5"/>'+
  '<rect x="'+(x-9)+'" y="'+(y-32)+'" width="18" height="32" fill="#3b2a5e" opacity=".65"/></g>';}}
 return K._.root(id,'island',[-330,-250,660,300],1,s);}
const ISLES=[];
function mkIsland(id,p,sc,generic){const d=mk(islandSvg(id,generic),'wo isle');const o={el:d.firstChild,wrap:d,p,sc,generic};z(d,p.y-80);o.o=addObj(d,p.x,p.y,330*sc,250*sc,50*sc);ISLES.push(o);return o;}
const iH=mkIsland('iH',H,1,false),iS=mkIsland('iS',SC,1,false),iC=mkIsland('iC',CO,1,false),iR=mkIsland('iR',VR,.9,false),iSite=mkIsland('iSite',SITE,1.05,false);
const NET=[];for(let r=0;r<5;r++)for(let c=0;c<7;c++){const x=-900+c*520+(hash(r*7+c)-.5)*170,y=-500+r*510+(hash(r*7+c+30)-.5)*160;
 if([...ALLMAIN,G1,G2,G3].some(p=>Math.hypot(p.x-x,p.y-y)<380))continue;const p={x,y,id:'n'+r+'-'+c};NET.push(p);mkIsland('n'+r+'-'+c,p,.48+hash(r*7+c+60)*.12,true);}
const ALL=[...ALLMAIN,...NET];
const EDGES=[],seen={};
function addEdge(a,b,gate,main){const k=[ALL.indexOf(a),ALL.indexOf(b)].sort((x,y)=>x-y).join('-');if(seen[k])return;seen[k]=1;EDGES.push({a,b,gate,main,i:EDGES.length});}
[H,SC,CO].forEach(v=>addEdge(v,G1,null,true));addEdge(SC,G2,null,true);addEdge(G2,VR,null,true);addEdge(VR,G3,null,true);addEdge(G3,SITE,null,true);
NET.forEach(n=>{const near=ALL.filter(v=>v!==n).map(v=>({v,d:Math.hypot(v.x-n.x,v.y-n.y)})).sort((a,b)=>a.d-b.d).slice(0,2);
 near.forEach(({v,d})=>{if(d<760)addEdge(n,v,{x:(n.x+v.x)/2,y:(n.y+v.y)/2},false);});});
function bridgeSvg(id,main){let s='<path data-part="bShadow" stroke="rgba(38,66,69,.2)" stroke-width="'+(main?70:46)+'"/>'+
 '<path data-part="bEdge" stroke="'+C.ink+'" stroke-width="'+(main?58:38)+'"/><path data-part="bDeck" stroke="'+C.warm+'" stroke-width="'+(main?48:30)+'"/>'+
 '<path data-part="bRope" stroke="'+C.paper+'" stroke-width="4" stroke-dasharray="16 18" opacity=".7"/>';
 if(main)for(let i=0;i<14;i++)s+='<line data-part="plank" stroke="'+C.ink+'" stroke-width="4" opacity=".42"/>';return '<svg id="'+id+'" class="bridge" width="1" height="1">'+s+'</svg>';}
EDGES.forEach(e=>{const d=mk(bridgeSvg('br'+e.i,e.main),'wo');d.style.zIndex='20';e.el=d.firstChild;e.planks=Array.from(e.el.querySelectorAll('[data-part="plank"]'));});
const GATES=[];
function mkGate(id,p,sc,main){const d=mk(K.gate.svg(id,{scale:1,sign:main&&id==='g1',guard:main&&id==='g1'}));z(d,p.y);const g={id,el:d.firstChild,wrap:d,p,sc,main};g.o=addObj(d,p.x,p.y,235*sc,290*sc,15);GATES.push(g);return g;}
const g1=mkGate('g1',G1,.86,true),g2=mkGate('g2',G2,.82,true),g3=mkGate('g3',G3,.8,true);
EDGES.forEach(e=>{if(e.gate)e.g=mkGate('gn'+e.i,e.gate,.42,false);});
function deviceIcon(kind){if(kind==='phone')return '<rect x="-12" y="-24" width="24" height="44" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><circle cy="12" r="3" fill="#3b2a5e"/>';
 if(kind==='pc')return '<rect x="-25" y="-23" width="50" height="34" rx="4" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-30 20 h60 l-7-9 h-46Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/>';
 return '<rect x="-25" y="-20" width="50" height="34" rx="5" fill="#dbe8fb" stroke="#3b2a5e" stroke-width="4"/><path d="M-12 15 l-7 10 M12 15 l7 10" stroke="#3b2a5e" stroke-width="4"/>';}
const CASTLES=[];
function mkCastle(id,p,sc,kind,icon){const d=mk(K.castle.svg(id,{kind:kind||'home',scale:1}));const el=d.firstChild,plate=el.querySelector('[data-part="plate"]');if(plate)plate.remove();
 if(icon)el.querySelector('[data-part="castleBody"]').insertAdjacentHTML('beforeend','<g transform="translate(0,-92) scale(1.2)">'+deviceIcon(icon)+'</g>');
 z(d,p.y);const c={el,wrap:d,p,sc,kind:kind||'home'};c.o=addObj(d,p.x,p.y,150*sc,450*sc,10);CASTLES.push(c);return c;}
[['phone',-175],['pc',0],['tv',175]].forEach(([ic,dx],i)=>mkCastle('hc'+i,{x:H.x+dx,y:H.y-25-(i===1?15:0)},.72,'home',ic));
[SC,CO].forEach((v,j)=>{for(let i=0;i<3;i++)mkCastle((j?'cc':'sc')+i,{x:v.x-145+i*145,y:v.y-20-(i%2)*12},.55,'home',null);});
const siteCastle=mkCastle('siteCastle',SITE,.82,'site',null);siteCastle.el.querySelectorAll('rect[height="104"]').forEach(r=>{r.setAttribute('x','-5');r.setAttribute('width','10');});
const homeFences=[{x:H.x-265,y:H.y-105},{x:H.x-285,y:H.y+28}].map((p,i)=>{const d=mk(K.fence.svg('homeFence'+i,{width:i?570:530}));d.style.left=p.x+'px';d.style.top=p.y+'px';z(d,p.y);return{el:d.firstChild,wrap:d,p,o:addObj(d,p.x+(i?285:265),p.y,(i?285:265)+10,80,10)};});
const FLAG={book:'<svg width="150" height="240" viewBox="0 0 150 240"><rect x="10" width="8" height="240" rx="4" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 12 34 H18Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M45 28 q20-9 34 3 q14-12 34-3 v39 q-20-9-34 3 q-14-12-34-3Z" fill="#dbe8fb" stroke="#3d7bd9" stroke-width="4"/><path d="M79 31v39" stroke="#3d7bd9" stroke-width="4"/></svg>',
bag:'<svg width="150" height="240" viewBox="0 0 150 240"><rect x="10" width="8" height="240" rx="4" fill="#3b2a5e"/><path d="M18 8 h118 l-12 34 12 34 H18Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><rect x="48" y="28" width="62" height="42" rx="7" fill="#d6b896" stroke="#3b2a5e" stroke-width="4"/><path d="M67 28v-8h24v8 M48 46h62" fill="none" stroke="#3b2a5e" stroke-width="4"/></svg>'};
function mkFlag(kind,p){const d=mk(FLAG[kind],'wo flag');d.style.left=(p.x-14)+'px';d.style.top=(p.y-240)+'px';d.style.transformOrigin='14px 240px';z(d,p.y);return{wrap:d,p};}
const flagS=mkFlag('book',{x:SC.x+235,y:SC.y-65}),flagC=mkFlag('bag',{x:CO.x+235,y:CO.y-65});
function mkMouse(id,body){const wrap=mk(K.bit.svg(id,{scale:1,body:body||C.lilac}),'mm');wrap.querySelectorAll('[data-eye="happy"] path').forEach(p=>p.setAttribute('d','M-30 -4 q10 -20 20 0 M10 -4 q10 -20 20 0'));const sh=document.createElement('div');sh.className='msh';wrap.insertBefore(sh,wrap.firstChild);
 return{wrap,el:wrap.querySelector('svg'),sh};}
function poseMouse(m,p,x,y,vis){if(!vis||p.scale<.02){m.wrap.style.display='none';return;}m.wrap.style.display='';m.wrap.style.top=y+'px';z(m.wrap,y+5);
 K.bit.pose(m.el,Object.assign({tag:' '},p,{x}));m.el.querySelectorAll('[data-part="eyes"]').forEach(e=>{const mm=/scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform')||'');e.style.display=mm&&+mm[1]<.5?'none':'';});
 m.el.querySelectorAll('[data-part="flapUp"],[data-part="flapDown"]').forEach(e=>{const mm=/scale\(1,([\d.]+)\)/.exec(e.getAttribute('transform')||'');if(mm&&+mm[1]<.1)e.style.display='none';});m.sh.style.cssText='left:'+x+'px;top:-9px;width:'+150*p.scale+'px;height:'+20*p.scale+'px;margin-left:'+(-75*p.scale)+'px';}
const bit=mkMouse('bit'),locals=[],FUR=[C.warm,'#b4c3d6','#dcbccb',C.sage,C.warm2,C.lilac];
MAIN.forEach((v,i)=>{for(let k=0;k<2;k++)locals.push({m:mkMouse('local'+i+'-'+k,FUR[i*2+k]),v,k,seed:i*2+k});});
const homeLabel=mkLabel('homeLabel','你家'),schoolLabel=mkLabel('schoolLabel','学校'),companyLabel=mkLabel('companyLabel','公司'),siteLabel=mkLabel('siteLabel','网站');siteLabel.classList.add('site');
