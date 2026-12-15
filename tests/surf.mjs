// Compare every frame of the fastest routes with replay in the server bundle.
import assert from 'node:assert/strict';
import server from '../server/banks.mjs';
import '../static/curriculum.js';
import '../static/daily.js';
import '../static/surf.js';
const {Surf:S}=globalThis.Dana;
let runs=0,segments=0,minGap=Infinity,maxGap=0;
for(const grade of ['2','5'])for(const hero of [0,1,2,3,grade==='2'?4:5]){
 for(let hat=0;hat<11;hat++)for(let nonce=0;nonce<12;nonce++){
  const seed=8917+nonce,key='s'+grade+'-2';
  const state={grade,prior:55,prefs:{hero,hat},guide:hero,records:{[key]:{done:true,seed,best:5,at:1}},
    shop:{purchases:hat?[{hero,item:hat,price:1}]:[],looks:{[hero]:hat}}};
  assert.equal(S.bind(state).left,2);
  assert(S.begin(state,key,hero,hat,'demo',nonce));
  const s=S.make(grade,hero,hat,seed,nonce);
  assert.equal(s.end,(grade==='2'?108:120)*S.Hz);
  assert(s.rows.length>=120);assert(s.rows.some(r=>r.gate));
  let prev=0,last=0;
  const gaps=[[],[],[],[]];
  for(const r of s.rows){
   const gap=r.t-last;
   assert(Math.abs(r.lane-prev)<=1);prev=r.lane;assert(!r.danger.includes(r.lane));
   assert(gap>=24);last=r.t;minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap);
   gaps[r.zone].push(gap);segments++;
   assert.equal(r.dist,S.distance(s,r.t));
  }
  const avg=arr=>arr.reduce((a,b)=>a+b)/arr.length;
  for(let i=1;i<4;i++)assert(avg(gaps[i])<avg(gaps[i-1]));
  while(!S.ended(s)){
   const row=s.rows[s.next];
   if(row&&row.t-s.step===17)S.steer(s,row.lane);
   S.tick(s);
  }
  assert.equal(s.stars,s.rows.length);assert.equal(s.hits,0);assert.equal(s.step,s.end);
  const proof={key,hero,hat,seed,nonce,id:'demo',trace:s.trace};
  const copy=server.Surf.replay(state,proof);
  assert(copy&&copy.score===s.score&&copy.stars===s.stars);
  assert.equal(server.Surf.replay(state,{...proof,trace:[[17,1],[18,0]]}),null);
  assert.equal(server.Surf.replay(state,{...proof,key:'s5-13'}),null);
  assert.equal(server.Surf.replay(state,{...proof,id:'forged'}),null);
  assert(server.Surf.finish(state,copy));assert(!server.Surf.remember(state,{...copy,score:s.score-1}));
  assert.equal(state.wave.left,0);assert.equal(S.begin(state,key,hero,hat,'again',nonce),null);
  runs++;
 }
}
const at=(hat,lane,obstacle,hero=0)=>{
 const s=S.make('5',hero,hat,21,2);
 s.rows=[{t:1,lane,danger:obstacle?[0]:[]}];S.tick(s);
 return s;
};
assert.equal(at(0,1,false).stars,0);assert.equal(at(9,1,false).stars,1);
assert(at(1,0,false).score>at(0,0,false).score);
assert.equal(at(0,1,true).fx.kind,'block');assert.equal(at(2,1,true).shield,2);
const miss=at(0,1,true,1);
assert(S.ended(miss)&&miss.crashed);assert(!S.steer(miss,1));S.tick(miss);assert.equal(miss.step,1);
const state={grade:'2',prior:55,prefs:{hero:0,hat:0},records:{},shop:{purchases:[]}};
S.bind(state);
const grant=(k,seed,lap=1)=>{const row={done:true,seed,best:6,lap};state.records[k]=row;return S.grant(state,k,row,6)};
assert(!grant('dm',1));assert(!grant('m2-1',4));assert(!grant('m5-2.1',2));
assert(grant('m2-1.1',3));assert(!grant('m2-1.1',4));assert(!grant('m2-1.1',5,2));
for(let i=2;i<=10;i++)assert(grant('m2-1.'+i,6+i));
assert(grant('m2-1.1',125,2));assert(grant('m2-1.2',126,2));
assert(!grant('m2-1.2',127,2));
for(let i=1;i<=14;i++)assert(grant('s2-'+i,30+i));
assert(!grant('s2-14',512));assert(grant('s2-1',222));
console.log({runs,segments,minGap,maxGap});
