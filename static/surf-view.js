'use strict';
(function(D){
const {Hz,unit,make,steer,tick,gear,pilots}=D.Surf;
const tau=Math.PI*2,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),{fa,icon}=D;
const skies=['خلیج آفتاب','کمربند شهاب'];
const button=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+body+'</button>';
const shieldIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="#87f6ff" stroke="#226198" stroke-width="1.4"><path d="M12 1Q17 5 22 5Q22 19 12 23Q2 19 2 5Q8 5 12 1Z"/><path d="m7 11 4 4 6-7" fill="none" stroke-width="2.6"/></svg>';
const helm='<svg width="27" height="27" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="14" cy="14" r="11"/><circle cx="14" cy="14" r="3" fill="currentColor"/><path d="M3 13Q14 8 25 13M14 17V25"/></svg>';
const sky=g=>skies[g==='5'?1:0];
D.surfTicket=(g,h,hat,name,record)=>button('surf',D.avatar(h,'ticket-face',hat)+'<span><small>بازی جایزه · '+sky(g)+'</small><b>موج‌سواری با '+name+'</b></span><i>'+icon('play',22)+'</i>','surf-ticket','aria-label="موج‌سواری با '+name+(record?'، رکورد '+fa(record.score):'')+'"');
D.surfScreen=(s,name,hat,face,back,sound)=>'<main class="surf-shell '+(s.grade==='5'?'orbit':'bay')+'" aria-label="موج‌سواری ستاره‌ها">'+
 '<div class="surf-deck"><canvas aria-label="مسیر سه‌ردیفه، ستاره‌ها را بگیر و از مانع‌های قرمز دور شو"></canvas>'+
 '<div class="surf-rider">'+face+'<div class="surf-board"></div><div class="surf-bubble"></div></div>'+
 '<div class="surf-points" aria-hidden="true"></div>'+
 '<div class="surf-menu">'+back+'<b>'+sky(s.grade)+'</b><div>'+sound+button('surfPause','<svg viewBox="0 0 24 24" height="22" width="22" fill="currentColor"><rect x="5" y="3" width="5" height="18" rx="2"/><rect x="14" y="3" width="5" height="18" rx="2"/></svg>','surf-pause','aria-label="مکث" hidden')+'</div></div>'+
 '<div class="surf-hud"><span>'+icon('star',21)+'<b data-stat="stars">۰</b></span><strong data-stat="score">۰ امتیاز</strong><span>'+shieldIcon+'<b data-stat="shield">'+fa(s.shield)+'</b></span></div>'+
 '<div class="surf-progress"><i></i></div><div class="surf-chain"></div>'+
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
// Paint the distant world only when its viewport changes.
function landscape(c,w,h,hz,night){
 const R=D.Rng(night?4492:3772),u=Math.min(w,h),rand=()=>R.r(0,10000)/10000;
 c.fillStyle=linear(c,0,hz,night?['#100f3f','#302878','#8951c9','#f692b9']:['#168be2','#5accff','#a5edfd','#fff5ba']);
 c.fillRect(0,0,w,hz+2);
 if(night){
  glow(c,w*.27,hz*.57,u*.46,'#6aabff66');
  glow(c,w*.84,hz*.8,u*.45,'#f660ac77');
  for(let i=0;i<135;i++){
   const x=w*rand(),y=hz*rand(),r=.4+rand()*1.35;
   if(i%11===0)star(c,x,y,r*3.3,'#fff9e0',.18,.24);
   else ellipse(c,x,y,r,r,i%3===0?'#99ffff99':'#fffdfdcc');
  }
  const a=Math.min(u*.131,hz*.24);
  planet(c,w*.8,hz*.62,a,['#ffe46a','#ff9767','#cb4f96','#6e43b2'],true);
  planet(c,w*.16,hz*.77,a*.54,['#a4fff9','#328dff','#3b3db7'],false);
 }else{
  const a=Math.min(u*.138,hz*.26);
  glow(c,w*.73,hz*.64,a*2.35,'#fffcbfe0');
  ellipse(c,w*.73,hz*.64,a,a,linear(c,hz*.64-a,hz*.64+a,['#fffef1','#ffde71']));
  for(const [nx,ny,k] of [[.13,.53,1.2],[.86,.75,1.4],[.59,.77,.62],[.41,.4,.59],[.28,.8,.67]]){
   const b=Math.min(.089*u,hz*.17)*k;
   for(const [x,y,r] of [[-.75,0,.55],[0,-.28,.89],[.72,-.09,.49],[1.12,.08,.35],[0,.21,1.18]]){
    ellipse(c,nx*w+x*b,ny*hz+y*b,b*r,b*r*(x===0&&y>0?.22:.75),'#fffef7db');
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
 c.fillStyle=linear(c,hz,h,night?['#7c4cbd','#292161','#100d39','#0a1133']:['#94f7ea','#1ac9d3','#009cc5','#0870ae']);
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
 let w=0,h=0,hz=0,dpr=1,u=0,dirty=true;
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{dirty=true}):null;
 if(observer)observer.observe(stage);
 function resizeCanvas(){
  w=stage.clientWidth||350;h=stage.clientHeight||570;u=Math.min(w,h);
  hz=h*clamp(.24+70/h,.29,.39);
  dpr=Math.min(window.devicePixelRatio||1,1.8,1536/Math.max(w,h));
  canvas.width=back.width=Math.round(w*dpr);canvas.height=back.height=Math.round(h*dpr);
  c.setTransform(dpr,0,0,dpr,0,0);b.setTransform(dpr,0,0,dpr,0,0);
  landscape(b,w,h,hz,night);dirty=false;
 }
 let lastKind=null;
 function paint(mode,clock){
  if(dirty)resizeCanvas();
  const ready=mode==='ready'||mode==='finish',view=ready?165:s.step;
  const speed=motion?clock:0,run=s.step/Hz;
  const near=ready?h*.535:h*.79,space=Math.min(w*.298,h*.40);
  const amplitude=motion?Math.min(u*.135,space*.39):0;
  const bend=amplitude*(.84*Math.sin(run*.59+.65)+.16*Math.sin(run*1.6));
  const laneCenter=f=>w*.5+bend*Math.pow(1-f,2)*(1+f*.79);
  const half=f=>space*1.50*(.062+.938*f);
  const depth=f=>hz+f*(near-hz);
  const horizon=laneCenter(0);
  c.drawImage(back,0,0,w,h);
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
  const path=linear(c,hz,h,night?['#cb97f7','#7853db','#4433a5','#312575']:['#c2fffa','#70e7ef','#2cc6df','#1387c8']);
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
  const travel=motion?view:0;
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
  const drawAt=(t,l,kind,pulse=false)=>{
   const f=projection(t-view);
   if(f<0||f>1.3)return;
   const [cx,y,breadth]=at(f),r=breadth*(kind==='rock'?.157:.149),x=cx+l*breadth/1.5;
   const bob=motion?Math.cos(speed*4.2+l*2+t)*r*.12:0;
   ellipse(c,x,y,r*.95,r*.24,night?'#1f164b59':'#0069a854');
   drawLoot(c,x,y-r*1.16+bob,r,kind,pulse,speed*3+t);
  };
  if(ready){
   drawAt(182,-1,'star');drawAt(192,1,'star');drawAt(250,0,'rare');drawAt(286,-1,'star');drawAt(311,1,'star');
  }else{
   if(s.end-view<=span+18){
    const f=projection(Math.max(0,s.end-20-view)),[x,y,r]=at(f);
    c.fillStyle='#ff98ab';c.fillRect(x-r,y-r*.89,r*.038,r*.89);c.fillRect(x+r*.96,y-r*.89,r*.038,r*.89);
    for(let i=0;i<18;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#242046':'white';c.fillRect(x-r+i*r/9,y-r*.94+j*r*.09,r/9+.45,r*.09+.4)}
   }
   for(let i=s.next+5;i>=s.next;i--){
    const row=s.rows[i];if(!row||row.t-view>span)continue;
    for(const lane of row.danger)drawAt(row.t,lane,'rock');
    drawAt(row.t,row.lane,row.bonus?'rare':'star',row.pulse);
   }
  }
  const size=ready?Math.min(149,u*.31,h*.184):Math.min(134,space*.87,h*.161);
  const x=w*.5+(ready?0:s.x/unit*space),lift=motion?Math.sin(speed*4)*size*.024:0;
  const age=s.fx?(s.step-s.fx.at)/Hz:2;
  const bob=lift+(motion&&s.fx?.kind==='hit'&&age<.38?Math.sin(age*50)*6*(1-age/.38):0);
  const angle=motion&&!ready?clamp(s.to-s.x/unit,-1,1)*11+Math.sin(run*1.4)*1.6:0;
  if(!ready){
   const boost=s.chain>=s.comboAt;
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
D.mountSurf=({host,state:s,name,old,motion,tune,onDone,onBack,onShop,onReplay})=>{
 const deck=host.querySelector('.surf-deck'),scene=renderer(deck,s,motion);
 const menu=deck.querySelector('.surf-panel'),controls=deck.querySelector('.surf-drive'),pauseButton=deck.querySelector('.surf-pause');
 const stars=deck.querySelector('[data-stat="stars"]'),score=deck.querySelector('[data-stat="score"]'),shield=deck.querySelector('[data-stat="shield"]');
 const progress=deck.querySelector('.surf-progress i'),chain=deck.querySelector('.surf-chain');
 let phase='ready',raf=0,stamp=0,elapsed=0,disposed=false,pointer=null,clock=0,record=false;
 const handlers=[];
 const bind=(el,type,fn,opts)=>{el.addEventListener(type,fn,opts);handlers.push(()=>el.removeEventListener(type,fn,opts))};
 const steerBy=dx=>{if(phase==='ride'&&steer(s,clamp(s.to+dx,-1,1)))tune('select')};
 const wear=s.hat?'<p class="surf-equipped">'+D.outfits[s.hat][1]+' · '+gear[s.hat].label+'</p>':'';
 function hud(){
  stars.textContent=fa(s.stars);score.textContent=fa(s.score)+' امتیاز';shield.textContent=fa(s.shield);
  chain.textContent=s.chain>=s.comboAt?'امتیاز دوبرابر!':s.chain>1?fa(s.chain)+' تا پشت سر هم':'';
  chain.hidden=phase!=='ride'||!chain.textContent;
 }
 function show(mode){
  phase=mode;pointer=null;stamp=0;elapsed=0;deck.dataset.phase=mode;
  menu.hidden=phase==='ride';controls.hidden=phase!=='ride';pauseButton.hidden=phase!=='ride';
  if(mode==='ready'){
   menu.innerHTML='<h1>موج‌سواری ستاره‌ها</h1><p>ستاره‌ها رو بگیر و از تیغ‌های قرمز دور شو.</p><p class="surf-ability">'+name+' · '+pilots[s.hero].label+'</p>'+wear+
   '<div class="surf-actions">'+button('surfGo',icon('play',18)+'شروع بازی','surf-primary')+button('surfShop','بازار','surf-secondary')+'</div><small>بکش به چپ و راست یا دکمه‌ها رو بزن.'+(old?' رکورد '+fa(old.score):'')+'</small>';
  }else if(mode==='pause'){
   menu.innerHTML='<h1>یه نفس تازه کن!</h1><p>'+fa(s.stars)+' ستاره گرفتی. آماده‌ای؟</p><div class="surf-actions">'+button('surfGo','ادامهٔ بازی','surf-primary')+button('surfExit','برگشت به نتیجه','surf-secondary')+'</div>';
  }else if(mode==='finish'){
   menu.innerHTML='<h1>'+(record&&s.score>0?'رکورد تازه برای '+name+'!':'به مقصد رسیدی!')+'</h1><p>'+fa(s.stars)+' از '+fa(s.rows.length)+' ستاره · '+fa(s.score)+' امتیاز</p><p class="surf-ability">بهترین امتیاز '+name+' در این کلاس '+fa(Math.max(old?.score||0,s.score))+'</p>'+
    '<div class="surf-actions">'+button('surfExit','برگشت به نتیجه','surf-primary')+button('surfAgain','یه دور دیگه','surf-secondary')+'</div>'+button('surfShop','تغییر همراه و وسایل','surf-change');
  }else menu.innerHTML='';
  hud();scene.paint(phase,clock);
 }
 function loop(now){
  if(disposed)return;
  const dt=stamp?Math.min(.1,(now-stamp)/1000):0;stamp=now;
  if(phase==='ride'){
   elapsed+=dt*Hz;clock+=dt;
   while(elapsed>=1&&s.step<s.end){
    elapsed--;
    const fx=tick(s);
    if(fx){hud();if(fx.kind!=='miss')tune(fx.kind==='star'?'star':fx.kind==='block'?'step':'no')}
   }
   progress.style.transform='scaleX('+s.step/s.end+')';
   if(s.step===s.end){
    record=onDone();show('finish');tune('win');return;
   }
   scene.paint(phase,clock);
  }else if(motion&&(phase==='ready'||phase==='finish')){
   clock+=dt;scene.paint(phase,clock);
  }else return;
  raf=requestAnimationFrame(loop);
 }
 function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function pause(){if(phase==='ride'){show('pause');cancelAnimationFrame(raf)}}
 function go(){
  if(phase!=='ready'&&phase!=='pause')return;
  show('ride');tune('step');schedule();
 }
 function handle(action){
  if(disposed)return;
  if(action==='surfExit')onBack();
  if(action==='surfGo')go();
  if(action==='surfPause')pause();
  if(action==='surfLeft')steerBy(-1);
  if(action==='surfRight')steerBy(1);
  if(action==='surfAgain'&&phase==='finish')onReplay();
  if(action==='surfShop'&&(phase==='finish'||phase==='ready'))onShop();
 }
 bind(deck,'pointerdown',e=>{
  if(phase!=='ride'||e.isPrimary===false||e.target.closest('button')||e.button>0)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};deck.setPointerCapture?.(e.pointerId);
 });
 bind(deck,'pointermove',e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.x;
  if(Math.abs(dx)>=clamp(deck.clientWidth*.11,30,68)){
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
  if(e.key==='Escape'){phase==='ride'?pause():onBack();return}
  if(e.code==='Space'&&(!e.target?.closest?.('button')||phase==='ride'&&e.target?.closest?.('.surf-pad'))){e.preventDefault();phase==='ride'?pause():go();return}
  const dx=({ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1})[e.code];
  if(dx&&phase==='ride'){e.preventDefault();steerBy(dx)}
 });
 bind(document,'visibilitychange',()=>{if(document.hidden)pause()});
 bind(window,'blur',pause);
 bind(window,'resize',()=>{scene.resize();scene.paint(phase,clock)});
 show('ready');schedule();
 return {handle,dispose(){disposed=true;cancelAnimationFrame(raf);handlers.forEach(fn=>fn());scene.dispose()}};
};
})(Dana);
