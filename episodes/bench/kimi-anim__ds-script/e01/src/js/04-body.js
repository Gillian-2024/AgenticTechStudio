/* Shots 6–15: local networks, bridges, router, first crossing, growth. */
Object.assign(SCENES,{
 6:{cam:{s:1.18,x:200,y:1100},camTo:{s:1.28,x:210,y:1100}},
 7:{cam:{s:.62,x:540,y:1100},camTo:{s:.66,x:540,y:1080}},
 8:{cam:{s:.64,x:540,y:1100},camTo:{s:.67,x:570,y:1080}},
 9:{cam:{s:1.28,x:200,y:1100},camTo:{s:1.36,x:210,y:1090}},
 10:{cam:{s:.62,x:540,y:1100},camTo:{s:.67,x:540,y:1080}},
 11:{cam:{s:1.14,x:540,y:960},camTo:{s:1.27,x:540,y:950}},
 12:{cam:{s:.76,x:500,y:940},camTo:{s:.82,x:610,y:930}},
 13:{cam:{s:1.02,x:1280,y:1060},camTo:{s:1.12,x:1320,y:1050}},
 14:{cam:{s:.43,x:850,y:1060},camTo:{s:.39,x:900,y:1080}},
 15:{cam:{s:.4,x:880,y:1080},camTo:{s:.38,x:900,y:1100}}
});
function travel(keys,t){let u=0;for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];if(t<=a[0])return{x:a[1],y:a[2],u:0,dir:Math.sign(b[1]-a[1])||1};
 if(t<=b[0]){u=(t-a[0])/(b[0]-a[0]);const k=eio(u);return{x:lerp(a[1],b[1],k),y:lerp(a[2],b[2],k),u,dir:Math.sign(b[1]-a[1])||1};}}
 const l=keys[keys.length-1];return{x:l[1],y:l[2],u:1,dir:1};}
function bodyBit(t,n){if(n===6)return{x:H.x-245,y:H.y+5,scale:.53,p:K.compose(idlePose(t,11),R.lookAt(c01((t-W(6,'看'))/.6),1))};
 if(n===9)return{x:H.x+225,y:H.y+5,scale:.48,p:K.compose(idlePose(t,12),{headTurn:-1,eyes:'happy'})};
 if(n===11)return{x:G1.x-210,y:G1.y+30,scale:.58,p:K.compose(idlePose(t,13),{headTurn:1,eyes:t>=W(11,'路由器')?'happy':'open'})};
 if(n===12){const a=S(12).start+.4,b=S(12).end-.12,u=c01((t-a)/(b-a)),d=3;
  const keys=[[a,H.x+95,H.y],[a+(b-a)/d,G1.x-95,G1.y+20],[a+2*(b-a)/d,G1.x+90,G1.y+10],[b,SC.x-165,SC.y-5]],p=travel(keys,t);
  return{x:p.x,y:p.y,scale:.62,p:K.compose(idlePose(t,14),runPose(u,p.dir))};}
 if(n===13){const a=W(13,'过门')-.22,b=S(13).end-.12,u=c01((t-a)/(b-a)),p=travel([[a,G2.x-170,G2.y+15],[b,G2.x+140,G2.y]],t);
  const look=R.lookAt(c01((t-W(13,'只能'))/.5),1);return{x:p.x,y:p.y,scale:.64,p:K.compose(idlePose(t,15),look,u>0?runPose(u,1):{squash:.3*eio((t-W(13,'只能'))/.25)})};}
 return null;}
