(function(){
'use strict';
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE), W=(s,p,n)=>BT.at(s,p,n||0);
const K=S01Kit, C=K.C, R=MouseRig;
const $=id=>document.getElementById(id);
const stage=$('stage');
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
addEventListener('resize',fit);fit();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),c01=x=>clamp(x,0,1),lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>{x=c01(x);return 1-Math.pow(1-x,3);};
const eback=x=>{x=c01(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
const BK=o=>{if(o&&o.blink)o.blink=Math.min(o.blink,.55);return o;};
const vis=(el,on)=>{el.hidden=!on;};

/* ---------------- layout (screen px at camera scale 1) ---------------- */
// lane A = TCP (turtles) on the grass edge, lane B = UDP (rabbits) on the floor edge
const GA=820, GB=1270;
const HOME_X=170, SITE_X=790, FROM=300, TO=640, PIT_X=420, GATE_X=560;
const MS=.58;                    // mouse scale
const HOME_IP='192.168.1.23', SITE_IP='203.0.113.8';

/* ---------------- key times (all from the timeline) ---------------- */
const T={
 s1:S(1).start, gap:W(1,'丢掉'), s2:S(2).start, s3:S(3).start, stamp3:W(3,'包'), pit:W(3,'随机'), fallA:W(3,'掉'), fallB:W(3,'掉',1),
 s4:S(4).start, s5:S(5).start, shrug:W(5,'掉'), s6:S(6).start, tstamp:W(6,'乌龟'), tuck:W(6,'交给'), gate6:W(6,'照着'), tag6:W(6,'门牌'), go6:W(6,'指路'),
 s7:S(7).start, tcp:W(7,'TCP'), s8:S(8).start, open8:W(8,'送到'), reply8:W(8,'回信'),
 s9:S(9).start, lost9:W(9,'了'), want5:W(9,'一个'), re6:W(9,'就'), re5:W(9,'补寄'), order9:W(9,'按顺'),
 s10:S(10).start, s11:S(11).start, udp:W(11,'UDP'), s12:S(12).start, rstamp:W(12,'不'), ruse:W(12,'回信'), rlost:W(12,'丢'),
 s13:S(13).start, s14:S(14).start, hs:W(14,'握手'), rt:W(14,'补发'), s15:S(15).start, s16:S(16).start, wait16:W(16,'补'), hg16:W(16,'等'),
 s17:S(17).start, s18:S(18).start, full:W(18,'完整'), gT:W(18,'乌龟'), live:W(18,'及时'), gR:W(18,'兔子'),
 s19:S(19).start, letter19:W(19,'信'), see19:W(19,'看')
};
const RUN=1.25;                  // home -> site at walking speed (same for both lanes)
const atPit=(t0)=>t0+RUN*(PIT_X-FROM)/(TO-FROM);
const sendFor=(tf)=>tf-RUN*(PIT_X-FROM)/(TO-FROM);   // dispatch so the mouse reaches the pit at tf

/* ---------------- DOM helpers ---------------- */
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;host.appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}
function hostAt(y,host){return div('host','top:'+y+'px',null,host);}

/* ---------------- background ---------------- */
const BLOBS=[[160,260,300,'#fbe0cf',7.3],[930,330,260,'#ffe1bd',8.9],[880,1600,280,'#ffe8c9',6.1],[180,1700,240,'#f6dcc0',9.7]];
const blobEls=BLOBS.map(b=>div('blob','left:'+(b[0]-b[2])+'px;top:'+(b[1]-b[2])+'px;width:'+2*b[2]+'px;height:'+2*b[2]+'px;background:radial-gradient(circle,'+b[3]+' 0%,'+b[3]+' 45%,rgba(248,236,214,0) 70%)',null,$('bg')));
const CLOUDS=[[120,170,180,11],[640,120,220,13],[380,330,150,9],[820,420,170,12]];
const cloudEls=CLOUDS.map(c=>div('cloud','left:'+c[0]+'px;top:'+c[1]+'px;width:'+c[2]+'px',null,$('bg')));
// floor props below lane B (kept under y 1330 so the subtitle band 1350-1440 stays clear; more below it)
const PROPS=[[140,1560,'#c3cfa9'],[420,1640,'#f5b3c3'],[700,1580,'#c7bfd6'],[950,1680,'#d6c79c'],[260,1800,'#d6b896'],[820,1830,'#c3cfa9']];
const G0={};
// two rows of mail-room props under the subtitle: envelope stacks, stamp blocks and parcels
const ENV=(x,y,n,col)=>{for(let k=0;k<n;k++)div('', 'position:absolute;left:'+(x-58+(k%2)*8)+'px;top:'+(y-k*22)+'px;width:116px;height:74px;border-radius:8px;background:'+col+';border:5px solid #3b2a5e;transform:rotate('+((k%2?3:-4))+'deg);background-image:linear-gradient(32deg,transparent 48%,#3b2a5e 48% 52%,transparent 52%),linear-gradient(-32deg,transparent 48%,#3b2a5e 48% 52%,transparent 52%);background-size:100% 60%;background-repeat:no-repeat',null,stage);};
const STAMP=(x,y,col,txt)=>div('', 'position:absolute;left:'+(x-50)+'px;top:'+(y-60)+'px;width:100px;height:60px;border-radius:10px;background:'+col+';border:5px solid #3b2a5e;color:#3b2a5e;font:900 30px/50px sans-serif;text-align:center',txt,stage);
const BOX=(x,y)=>div('', 'position:absolute;left:'+(x-75)+'px;top:'+(y-110)+'px;width:150px;height:110px;border-radius:10px;background:#d9a86c;border:5px solid #3b2a5e;background-image:linear-gradient(90deg,transparent 44%,#f3e3a8 44% 56%,transparent 56%)',null,stage);
G0.props=()=>{ENV(150,1610,3,'#fff6e4');STAMP(390,1620,'#c3cfa9','');BOX(640,1640);ENV(900,1620,2,'#f9e3ea');
 STAMP(170,1830,'#f5b3c3','');ENV(430,1840,4,'#fff6e4');STAMP(700,1830,'#c7bfd6','');BOX(930,1860);};
G0.props();
const pebbles=div('', 'position:absolute;left:0;top:'+(GB+120)+'px;width:1080px;height:110px;background:radial-gradient(ellipse 20px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/160px 70px',null,stage);
stage.insertBefore(pebbles,$('lane1'));
const grass=div('', 'position:absolute;left:0;top:'+(GA+60)+'px;width:1080px;height:380px;background:radial-gradient(ellipse 16px 5px at 50% 50%,#cfdcaf 98%,transparent 100%) 0 0/140px 60px',null,stage);
stage.insertBefore(grass,$('lane1'));

const G={T,S,W,K,C,R,$,TOTAL,clamp,c01,lerp,eio,eo,eback,bump,win,BK,vis,div,mount,hostAt,GA,GB,HOME_X,SITE_X,FROM,TO,PIT_X,GATE_X,MS,HOME_IP,SITE_IP,RUN,atPit,sendFor,blobEls,BLOBS,cloudEls,CLOUDS};
window.__E07=G;
})();
