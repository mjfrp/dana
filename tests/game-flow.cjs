'use strict';
// State transitions without an actual browser. The HTML renderer writes to a small fake root.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root={innerHTML:'',listeners:{},addEventListener(key,fn){this.listeners[key]=fn},querySelector(){return {disabled:true}}};
const stub={classList:{toggle(){}},addEventListener(){},replaceChildren(){}};
const kv=new Map();
const ui={root,console,TextEncoder,TextDecoder,AbortController,atob,btoa,setTimeout(){},clearTimeout(){},document:{getElementById:id=>id==='app'?root:stub,querySelector:()=>null,addEventListener(){},body:stub},window:{addEventListener(){},scrollTo(){}},navigator:{onLine:true},localStorage:{getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v)},crypto:require('node:crypto').webcrypto,matchMedia:()=>({matches:true}),requestAnimationFrame:()=>{}};
vm.createContext(ui);
for(const s of ['curriculum','science','math','draw','quest','journey','award','daily','surf','surf-view','gate','profile'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../static',s+'.js'),'utf8'),ui);
const appCode=fs.readFileSync(path.join(__dirname,'../static/app.js'),'utf8');
vm.runInContext(appCode.replace('})(Dana);',`
D.check=()=>({page,memory,player,session,recs,id,set,authenticate,signOut,cash});
D.mock=(grade,records={})=>{
 session={record:{grade,name:'نمونه',state:{records,prior:0,seed:1234,date:D.dayKey(),prefs:{book:'m'+grade,sound:false,motion:false,hero:0,hat:0}}},change(k){if(k&&!D.validRecord(k,recs[k],grade))throw Error('bad record '+k)},sync(){},leave(){return true}};
 D.bindState(session.record.state,grade,'mock');initGame();
};
})(Dana);`),ui);
const D=ui.Dana;
const click=act=>root.listeners.click({target:{closest:()=>({disabled:false,dataset:{act}})}});
const submit=()=>root.listeners.submit({preventDefault(){},target:{id:'quiz'}});
const read=id=>D.check().recs[id];
function respond(q){
 if(q.pairs){
    for(let i=0;i<q.pairs.length;i++){
      const opt=q.choices.indexOf(q.pairs[i][1]);
      if(i%2){click('row:'+i);click('token:'+opt)}else{click('token:'+opt);click('row:'+i)}
    }
 }else if(q.choices)click('pick:'+q.choices.indexOf(q.a));
 else root.listeners.input({target:{id:'response',value:D.fa(q.a)}});
}
let count=0;
function complete(id,wrong=-1){
 const [ch,k]=id.split('.');
 const state=read(id);
 const qs=D.questions(id,state,D.check().player.grade);
 for(const [i,q] of qs.entries()){
   assert.equal(read(id).pos,i);
   assert(root.innerHTML.includes('id="quiz"'),id);
   if(i===2){click('pause');if(D.practice(id))click('practice:'+id[1]);else if(k)click('step:'+k);else click('open:'+ch);assert.equal(read(id).pos,2)}
   if(i===wrong) {
    if(q.choices)click('pick:'+q.choices.findIndex(x=>x!==q.a));
    else root.listeners.input({target:{id:'response',value:String(qs[wrong].a).includes('/')?'123456789/2':'123456789'}});
   }else respond(q);
   submit();assert(root.innerHTML.includes(i===wrong?'feedback oops':'feedback good'),id+' '+i+' '+JSON.stringify(q));submit();count++;
 }
 assert(read(id).done,id);assert(root.innerHTML.includes('resultbox'),id);
 if(wrong!==-1){
  assert(root.innerHTML.includes('مرور '));const before=read(id).coins;
  click('review');assert.equal(read(id).answers.filter(x=>x===null).length,1);
  respond(qs[wrong]);submit();submit();assert.equal(read(id).coins,before+1);
 }
 assert.equal(read(id).best,qs.length,id);
 return qs;
}
assert.equal(D.check().page,'gate');
for(const grade of ['2','5']){
 click('choose:'+grade);assert.equal(D.check().page,'login');click('createMode');assert(root.innerHTML.includes('ساخت حساب و شروع'));click('gate');
}
let total=0;
for(const [bk,c] of Object.entries(D.books)){
 D.mock(bk[1]);click('subject:'+bk[0]);
 for(let n=1;n<=c.length;n++){
  const ch=bk+'-'+n;click('open:'+ch);
  if(bk[0]==='s'){complete(ch);click('home');continue}
  assert(root.innerHTML.includes('ocean-path'));
  let seen=new Set(),last=[];
  for(let i=1;i<=10;i++){
    const id=ch+'.'+i;
    click('step:'+i);
    const qs=complete(id,i===2?0:-1);
    last.push(qs.map(D.code));
    qs.forEach(q=>seen.add(D.signature(q)));
    assert.equal(read(id).coins,10);click('map');
  }
  assert.equal(seen.size,100);
  assert(root.innerHTML.includes('award:'+ch+'"'));
  click('newtrip');const current=new Set();
  for(let i=1;i<=10;i++){
   const id=ch+'.'+i;
   if(i!==1)click('step:'+i);
   const more=complete(id);
   assert.equal(read(id).lap,2);assert.equal(read(id).coins,20);
   for(const q of more){assert(!last[i-1].includes(D.code(q)),id);current.add(D.code(q))}
   click('map');
  }
  assert.equal(current.size,100);
  D.check().player.state.shop.purchases.push({item:1,price:3,hero:0,at:1});click('wardrobe');click('stall:mine');click('dress:1');assert(root.innerHTML.includes('class="hat"'));click('closetBack');
  click('home');
}
 if(bk==='s2'){click('open:s2-1');click('repeat');complete('s2-1',0)}
 total+=Object.keys(D.check().recs).length;
}
assert.equal(total,176);
for(const grade of ['2','5']){
 D.mock(grade);
 click('wardrobe');click('buddy:1');assert.equal(D.check().player.state.prefs.hero,0);click('closetBack');
 for(const s of ['m','s']){
  click('daily');click('practice:'+s);complete('d'+s);
  click('daily');click('practice:'+s);assert.equal(D.check().page,'result');click('home');
  assert.equal(D.check().cash(),s==='m'?5:10);
  click('wardrobe');click('buddy:1');assert.equal(D.check().player.state.prefs.hero,1);click('closetBack');
 }
}

console.log('All '+count+' transitions, pauses, two trips per chapter, replay, coins, review and records passed.');
