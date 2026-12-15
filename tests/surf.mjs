// Compare the actual client implementation against the server's copy.
import assert from 'node:assert/strict';
import server from '../server/banks.mjs';
import '../static/curriculum.js';
import '../static/daily.js';
import '../static/surf.js';
const {Surf:S}=globalThis.Dana;
let runs=0;
for(const grade of ['2','5'])for(const hero of [0,1,2,3,grade==='2'?4:5]){
 for(let hat=0;hat<11;hat++)for(let nonce=0;nonce<12;nonce++){
  const seed=8917+nonce,key='s'+grade+'-2';
  const state={grade,prior:55,prefs:{hero,hat},guide:hero,records:{[key]:{done:true,seed}},
    shop:{purchases:hat?[{hero,item:hat,price:1}]:[],looks:{[hero]:hat}}};
  const s=S.make(grade,hero,hat,seed,nonce);
  assert(s.end>=30*S.Hz&&s.end<=37*S.Hz);
  let prev=0;
  for(const r of s.rows){
   assert(Math.abs(r.lane-prev)<=1);prev=r.lane;assert(!r.danger.includes(r.lane));
  }
  while(s.step<s.end){
   const row=s.rows[s.next];
   if(row&&row.t-s.step===30)S.steer(s,row.lane);
   S.tick(s);
  }
  assert.equal(s.stars,s.rows.length);assert.equal(s.hits,0);
  const proof={key,hero,hat,seed,nonce,trace:s.trace};
  const copy=server.Surf.replay(state,proof);
  assert(copy&&copy.score===s.score&&copy.stars===s.stars);
  assert(server.Surf.remember(state,copy));assert(!server.Surf.remember(state,{...copy,score:s.score-1}));
  assert.equal(server.Surf.replay(state,{...proof,trace:[[17,1],[18,0]]}),null);
  assert.equal(server.Surf.replay(state,{...proof,key:'s5-13'}),null);
  runs++;
 }
}
const at=(hat,lane,obstacle)=>{
 const s=S.make('5',0,hat,21,2);
 s.rows=[{t:1,lane,danger:obstacle?[0]:[]}];S.tick(s);
 return s;
};
assert.equal(at(0,1,false).stars,0);assert.equal(at(9,1,false).stars,1);
assert(at(1,0,false).score>at(0,0,false).score);
assert.equal(at(0,1,true).fx.kind,'block');assert.equal(at(2,1,true).shield,2);
console.log('Passed',runs,'surf routes, all heroes, all equipment, reachability and server replay.');

