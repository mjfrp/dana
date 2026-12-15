// UI state machine + actual SQLite backend. No browser, network or real accounts.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {openFamily,root} from '../database.mjs';
import {players} from '../server/players.mjs';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dana-session-'));
const env=openFamily(tmp),cache=new Map();
const issues=[];
const fixture={grade:'5',nickname:'ماجراجوی نمونه',password:'fake12345'};
function sample(vps,store){
 const stub={classList:{toggle(){},add(){}},addEventListener(){},replaceChildren(){}};
 const node={listeners:{},innerHTML:'',addEventListener(key,fn){this.listeners[key]=fn},querySelector(){return {disabled:true}}};
 const ui={
   console,URL,crypto:webcrypto,atob,btoa,TextEncoder,TextDecoder,AbortController,navigator:{onLine:true},
   setTimeout(){},clearTimeout(){},requestAnimationFrame(){},matchMedia:()=>({matches:true}),
   localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
   window:{scrollTo(){},addEventListener(){}},
   document:{baseURI:'https://example.test/dana/',getElementById:id=>id==='app'?node:stub,querySelector:()=>vps?{}:null,body:stub,addEventListener(){}},
   async fetch(url,options){
     if(!ui.navigator.onLine)throw Error('offline test');
     const reply=await players(new Request(new URL(url,'https://example.test/'),options),vps?env:{db:env.db,owner:'sandbox'});
     if(!reply.ok)issues.push([url,reply.status,(await reply.clone().json()).error]);
     return reply;
   }
 };
 vm.createContext(ui);
 for(const name of ['curriculum','science','math','draw','quest','journey','award','daily','surf','surf-view','profile','gate','app']){
  let raw=fs.readFileSync(path.join(root,'static',name+'.js'),'utf8');
  if(name==='app')raw=raw.replace('})(Dana);','D.probe=()=>({page,id,session,player,authenticate,signOut,cash,recs,set});})(Dana);');
  vm.runInContext(raw,ui);
 }
 const D=ui.Dana,see=D.probe;
 const click=act=>node.listeners.click({target:{closest:()=>({disabled:false,dataset:{act}})}});
 const submit=()=>node.listeners.submit({preventDefault(){},target:{id:'quiz'}});
 async function enter(create=false,grade=fixture.grade){
  click('choose:'+grade);if(create)click('createMode');
  const error={textContent:''};
  await see().authenticate({elements:{nickname:{value:fixture.nickname},password:{value:fixture.password},family:{value:env.familyKey}},querySelector:key=>key==='[role=alert]'?error:{textContent:'شروع'},reset(){}});
  assert.equal(error.textContent,'');assert.equal(see().page,'home');assert.equal(see().player.grade,grade);
 }
 const flush=async()=>{await see().session.sync();assert.deepEqual(issues,[]);assert.equal(see().session.pending,0)};
 const solve=()=>{
   const r=see().recs[see().id],q=see().set[r.pos];
   if(q.pairs){q.pairs.forEach((v,i)=>{click('row:'+i);click('token:'+q.choices.indexOf(v[1]))})}
   else if(q.choices)click('pick:'+q.choices.indexOf(q.a));
   else node.listeners.input({target:{id:'response',value:D.fa(q.a)}});
   submit();assert(node.innerHTML.includes('feedback good'));submit();
 };
 const logout=async()=>{await see().signOut();assert.equal(see().page,'gate');assert(!node.innerHTML.includes(fixture.nickname))};
 return {enter,logout,solve,see,flush,ui,click,node};
}
try{
 for(const vps of [false,true]){
  const a=sample(vps,cache);
  await a.enter(true);a.click('open:m5-1');a.click('step:1');
  for(let i=0;i<3;i++)a.solve();const old=a.see().set[3].text;a.click('pause');
  await a.flush();await a.logout();
  await a.enter(true,'2');assert.equal(a.see().cash(),0);
  a.click('open:m5-1');assert.equal(a.see().page,'home');
  a.click('daily');a.click('practice:s');a.solve();
  await a.flush();await a.logout();
  const b=sample(vps,new Map());await b.enter();
  assert.equal(b.see().cash(),3);assert(b.node.innerHTML.includes('resume:m5-1.1'));
  b.click('resume:m5-1.1');assert.equal(b.see().recs['m5-1.1'].pos,3);assert.equal(b.see().set[3].text,old);
  for(let i=3;i<10;i++)b.solve();assert.equal(b.see().page,'result');
  b.click('step:2');b.solve();b.click('pause');b.click('home');b.click('wardrobe');b.click('buddy:1');b.click('stall:friends');b.click('stall:goods');
  b.click('preview:2');assert(b.node.innerHTML.includes('بخر و بپوش'));b.click('cancelTry');assert.equal(b.see().cash(),11);
  b.click('preview:2');await b.click('buy:2');assert.equal(b.see().cash(),1);b.click('buddy:0');assert.equal(b.see().player.state.prefs.hat,0);
  b.click('buddy:1');assert.equal(b.see().player.state.prefs.hat,2);b.click('dress:2');b.click('closetBack');
  b.click('daily');b.click('practice:m');for(let i=0;i<5;i++)b.solve();assert.equal(b.see().page,'result');
  b.click('daily');b.click('practice:m');assert.equal(b.see().page,'result');assert.equal(b.see().cash(),6);
  assert(!b.node.innerHTML.includes('data-act="surf"')); // Daily practice cannot mint a ride.
  b.click('home');b.click('open:m5-1');b.click('step:1');
  assert(b.node.innerHTML.includes('موج‌سواری با پیکو'));
  const api=b.ui.Dana,actual=api.mountSurf;
  let tour;
  api.mountSurf=({state,onDone,onBack,onStart})=>{tour={state,onDone,onBack,onStart};return {dispose(){}}};
  b.click('surf');assert.equal(tour.state.hero,1);assert.equal(tour.state.hat,2);
  assert(b.node.innerHTML.includes('art/pico.svg'));assert(b.node.innerHTML.includes('class="hat"'));
  assert.equal(b.see().player.state.wave.left,2);
  assert(await tour.onStart());assert.equal(b.see().player.state.wave.left,1);
  while(!api.Surf.ended(tour.state))api.Surf.tick(tour.state);
  assert(tour.state.crashed);
  assert(tour.onDone());tour.onBack();assert.equal(b.see().page,'result');assert.equal(b.see().cash(),6);
  api.mountSurf=actual;
  b.click('home');await b.flush();await b.logout();
  await a.enter();assert.equal(a.see().player.state.wave.left,1);assert.equal(a.see().player.state.surf[1].score,tour.state.score);assert.equal(a.see().cash(),6);assert.equal(a.see().player.state.prefs.hero,1);
  assert.equal(a.see().player.state.prefs.hat,2);assert.equal(a.see().recs.dm.done,true);
  await a.logout();
  await b.enter(false,'2');assert.equal(b.see().cash(),1);
  b.click('daily');b.click('practice:s');assert.equal(b.see().recs.ds.pos,1);
  b.solve();b.solve();b.click('pause');b.click('practice:m');b.solve();b.solve();b.solve();b.click('pause');
  assert.equal(b.see().cash(),6);assert(b.node.innerHTML.includes('انتخاب تیلا'));
  b.click('buddy:5');assert.equal(b.see().player.state.prefs.hero,0);
  b.click('buddy:4');assert.equal(b.see().player.state.prefs.hero,4);
  b.click('wardrobe');assert(b.node.innerHTML.includes('۶ سکهٔ آفتاب'));b.click('stall:money');assert(b.node.innerHTML.includes('کیف سکهٔ '+fixture.nickname));
  await b.flush();await b.logout();
  await a.enter(false,'2');assert.equal(a.see().player.state.prefs.hero,4);assert.equal(a.see().cash(),6);await a.logout();
  await b.enter(false,'5');assert.equal(b.see().cash(),6);assert.equal(b.see().player.state.prefs.hero,1);
  b.click('wardrobe');assert(b.node.innerHTML.includes('۶ سکهٔ ماه'));assert(!b.node.innerHTML.includes('تیلا'));await b.logout();
  if(!vps){assert.equal(cache.size,0);continue}
  assert(cache.size>=2);for(const data of cache.values()){assert(!data.includes(fixture.nickname));assert(!data.includes(fixture.password));assert(!data.includes(env.familyKey))}
  a.ui.navigator.onLine=false;await a.enter();assert(a.see().session.offline);
  a.click('resume:m5-1.2');a.solve();assert.equal(a.see().cash(),7);a.click('pause');a.click('home');
  await a.logout();
  a.ui.navigator.onLine=true;
  await a.enter();await a.flush();assert.equal(a.see().cash(),7);await a.logout();
  await b.enter();assert.equal(b.see().cash(),7);await b.logout();
 }
 assert.deepEqual(issues,[]);
 console.log('Passed: two UI clients with both server modes, grade switching via login, mid-question resume, daily limit, encrypted offline queue, rejoin from another device.');
}finally{await new Promise(r=>setTimeout(r,25));env.sqlite.close();fs.rmSync(tmp,{recursive:true,force:true})}
