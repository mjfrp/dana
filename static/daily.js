'use strict';
(function(D){
 D.practice=k=>k==='dm'||k==='ds';
 D.hatCost=[0,3,10,25,45,75,100,180,5,12,20];
 D.buddies=[['دانا','روباه کتاب‌خوان',0],['پیکو','پنگوئن دریانورد',5],['فندق','خرس ماجراجو',15],['نورا','گربهٔ فضانورد',30]];
 D.guides={'2':{id:4,name:'تیلا',title:'لاک‌پشت موج‌سوار',currency:'آفتاب'},'5':{id:5,name:'مدار',title:'ربات فضانورد',currency:'ماه'}};
 const ownerGrade=state=>state.grade||state.prefs?.book?.[1];
 const validCoins=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 const today=(state,k)=>{
  const row=state.records[k];
  return row&&row.seed===state.seed?Math.min(5,validCoins(row.coins)):0;
 };
 // The session supplies the grade. A different book in an old save can never fund a reward.
 D.wallet=(state,grade=ownerGrade(state))=>{
  const w={math:0,science:0,practice:0,mathToday:0,scienceToday:0,total:0};
  if(!D.guides[grade]||ownerGrade(state)!==grade)return w;
  for(const [k,r] of Object.entries(state.records)){
   if(k[1]!==grade||!/^([ms][25])-([1-9]\d?)(?:\.([1-9]|10))?$/.test(k))continue;
   if(!D.books[k.slice(0,2)]?.[Number(k.slice(3).split('.')[0])-1]||(k[0]==='s'&&k.includes('.')))continue;
   if(k[0]==='m')w.math+=validCoins(r.coins);else w.science+=validCoins(r.coins);
  }
  w.mathToday=today(state,'dm');w.scienceToday=today(state,'ds');
  w.practice=validCoins(state.prior)+w.mathToday+w.scienceToday;
  w.total=w.math+w.science+w.practice;
  return w;
 };
 D.totalCoins=(state,grade)=>D.wallet(state,grade).total;
 D.spent=s=>(s.shop?.purchases||[]).reduce((sum,p)=>sum+validCoins(p.price),0);
 D.balance=(s,grade)=>Math.max(0,D.totalCoins(s,grade)-D.spent(s));
 D.owns=(s,hero,item)=>Number.isInteger(item)&&item>=0&&item<D.hatCost.length&&(
  item===0||(item<=7&&s.shop?.gift>=D.hatCost[item])||!!s.shop?.purchases.some(p=>p.hero===hero&&p.item===item)
 );
 D.look=(s,hero)=>D.owns(s,hero,s.shop?.looks[hero])?s.shop.looks[hero]:0;
 D.beforeDecimals=s=>!Object.entries(s.records).some(([k,r])=>(k==='m5-5'||k.startsWith('m5-5.'))&&r.answers.some(a=>a!==null));
 D.missionWon=(state,grade)=>ownerGrade(state)===grade&&today(state,'dm')>=3&&today(state,'ds')>=3;
 D.canPick=(state,grade,hero)=>{
  if(ownerGrade(state)!==grade||!Number.isInteger(hero)||!D.guides[grade])return false;
  if(hero===D.guides[grade].id)return state.guide===hero||D.missionWon(state,grade);
  return !!D.buddies[hero]&&D.buddies[hero][2]<=D.totalCoins(state,grade);
 };
 D.bindState=(s,grade,id)=>{
  if(!s||!D.guides[grade]||s.grade&&s.grade!==grade||s.account&&s.account!==id)return false;
  // v3 stored each player's state under their database ID, without duplicating ID and grade in the payload.
  s.grade=grade;s.account=id;
  for(const [k,row] of Object.entries(s.records)){
   if(D.practice(k)?row.seed!==s.seed:k[1]!==grade)delete s.records[k];
  }
  if(!['m'+grade,'s'+grade].includes(s.prefs.book))s.prefs.book='m'+grade;
  if(D.missionWon(s,grade))s.guide=D.guides[grade].id;
  if(!D.canPick(s,grade,s.prefs.hero))s.prefs.hero=0;
  if(!s.shop){
   // Grandfather the v3 collection only once. Newly earned coins are spendable.
   s.shop={purchases:[],looks:{},gift:Math.min(180,D.totalCoins(s,grade))};
   for(const [k,r] of Object.entries(s.records)){
    if(!k.startsWith('m5-3.')||!r.answers.some(v=>v!==null&&/[.٫]/.test(v)))continue;
    D.questions(k,r,grade).forEach((q,i)=>{
     if(q.legacyKey&&r.answers[i]!==null&&/[.٫]/.test(r.answers[i])){
      const v=D.parseNum(r.answers[i]);
      if(Number.isFinite(v))r.answers[i]=String(Math.round(v*10));
     }
    });
   }
  }
  if(!D.owns(s,s.prefs.hero,s.prefs.hat))s.prefs.hat=0;
  s.shop.looks[s.prefs.hero]=s.prefs.hat;
  D.Surf?.bind(s);
  // Preserve answered v4.1 daily questions. Refill only unanswered slots at the child's actual level.
  const day=s.records.dm;
  if(grade==='2'&&day&&!day.scope&&!day.done){
   day.scope=D.mathScope(s);day.retain=day.answers.reduce((n,a,i)=>a===null?n:n|(1<<i),0);
  }
  return true;
 };
 D.dayKey=(time=Date.now())=>new Date(time+12600000).toISOString().slice(0,10);
 D.playerName=s=>String(s||'').normalize('NFKC').replace(/[\u200c\u200d]/g,' ').replace(/ي/g,'ی').replace(/ك/g,'ک').trim().replace(/\s+/g,' ');
 D.identity=s=>D.norm(D.playerName(s)).toLowerCase();
 D.mathScope=state=>{
  const scope=[1,0,0,0,0,0,0,0];
  for(const [k,r] of Object.entries(state.records)){
   const m=/^m2-([1-8])\.([1-9]|10)$/.exec(k);
   if(m&&r.best>0)scope[+m[1]-1]=Math.max(scope[+m[1]-1],+m[2]);
  }
  return scope;
 };
 D.dailySet=(grade,lesson,seed,preDecimal=false,scope=[1,0,0,0,0,0,0,0])=>{
  const book=lesson+grade,math=lesson==='m',R=D.Rng((seed^(math?1834821:58111919))>>>0);
  if(book==='m2'&&scope){
   const pool=R.shuffle(scope.map((limit,i)=>({limit,id:'m2-'+(i+1)})).filter(o=>o.limit>0));
   const skills=R.shuffle([0,2,3,5,7]);
   return skills.map((skill,i)=>{
    const {id,limit}=pool[i%pool.length],stage=R.r(1,limit);
    const q=D.makeStage(id,stage,R.r(1,2147483647)).find(v=>v.skill===skill);
    return {...q,source:id,sourceStage:stage};
   });
  }
  const chapters=R.shuffle(D.books[book].map((_,i)=>book+'-'+(i+1)).filter(ch=>!preDecimal||ch!=='m5-5')).slice(0,5);
  const types=R.shuffle([0,2,3,5,7]);
  return chapters.map((id,i)=>{
    const sub=R.r(1,2147483647);
    const q=math?D.makeStage(id,[1,2,3,4,5][i],sub,new Set(),false).find(v=>v.skill===types[i]):D.round(id,sub)[R.r(0,5)];
    return {...q,source:id};
  });
 };
 D.questions=(k,r,grade)=>{
  if(D.practice(k)){
   const archived=r.done&&grade==='2'&&k==='dm'&&!r.scope;
   const set=D.dailySet(grade,k[1],r.seed,r.preDecimal,archived?null:r.scope);
   if(r.retain&&k==='dm'&&grade==='2'){
    const original=D.dailySet(grade,'m',r.seed,false,null);
    return set.map((q,i)=>r.retain&(1<<i)?original[i]:q);
   }
   return set;
  }
  return k.includes('.')?D.stage(k.split('.')[0],+k.split('.')[1],r):D.round(k,r.seed);
 };
 D.validRecord=(k,v,grade)=>{
  const uint=n=>Number.isInteger(n)&&n>=0&&n<=4294967295,pr=D.practice(k),path=/^m[25]-[1-8]\.([1-9]|10)$/.test(k);
  if(!pr&&(!path&&!/^[ms][25]-[1-9]\d?$/.test(k)||k[1]!==grade||!D.books[k.slice(0,2)]?.[Number(k.slice(3).split('.')[0])-1]))return false;
  const n=pr?5:path?10:6;
  if(!v||!uint(v.seed)||!Array.isArray(v.answers)||v.answers.length!==n||!v.answers.every(x=>x===null||typeof x==='string'&&x.length>0&&x.length<180))return false;
  if(!Number.isInteger(v.pos)||v.pos<0||v.pos>=n||!Number.isInteger(v.best)||v.best< -1||v.best>n||typeof v.done!=='boolean'||!Number.isSafeInteger(v.at)||v.at<1)return false;
  if(v.done&&(v.answers.includes(null)||v.best<0)||!uint(v.coins??0)||v.topAt!=null&&!Number.isSafeInteger(v.topAt))return false;
  if('course' in v&&(!path||grade!=='2'||v.course!==2))return false;
  if('scope' in v&&(k!=='dm'||grade!=='2'||!Array.isArray(v.scope)||v.scope.length!==8||v.scope[0]<1||!v.scope.every(n=>uint(n)&&n<=10)))return false;
  if('retain' in v&&(!v.scope||!uint(v.retain)||v.retain>=32))return false;
  if('preDecimal' in v&&(k!=='dm'||grade!=='5'||v.preDecimal!==true))return false;
  if(Object.keys(v).some(z=>!['scope','retain','course','preDecimal','seed','answers','done','pos','at','best','topAt','coins','base','avoid','lap','passed'].includes(z)))return false;
  if(!path)return ['avoid','lap','base','passed'].every(x=>!(x in v));
  return uint(v.base)&&uint(v.lap)&&v.lap>0&&(v.passed===undefined||typeof v.passed==='boolean')&&(v.avoid===undefined||Array.isArray(v.avoid)&&v.avoid.length<=100&&v.avoid.every(uint));
 };
})(Dana);
