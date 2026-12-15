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
 function make(grade,hero,hat,seed,nonce){
  const easy=grade==='2',pilot=pilots[hero],item=gear[hat];
  const sum=k=>(pilot[k]||0)+(item[k]||0);
  const R=D.Rng((seed^Math.imul(nonce,2654435761))>>>0);
  const rows=[],n=easy?24:31;
  let t=easy?164:145,lane=0;
  for(let j=0;j<n;j++){
   // Each row has a guaranteed safe path, at most one lane from the previous star.
   if(j>0&&(j===1||R.r(0,4)!==0))lane=lane===0?R.pick([-1,1]):0;
   const sides=R.shuffle([-1,0,1].filter(x=>x!==lane));
   const danger=j<2?[]:sides.slice(0,!easy&&j>11&&R.r(0,4)===1?2:1);
   const pulse=!!((pilot.pulse&&!((j+1)%pilot.pulse))||(item.pulse&&!((j+1)%item.pulse)));
   rows.push({t,lane,danger,pulse,bonus:(j+1)%6===0});
   t+=(easy?84:70)-Math.floor((easy?22:24)*j/n)+R.r(-3,3);
  }
  return {grade,hero,hat,seed,nonce,rows,end:rows[n-1].t+82,step:0,next:0,x:0,to:0,
   shield:sum('shield'),reach:Math.min(240,(easy?69:60)+sum('reach')),points:10+sum('extra'),
   comboAt:5-sum('combo'),hits:0,stars:0,chain:0,score:0,trace:[],fx:null};
 }
 function steer(s,lane){
  if(!Number.isInteger(lane)||Math.abs(lane)>1||s.to===lane||s.step>=s.end||s.trace.length>=460)return false;
  const last=s.trace[s.trace.length-1];
  if(last&&s.step-last[0]<4)return false;
  s.to=lane;
  s.trace.push([s.step,lane]);
  return true;
 }
 function tick(s){
  if(s.step>=s.end)return;
  s.step++;
  s.x+=clamp(s.to*unit-s.x,-12,12);
  const row=s.rows[s.next];
  if(!row||row.t!==s.step)return;
  s.next++;
  const before=s.score;
  let kind;
  if(row.danger.some(l=>Math.abs(s.x-l*unit)<(s.grade==='2'?42:48))){
   if(s.shield){s.shield--;kind='block'}
   else{s.score=Math.max(0,s.score-5);s.hits++;s.chain=0;kind='hit'}
  }else if(row.pulse||Math.abs(s.x-row.lane*unit)<=s.reach){
   s.stars++;s.chain++;
   s.score+=(s.points+(row.bonus?5:0))*(s.chain>=s.comboAt?2:1);
   kind='star';
  }else{s.chain=0;kind='miss'}
  s.fx={kind,at:s.step,value:s.score-before,lane:row.lane};
  return s.fx;
 }
 function replay(state,run){
  if(!run||typeof run!=='object'||!state.prefs)return null;
  const {key,seed,nonce,hero,hat,trace}=run;
  if(typeof key!=='string'||!Object.prototype.hasOwnProperty.call(state.records,key))return null;
  const row=state.records[key];
  if(!row?.done||row.seed!==seed||(!D.practice(key)&&key[1]!==state.grade))return null;
  if(!Number.isInteger(nonce)||nonce<0||nonce>4294967295||!Array.isArray(trace)||trace.length>460)return null;
  if(state.prefs.hero!==hero||state.prefs.hat!==hat||!D.canPick(state,state.grade,hero)||!D.owns(state,hero,hat))return null;
  const s=make(state.grade,hero,hat,seed,nonce);
  let i=0;
  while(s.step<s.end){
   if(i<trace.length){
    const pair=trace[i];
    if(!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||pair[0]<s.step||pair[0]>=s.end)return null;
    if(pair[0]===s.step){if(!steer(s,pair[1]))return null;i++}
   }
   tick(s);
  }
  return i===trace.length?s:null;
 }
 function remember(state,s){
  if(!state.surf)state.surf={};
  if(state.surf[s.hero]&&state.surf[s.hero].score>=s.score)return false;
  state.surf[s.hero]={score:s.score,stars:s.stars,hat:s.hat};
  return true;
 }
 D.Surf={Hz,unit,pilots,gear,make,steer,tick,replay,remember};
})(Dana);
