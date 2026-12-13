(() => {
const {S,W,setCam,road,gate,village,bit,posOn,walkPose,c01,eio,clamp}=A,D=A.world;
const TP=[D.H,D.G1,D.SC,D.G2,D.VR,D.G3,D.SITE];
function point(t){const s=S(22),a=W(22,'穿过'),b=W(22,'一'),c=W(22,'扇门'),e=s.end-.08;
 if(t<a)return posOn(TP[0],TP[1],c01((t-s.start-.08)/(a-s.start-.08)));
 if(t<b){const u=c01((t-a)/(b-a));return u<.5?posOn(TP[1],TP[2],u*2):posOn(TP[2],TP[3],(u-.5)*2)}
 if(t<c){const u=c01((t-b)/(c-b));return u<.5?posOn(TP[3],TP[4],u*2):posOn(TP[4],TP[5],(u-.5)*2)}
 return posOn(TP[5],{x:2070,y:680},c01((t-c)/(e-c)))}
A.scenes[22]=t=>{const m=A.scenes[15](S(15).end-.001);m.t=t;const p=point(t),q=point(t+.03),dir=Math.sign(q.x-p.x)||1;setCam(m,.78,clamp(p.x,330,1930),p.y);m.bit.vis=false;m.site=1;m.siteState='normal';
 road(m,'home',1,t>=W(22,'穿过')?'ok':'normal');road(m,'middle',1,t>=W(22,'一')?'ok':'normal');road(m,'site',1,t>=W(22,'扇门')?'ok':'normal');
 [['G1','穿过'],['G2','一'],['G3','扇门']].forEach(([g,w])=>gate(m,g,1,t>=W(22,w)?'ok':'focus',1));
 bit(m,p.x,p.y,Object.assign(walkPose(c01((t-S(22).start)/2),dir),{z:3000,eyes:'open'}));return m};
})();
