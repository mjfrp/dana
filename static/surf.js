'use strict';
// Integer time and lane units make a run reproducible on the server and on low-power devices.
(function(D){
 const Hz=60,unit=120,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const pilots=[
  {label:'یک سپر محافظ',shield:1},
  {label:'جذب ستاره‌های نزدیک',reach:48},
  {label:'دو سپر محافظ',shield:2},
  {label:'امتیاز دوبرابر از سومین ستارهٔ پیاپی',combo:2},
  {label:'۳ امتیاز بیشتر برای هر ستاره',extra:3},
  {label:'آهنربا هر چهار ستاره یک‌بار',pulse:4}
 ];
 const gear=[
  {label:'بدون وسیله'},
  {label:'۱ امتیاز بیشتر برای هر ستاره',extra:1},
  {label:'دو سپر اضافه',shield:2},
  {label:'امتیاز دوبرابر یک ستاره زودتر',combo:1},
  {label:'جذب ستاره از هر جا، یک بار در سه ردیف',pulse:3},
  {label:'سه سپر اضافه',shield:3},
  {label:'۵ امتیاز بیشتر برای هر ستاره',extra:5},
  {label:'پنج سپر اضافه',shield:5},
  {label:'یک سپر اضافه',shield:1},
  {label:'جذب ستاره از مسیر کناری',reach:72},
  {label:'۲ امتیاز بیشتر برای هر ستاره',extra:2}
 ];
 // A single invitation belongs to the account, not to the result screen or the outfit.
 const official=k=>/^(m[25]-[1-8]\.([1-9]|10)|s[25]-([1-9]|1[0-4]))$/.test(k);
 function bind(state){
  if(state.wave)return state.wave;
  const w=state.wave={key:'',left:0,used:{},run:null};
  // Keep the most recent earned invitation on upgrade, without banking the whole archive.
  for(const [key,r] of Object.entries(state.records).sort((a,b)=>a[1].at-b[1].at)){
   if(!official(key)||r.best<1)continue;
   w.used[key]=key[0]==='m'?r.lap||1:r.seed;
   if(r.done)Object.assign(w,{key,seed:r.seed,left:2});
  }
  return w;
 }
 function grant(state,key,r,score){
  if(!official(key)||!r.done||score<1||key[1]!==state.grade)return false;
  const w=bind(state),math=key[0]==='m',previous=w.used[key];
  if(!math&&w.priorScience?.[key]===r.seed)return false;
  if(previous!==undefined){
   if(math){
    // A real second trip starts at the first stop after the entire route was earned.
    const ch=key.split('.')[0];
    if(!key.endsWith('.1')||r.lap<=previous||!Array.from({length:10},(_,i)=>w.used[ch+'.'+(i+1)]).every(x=>x===previous))return false;
   }else{
    const keys=D.books['s'+state.grade].map((_,i)=>'s'+state.grade+'-'+(i+1));
    if(w.key===key||r.seed===previous||!keys.every(k=>w.used[k]!==undefined))return false;
    w.priorScience=Object.fromEntries(keys.map(k=>[k,w.used[k]]));
    for(const k of keys)delete w.used[k];
   }
  }
  if(math){
   const [ch,n]=key.split('.');
   if(+n>1&&w.used[ch+'.1']!==undefined&&w.used[ch+'.1']>r.lap)return false;
   if(+n>1&&r.lap>1&&w.used[ch+'.'+(+n-1)]!==r.lap)return false;
   if(+n===1&&previous!==undefined)for(let i=2;i<=10;i++)delete w.used[ch+'.'+i];
  }
  w.used[key]=math?r.lap:r.seed;
  Object.assign(w,{key,seed:r.seed,left:2,run:null,nonce:null,won:false});
  return true;
 }
 function allowed(state,key){
  const w=state.wave;
  return !!(w&&w.left>0&&w.key===key&&official(key)&&state.records[key]?.done&&key[1]===state.grade);
 }
 function begin(state,key,hero,hat,id,nonce){
  if(!allowed(state,key)||state.prefs.hero!==hero||state.prefs.hat!==hat||
    !D.canPick(state,state.grade,hero)||!D.owns(state,hero,hat))return null;
  const w=state.wave;
  // Charge before play. Closing the tab or leaving the race cannot restore a try.
  w.left--;
  w.nonce??=nonce;
  w.run={id,hero,hat};
  return w;
 }
 const sector=s=>Math.min(3,Math.floor(4*s.step/s.end));
 const speed=(s,t=s.step)=>1+s.ramp*t/s.end;
 const distance=(s,t=s.step)=>t*(1+.5*s.ramp*t/s.end);
 function make(grade,hero,hat,seed,nonce){
  const easy=grade==='2',pilot=pilots[hero],item=gear[hat];
  const sum=k=>(pilot[k]||0)+(item[k]||0);
  const R=D.Rng((seed^Math.imul(nonce,2654435761))>>>0);
  const s={grade,hero,hat,seed,nonce,rows:[],end:(easy?108:120)*Hz,ramp:easy?1.35:1.75,step:0,next:0,x:0,to:0,
   shield:sum('shield'),reach:Math.min(240,(easy?69:60)+sum('reach')),points:10+sum('extra'),
   comboAt:5-sum('combo'),hits:0,stars:0,chain:0,peak:0,score:0,trace:[],fx:null,crashed:false};
  let t=easy?165:142,lane=0;
  for(let j=0;t<s.end-78;j++){
   const prev=lane,zone=Math.floor(t*4/s.end);
   // Every obstacle row leaves a continuous route through the stars. No double jumps.
   const turn=j===2||j>2&&R.r(0,99)<(easy?58:65)+zone*8;
   if(turn)lane=lane===0?R.pick([-1,1]):0;
   const sides=R.shuffle([-1,0,1].filter(x=>x!==lane));
   const tight=zone>0&&R.r(0,99)<zone*(easy?20:26);
   if(turn&&(j===2||R.r(0,99)<55+zone*9))sides.sort((a,b)=>Number(b===prev)-Number(a===prev));
   const danger=j<2?[]:sides.slice(0,tight?2:1);
   const pulse=!!((pilot.pulse&&!((j+1)%pilot.pulse))||(item.pulse&&!((j+1)%item.pulse)));
   const bonus=(j+1)%6===0;
   s.rows.push({t,lane,danger,pulse,bonus,zone,gate:tight&&zone>=2,dist:distance(s,t)});
   const spacing=(easy?84:74)+R.r(-4,4)-(zone>=2&&j%9<3?5:0);
   t+=Math.max(easy?32:24,Math.round(spacing/speed(s,t)));
  }
  return s;
 }
 function ended(s){return s.crashed||s.step>=s.end}
 function steer(s,lane){
  if(!Number.isInteger(lane)||Math.abs(lane)>1||s.to===lane||ended(s)||s.trace.length>=1800)return false;
  const last=s.trace[s.trace.length-1];
  if(last&&s.step-last[0]<3)return false;
  s.to=lane;
  s.trace.push([s.step,lane]);
  return true;
 }
 function tick(s){
  if(ended(s))return;
  s.step++;s.x+=clamp(s.to*unit-s.x,-12,12);
  const row=s.rows[s.next];
  if(!row||row.t!==s.step)return;
  s.next++;
  const before=s.score;
  let kind;
  if(row.danger.some(l=>Math.abs(s.x-l*unit)<=(s.grade==='2'?48:54))){
   if(s.shield){s.shield--;kind='block'}
   else{s.crashed=true;s.hits=1;kind='hit'}
   s.chain=0;
  }else if(row.pulse||Math.abs(s.x-row.lane*unit)<=s.reach){
   s.stars++;s.chain++;s.peak=Math.max(s.peak,s.chain);
   s.score+=(s.points+(row.bonus?5:0))*(s.chain>=s.comboAt?2:1);
   kind='star';
  }else{s.chain=0;kind='miss'}
  s.fx={kind,at:s.step,value:s.score-before,lane:row.lane,rare:row.bonus};
  return s.fx;
 }
 function replay(state,run){
  const w=state.wave;
  if(!run||typeof run!=='object'||!state.prefs||!w?.run)return null;
  const {key,seed,nonce,hero,hat,trace,id}=run;
  if(id!==w.run.id||key!==w.key||nonce!==w.nonce||seed!==w.seed||
    hero!==w.run.hero||hat!==w.run.hat||!Array.isArray(trace)||trace.length>1800)return null;
  const s=make(state.grade,hero,hat,seed,nonce);
  let i=0;
  while(!ended(s)){
   if(i<trace.length){
    const pair=trace[i];
    if(!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||pair[0]<s.step||pair[0]>=s.end)return null;
    if(pair[0]===s.step){if(!steer(s,pair[1]))return null;i++}
   }
   tick(s);
  }
  return i===trace.length?s:null;
 }
 function finish(state,s){
  if(!ended(s)||!state.wave?.run)return false;
  state.wave.run=null;
  state.wave.won=!s.crashed;
  if(!s.crashed)state.wave.left=0;
  return remember(state,s);
 }
 function remember(state,s){
  if(!state.surf)state.surf={};
  if(state.surf[s.hero]&&state.surf[s.hero].score>=s.score)return false;
  state.surf[s.hero]={score:s.score,stars:s.stars,hat:s.hat,peak:s.peak,won:!s.crashed};
  return true;
 }
 D.Surf={Hz,unit,pilots,gear,make,steer,tick,replay,remember,sector,speed,distance,ended,bind,grant,allowed,begin,finish};
})(Dana);
