(() => {
const {S,W,base,setCam,road,gate,eio,eo,c01}=A;
A.scenes[6]=t=>{const m=base(t),s=S(6),k=eio((t-s.start-.1)/.55);setCam(m,1.2,245,1110);m.home=k;m.homeState=t>=W(6,'这')?'focus':'gray';m.homeRing=.7*k*(.7+.3*Math.sin(t*3));m.homeSign=eo((t-W(6,'你家')+.05)/.3);
 gate(m,'G1',k,'gray',0);road(m,'home',k,'gray');return m};
})();
