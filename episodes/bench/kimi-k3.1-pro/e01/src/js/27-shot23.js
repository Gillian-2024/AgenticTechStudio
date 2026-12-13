(() => {
const {S,W,setCam,road,gate,village,bit,eio,eo,bump,lerp}=A;
A.scenes[23]=t=>{const m=A.scenes[15](S(15).end-.001);m.t=t;setCam(m,1.12,1970,820);m.site=1;m.siteState='normal';road(m,'site',1,'ok');road(m,'middle',1,'ok');gate(m,'G3',1,'normal',.75);
 const stop=bump((t-S(23).start)/.4),toCamera=eio((t-W(23,'之间'))/.35)*(1-eio((t-W(23,'怎么'))/.25)),lookSite=eio((t-W(23,'怎么'))/.35);
 bit(m,1990,740,{z:3000,squash:.28*stop,lean:-12*stop,headTurn:-toCamera+lookSite,eyes:t>=W(23,'到底')?'wide':'open',mouth:t>=W(23,'到底')?'o':'smile',headTilt:8*toCamera-9*lookSite,tailPhase:28*bump((t-W(23,'过去'))/.5)});return m};
})();
