'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const store=new Map();
const timers=[];
const cells=Array.from({length:8},()=>({classList:{toggle(){},add(){}},setAttribute(){}}));
const root={innerHTML:'',listeners:{},addEventListener(key,fn){this.listeners[key]=fn},querySelector(){return {disabled:true}},querySelectorAll(){return cells}};
const stub={classList:{toggle(){}},addEventListener(){},replaceChildren(){}};
const ui={root,console,TextEncoder,TextDecoder,AbortController,atob,btoa,setTimeout(fn,t){if(t===1100)timers.push(fn)},clearTimeout(){},document:{getElementById:id=>id==='app'?root:stub,querySelector:()=>null,addEventListener(){},body:stub},window:{addEventListener(){},scrollTo(){}},navigator:{onLine:true},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},crypto:require('node:crypto').webcrypto,matchMedia:()=>({matches:true}),requestAnimationFrame:()=>{}};
vm.createContext(ui);
const source=n=>fs.readFileSync(path.join(__dirname,'../static',n+'.js'),'utf8');
for(const s of ['curriculum','science','math','draw','quest','journey','award','daily','surf','surf-view','gate','profile'])vm.runInContext(source(s),ui);
const D=ui.Dana;
const recs={};for(const id of ['m2-1','s2-2','s5-3'])recs[id]={seed:1,at:1,done:true,pos:5,best:6,answers:D.round(id,1).map(q=>q.a)};
store.set('dana-v1',JSON.stringify(recs));
const appCode=fs.readFileSync(path.join(__dirname,'../static/app.js'),'utf8');
vm.runInContext(appCode.replace('})(Dana);',`
D.check=()=>({page,memory,player,session,recs,id,set,authenticate,signOut,cash});
D.mock=(grade,records={})=>{
 session={record:{grade,name:'نمونه',state:{records,prior:0,seed:1234,date:D.dayKey(),prefs:{book:'m'+grade,sound:false,motion:false,hero:0,hat:0}}},change(k){if(k&&!D.validRecord(k,recs[k],grade))throw Error('bad record '+k)},sync(){},leave(){return true}};
 initGame();
};
})(Dana);`),ui);
D.mock('2',{'m2-1':recs['m2-1']});
const click=act=>root.listeners.click({target:{closest:()=>({disabled:false,dataset:{act}})}});
click('open:m2-1');assert(root.innerHTML.includes('legacy'));click('legacy');
assert(root.innerHTML.includes('resultbox'));assert(!root.innerHTML.includes('award:m2-1"'));
click('home');
for(const id of ['s2-2','s5-3']){
 D.mock(id[1],{[id]:recs[id]});click('open:'+id);assert(root.innerHTML.includes('bonus'));click('bonus');
 const m=D.check().memory;
 const deck=m.deck;
 assert.equal(deck.length,id[1]==='2'?6:8);
 assert.equal(new Set(deck).size,deck.length/2);
 const wrong=deck.findIndex(v=>v!==deck[0]);
 click('turn:0');click('turn:0');assert.equal(m.up.length,1);
 click('turn:'+wrong);assert.equal(m.matched.size,0);assert.equal(m.up.length,2);
 timers.shift()();assert.equal(m.up.length,0);
 for(const art of new Set(deck)){
  assert(D.pic(art).includes('svg'));click('turn:'+deck.indexOf(art));click('turn:'+deck.lastIndexOf(art));
 }
 assert.equal(m.matched.size,deck.length);assert(root.innerHTML.includes('همهٔ جفت‌ها'));
 click('returnScore');assert(root.innerHTML.includes('resultbox'));
 click('home');
}
assert.equal(store.get('dana-v1'),JSON.stringify(recs));
console.log('Both memory games, duplicate taps, mismatch, matches and old record restoration passed.');
