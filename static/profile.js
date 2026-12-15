'use strict';
(function(D){
 const isVps=!!document.querySelector('meta[name="dana-vps"]');
 const messages={
  fields:'اسم ۲ تا ۳۰ حرف و رمز دست‌کم ۶ کاراکتر باشه. برای اسم از حروف، عدد یا فاصله استفاده کن.',
  funds:'سکه کافی نیست. چند سؤال دیگه حل کن.',choice:'اول باید این دوست رو آزاد کنی.',
  locked:'برای موج‌سواری یک مرحلهٔ تازه از ریاضی یا علوم رو حل کن.',
  family:'کد خانواده رو از بزرگ‌ترت بگیر و دوباره بررسی کن.',
  taken:'این اسم توی این کلاس حساب داره. وارد شو یا اسم دیگه‌ای انتخاب کن.',
  invalid:'اسم یا رمز درست نیست. کلاس انتخابی رو هم بررسی کن.',
  slow:'چند بار پشت سر هم امتحان کردی. پنج دقیقه دیگه برگرد.',
  expired:'دوباره با اسم و رمزت وارد شو.',owner:'برای باز کردن این نسخه ابتدا وارد حساب صاحب سایت شو.',
  offline:'اتصال برقرار نشد. اینترنت رو بررسی کن و دوباره امتحان کن.',
  service:'بازی الان به سرور وصل نمی‌شه. کمی بعد دوباره امتحان کن.',
  conflict:'بازی روی دستگاه دیگه‌ای تغییر کرده. آخرین ذخیره رو می‌گیریم.'
 };
 D.accountMessage=key=>messages[key]||'ذخیره انجام نشد. دوباره امتحان کن.';
 async function api(path,body,token){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),14000);
  try{
   const url='./api/players/'+path;
   const reply=await fetch(url,{method:'POST',cache:'no-store',credentials:'same-origin',headers:{'Content-Type':'application/json',...(token?{'X-Dana-Session':token}:{})},body:JSON.stringify(body),signal:ctrl.signal,keepalive:path==='logout'});
   const result=await reply.json();
   if(!reply.ok)throw {reason:result.error||'service'};
   return result;
  }catch(e){if(e.reason)throw e;throw {reason:'offline'}}finally{clearTimeout(timer)}
 }
 const utf=new TextEncoder(),b64=data=>{
  const arr=new Uint8Array(data);let raw='';
  for(let i=0;i<arr.length;i+=16000)raw+=String.fromCharCode(...arr.subarray(i,i+16000));
  return btoa(raw);
 },un64=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
 // Offline snapshots on the self-hosted game belong to one grade and one login.
 // No password or live session ticket is written into the snapshot.
 async function vault(name,grade,password){
  if(!isVps||!crypto.subtle)return null;
  try{
   const key='dana-v3-'+b64(await crypto.subtle.digest('SHA-256',utf.encode(new URL('.',document.baseURI).pathname+'|'+grade+'/'+D.identity(name))));
   const saved=JSON.parse(localStorage.getItem(key)||'null');
   const salt=saved?un64(saved.salt):crypto.getRandomValues(new Uint8Array(16));
   const base=await crypto.subtle.importKey('raw',utf.encode(password.normalize('NFC')),'PBKDF2',false,['deriveKey']);
   const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt,hash:'SHA-256',iterations:310000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   let snapshot=null;
   if(saved)try{
    snapshot=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(saved.iv)},aes,un64(saved.data))));
    if(snapshot.grade!==grade||D.identity(snapshot.name)!==D.identity(name))snapshot=null;
   }catch{}
   let pending=Promise.resolve();
   return {snapshot,write(value){
    const encoded=utf.encode(JSON.stringify(value));
    pending=pending.catch(()=>{}).then(async()=>{
     const iv=crypto.getRandomValues(new Uint8Array(12));
     const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,encoded);
     localStorage.setItem(key,JSON.stringify({salt:b64(salt),iv:b64(iv),data:b64(data)}));
    });
    return pending;
   }};
  }catch{return null}
 }
 D.enterAccount=async(params,create,notify)=>{
  let record;
  const localTask=vault(params.name,params.grade,params.password);
  try{record=await api(create?'register':'login',params)}catch(e){
   const store=await localTask;
   if(!create&&e.reason==='offline'&&store?.snapshot)record=store.snapshot;
   else throw e;
  }
  const store=await localTask,base=store?.snapshot,offline=!record.token;
  const bound={account:record.id,grade:params.grade};
  const expectedName=D.identity(params.name);
  const verified=copy=>copy.id===bound.account&&copy.grade===bound.grade&&D.identity(copy.name)===expectedName&&D.bindState(copy.state,copy.grade,copy.id);
  if(!verified(record))throw {reason:'expired'};
  let queue=offline?record.queue||[]:[];
  let warning='';
  if(!offline&&base?.id===record.id&&base.queue?.length&&verified(base)){
   if(base.version===record.version&&base.state.date===record.state.date){queue=base.queue;record.state=base.state}
   else if(base.state.date!==record.state.date&&base.version+1===record.version&&record.state.freshDay===record.version){
    // If midnight alone advanced the server version, keep the offline course answers.
    const before=record.state;
    const queuedPractice=base.queue.some(v=>Object.keys(v.records).some(D.practice)||D.practice(v.surf?.key));
    queue=base.queue.filter(v=>!Object.keys(v.records).some(D.practice)&&!D.practice(v.surf?.key)).map(v=>{
     v.date=before.date;
     if(queuedPractice)delete v.surf;
     if(queuedPractice){v.prefs.hero=before.prefs.hero;v.prefs.hat=before.prefs.hat}
     return v;
    });
    for(const entry of queue){Object.assign(before.records,entry.records);before.prefs=entry.prefs;if(entry.surf){const flight=D.Surf.replay(before,entry.surf);if(flight)D.Surf.finish(before,flight)}}
    if(queuedPractice)warning='تمرین دیروز تمام شده. پاسخ‌های فصل‌ها رو نگه داشتیم.';
   }
   else warning='نسخهٔ دستگاه دیگری ذخیره شده بود. بازی از آخرین ذخیرهٔ سرور ادامه پیدا می‌کنه.';
  }
  queue=queue.filter(v=>!v.surf||v.surf.id);
  let stopped=false,buying=false,uploading=null,localWrite=Promise.resolve(),badCache=false;
  const report=(event,msg='')=>{if(!stopped)notify(event,msg)};
  const backup=()=>{
   if(!store||stopped)return;
   const {id,grade,name,state,version}=record;
   localWrite=store.write({id,grade,name,state,version,queue}).catch(()=>{badCache=true;report('cache')});
  };
  async function flush(){
   if(stopped)return;
   if(uploading)return uploading;
   if(!queue.length)return;
   if(!record.token){report('offline');return}
   uploading=(async()=>{
    while(queue.length&&!stopped){
     try{
      const data=await api('save',{...queue[0],...bound,version:record.version},record.token);
      if(stopped)return;
      record.version=data.version;queue.shift();backup();
     }catch(e){
      if(stopped)return;
      if(['conflict','choice','wrongRecord'].includes(e.reason)){
       try{const copy=await api('current',bound,record.token);if(!verified(copy)){report('expired');return}if(stopped)return;
        Object.assign(record,copy);queue=[];backup();
        report('refresh',e.reason==='conflict'?'تازه‌ترین ذخیرهٔ این حساب باز شد.':'آخرین پاسخ ذخیره نشد. دوباره امتحان کن.');
       }catch{report('offline')}
      }else report(e.reason==='expired'?'expired':'offline');
      return;
     }
    }
    if(!stopped)report('saved');
   })();
   try{await uploading}finally{uploading=null}
  }
  const session={
   record,warning,
   get offline(){return !record.token},
   get cached(){return !!store&&!badCache},
   get pending(){return queue.length},
   change(k,surf){
    if(stopped)return;
    const s=record.state;
    const value={date:s.date,prefs:{...s.prefs},records:k?{[k]:JSON.parse(JSON.stringify(s.records[k]))}:{}};
    if(surf)value.surf=surf;
    queue.push(value);backup();report('saving');void flush();
   },
   async launchWave(key,hero,hat){
    if(stopped||buying||!record.token)throw {reason:'offline'};
    buying=true;
    const initial=record.state;
    try{
     await flush();
     if(stopped||queue.length)throw {reason:'offline'};
     if(initial!==record.state)throw {reason:'conflict'};
     const data=await api('wave',{...bound,key,hero,hat,version:record.version},record.token);
     if(stopped)throw {reason:'expired'};
     record.version=data.version;
     record.state.wave=data.wave;
     backup();report('saved');
     return data.wave;
    }finally{buying=false}
   },
   async buy(hero,item){
    if(stopped||buying||!record.token)throw {reason:'offline'};
    buying=true;
    const initial=record.state;
    try{
     await flush();
     if(stopped||queue.length)throw {reason:'offline'};
     if(initial!==record.state)throw {reason:'conflict'};
     const copy=await api('buy',{...bound,hero,item,version:record.version},record.token);
     if(stopped||!verified(copy)||!D.owns(copy.state,hero,item))throw {reason:'expired'};
     Object.assign(record,copy);backup();report('saved');
    }finally{buying=false}
   },
   async sync(){
    if(stopped||buying)return;
    await flush();
    if(queue.length||!record.token||stopped)return;
    try{
     const version=record.version;
     const copy=await api('current',bound,record.token);if(!verified(copy)){report('expired');return}
     if(stopped||buying||queue.length||version!==record.version)return;
     if(copy.version!==version||copy.state.date!==record.state.date){Object.assign(record,copy);backup();report('refresh','پیشرفت این حساب به‌روز شد.')}
     else report('saved');
    }catch(e){report(e.reason==='expired'?'expired':'offline')}
   },
   async leave(force=false){
    if(!force)await flush();
    await localWrite;
    if(queue.length&&!force&&!session.cached)return false;
    stopped=true;
    if(record.token)api('logout',bound,record.token).catch(()=>{});
    return true;
   }
  };
  backup();
  return session;
 };
})(Dana);
