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
const GY=1270;
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;host.appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}

/* ---- pages: one per knowledge point, card wording from recap.md ---- */
const PAGES=[
 {shot:5, clip:'e01',tag:'E1',key:'互联网',h:'互联网 = 网络的网络',p:'好多小网 用门（路由器）连起来',g:['互联网','<span>网络的网络</span><span>门就是路由器</span>']},
 {shot:6, clip:'e02',tag:'E2',key:'切成',h:'数据包',p:'大东西切成小包 各走各的 到了按编号拼回',g:['数据包','<span>切成小包</span><span>按编号拼回</span>']},
 {shot:7, clip:'e03',tag:'E3',key:'IP',h:'IP 地址 = 门牌号',p:'联网设备的门牌号',g:['IP 地址','<span>联网设备的</span><span>门牌号</span>']},
 {shot:8, clip:'e04',tag:'E4',key:'路由',h:'路由',p:'每扇门只管下一站 查路标牌指路',g:['路由','<span>每扇门只管</span><span>下一站</span>']},
 {shot:11,clip:'e05',tag:'E5',key:'DNS',h:'DNS：网址 → IP',p:'把网址换成门牌',g:['DNS','<span>把网址</span><span>换成门牌</span>']},
 {shot:12,clip:'e06',tag:'E6',key:'三次',h:'三次握手',p:'送信前先来回喊三声',q:['在吗？','在 你在吗？','在！'],g:['三次握手','<span>送信前</span><span>先喊三声</span>']},
 {shot:13,clip:'e07',tag:'E7',key:'乌龟',two:[['TCP 稳','丢了会补'],['UDP 快','丢了自己不补']],g:['TCP·UDP','<span>稳 丢了会补</span><span>快 自己不补</span>']},
 {shot:16,clip:'e08',tag:'E8',key:'HTTPS',h:'HTTPS',p:'给信里的字上锁 路上看不到 改不了',g:['HTTPS','<span>信里的字</span><span>上锁</span>']},
 {shot:17,clip:'sp', tag:'番外',key:'分层',h:'分层：一层管一件事',p:'门牌在外 · 乌龟章在中 · 锁在里',g:['分层','<span>一层管</span><span>一件事</span>']},
];
PAGES.forEach(pg=>{pg.t0=S(pg.shot).start;pg.t1=S(pg.shot).end;pg.kt=Math.min(W(pg.shot,pg.key),pg.t0+.45);});
const T={s2:S(2).start,s3:S(3).start,s4:S(4).start,s9:S(9).start,s10:S(10).start,s11:S(11).start,s14:S(14).start,s15:S(15).start,s16:S(16).start,
 s18:S(18).start,s19:S(19).start,s20:S(20).start,s5:S(5).start,s21:S(21).start,end:TOTAL,
 done:W(1,'送完'),ji:W(2,'记得'),fan:W(4,'翻'),kao1:W(9,'考考'),ren:W(9,'认不认'),kao2:W(14,'再考'),suo:W(14,'锁的'),
 enter:W(18,'回车'),jie:W(20,'截图'),xia:W(21,'下一季'),shen:W(21,'身份')};
const QUIZ=[{a:S(9).start,v:S(9).vo_end,b:S(10).end,label:'考考你'},{a:S(14).start,v:S(14).vo_end,b:S(15).end,label:'再考你'}];
const CL=n=>CLIPS[n];
const src=(n,i)=>CL(n).dir+'f'+String(clamp(i,0,CL(n).n-1)).padStart(4,'0')+'.jpg';
