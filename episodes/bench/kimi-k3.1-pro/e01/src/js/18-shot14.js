(() => {
const {S,W,base,setCam,road,gate,village,bit,eio,eo,c01,lerp}=A,D=A.world;
const ORDER=D.NET.map((n,i)=>({n,i})).sort((a,b)=>Math.hypot(a.n.x-D.G1.x,a.n.y-D.G1.y)-Math.hypot(b.n.x-D.G1.x,b.n.y-D.G1.y));
A.scenes[14]=t=>{const m=base(t),s=S(14),u=eio((t-s.start)/(s.end-s.start));setCam(m,lerp(1,.56,u),lerp(540,720,u),lerp(850,1320,u));m.home=1;m.homeState='normal';m.homeSign=1;m.flags.CO=1;
 ['CO','SC','VR'].forEach(v=>village(m,v,1,'normal'));['home','spur','company'].forEach(r=>road(m,r,1,'normal'));gate(m,'G1',1,'normal',.8);
 ORDER.forEach(({n,i},k)=>{const t0=W(14,'门',1)+(W(14,'连起来')-W(14,'门',1))*k/Math.max(1,ORDER.length-1),sc=eio((t-t0)/.35);village(m,'N'+i,sc,sc>.5?'normal':'gray')});
 D.EDGES.filter(e=>!e.main).forEach((e,i)=>{const t0=W(14,'门',1)+(W(14,'连起来')-W(14,'门',1))*i/Math.max(1,D.EDGES.filter(x=>!x.main).length-1),pr=eio((t-t0)/.35);road(m,e.id,pr,pr>.8?'focus':'gray');if(e.g)gate(m,e.g.id,pr,pr>.8?'focus':'gray',pr*.6)});
 gate(m,'G2',eio((t-W(14,'村子'))/.4),'focus',.6);road(m,'middle',eio((t-W(14,'村子'))/.4),'focus');bit(m,555,590,{z:1300,headTurn:1,highlight:true});return m};
})();
