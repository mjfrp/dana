'use strict';
const assert=require('node:assert/strict');
for(const s of ['curriculum','draw','quest','journey'])require('../static/'+s+'.js');
const D=globalThis.Dana;
const chapters=Object.entries(D.books).filter(([b])=>b[0]==='m').flatMap(([k,arr])=>arr.map((_,i)=>k+'-'+(i+1)));
assert.equal(chapters.length,15);
let checked=0,replayed=0;
for(const ch of chapters)for(let pass=0;pass<150;pass++){
 const seed=(pass*2654435761)>>>0;
 const deck=D.bank(ch,seed);
 assert.equal(deck.length,10);
 assert.equal(new Set(deck.flat().map(D.signature)).size,100,ch);
 for(const [j,qs] of deck.entries()){
  assert.equal(qs.length,10);
  assert(qs.some(q=>q.kind==='num'||q.kind==='gap'));
  assert(qs.some(q=>q.kind==='story'));
  assert(qs.some(q=>q.kind==='mc'));
  assert(qs.some(q=>q.kind==='match'));
  for(const q of qs){
   if(ch.startsWith('m5-')&&ch!=='m5-5'){
    assert(!/[0-9۰-۹][.٫][0-9۰-۹]/.test(JSON.stringify([q.a,q.text,q.why,q.choices,q.pairs,q.fig])),JSON.stringify(q));
    if(ch==='m5-3'&&q.skill===6){
     const [pct,dist]=q.text.match(/\d+/g).map(Number);
     assert.equal(+q.a,dist*(100-pct)/100);
    }
   }
   if(q.fig?.[0]==='formula')assert(!D.fig(q.fig).replace(/<[^>]*>/g,'').includes('/'));
   checked++;assert.equal(q.level,j<3?0:j<7?1:2);
   assert(q.a&&q.why&&q.text&&!/undefined|NaN|Infinity/.test(JSON.stringify(q)),JSON.stringify(q));
   assert(D.isRight(q,D.fa(q.a)),ch+JSON.stringify(q));
   if(q.fig){const svg=D.fig(q.fig);assert(svg&&!/undefined|NaN/.test(svg),JSON.stringify(q));}
   if(q.pairs){
    assert.equal(q.pairs.length,3);assert.equal(new Set(q.pairs.map(row=>row[0])).size,3);
    assert.deepEqual(q.pairs.map(row=>row[1]).sort(),q.choices.slice().sort());
    assert.equal(q.a,q.pairs.map(x=>x[1]).join('|'));
   }else if(q.choices){
    assert.equal(q.choices.length,q.kind==='gap'?3:4);
    assert.equal(q.choices.filter(x=>D.isRight(q,x)).length,1);
    if(q.choices.every(x=>Number.isFinite(D.parseNum(x))))
     assert.equal(new Set(q.choices.map(x=>D.parseNum(x))).size,q.choices.length);
   }else{
    assert(Number.isFinite(D.parseNum(q.a,q.decimal))&&D.parseNum(q.a,q.decimal)>=0);
    assert(!D.isRight(q,''));assert(!D.isRight(q,'0/0'));
   }
  }
  const avoid=deck.flat().map(D.code);
  const rec={...(ch.startsWith('m2-')?{course:2}:{}),seed:(seed+86797+j*1617)>>>0,avoid};
  const again=D.stage(ch,j+1,rec);
  assert(again.every(q=>!avoid.includes(D.code(q))));
  if(pass===0)assert.deepEqual(D.stage(ch,j+1,rec),again);
  deck[j]=again;replayed+=again.length;
 }
 assert.equal(new Set(deck.flat().map(D.signature)).size,100);
}
console.log({chapters:chapters.length,checked,replayed});
