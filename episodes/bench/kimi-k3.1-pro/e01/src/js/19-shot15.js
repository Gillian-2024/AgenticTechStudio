(() => {
const {S,W,setCam,road,gate,eio,eo,lerp}=A;
A.scenes[15]=t=>{const m=A.scenes[14](S(14).end-.001);m.t=t;const u=eio((t-S(15).start)/(S(15).end-S(15).start));setCam(m,lerp(.56,.40,u),lerp(720,1030,u),lerp(1320,1160,u));
 m.site=eo((t-W(15,'接成'))/.55);m.siteState='normal';road(m,'site',eio((t-W(15,'接成'))/.55),'focus');gate(m,'G3',eio((t-W(15,'接成'))/.4),'focus',.7);m.bit.highlight=true;return m};
})();
