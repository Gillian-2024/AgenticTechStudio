(function(){
'use strict';
const G=window.__E07, {T,S,K,C,$,div,mount,hostAt,GA,GB}=G;
// castles + clerks: one row per lane. home on the left, site on the right; clerks sit at a desk in front of each castle
const HX=185, SX=790;
G.TO=690;
const FROM=310, TO=690, PIT_X=420, GATE_X=560;
Object.assign(G,{HX,SX,FROM,TO,PIT_X,GATE_X});
const L=[{g:GA,host:$('lane1'),kind:'tcp'},{g:GB,host:$('lane2'),kind:'udp'}];
L.forEach((l,i)=>{
 const h=l.host;
 l.road=div('road','left:'+(FROM-40)+'px;top:'+(l.g-4)+'px;width:'+(TO-FROM+80)+'px',null,h);
 l.home=mount(K.castle.svg('home'+i,{kind:'home',scale:1.2}),hostAt(0,h));
 l.home.querySelector('[data-part="plate"]').style.display='none';
 l.sign=div('tag','left:'+(HX-62)+'px;top:'+(l.g-380)+'px;font-size:34px;line-height:42px','你家',h);
 l.site=mount(K.castle.svg('site'+i,{kind:'site',scale:.7}),hostAt(0,h));
 l.siteSign=div('tag','left:'+(SX-150)+'px;top:'+(l.g-380)+'px;font-size:34px;line-height:42px','网站',h);
 l.pit=div('pit','left:'+PIT_X+'px;top:'+(l.g+4)+'px',null,h);
 if(i===0)l.gate=mount(K.gate.svg('gate',{scale:.62,sign:false}),hostAt(0,h));
 l.mice=hostAt(0,h);
 l.lip=div('lip','left:'+PIT_X+'px;top:'+(l.g+4)+'px',null,h);
 l.clerkH=mount(K.clerk.svg('ch'+i,{kind:l.kind,scale:i?.84:.8}),hostAt(0,h));
 l.clerkS=mount(K.clerk.svg('cs'+i,{kind:l.kind,scale:.8}),hostAt(0,h));
});
G.L=L;

/* ---------------- trips: one mouse element per trip ---------------- */
// {lane, t0, d, dir(1 home->site, -1 back), fall(time at pit or null), txt(letter text), keep(stays at the end), back(lane offset)}
const RUN=1.4, LEAD=RUN*(PIT_X-FROM)/(TO-FROM);
const send=(lane,t0,o)=>Object.assign({lane,t0,d:RUN,dir:1,fall:null,txt:'',keep:false},o||{});
const lost=(lane,tf,o)=>send(lane,tf-LEAD,Object.assign({fall:tf},o||{}));
const TR=[
 // shot 3: both stations keep sending; one mouse in each lane drops into a pit
 send(0,T.stamp3+.15),lost(0,T.fallA),send(0,T.fallA+.25),send(0,T.fallA+.95),
 send(1,T.stamp3+.3),send(1,T.stamp3+1.05),lost(1,T.fallB),
 // shot 5: rabbit stamps the next one and sends it on
 send(1,T.shrug-.5,{lookBack:T.shrug-.05}),send(1,T.shrug+.45),
 // shot 6-9: the TCP story
 send(0,T.go6,{txt:'#3',bit:true,keep:true,keepTo:T.s9+.5}),
 send(0,T.s8+.25,{txt:'#4',keep:true,keepTo:T.order9}),
 lost(0,T.s8+1.0,{txt:'#5'}),
 send(0,T.reply8+.05,{dir:-1,d:.9,txt:'要 4',back:-26}),
 send(0,T.s9+.02,{dir:-1,d:.7,txt:'要 5',back:-26}),
 send(0,T.lost9,{d:1.0,txt:'#6',keep:true,keepTo:T.order9+.5,stop:G.TO-60}),
 send(0,T.s9+.8,{d:1.0,txt:'#5',keep:true,keepTo:T.order9+.5,stop:G.TO-120}),
 // shot 12: rabbit sends two, one is lost, nobody looks back
 send(1,T.rstamp+.2),lost(1,T.rlost),send(1,T.rlost+.25),
 // shot 13: one mouse per lane, side by side, same speed
 send(0,T.s13+.2,{d:2.6,keep:true,keepTo:T.s15,pair:true}),send(1,T.s13+.2,{d:2.6,keep:true,keepTo:T.s15,pair:true}),
 // shot 19: the bit walks up to the gate
 send(0,T.s19+.05,{d:1.0,stop:GATE_X+70,bit:true,keep:true,keepTo:G.TOTAL+1,txt:'#7'})
];
const FURS=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c'];
TR.forEach((tr,i)=>{
 const l=L[tr.lane];
 tr.sh=div('shadow',null,null,l.mice);
 tr.el=mount(K.bit.svg('m'+i,{scale:G.MS,body:tr.bit?'#c7bfd6':FURS[i%5]}),hostAt(l.g+(tr.back||0),l.mice));
 tr.sh.style.top=(l.g+(tr.back||0))+'px';
 tr.end=tr.stop!=null?tr.stop:(tr.dir>0?TO:FROM);
});
// the bit waits at home with an open envelope in shot 6 (before it leaves)
G.TR=TR;G.LEAD=LEAD;

/* ---------------- fixed text labels (never move) ---------------- */
function tag(txt,x,y,host){const d=div('tag','left:'+x+'px;top:'+y+'px',txt,host||$('hudW'));d.hidden=true;return d;}
G.tagTCP=tag('TCP',470,300,$('hud'));
G.tagUDP=tag('UDP',470,300,$('hud'));
G.tagStable=tag('稳',148,GA-112);G.tagStable.style.cssText+=';font-size:32px;line-height:38px';
G.tagNoWait=tag('不等',126,GB-112);G.tagNoWait.style.cssText+=';font-size:32px;line-height:38px';
// letter peek shown in shot 19 (fixed above the gate)
G.peek=div('note','left:330px;top:'+(GA-330)+'px;color:#3b2a5e;font-size:44px;line-height:56px;z-index:5','信里的字 <b style="color:#d9483a">今晚八点见</b>',$('hudW'));G.peek.hidden=true;
// site-side sorted pile (shot 9): small number slots above the site clerk
G.slots=[0,1,2].map(i=>{const d=div('slot','left:'+(520+i*125)+'px;top:420px','',$('hud'));d.hidden=true;return d;});
})();
window.__E07.reply=(function(){const G=window.__E07;const d=G.div('note','left:300px;top:560px','',G.$('hud'));d.hidden=true;return d;})();
