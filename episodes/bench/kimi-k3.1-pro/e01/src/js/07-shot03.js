(() => {
const {S,W,base,setCam,road,gate,village,bit,eio,eo,c01,lerp}=A;
A.scenes[3]=t=>{const m=base(t),s=S(3),u=eio((t-s.start)/.65),k=eo((t-W(3,'小网')+.08)/.65);m.dark=1-u;m.net=1-u;m.netScale=1.55+.25*u;m.crown=1-eo((t-s.start)/.38);m.crownScale=1.57+.25*u;
 setCam(m,lerp(1.1,.58,u),lerp(540,700,u),lerp(900,1350,u));m.home=k;m.homeState='normal';m.homeSign=k;m.flags.CO=k;m.gateSign=1;
 ['CO','SC','VR'].forEach(v=>village(m,v,k,'normal'));gate(m,'G1',k,'normal',.2*Math.sin(Math.PI*c01((t-W(3,'靠门'))/.45)));
 ['home','spur','company','middle'].forEach((r,i)=>road(m,r,eio((t-W(3,'靠门')-i*.08)/.55),t>=W(3,'相连')?'focus':'normal'));
 if(t>s.start+.25)bit(m,220,1080,{headTurn:1,eyes:'wide',mouth:'o'});return m};
})();
