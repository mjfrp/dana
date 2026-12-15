import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {openFamily} from '../database.mjs';
import {players} from '../server/players.mjs';
import D from '../server/banks.mjs';

const directory=fs.mkdtempSync(path.join(os.tmpdir(),'dana-test-'));
let env=openFamily(directory);
const call=async (action,data={},token='',code=200,scope=env)=>{
 const reply=await players(new Request('https://localhost/api/players/'+action,{method:'POST',
  headers:{'Content-Type':'application/json','x-dana-session':token},body:JSON.stringify(data)}),scope);
 const value=await reply.json();
 assert.equal(reply.status,code,action+' expected '+code+' received '+reply.status+' '+(value.error||''));
 return value;
};
const create=(arg,extra={},code=200)=>call('register',{...arg,family:env.familyKey,...extra},'',code);
const save=async(p,records,prefs,code=200)=>{
 const value=await call('save',{version:p.version,date:p.state.date,records,prefs},p.token,code);
 if(code===200)p.version=value.version;
 return value;
};
const base=(seed,n=5)=>({seed,answers:Array(n).fill(null),pos:0,coins:0,best:-1,done:false,at:Date.now()});
const full=(k,grade,seed,extras={})=>{
 let row={...base(seed),...(k==='dm'&&grade==='2'?{scope:[1,0,0,0,0,0,0,0]}:{}),...extras};
 const answers=D.questions(k,row,grade).map(q=>String(q.a));
 return {...row,done:true,pos:answers.length-1,answers,best:answers.length,coins:answers.length};
};
const two={grade:'2',name:'آزمایش یک',password:'unit-2!1'};
const five={...two,grade:'5',password:'unit-5!2'};
const other={...two,name:'آزمایش دیگر'};
try{
 await call('register',two,'',403);
 await create(two,{grade:'3'},400);
 await create(two,{password:'xyz'},400);
 let a=await create(two),b=await create(five),c=await create(other);
 assert.equal(new Set([a.id,b.id,c.id]).size,3);
 await create(two,{name:'آزمايش يك'},409);
 await call('login',{...five,password:two.password},'',401);
 await call('current',{},a.token,401,{...env,owner:'someone else'});
 await call('current',{},'',401);
 await call('current',{},a.token,401,{...env,owner:''});
 const wrong=full('s5-1','5',42);
 await call('save',{version:a.version,grade:'5',account:a.id,records:{}},a.token,401);
 await call('current',{grade:'2',account:c.id},a.token,401);
 const mixed={grade:'2',account:a.id,prior:2,seed:1234,prefs:a.state.prefs,records:{'s5-1':wrong,'s2-2':full('s2-2','2',87),dm:full('dm','5',888)}};
 assert.equal(D.totalCoins(mixed,'5'),0);
 assert.equal(D.totalCoins(mixed,'2'),8);
 assert.equal(D.bindState(mixed,'5',b.id),false);
 assert.equal(D.bindState(mixed,'2',c.id),false);
 assert(D.bindState(mixed,'2',a.id));assert.deepEqual(Object.keys(mixed.records),['s2-2']);
 await save(a,{'s5-1':wrong},null,422);
 await save(a,{}, {...a.state.prefs,hero:1},422);
 await save(a,{}, {...a.state.prefs,book:'s5'},422);
 await save(a,{'m2-1.2':full('m2-1.2','2',155,{lap:1,base:155})},null,422);
 const r={...base(38,10),lap:1,base:38};
 const questions=D.questions('m2-1.1',r,'2');
 r.answers[0]=String(questions[0].a);r.pos=1;r.coins=777;
 assert.equal((await save(a,{'m2-1.1':r})).coins,1);
 await call('save',{version:0,records:{}},a.token,409);
 await call('logout',{},a.token);await call('current',{},a.token,401);
 const a0=a;a=await call('login',two);assert.equal(a0.id,a.id);
 assert.equal(a.state.records['m2-1.1'].pos,1);
 assert.equal(a.state.records['m2-1.1'].coins,1);
 assert.equal(D.questions('m2-1.1',a.state.records['m2-1.1'],'2')[1].text,questions[1].text);
 const seed=a.state.seed;
 let dm=full('dm','2',seed),ds=full('ds','2',seed);
 await save(a,{dm:{...dm,scope:[1,10,10,10,10,10,10,10]}},null,422);
 dm.coins=999;
 assert.equal((await save(a,{dm})).coins,6);
 assert.equal((await save(a,{dm})).coins,6);
 await save(a,{dm:{...dm,answers:dm.answers.map(()=>'?')}},null,422);
 await save(a,{ds:full('ds','2',(seed+1)>>>0)},null,422);
 assert.equal((await save(a,{ds},{...a.state.prefs,hero:1,hat:0})).coins,11);
 const buy=(item,hero,code=200,extra={})=>call('buy',{item,hero,version:a.version,grade:'2',account:a.id,...extra},a.token,code);
 await save(a,{}, {...a.state.prefs,hat:2},422);
 await buy(1,2,422);await buy(7,1,422,{price:0});await buy(1,1,401,{grade:'5'});
 await buy(91,1,422);await buy(1,1,401,{account:b.id});
 const paid=await buy(2,1,200,{price:1});
 assert.equal(D.balance(paid.state),1);assert.equal(D.totalCoins(paid.state),11);assert(D.canPick(paid.state,'2',1));
 assert.equal(paid.state.shop.purchases[0].price,10);
 await buy(2,1,409);a.version=paid.version;
 const repeat=await buy(2,1);assert.equal(repeat.version,paid.version);assert.equal(repeat.state.shop.purchases.length,1);
 await save(a,{}, {...a.state.prefs,hero:0,hat:2},422);await buy(1,1,422);
 await save(a,{}, {...a.state.prefs,hero:2},422);
 assert.equal((await call('current',{},a.token)).state.prefs.hero,1);
 for(const p of [b,c]){
   const fresh=await call('current',{},p.token);
   assert.equal(D.totalCoins(fresh.state),0);assert.equal(fresh.state.prefs.hero,0);
   assert.equal(Object.keys(fresh.state.records).length,0);
 }
 const begin=(key,code=200,extra={})=>call('wave',{account:a.id,grade:'2',version:a.version,key,hero:1,hat:2,...extra},a.token,code);
 await begin('dm',422);await begin('ds',422);await begin('s2-1',422);
 await begin('m2-1.1',422);
 const key='s2-1',row=full(key,'2',102);
 await save(a,{[key]:row});
 const v=a.version;
 await begin(key,422,{hat:7});
 await begin(key,401,{grade:'5'});
 const runOne=await begin(key);a.version=runOne.version;
 assert.equal(runOne.wave.left,1);
 await begin(key,409,{version:v});
 const proof=w=>({key,seed:row.seed,hero:1,hat:2,id:w.run.id,nonce:w.nonce,trace:[],score:999999});
 const rideProof=proof(runOne.wave);
 const submitRide=(surf,code=200)=>call('save',{version:a.version,date:a.state.date,records:{},surf},a.token,code);
 const active=await call('current',{},a.token);
 const flight=D.Surf.replay(active.state,rideProof);
 assert(flight.crashed);
 for(const bad of [{hat:8},{hero:5},{key:'dm'},{key:'m2-1.1',seed:38},{seed:103},{nonce:runOne.wave.nonce+1},{trace:[[0,2]]},{id:'invalid'}]){
  await submitRide({...rideProof,...bad},422);
 }
 const scored=await submitRide(rideProof);
 a.version=scored.version;assert.equal(scored.coins,7);
 await submitRide(rideProof,422);
 await save(a,{[key]:row}); // Visiting or re-saving a result must not refill the pass.
 await save(a,{[key]:full(key,'2',225)});
 assert.equal((await call('current',{},a.token)).state.wave.left,1);
 const second=await begin(key);a.version=second.version;
 assert.equal(second.wave.left,0);assert.equal(second.wave.nonce,runOne.wave.nonce);
 await submitRide(rideProof,422);await begin(key,422);
 const retry=await submitRide(proof(second.wave));a.version=retry.version;
 await begin(key,422);await begin('ds',422);await begin('dm',422);
 await save(a,{'s2-2':full('s2-2','2',382)});
 await begin(key,422);
 const earned=await begin('s2-2');a.version=earned.version;
 assert.equal(earned.wave.left,1);
 const lost=await begin('s2-2');a.version=lost.version; // Abandonment consumes the started try.
 await begin('s2-2',422);
 const reader=await call('login',two);
 assert.equal(reader.state.wave.left,0);
 assert.equal(reader.state.surf[1].score,flight.score);
 assert(reader.state.surf[1].score<999999);assert.equal(reader.state.surf[1].hat,2);
 assert.equal((await call('current',{},b.token)).state.surf,undefined);
 assert.equal(reader.state.records.dm.coins,5);
 assert.equal(reader.state.records.ds.coins,5);
 assert.equal(reader.state.guide,4);assert(D.canPick(reader.state,'2',4));
 assert(!D.canPick(reader.state,'2',5));
 await save(a,{}, {...reader.state.prefs,hero:5},422);
 const stale={...reader.state,date:'2000-01-01'};
 env.sqlite.prepare('UPDATE players SET payload=? WHERE id=?').run(JSON.stringify(stale),reader.id);
 const next=await call('current',{},a.token);
 assert.deepEqual(next.state.surf,reader.state.surf);assert.equal(next.state.prior,10);assert(D.canPick(next.state,'2',4));assert.equal(D.totalCoins(next.state),29);assert.equal(next.state.records.dm,undefined);
 assert.equal((await call('current',{},a.token)).state.prior,10);
 assert.equal(D.dayKey(Date.parse('2026-03-01T20:29:59Z')),'2026-03-01');
 assert.equal(D.dayKey(Date.parse('2026-03-01T20:30:00Z')),'2026-03-02');
 for(const p of [b,c]){
  const grade=p.grade,guide=D.guides[grade].id,second=grade==='2'?5:4;
  const seed=p.state.seed,dm=full('dm',grade,seed),ds=full('ds',grade,seed);
  const hits=(row,n)=>({...row,answers:row.answers.map((x,i)=>i<n?x:null),done:false,pos:n,best:-1,coins:500});
  await save(p,{}, {...p.state.prefs,hero:guide},422);
  assert.equal((await save(p,{dm:hits(dm,3),ds:hits(ds,2)})).coins,5);
  await save(p,{}, {...p.state.prefs,hero:guide},422);
  assert.equal((await save(p,{ds:hits(ds,3)},{...p.state.prefs,hero:guide})).coins,6);
  await save(p,{}, {...p.state.prefs,hero:second},422);
  const x=await call('current',{},p.token);
  assert.equal(x.state.guide,guide);assert.equal(x.state.prefs.hero,guide);
  assert.deepEqual(D.wallet(x.state,grade),{math:0,science:0,practice:6,mathToday:3,scienceToday:3,total:6});
  assert.equal((await save(p,{dm,ds})).coins,10);assert.equal((await save(p,{dm,ds})).coins,10);
 }
 assert.equal(D.totalCoins((await call('current',{},a.token)).state),29);
 const first=full('s2-2','2',54);
 env.sqlite.exec('CREATE TABLE progress(chapter TEXT PRIMARY KEY, payload TEXT NOT NULL)');
 for(const [k,v] of [['s2-2',first],['s5-1',wrong]])env.sqlite.prepare('INSERT INTO progress VALUES(?,?)').run(k,JSON.stringify(v));
 const migrated=await create({...two,name:'پیشین'},{importOld:true,legacy:{'s5-1':wrong,dm}});
 assert.deepEqual(Object.keys(migrated.state.records),['s2-2']);
 assert.equal(D.totalCoins(migrated.state),6);
 assert.equal(env.sqlite.prepare('SELECT count(*) n FROM progress').get().n,2);
 const defaultUser=await create({...two,name:'جدید'});
 assert.equal(D.totalCoins(defaultUser.state),0);
 const oldKey=env.familyKey;env.sqlite.close();env=openFamily(directory);
 assert.equal(env.familyKey,oldKey);
 const restored=await call('login',two);assert.equal(D.totalCoins(restored.state),29);
 assert.equal(D.balance(restored.state),19);assert.equal(restored.state.prefs.hero,1);assert.equal(restored.state.prefs.hat,2);
 const stored=env.sqlite.prepare('SELECT verifier FROM players WHERE id=?').get(a.id);
 assert.ok(!stored.verifier.includes(two.password));
 assert.equal(env.sqlite.prepare('SELECT count(*) n FROM tickets WHERE digest=?').get(restored.token).n,0);
 for(const grade of ['2','5'])for(const subject of ['m','s'])for(let n=0;n<250;n++){
  const seed=Math.imul(n,198538823)>>>0,items=D.dailySet(grade,subject,seed);
  assert.equal(new Set(items.map(x=>x.source)).size,grade==='2'&&subject==='m'?1:5);
  for(const q of items){assert(q.source.startsWith(subject+grade));assert(q.text&&q.why);assert(D.isRight(q,q.a));assert(String(q.a).length<180)}
 }
 console.log('Passed: both exclusive companions at 3+3, independent wallets, isolation by grade, name and owner, login, resume, saved coins, unlocks, expiry on logout, daily cap, midnight, migration, persistence and 5000 mixed questions.');
}finally{env.sqlite.close();fs.rmSync(directory,{recursive:true,force:true})}
