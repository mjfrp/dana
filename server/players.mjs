import D from './banks.mjs';
const utf=new TextEncoder(),hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join(''),rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',utf.encode(s)));
const equal=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff'}});
const fail=(error,status=400)=>json({error},status);
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
const query=(db,sql,...params)=>db.prepare(sql).bind(...params);
const read=(db,sql,...args)=>query(db,sql,...args).first();
const run=(db,sql,...args)=>query(db,sql,...args).run();
async function verifier(password,salt){
 // Small individual Web Crypto calls are supported on the Worker and in Node.
 let key=utf.encode(password.normalize('NFC'));
 for(let i=0;i<6;i++){
  const material=await crypto.subtle.importKey('raw',key,'PBKDF2',false,['deriveBits']);
  key=await crypto.subtle.deriveBits({name:'PBKDF2',salt:utf.encode('dana-v3/'+salt+'/'+i),iterations:100000,hash:'SHA-256'},material,256);
 }
 return salt+'.'+hex(key);
}
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function midnight(state,date){
 if(state.date===date)return false;
 state.prior+=(state.records.dm?.coins||0)+(state.records.ds?.coins||0);
 delete state.records.dm;delete state.records.ds;
 state.seed=newSeed();state.date=date;return true;
}
function upgrade(records,grade,older){
 const clean={};
 for(const source of [older,records])for(const [k,v] of Object.entries(source||{})){
  if(D.practice(k)||!D.validRecord(k,v,grade))continue;
  const prev=clean[k],better=!prev||prev.best<v.best?v:prev;
  clean[k]={...(!prev||v.at>=prev.at?v:prev),best:better.best,coins:Math.max(v.coins||0,prev?.coins||0)};
  if(better.best>=0)clean[k].topAt=better.topAt||better.at;
 }
 return clean;
}
function applyRecord(state,grade,k,row,now){
 if(!D.validRecord(k,row,grade))return false;
 const daily=D.practice(k),prev=state.records[k],same=prev&&prev.seed===row.seed;
 if(daily&&row.seed!==state.seed)return false;
 if(prev&&daily&&prev.answers.some((a,i)=>a!==null&&row.answers[i]!==a))return false;
 if(prev&&!daily&&!same&&!prev.done)return false;
 if(!prev&&k==='dm'&&grade==='2'){
  const limits=D.mathScope(state);
  if(row.retain!==undefined||!row.scope||row.scope.some((n,i)=>n>limits[i]))return false;
 }
 if(same&&(prev.course!==row.course||prev.retain!==row.retain||JSON.stringify(prev.scope)!==JSON.stringify(row.scope)))return false;
 if(same&&(prev.preDecimal!==row.preDecimal||prev.base!==row.base||prev.lap!==row.lap||JSON.stringify(prev.avoid)!==JSON.stringify(row.avoid)))return false;
 if(k.includes('.')){
  const [ch,s]=k.split('.');
  if(+s>1&&!state.records[ch+'.'+(+s-1)]?.done&&!state.records[ch+'.'+(+s-1)]?.passed&&!prev)return false;
 }
 let questions;
 try{questions=D.questions(k,row,grade)}catch{return false}
 const hits=questions.map((q,i)=>row.answers[i]!==null&&D.isRight(q,row.answers[i]));
 const previous=questions.map((q,i)=>!!same&&prev.answers[i]!==null&&D.isRight(q,prev.answers[i]));
 if(previous.some((v,i)=>v&&!hits[i]))return false;
 const score=hits.filter(Boolean).length;
 row.coins=daily?score:(prev?.coins||0)+hits.filter((v,i)=>v&&!previous[i]).length;
 row.best=prev?.best??-1;delete row.topAt;
 if(row.best>=0)row.topAt=prev.topAt||prev.at;
 if(row.done&&score>row.best){row.best=score;row.topAt=now}
 if(k.includes('.'))row.passed=!!(row.done||same&&prev.passed||prev?.done&&prev.lap===row.lap);
 D.Surf.grant(state,k,row,score);
 row.at=now;state.records[k]=row;
 return true;
}
function profile(row,state,token){
 return {id:row.id,name:row.display,grade:row.grade,version:row.revision,state,...(token?{token}:{})};
}
async function commit(db,p,s,now){
 const result=await run(db,'UPDATE players SET revision=revision+1, payload=?, updated=? WHERE id=? AND owner=? AND revision=?',JSON.stringify(s),now,p.id,p.owner,p.revision);
 if(!result.meta.changes)return false;
 p.revision++;return true;
}
async function active(db,p,now,date){
 const state=JSON.parse(p.payload);
 if(!D.bindState(state,p.grade,p.id))return null;
 if(midnight(state,date)){
  state.freshDay=p.revision+1;
  if(!await commit(db,p,state,now))return null;
 }
 return state;
}
async function auth(env,action,input,now,date){
 const {db,owner}=env,grade=input.grade,pass=input.password;
 if(!['2','5'].includes(grade)||typeof input.name!=='string'||typeof pass!=='string'||pass.length<6||pass.trim().length<6||pass.length>96)return fail('fields');
 const display=D.playerName(input.name),handle=D.identity(display);
 if(handle.length<2||display.length>30||!/^[\p{L}\p{N} _.-]+$/u.test(display))return fail('fields');
 const bucket=await hash(owner+'|'+grade+'|'+handle);
 const result=await read(db,'INSERT INTO limits(bucket,attempts,until) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN until<=? THEN 1 ELSE attempts+1 END, until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING attempts',bucket,now+300000,now,now);
 if(Number(result.attempts)>8)return fail('slow',429);
 let p=await read(db,'SELECT * FROM players WHERE owner=? AND grade=? AND handle=?',owner,grade,handle),state;
 if(action==='register'){
  if(env.familyKey&&!equal(env.familyKey,input.family))return fail('family',403);
  if(p)return fail('taken',409);
  const old=input.importOld===true&&env.legacy?await env.legacy(grade):{};
  const records=input.importOld===true?upgrade(input.legacy,grade,old):{};
  const last=Object.keys(records).sort((a,b)=>records[b].at-records[a].at)[0];
  state={date,seed:newSeed(),records,prior:0,prefs:{book:last?.slice(0,2)||'m'+grade,hero:0,hat:0,sound:false,motion:true}};
  const salt=rnd(16),v=await verifier(pass,salt);
  p={id:rnd(16),display,grade,owner,revision:0};
  D.bindState(state,grade,p.id);
  const added=await run(db,'INSERT INTO players(id,owner,grade,handle,display,verifier,payload,updated) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(owner,grade,handle) DO NOTHING',p.id,owner,grade,handle,display,v,JSON.stringify(state),now);
  if(!added.meta.changes)return fail('taken',409);
 }else{
  const v=await verifier(pass,p?.verifier?.split('.')[0]||rnd(16));
  if(!p||!equal(v,p.verifier))return fail('invalid',401);
  state=await active(db,p,now,date);
  if(!state)return fail('conflict',409);
 }
 const token=rnd(32);
 await db.batch([query(db,'DELETE FROM limits WHERE bucket=? OR until<?',bucket,now),query(db,'DELETE FROM tickets WHERE expires<?',now),query(db,'INSERT INTO tickets(digest,player,expires) VALUES(?,?,?)',await hash(token),p.id,now+43200000)]);
 return json(profile(p,state,token));
}
export async function players(request,env){
 try{
 const {db,owner}=env;
 if(!owner)return fail('owner',401);
 if(request.method!=='POST'||!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return fail('method',405);
 if(request.headers.get('sec-fetch-site')==='cross-site')return fail('origin',403);
 const action=new URL(request.url).pathname.split('/').pop(),now=Date.now(),date=D.dayKey(now);
 const body=await request.text();if(body.length>520000)return fail('size',413);
 const input=JSON.parse(body);if(!plain(input))return fail('bad');
 if(action==='register'||action==='login')return await auth(env,action,input,now,date);
 const ticket=request.headers.get('x-dana-session');
 if(!ticket||!/^[0-9a-f]{64}$/.test(ticket))return fail('expired',401);
 const digest=await hash(ticket);
 const p=await read(db,'SELECT p.* FROM players p JOIN tickets t ON p.id=t.player WHERE t.digest=? AND t.expires>? AND p.owner=?',digest,now,owner);
 if(!p)return fail('expired',401);
 if(('account' in input&&input.account!==p.id)||('grade' in input&&input.grade!==p.grade))return fail('expired',401);
 if(action==='logout'){await run(db,'DELETE FROM tickets WHERE digest=?',digest);return json({ok:true})}
 const s=await active(db,p,now,date);
 if(!s)return fail('conflict',409);
 if(action==='current')return json(profile(p,s));
 if(action==='wave'){
  if(input.account!==p.id||input.grade!==p.grade)return fail('expired',401);
  if(input.version!==p.revision)return fail('conflict',409);
  const wave=D.Surf.begin(s,input.key,input.hero,input.hat,rnd(16),newSeed());
  if(!wave)return fail('locked',422);
  if(!await commit(db,p,s,now))return fail('conflict',409);
  return json({version:p.revision,wave});
 }
 if(action==='buy'){
  const {account,grade,hero,item,version}=input;
  if(account!==p.id||grade!==p.grade)return fail('expired',401);
  if(!Number.isInteger(item)||item<1||item>=D.hatCost.length||!D.canPick(s,grade,hero))return fail('choice',422);
  if(version!==p.revision)return fail('conflict',409);
  if(D.owns(s,hero,item))return json(profile(p,s));
  const price=D.hatCost[item];
  if(D.balance(s,grade)<price)return fail('funds',422);
  s.shop.purchases.push({hero,item,price,at:now});
  s.shop.looks[hero]=item;s.prefs.hero=hero;s.prefs.hat=item;
  if(!await commit(db,p,s,now))return fail('conflict',409);
  return json(profile(p,s));
 }
 if(action!=='save')return fail('unknown',404);
 if(!plain(input.records)||Object.keys(input.records).length>3)return fail('bad');
 const rolled=s.freshDay===p.revision&&input.version+1===p.revision&&input.date!==date&&!Object.keys(input.records).some(D.practice)&&!D.practice(input.surf?.key);
 if(input.version!==p.revision&&!rolled)return fail('conflict',409);
 for(const [k,r] of Object.entries(input.records)){
  if(D.practice(k)&&input.date!==date)return fail('conflict',409);
  if(!applyRecord(s,p.grade,k,r,now))return fail('wrongRecord',422);
 }
 if(D.missionWon(s,p.grade))s.guide=D.guides[p.grade].id;
 if(input.prefs){
  const v=input.prefs;
  if(!['m'+p.grade,'s'+p.grade].includes(v.book)||!D.canPick(s,p.grade,v.hero)||!D.owns(s,v.hero,v.hat))return fail('choice',422);
  s.shop.looks[v.hero]=v.hat;
  s.prefs={book:v.book,hero:v.hero,hat:v.hat,motion:!!v.motion,sound:!!v.sound};
 }
 if(input.surf!==undefined){
  if(!plain(input.surf)||Object.keys(input.records).length)return fail('wrongRecord',422);
  if(D.practice(input.surf.key)&&input.date!==date)return fail('conflict',409);
  const flight=D.Surf.replay(s,input.surf);
  if(!flight)return fail('wrongRecord',422);
  D.Surf.finish(s,flight);
 }
 if(!await commit(db,p,s,now))return fail('conflict',409);
 return json({version:p.revision,coins:D.balance(s,p.grade),date:s.date});
 }catch(e){if(e instanceof SyntaxError)return fail('bad');return fail('service',503)}
}
