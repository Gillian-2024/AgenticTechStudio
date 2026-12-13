(() => {
const {S,base,setCam,road,gate,village,bit,eio,eo,bump,c01}=A;
A.scenes[4]=t=>{const m=base(t),s=S(4),u=eio((t-s.start)/.45);setCam(m,1.15,470,930);m.home=1;m.homeState='normal';m.homeSign=1;m.flags.CO=1;m.gateSign=1;
 ['CO','SC','VR'].forEach(v=>village(m,v,1,'normal'));['home','spur','company','middle'].forEach(r=>road(m,r,1,'normal'));gate(m,'G1',1,'normal',.1);
 const x=330+45*eo((t-s.start-.45)/.45),react=bump((t-s.start-.05)/.45),look=eio((t-s.start-.45)/.35);
 bit(m,x,1120,{headTurn:look,eyes:'wide',mouth:react>.2?'o':'smile',headTilt:-12*react+8*look,lean:-10*react+4*look,squash:.15*react,envShow:1});return m};
})();
