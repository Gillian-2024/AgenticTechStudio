(() => {
const {S,W,base,setCam,road,gate,village,bit,eio,lerp,bump}=A;
A.scenes[5]=t=>{const m=base(t),s=S(5),u=eio((t-s.start)/.9);setCam(m,lerp(1.15,.92,u),lerp(470,570,u),lerp(930,960,u));m.home=1;m.homeState='normal';m.homeSign=1;m.flags.CO=1;m.gateSign=1;
 ['CO','SC','VR'].forEach(v=>village(m,v,1,'normal'));['home','spur','company','middle'].forEach(r=>road(m,r,1,t>=W(5,'连')?'focus':'normal'));gate(m,'G1',1,'focus',.15);
 bit(m,lerp(410,235,eio((t-s.start)/.45)),1090,{headTurn:1,headTilt:-8-7*bump((t-W(5,'一片'))/.4),eyes:'wide',lean:3});return m};
})();
