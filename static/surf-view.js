'use strict';
(function(D){
const {Hz,unit,steer,tick,gear,pilots,distance,speed:pace,sector,ended}=D.Surf;
const tau=Math.PI*2,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),{fa,icon}=D;
const skies=['خلیج آفتاب','کمربند شهاب'];
const button=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+body+'</button>';
const shieldIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="#87f6ff" stroke="#226198" stroke-width="1.4"><path d="M12 1Q17 5 22 5Q22 19 12 23Q2 19 2 5Q8 5 12 1Z"/><path d="m7 11 4 4 6-7" fill="none" stroke-width="2.6"/></svg>';
const helm='<svg width="27" height="27" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="14" cy="14" r="11"/><circle cx="14" cy="14" r="3" fill="currentColor"/><path d="M3 13Q14 8 25 13M14 17V25"/></svg>';
const routes={'2':['خلیج آفتاب','تنگهٔ مرجانی','آب‌های آتشین','دریای شفق'],'5':['کمربند شهاب','دروازهٔ یخی','سحابی سرخ','مدار طلایی']};
const sky=g=>skies[g==='5'?1:0];
D.surfTicket=(g,h,hat,name,record,left)=>button('surf',D.avatar(h,'ticket-face',hat)+'<span><small>'+(left===1?'آخرین فرصت':'۲ فرصت')+' · '+sky(g)+'</small><b>موج‌سواری با '+name+'</b></span><i>'+icon('play',22)+'</i>','surf-ticket','aria-label="موج‌سواری با '+name+(record?'، رکورد '+fa(record.score):'')+'"');
D.surfScreen=(s,name,hat,face,back,sound)=>'<main class="surf-shell '+(s.grade==='5'?'orbit':'bay')+'" aria-label="موج‌سواری ستاره‌ها">'+
 '<div class="surf-deck"><canvas aria-label="مسیر سه‌ردیفه، ستاره‌ها را بگیر و از مانع‌های قرمز دور شو"></canvas>'+
 '<div class="surf-rider">'+face+'<div class="surf-board"></div><div class="surf-bubble"></div></div>'+
 '<div class="surf-points" aria-hidden="true"></div>'+
 '<div class="surf-menu">'+back+'<b>'+sky(s.grade)+'</b><div>'+sound+button('surfPause','<svg viewBox="0 0 24 24" height="22" width="22" fill="currentColor"><rect x="5" y="3" width="5" height="18" rx="2"/><rect x="14" y="3" width="5" height="18" rx="2"/></svg>','surf-pause','aria-label="مکث" hidden')+'</div></div>'+
 '<div class="surf-hud"><span>'+icon('star',21)+'<b data-stat="stars">۰</b></span><strong data-stat="score">۰ امتیاز</strong><span>'+shieldIcon+'<b data-stat="shield">'+fa(s.shield)+'</b></span></div>'+
 '<div class="surf-progress"><i></i><em></em><em></em><em></em></div><div class="surf-telemetry" dir="ltr" hidden><span class="race-speed"></span><span class="race-zone" dir="rtl"></span></div><div class="surf-chain"></div><div class="race-signal" hidden></div>'+
 '<div class="surf-drive" dir="ltr" hidden>'+button('surfLeft','چپ','surf-pad','aria-label="حرکت به چپ"')+'<span>'+helm+'</span>'+button('surfRight','راست','surf-pad','aria-label="حرکت به راست"')+'</div>'+
 '<section class="surf-panel" aria-live="polite"></section></div></main>';
function linear(c,y,end,colors){
 const g=c.createLinearGradient(0,y,0,end);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function ellipse(c,x,y,rx,ry,col,angle=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),angle,0,tau);c.fill();
}
function poly(c,fill,...coords){
 c.fillStyle=fill;c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
 c.closePath();c.fill();
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ellipse(c,x,y,r,r,g);
}
function star(c,x,y,r,col,rotate=0,inner=.54){
 c.beginPath();
 for(let i=0;i<10;i++){
  const t=-Math.PI*.5+i*Math.PI/5+rotate,a=i%2?r*inner:r;
  c.lineTo(x+a*Math.cos(t),y+a*Math.sin(t));
 }c.closePath();c.fillStyle=col;c.fill();
}
function planet(c,x,y,r,base,rings){
 c.save();c.translate(x,y);c.rotate(-.27);
 if(rings)ellipse(c,0,0,r*1.72,.29*r,'#ffb9cf');
 const g=linear(c,-r,r,base);
 ellipse(c,0,0,r,r,g);
 c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
 for(let i=0;i<5;i++){
  const h=r*(i*.36-.8);
  c.beginPath();c.moveTo(-r,h);c.bezierCurveTo(-.25*r,h-.2*r,.2*r,h+.2*r,r,h-r*.03);
  c.strokeStyle=i%2?'#ffffff30':'#4e20632e';c.lineWidth=(i===1?.2:.09)*r;c.stroke();
 }
 c.restore();
 if(rings){
  c.beginPath();c.ellipse(0,0,r*1.58,.27*r,0,0,Math.PI);c.strokeStyle='#ffde95';c.lineWidth=.12*r;c.stroke();
  c.beginPath();c.ellipse(0,0,r*1.85,.38*r,0,0,tau);c.strokeStyle='#fffbdaaa';c.lineWidth=.023*r;c.stroke();
 }
 c.restore();
}
function island(c,x,y,r,flip){
 c.save();c.translate(x,y);c.scale(flip?-r:r,r);
 ellipse(c,0,.08,1.12,.15,'#8ffffe');
 ellipse(c,0,.04,1,.13,'#fff6a4');ellipse(c,0,-.015,.9,.13,'#ffc361');
 ellipse(c,-.08,-.12,.64,.27,'#059d83');ellipse(c,-.29,-.21,.38,.23,'#62d966');
 ellipse(c,.27,-.11,.36,.19,'#9ceb51');
 for(const [a,b,size] of [[-.35,-.3,1],[.3,-.17,.73]]){
  c.save();c.translate(a,b);c.scale(size,size);
  poly(c,'#a15951',-.09,.09,.04,-.48,.3,-1.03,.22,-.5,.1,.09);
  poly(c,'#ffb671',.02,.08,.23,-.81,.16,-.45,.12,.08);
  c.translate(.25,-.94);
  for(const angle of [-.25,.25,.79,2.13,2.87,3.55]){
   c.save();c.rotate(angle);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.36,-.43,.79,.07);c.quadraticCurveTo(.44,-.07,0,.14);c.closePath();c.fillStyle=angle<2?'#027f6b':'#0aad75';c.fill();
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.36,-.43,.79,.07);c.quadraticCurveTo(.4,-.23,0,0);c.fillStyle='#87ee5c';c.fill();c.restore();
  }
  ellipse(c,0,.04,.09,.09,'#c66441');ellipse(c,.16,.03,.075,.075,'#e9904a');c.restore();
 }
 c.restore();
}
// Static colour layers are cached. Only the projected track and nearby objects are animated.
const skiesSea=[
 ['#0968d9','#3fc4ff','#a5edfd','#fff5ba'],['#1263ae','#13abd6','#5bffe2','#fffabe'],
 ['#492f96','#d6468c','#ff9158','#ffeaa4'],['#191452','#3441a1','#11abbb','#96fff1']
],skiesOrbit=[
 ['#100f3f','#302878','#8951c9','#f692b9'],['#041448','#07498a','#13a5c1','#b9efff'],
 ['#250d4b','#731a66','#cb3765','#ffbd5b'],['#180e4e','#4e2097','#d15be0','#ffdc78']
],roads=[
 [['#d4fffc','#62e7ea','#25bcd4','#087bb8'],['#a7fff5','#39dbbd','#148dbc','#0b49a7'],['#ffe69c','#ff9275','#ba457b','#582c87'],['#89fff9','#1ac7d3','#264bad','#222168']],
 [['#e2cbff','#8d65ee','#4433a5','#312575'],['#bdeeff','#329ae5','#1167c0','#161866'],['#ffb1b8','#d84191','#81266f','#351760'],['#ffdf95','#b36ce9','#5531af','#212267']]
];
function balloon(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);
 c.strokeStyle='#7b4951';c.lineWidth=.055;
 for(const i of [-1,1]){c.beginPath();c.moveTo(i*.33,.56);c.lineTo(i*.17,1.31);c.stroke()}
 poly(c,'#773c59',-.27,1.21,.27,1.21,.2,1.52,-.2,1.52);
 c.fillStyle='#ffcb48';c.fillRect(-.29,1.16,.58,.13);
 for(const [w,col] of [[.91,'#fb4568'],[.7,'#fff2ba'],[.41,'#fe6c43']]){
  c.beginPath();c.moveTo(0,-1.23);c.bezierCurveTo(w*1.35,-1.23,w*1.26,.32,w*.34,.9);
  c.lineTo(-w*.34,.9);c.bezierCurveTo(-w*1.26,.32,-w*1.35,-1.23,0,-1.23);c.fillStyle=col;c.fill();
 }
 ellipse(c,-.46,-.71,.11,.21,'#fffdfa9e',.52);c.restore();
}
function arch(c,x,y,r,zone){
 if(r<6)return;
 c.save();c.translate(x,y);c.scale(r,r*.87);c.lineCap='round';
 for(const [t,col] of [[.155,'#251760'],[.123,'#8e5bea'],[.063,['#a5fff2','#e1ff73','#ffebac','#ffafee'][zone]],[.018,'#ffffff']]){
  c.beginPath();c.arc(0,0,1.12,-Math.PI,0);c.lineWidth=t;c.strokeStyle=col;c.stroke();
 }
 for(const i of [-1,1]){
  poly(c,'#6340a9',i*.99,.03,i*1.24,.03,i*1.17,-.41,i*1.07,-.41);
  for(let j=0;j<3;j++)poly(c,'#61fff1',i*1.04,-.05-j*.11,i*1.18,-.05-j*.11,i*1.17,-.1-j*.11,i*1.05,-.1-j*.11);
 }
 ellipse(c,0,-1.13,.205,.205,'#3b1d81');star(c,0,-1.13,.16,'#ffe250');
 c.restore();
}
function hazard(c,x,y,r,phase,zone){
 c.save();c.translate(x,y);c.scale(r/32,r/32);
 const ruby=zone===2;
 // Crystalline reefs and light fences mark blocked lanes, never the gap.
 const top=ruby?'#ff8b44':'#ff396e';
 poly(c,'#8d123f',-36,22,-30,29,30,29,36,22,32,-14,-32,-14);
 if(ruby){
  for(const [a,b,k] of [[-21,4,.72],[19,4,.84],[0,2,1]]){
   c.save();c.translate(a,b);c.scale(k,k);
   poly(c,'#b00f54',-16,9,0,-38,17,7,5,21,-8,21);
   poly(c,top,-16,9,0,-38,3,7,-8,21);poly(c,'#ffec92',0,-38,3,7,-6,-10);
   poly(c,'#fe2d49',0,-38,17,7,4,0);c.restore();
  }
 }else{
  c.fillStyle='#be1649';c.fillRect(-35,-12,70,30);
  for(let i=-1;i<=1;i++)poly(c,'#ffe9b7',i*19-10,13,i*19,13,i*19+11,-9,i*19+1,-9);
  for(let i of [-30,30]){
   c.fillStyle='#750b48';c.fillRect(i-6,-30,12,56);c.fillStyle=top;c.fillRect(i-5,-28,8,47);
   ellipse(c,i,-28,7,7,'#ffe5a4');ellipse(c,i,-29,5,5,'#ff3056');
  }
  c.strokeStyle='#ffbda0';c.lineWidth=3.5;c.beginPath();c.moveTo(-26,-23);
  for(let i=1;i<=8;i++)c.lineTo(-26+i*6.5,-23+Math.sin(phase*3+i*8)*3.8);c.stroke();
 }
 c.fillStyle='#ff5579';c.fillRect(-34,20,68,4);
 c.restore();
}
function landscape(c,w,h,hz,night,zone){
 const R=D.Rng((night?4492:3772)+zone*123),u=Math.min(w,h),rand=()=>R.r(0,10000)/10000;
 c.fillStyle=linear(c,0,hz,(night?skiesOrbit:skiesSea)[zone]);
 c.fillRect(0,0,w,hz+2);
 if(zone===3){
  for(let j=0;j<96;j++){
   const x=j*w/96,h0=hz*(.42+.1*Math.sin(j*.14)+.13*Math.sin(j*.063));
   c.fillStyle=linear(c,h0-hz*.35,h0+hz*.17,['#6ddcff00',night?'#ffd18a88':'#13ffbbaa','#ffe3e900']);
   c.fillRect(x,h0-hz*.35,w/96+.5,hz*.52);
  }
 }
 if(night){
  glow(c,w*.27,hz*.57,u*.46,'#6aabff66');
  glow(c,w*.84,hz*.8,u*.45,'#f660ac77');
  for(let i=0;i<135;i++){
   const x=w*rand(),y=hz*rand(),r=.4+rand()*1.35;
   if(i%11===0)star(c,x,y,r*3.3,'#fff9e0',.18,.24);
   else ellipse(c,x,y,r,r,i%3===0?'#99ffff99':'#fffdfdcc');
  }
  const a=Math.min(u*.131,hz*.24);
  planet(c,w*(zone%2?.19:.82),hz*.63,a*(1+zone*.06),[['#ffe46a','#ff9767','#cb4f96','#6e43b2'],['#fff','#72fff3','#278ce2','#342489'],['#ffed97','#fd6f56','#d51b61','#572688'],['#fffad1','#ffd358','#db678f','#6428bf']][zone],true);
  planet(c,w*(zone%2?.8:.16),hz*.77,a*.54,['#a4fff9','#328dff','#3b3db7'],false);
 }else{
  const a=Math.min(u*.138,hz*.26);
  glow(c,w*.73,hz*.64,a*2.35,zone===3?'#aaffff66':'#fffcbfe0');
  ellipse(c,w*.73,hz*.64,a,a,linear(c,hz*.64-a,hz*.64+a,zone===3?['#ecffff','#74f5ff']:['#fffef1','#ffde71']));
  for(const [nx,ny,k] of [[.13,.53,1.2],[.86,.75,1.4],[.59,.77,.62],[.41,.4,.59],[.28,.8,.67]]){
   const b=Math.min(.089*u,hz*.17)*k;
   for(const [x,y,r] of [[-.75,0,.55],[0,-.28,.89],[.72,-.09,.49],[1.12,.08,.35],[0,.21,1.18]]){
    ellipse(c,nx*w+x*b,ny*hz+y*b,b*r,b*r*(x===0&&y>0?.22:.75),zone===3?'#d9b8ff40':zone===2?'#ffe9bfa8':'#fffef7db');
   }
  }
  c.strokeStyle='#24689e';c.lineWidth=2;c.lineCap='round';
  for(let j=0;j<3;j++){
   const x=w*.33+j*16,y=hz*.63-12*(j%2);
   c.beginPath();c.moveTo(x-7,y-3);c.quadraticCurveTo(x,y-2,x,y+3);c.quadraticCurveTo(x+2,y-2,x+7,y-4);c.stroke();
  }
 }
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<17;i++){
   const x=i*w/16,y=hz*(.96-rand()*(layer?.12:.23)),dx=w*.135;
   const body=night?(layer?'#613d98':'#b275c6'):(layer?'#44bcb2':'#82d8d1');
   poly(c,body,x-dx,hz+1,x,y,x+dx,hz+1);
   poly(c,night?'#ffc9df38':'#dcffe953',x-dx,hz+1,x,y,x-dx*.25,hz+1);
  }
 }
 c.fillStyle=linear(c,hz,h,night?[skiesOrbit[zone][2],'#242261','#100d39','#0a1133']:[skiesSea[zone][2],['#1ac9d3','#00afa7','#db6272','#009ea6'][zone],'#0765ac','#142a71']);
 c.fillRect(0,hz,w,h-hz);
 for(let i=0;i<115;i++){
  const x=rand()*w,y=rand(),r=1+y*2;
  ellipse(c,x,hz+(h-hz)*y,night?r:rand()*(3+y*29),night?r:.8+y*.85,night?'#89b2ff69':'#b6fff989');
 }
 if(!night){island(c,.085*w,hz+h*.103,u*.128,false);island(c,.948*w,hz+h*.066,u*.091,true)}
}
function drawLoot(c,x,y,r,type,pulse,phase){
 if(r<.5)return;
 c.save();c.translate(x,y);c.scale(r/32,r/32);c.lineJoin='round';
 if(type==='rock'){
  for(let i=0;i<7;i++){
   c.rotate(tau/7);poly(c,'#ffbc9b',-10,-21,1,-37,10,-22);
   poly(c,'#c73862',0,-35,10,-22,0,-20);
  }
  ellipse(c,0,0,27,26,'#932658');
  ellipse(c,-1,-3,25,24,linear(c,-29,19,['#ffaf89','#ff5159','#cb185a']));
  ellipse(c,-8,-17,9,3,'#ffe7c2aa',-.2);
  for(const a of [-1,1]){
   ellipse(c,a*10,-2,4,6,'#52143f',a*.4);
   poly(c,'#52143f',a*3,-5,a*17,-14,a*17,-9,a*3,-2);
  }
  ellipse(c,0,10,6,3,'#7d234d');
 }else{
  const rare=type==='rare',t=.1*Math.sin(phase);
  if(pulse){c.strokeStyle='#a6ffff';c.lineWidth=3;c.beginPath();c.arc(0,0,42+Math.sin(phase)*4,0,tau);c.stroke()}
  star(c,0,4,32,rare?'#7212cb':'#cb6d17',t,.6);c.strokeStyle=rare?'#a232bc':'#ce731b';c.lineWidth=4;c.stroke();
  star(c,0,-1,32,rare?'#ffa1ef':'#fff188',t,.6);c.strokeStyle='#fff9ce';c.lineWidth=2.2;c.stroke();
  star(c,0,0,26,linear(c,-22,21,rare?['#ffe2ff','#ff67c2','#de25e8']:['#fffda8','#ffd52b','#ffa316']),t,.6);
  ellipse(c,-6,0,2.2,3.9,'#753840');ellipse(c,6,0,2.2,3.9,'#753840');
  c.beginPath();c.arc(0,4,3.4,.15,Math.PI-.15);c.strokeStyle='#993f34';c.lineWidth=1.7;c.stroke();
  ellipse(c,-3,-14,2,6,'#ffffffaa',.39);
 }
 c.restore();
}
function renderer(stage,s,motion){
 const canvas=stage.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
 const back=document.createElement('canvas'),b=back.getContext('2d',{alpha:false});
 const rider=stage.querySelector('.surf-rider'),pop=stage.querySelector('.surf-points'),night=s.grade==='5';
 let w=0,h=0,hz=0,dpr=1,u=0,dirty=true,zone=-1;
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{dirty=true}):null;
 if(observer)observer.observe(stage);
 function resizeCanvas(){
  w=stage.clientWidth||350;h=stage.clientHeight||570;u=Math.min(w,h);
  hz=h*clamp(.24+70/h,.29,.39);
  dpr=Math.min(window.devicePixelRatio||1,1.8,1536/Math.max(w,h));
  canvas.width=back.width=Math.round(w*dpr);canvas.height=back.height=Math.round(h*dpr);
  c.setTransform(dpr,0,0,dpr,0,0);b.setTransform(dpr,0,0,dpr,0,0);
  dirty=false;zone=-1;
 }
 let lastKind=null;
 function paint(mode,clock){
  if(dirty)resizeCanvas();
  const ready=['ready','finish','waiting'].includes(mode),view=ready?165:s.step;
  if(zone!==sector(s)){
   zone=sector(s);
   landscape(b,w,h,hz,night,zone);
  }
  const pos=distance(s,view),zoom=pace(s,view);
  const speed=motion?clock:0,run=s.step/Hz;
  const near=ready?h*.522:h*.79,space=Math.min(w*.298,h*.40);
  const amplitude=motion?Math.min(u*.135,space*.39):0;
  const bend=amplitude*(.84*Math.sin(pos*.009+.65)+.16*Math.sin(pos*.024));
  const laneCenter=f=>w*.5+bend*Math.pow(1-f,2)*(1+f*.79);
  const half=f=>space*1.50*(.062+.938*f);
  const depth=f=>hz+f*(near-hz);
  const horizon=laneCenter(0);
  c.drawImage(back,0,0,w,h);
  if(!night&&zone!==3){
   balloon(c,w*(.16+.038*Math.cos(speed*.34)),hz*(.66+.03*Math.sin(speed*.83)),Math.min(u*.05,hz*.079));
  }
  if(motion&&zoom>1.3&&!ready){
   for(let i=0;i<22;i++){
    const f=(pos/108+i*.618)%1,a=i%2?1:-1;
    const px=w*.5+a*(.23+.055*(i%4))*w,py=hz+(h-hz)*(.11+i%6*.16);
    const x=horizon+(px-horizon)*f*1.4,y=hz+(py-hz)*f*1.4;
    poly(c,'#ffeeb855',x,y,x+a*(zoom-1)*11,y+(py-hz)*.05*zoom,x,y+1.25);
   }
  }
  if(night){
   for(let j=0;j<4;j++){
    const t=(speed*.16+j*.317)%1,x=w*(1.15-t*1.42),y=hz*(.15+j*.133+t*.39);
    poly(c,'#f9ffffac',x-3,y,x+u*.16,y-hz*.043,x+3,y+1.6);ellipse(c,x,y,2,2,'white');
   }
  }
  glow(c,horizon,hz,u*.15,night?'#ffd3fbab':'#fffbe8d9');
  const endF=(h-hz)/(near-hz)+.015;
  // Project a continuously curving three-lane course, retaining a uniform steering target at the board.
  const at=f=>[laneCenter(Math.min(1,f)),depth(f),half(f)];
  const strip=(p,q,from,to,col)=>{
   poly(c,col,p[0]+p[2]*from,p[1]-.35,p[0]+p[2]*to,p[1]-.35,q[0]+q[2]*to,q[1]+.35,q[0]+q[2]*from,q[1]+.35);
  };
  const path=linear(c,hz,h,roads[night?1:0][zone]);
  let prev=at(0);
  for(let i=1;i<=38;i++){
   const f=i*endF/38,next=at(f);
   strip(prev,next,-1.065,1.065,night?'#3c216e':'#167eb6');
   strip(prev,next,-1,1,path);
   strip(prev,next,-.323,.323,'#f8faff13');
   for(const a of [-1,1]){
    strip(prev,next,a*.97,a,night?'#fff5ff':'#eaffff');
    strip(prev,next,a*1.00,a*1.05,night?'#ef69ed':'#00e9da');
    strip(prev,next,a*.327,a*.34,night?'#74c5ff99':'#eaffffa5');
   }
   prev=next;
  }
  const span=s.grade==='5'?178:222;
  function projection(dt){const k=dt/span;return (1-k)/(1+1.45*k)}
  const travel=motion?pos:0;
  if(!ready){
   const row=s.rows[s.next];
   if(row&&row.danger.length&&row.dist-pos<72){
    const threat=row.danger.some(l=>Math.abs(s.x/unit-l)<.51);
    // Faint red ground markers leave enough time to read double obstacles.
    for(const lane of row.danger){
     const top=projection(row.dist-pos);
     for(let i=0;i<5;i++){
      const part=(1-top)/5;
      strip(at(top+part*i),at(top+part*(i+1)),lane/1.5-.274,lane/1.5+.274,threat?'#f71b5152':'#ec13692d');
     }
    }
   }
  }
  for(let n=12;n>=-3;n--){
   const dt=n*18-(travel%36);
   if(dt>=span||dt< -42)continue;
   const f=projection(dt);
   if(f>endF)continue;
   const p=at(f),q=at(projection(dt-1.6));
   strip(p,q,-.98,.98,night?'#dcaaff39':'#e6ffff44');
   if(n%2!==0)continue;
   for(const a of [-1,1]){
    const x=p[0]+a*p[2]*1.085,y=p[1],r=.084*p[2];
    if(x<-2*r||x>w+2*r)continue;
    ellipse(c,x,y,r*.92,r*.29,night?'#3f246d':'#258dbe');
    if(night){
     poly(c,'#41fbff',x,y-r*2.7,x+r*.58,y-r,x,y,x-r*.58,y-r);
     poly(c,'#537ce5',x,y-r*2.6,x+r*.58,y-r,x,y);
    }else{
     ellipse(c,x,y-r*.56,r*.67,r*.66,'#ff7450');
     ellipse(c,x,y-r*.32,r*.77,r*.29,'#fff3d4');
     ellipse(c,x-r*.19,y-r*.94,r*.19,r*.12,'#ffe19d');
    }
   }
  }
  // Score contacts use the same time and lane coordinates as what the player sees.
  const drawAt=(t,l,kind,pulse=false,reef=false)=>{
   const f=projection(t-pos);
   if(f<0||f>1.3)return;
   const [cx,y,breadth]=at(f),r=breadth*(kind==='rock'?.157:.149),x=cx+l*breadth/1.5;
   const bob=motion?Math.cos(speed*4.2+l*2+t)*r*.12:0;
   ellipse(c,x,y,r*.95,r*.24,night?'#1f164b59':'#0069a854');
   if(reef)hazard(c,x,y-r*.98,r,speed*3,reef);
   else drawLoot(c,x,y-r*1.16+bob,r,kind,pulse,speed*3+t);
  };
  if(ready){
   drawAt(182,-1,'star');drawAt(192,1,'star');drawAt(250,0,'rare');drawAt(286,-1,'star');drawAt(311,1,'star');
  }else{
   for(let i=1;i<=3;i++){
    const gap=distance(s,s.end*i/4)-pos;
    if(gap>0&&gap<span){const [x,y,r]=at(projection(gap));arch(c,x,y,r,i)}
   }
   if(distance(s,s.end)-pos<=span+18){
    const f=projection(Math.max(0,distance(s,s.end)-pos)),[x,y,r]=at(f);
    c.fillStyle='#ff98ab';c.fillRect(x-r,y-r*.89,r*.038,r*.89);c.fillRect(x+r*.96,y-r*.89,r*.038,r*.89);
    for(let i=0;i<18;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#242046':'white';c.fillRect(x-r+i*r/9,y-r*.94+j*r*.09,r/9+.45,r*.09+.4)}
   }
   for(let i=s.next+5;i>=s.next;i--){
    const row=s.rows[i];if(!row||row.dist-pos>span)continue;
    for(const lane of row.danger)drawAt(row.dist,lane,'rock',false,row.gate?row.zone:false);
    drawAt(row.dist,row.lane,row.bonus?'rare':'star',row.pulse);
   }
  }
  const size=ready?Math.min(149,u*.31,h*.184):Math.min(134,space*.82,h*.158);
  const x=w*.5+(ready?0:s.x/unit*space),lift=motion?Math.sin(speed*4)*size*.024:0;
  const age=s.fx?(s.step-s.fx.at)/Hz:2;
  const bob=lift+(motion&&s.fx?.kind==='hit'&&age<.38?Math.sin(age*50)*6*(1-age/.38):0);
  const angle=motion&&!ready?clamp(s.to-s.x/unit,-1,1)*14+Math.sin(run*1.4)*1.6+(s.crashed?17:0):0;
  if(!ready){
   const boost=s.chain>=s.comboAt;
   if(motion){
    for(let i=0;i<15;i++){
     const a=i%2?1:-1,q=(pos*.022+i*.618)%1;
     const px=x+a*size*(.32+.51*q)-size*(s.to-s.x/unit)*q*.4;
     const py=near+size*(.01+.98*q*q);
     ellipse(c,px,py,(1-q)*size*.04,(1-q)*size*.07,boost?'#ffeb77':'#e0fffc',a*.7);
    }
   }
   for(const a of [-1,1]){
    const x0=x+a*size*.34;
    poly(c,boost?'#ffeb66c0':'#b4fffc88',x0-size*.08,near,x0+size*.08,near,x0+size*(a*.25-.14),h+13,x0+size*(a*.25-.33),h+13);
   }
  }
  ellipse(c,x,near+6,size*.51,size*.103,night?'#1d155f5c':'#096f9980');
  if(motion&&s.fx&&s.fx.kind!=='miss'&&age<.57&&!ready){
   const pct=age/.57;
   for(let j=0;j<11;j++){
    const a=j*tau/11,d=size*(.35+pct*(j%3*.25+.47));
    star(c,x+Math.cos(a)*d,near-size*.5+Math.sin(a)*d+size*pct*pct*.4,(1-pct)*size*.075,s.fx.kind==='hit'?'#ff557d':j%2?'#ffea66':'#ffffff',pct*3);
   }
  }
  if(s.fx!==lastKind){
   lastKind=s.fx;
   pop.textContent=!s.fx||s.fx.kind==='miss'?'':s.fx.kind==='block'?'سپر!':s.fx.kind==='hit'?'برخورد!':fa('+'+s.fx.value);
  }
  pop.style.opacity=!ready&&age<.77?String(clamp((.77-age)*4)):'0';
  pop.style.transform='translate3d('+x+'px,'+(near-size*1.15-(motion?age*29:0))+'px,0) translate(-50%,-100%)';
  rider.style.width=size+'px';
  rider.style.transform='translate3d('+x+'px,'+(near+bob)+'px,0) translate(-50%,-100%) rotate('+angle+'deg)';
  rider.classList.toggle('protected',s.shield>0);
  rider.classList.toggle('magnet',s.hat===9||!!s.rows[s.next]?.pulse);
 }
 return {paint,resize(){dirty=true},dispose(){observer?.disconnect()}};
}
D.mountSurf=({host,state:s,name,old,left,motion,tune,onDone,onBack,onShop,onReplay,onStart,onNext})=>{
 const deck=host.querySelector('.surf-deck'),scene=renderer(deck,s,motion);
 const find=key=>deck.querySelector(key);
 const menu=find('.surf-panel'),controls=find('.surf-drive'),pauseButton=find('.surf-pause');
 const stars=find('[data-stat="stars"]'),score=find('[data-stat="score"]'),shield=find('[data-stat="shield"]');
 const progress=find('.surf-progress i'),chain=find('.surf-chain'),signal=find('.race-signal');
 const telemetry=find('.surf-telemetry'),meter=find('.race-speed'),region=find('.race-zone'),title=find('.surf-menu>b');
 let phase='ready',raf=0,stamp=0,elapsed=0,disposed=false,pointer=null,clock=0,record=false;
 let count=0,time=0,zone=0,beat=0,notifyUntil=0,turn=0,lastSpeed=-1;
 const handlers=[];
 const bind=(el,type,fn,opts)=>{el.addEventListener(type,fn,opts);handlers.push(()=>el.removeEventListener(type,fn,opts))};
 const steerBy=dx=>{
  if(phase!=='ride')return;
  const target=clamp(s.to+dx,-1,1);
  if(steer(s,target)){tune('select');turn=0}
  else if(target!==s.to)turn=dx;
 };
 const wear=s.hat?'<p class="surf-equipped">'+D.outfits[s.hat][1]+' · '+gear[s.hat].label+'</p>':'';
 function hud(){
  stars.textContent=fa(s.stars);score.textContent=fa(s.score)+' امتیاز';shield.textContent=fa(s.shield);
  chain.textContent=s.step<notifyUntil?'سرعت بیشتر!':s.chain>=s.comboAt?'×۲  ·  '+fa(s.chain)+' ستارهٔ پیاپی':s.chain>1?fa(s.chain)+' تا پشت سر هم':'';
  chain.hidden=phase!=='ride'||!chain.textContent;
  region.textContent='بخش '+fa(zone+1)+' از ۴';
  title.textContent=routes[s.grade][zone];
  shield.parentElement.classList.toggle('depleted',!s.shield);
 }
 function dashboard(){
  const x=Math.floor(pace(s)*10);
  if(x!==lastSpeed){
   lastSpeed=x;
   meter.textContent=fa((x/10).toFixed(1))+'×';
   meter.style.setProperty('--charge',Math.round(100*(x/10)/(1+s.ramp))+'%');
  }
  progress.style.transform='scaleX('+s.step/s.end+')';
 }
 function show(mode){
  phase=mode;pointer=null;turn=0;stamp=0;elapsed=0;deck.dataset.phase=mode;
  menu.hidden=['ride','count','impact'].includes(mode);
  signal.hidden=phase!=='count';
  controls.hidden=phase!=='ride';pauseButton.hidden=phase!=='ride';
  telemetry.hidden=phase!=='ride';
  menu.scrollTop=0;
  if(mode==='ready'){
   menu.innerHTML='<div class="race-tag">'+(left===1?'آخرین فرصت':'فرصت اول از دو فرصت')+' · '+fa(s.end/Hz)+' ثانیه</div>'+
   '<h1>موج‌سواری ستاره‌ها</h1><p>از موانع قرمز دور شو! بدون سپر، یک برخورد این دور رو تموم می‌کنه.</p>'+
   '<p class="surf-ability">'+name+' · '+pilots[s.hero].label+'</p>'+wear+
   '<div class="surf-actions">'+button('surfGo',icon('play',18)+'شروع مسابقه','surf-primary')+button('surfShop','بازار','surf-secondary')+'</div><small>با شروع مسابقه یک فرصت مصرف می‌شه. '+(old?'رکورد '+fa(old.score):'برای حرکت به چپ و راست بکش.')+'</small>';
  }else if(mode==='waiting'){
   menu.innerHTML='<h1>مسیر آماده می‌شه…</h1><p>در حال ثبت شروع مسابقه</p>';
  }else if(mode==='pause'){
   menu.innerHTML='<h1>یه نفس تازه کن!</h1><p>'+fa(s.stars)+' ستاره گرفتی. خروج از مسیر این فرصت رو تموم می‌کنه.</p><div class="surf-actions">'+button('surfGo','ادامهٔ مسابقه','surf-primary')+button('surfQuit','پایان این دور','surf-secondary')+'</div>';
  }else if(mode==='finish'){
   const retry=s.crashed&&left===2,finished=!s.crashed;
   const headline=finished?'به خط پایان رسیدی!':retry?'یه فرصت دیگه داری!':'این دور تموم شد!';
   const note=retry?'همین مسیر رو از اول امتحان کن.':'با حل مرحلهٔ تازهٔ ریاضی یا علوم دوباره بازی کن.';
   menu.innerHTML='<div class="race-tag '+(finished?'gold':'')+'">'+(record&&s.score>0?'رکورد تازهٔ '+name+'!':'بهترین امتیاز '+name+' · '+fa(Math.max(old?.score||0,s.score)))+'</div>'+
    '<h1>'+headline+'</h1><div class="race-result"><span><b>'+fa(s.score)+'</b>امتیاز</span><span><b>'+fa(s.stars)+'</b>ستاره</span><span><b>'+fa(Math.floor(100*s.step/s.end))+'٪</b>مسیر</span></div>'+
    '<p class="surf-ability">'+note+'</p><div class="surf-actions">'+(retry?button('surfAgain','فرصت آخر','surf-primary'):button('surfNext','مرحلهٔ درسی بعدی','surf-primary'))+button('surfExit','نتیجهٔ درس','surf-secondary')+'</div>'+
    (retry?button('surfShop','تغییر همراه و وسایل','surf-change'):'');
  }else menu.innerHTML='';
  hud();dashboard();scene.paint(phase,clock);
 }
 function loop(now){
  if(disposed)return;
  const dt=stamp?Math.min(.1,(now-stamp)/1000):0;stamp=now;
  if(phase==='ride'){
   elapsed+=dt*Hz;clock+=dt;
   while(elapsed>=1&&!ended(s)){
    elapsed--;
    if(turn&&steer(s,clamp(s.to+turn,-1,1)))turn=0;
    const fx=tick(s);
    if(fx){
     hud();
     if(fx.kind!=='miss')tune(fx.kind==='star'?fx.rare?'gem':'star':fx.kind==='block'?'shield':'crash');
    }
    if(sector(s)!==zone){zone=sector(s);notifyUntil=s.step+92;hud();tune('zone')}
    if(s.step===notifyUntil)hud();
    if(s.step>=beat){beat=s.step+Math.round(52/Math.sqrt(pace(s)));if(!fx)tune('beat')}
   }
   dashboard();
   if(ended(s)){
    record=onDone();time=0;
    if(s.crashed){show('impact')}
    else{show('finish');tune('win');return}
   }else scene.paint(phase,clock);
  }else if(phase==='count'){
   time+=dt;
   const digit=3-Math.floor(time/.5);
   if(digit!==count){
    count=digit;tune(digit?'step':'gem');signal.textContent=fa(digit);
    if(digit<=0)show('ride');
   }
  }else if(phase==='impact'){
   time+=dt;clock+=dt;
   if(time>.64){show('finish');return}
   scene.paint(phase,clock);
  }else if(motion&&phase==='ready'){
   clock+=dt;scene.paint(phase,clock);
  }else return;
  raf=requestAnimationFrame(loop);
 }
 function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function pause(){if(phase==='ride'||phase==='count'){show('pause');cancelAnimationFrame(raf)}}
 async function go(){
  if(phase!=='ready'&&phase!=='pause')return;
  tune('select');
  if(phase==='ready'){
   show('waiting');cancelAnimationFrame(raf);
   if(!await onStart()||disposed)return;
  }
  count=3;time=0;signal.textContent=fa(count);
  show('count');
  if(document.hidden){pause();return}
  schedule();
 }
 function handle(action){
  if(disposed||phase==='waiting'||phase==='impact')return;
  if(action==='surfExit'){
   if(phase==='ride'||phase==='count')pause();
   else if(phase==='pause')go();
   else onBack();
   return;
  }
  if(action==='surfQuit'&&phase==='pause')onBack();
  if(action==='surfGo')void go();
  if(action==='surfPause')pause();
  if(action==='surfLeft')steerBy(-1);
  if(action==='surfRight')steerBy(1);
  if(action==='surfAgain'&&phase==='finish'&&left===2&&s.crashed)onReplay();
  if(action==='surfNext'&&phase==='finish'&&(!s.crashed||left===1))onNext();
  if(action==='surfShop'&&(phase==='ready'||phase==='finish'&&left===2&&s.crashed))onShop();
 }
 bind(deck,'pointerdown',e=>{
  if(phase!=='ride'||e.isPrimary===false||e.target.closest('button')||e.button>0)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};deck.setPointerCapture?.(e.pointerId);
 });
 bind(deck,'pointermove',e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.x;
  if(Math.abs(dx)>=clamp(deck.clientWidth*.106,28,66)){
   steerBy(Math.sign(dx));pointer.x=e.clientX;pointer.moved=true;
  }
 });
 bind(deck,'pointerup',e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  if(!pointer.moved&&Math.abs(pointer.y-e.clientY)<40){
   const bounds=deck.getBoundingClientRect(),dx=e.clientX-pointer.x;
   steerBy(Math.abs(dx)>16?Math.sign(dx):e.clientX<bounds.left+bounds.width*.5?-1:1);
  }
  pointer=null;
 });
 bind(deck,'pointercancel',()=>pointer=null);
 bind(window,'keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.key==='Escape'){handle('surfExit');return}
  if(e.code==='Space'&&(!e.target?.closest?.('button')||phase==='ride'&&e.target?.closest?.('.surf-pad'))){e.preventDefault();phase==='ride'?pause():go();return}
  const dx=({ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1})[e.code];
  if(dx&&phase==='ride'){e.preventDefault();steerBy(dx)}
 });
 bind(document,'visibilitychange',()=>{if(document.hidden)pause()});
 bind(window,'blur',pause);
 bind(window,'resize',()=>{scene.resize();scene.paint(phase,clock)});
 show('ready');schedule();
 return {handle,get busy(){return phase==='waiting'||phase==='impact'},dispose(){disposed=true;cancelAnimationFrame(raf);handlers.forEach(fn=>fn());scene.dispose()}};
};
})(Dana);
