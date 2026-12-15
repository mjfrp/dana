'use strict';
const assert=require('node:assert/strict');
for(const s of ['curriculum','science','math','draw'])require('../static/'+s+'.js');
const D=globalThis.Dana;
const chapters=Object.entries(D.books).flatMap(([k,arr])=>arr.map((_,i)=>k+'-'+(i+1)));
assert.equal(chapters.length,41);
let count=0;const kinds={};
for(const id of chapters){
 const book=id.slice(0,2);
 for(let seed=0;seed<200;seed++){
  const list=D.round(id,(seed*1997201)>>>0);
  assert.equal(list.length,6);
  assert(list.some(q=>['mc','case'].includes(q.kind)));
  assert(list.some(q=>['num','gap'].includes(q.kind)));
  assert(list.some(q=>['case','story'].includes(q.kind)));
  assert(list.some(q=>q.pairs));
  for(const q of list){
   count++;
   if(!seed)kinds[q.kind]=(kinds[q.kind]||0)+1;
   assert(q.a&&q.why&&q.text&&!/undefined|NaN|Infinity/.test(JSON.stringify(q)),JSON.stringify(q));
   assert(D.isRight(q,D.fa(q.a)),id+JSON.stringify(q));
   if(q.fig){const svg=D.fig(q.fig);assert(svg&&!/undefined|NaN/.test(svg));}
   if(q.choices){
     assert.equal(new Set(q.choices.map(D.norm)).size,q.choices.length);
     if(q.pairs){
       assert.equal(q.pairs.length,q.choices.length);
       assert.deepEqual(q.pairs.map(row=>row[1]).sort(),q.choices.slice().sort());
       assert.equal(q.a,q.pairs.map(x=>x[1]).join('|'));
     }else{
       assert.equal(q.choices.length,q.kind==='gap'?3:4);
       assert.equal(q.choices.filter(x=>D.isRight(q,x)).length,1);
       if(book[0]==='m'&&q.choices.every(x=>Number.isFinite(D.parseNum(x))))
        assert.equal(new Set(q.choices.map(x=>D.parseNum(x))).size,q.choices.length);
     }
   }else{
     assert(Number.isFinite(D.parseNum(q.a,q.decimal)));
     assert(!D.isRight(q,''));
     assert(!D.isRight(q,'0/0'));
   }
  }
 }
}
assert(D.isRight({kind:'num',a:'1/2'},'٢/۴'));
assert(D.isRight({kind:'num',a:'2.25',decimal:true},'۲٫۲۵'));
assert(D.isRight({kind:'num',a:'2.25',decimal:true},'۲/۲۵'));
assert(!D.isRight({kind:'num',a:'1/2'},'۲/۳'));
assert.equal(D.parseNum('۱٬۲۰۰'),1200);
console.log({chapters:chapters.length,checked:count,kinds});
