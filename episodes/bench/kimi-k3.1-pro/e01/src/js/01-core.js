const A = (() => {
const TOTAL=TIMELINE.total,S=n=>TIMELINE.shots[n-1],BT=VoiceBeats(TIMELINE),W=(s,p,n=0)=>BT.at(s,p,n);
const K=S01Kit,C=K.C,$=id=>document.getElementById(id),stage=$('stage');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),c01=x=>clamp(x,0,1),lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-c01(x),3);
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x)),hash=K.hash,SAFE={x0:60,x1:890,y0:200,y1:1460};
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px'}
addEventListener('resize',fit);fit();
const SCX=540,SCY=1270,scenes={};
const subAt=t=>{for(const s of TIMELINE.shots)for(const c of(s.subs||[]))if(t>=c.t0&&t<c.t1)return c.text;return ''};
function idlePose(t,seed){const i=K.idle(t,seed);return{squash:.025*i.breath,blink:i.blink,eyes:'open',headTurn:i.look}}
function base(t){return{t,cam:{s:.5,x:700,y:1600},dark:0,net:0,crown:0,peek:null,home:0,homeState:'gray',homeDevices:[],homeRing:0,homeSign:0,homeWeb:0,
 roads:{},gates:{},villages:{},flags:{},site:0,siteState:'gray',bit:{vis:false},locals:[],train:[],gateSign:0,gateLabel:0,internet:0,internetScale:1,internetX:0,centerCard:0,officeLabel:0,qc:0,qGone:0,dim:0}}
function road(m,id,progress,state='normal'){m.roads[id]={progress,state}}
function gate(m,id,scale,state='normal',swing=0){m.gates[id]={scale,state,swing}}
function village(m,id,scale,state='normal'){m.villages[id]={scale,state}}
function setCam(m,s,x,y){m.cam={s,x,y};return m}
function bit(m,x,y,p={}){m.bit=Object.assign({vis:true,x,y},idlePose(m.t,1),p);return m.bit}
function walkPose(u,dir=1){return{dy:-28*Math.abs(Math.sin(u*Math.PI*6)),lean:9*dir,headTurn:dir,squash:-.08*Math.sin(u*Math.PI)}}
function posOn(a,b,u){return{x:lerp(a.x,b.x,eio(u)),y:lerp(a.y,b.y,eio(u))}}
function reveal(m,t,start,end=0){
 const k=eio((t-start)/.45);m.home=k;m.homeState='normal';m.homeSign=k;
 ['G1','G2','G3'].forEach((g,i)=>gate(m,g,k*(i?0:1),'normal'));
 ['H','SC','CO','VR','SITE'].forEach((v,i)=>village(m,v,k,'normal'));
 return m;
}
function labelIn(m,key,a,b,r=.18){m[key]=win(m.t,a,b,r)}
return{TOTAL,S,W,K,C,$,clamp,c01,lerp,eio,eo,bump,hash,SAFE,SCX,SCY,scenes,subAt,idlePose,base,road,gate,village,setCam,bit,walkPose,posOn,reveal,labelIn,win};
})();
