import assert from 'node:assert/strict';
import server from '../server/banks.mjs';
for(const mod of ['curriculum','math','quest','daily','surf'])await import('../static/'+mod+'.js');
const D=globalThis.Dana;
let checked=0,dailies=0;
for(let n=0;n<40;n++){
 const seed=Math.imul(n,2654435761)>>>0;
 for(let c=1;c<=8;c++){
  const ch='m2-'+c;
  const bank=D.bank(ch,seed);
  if(n<2)assert.deepEqual(bank,server.bank(ch,seed));
  for(const [j,qs] of bank.entries()){
   for(const q of qs){
    checked++;
    assert(q.hint&&!/(undefined|NaN)/.test(q.hint),JSON.stringify(q));
    const text=JSON.stringify([q.text,q.fig,q.why,q.choices,q.hint,q.pairs]);
    assert(!/[×÷]/.test(text));
    if(c<4)assert(!/\d{3}|[۰-۹]{3}/.test(text),text);
    if(c===1)assert(!/[−+]\s*___|___\s*[−+]|کسرِ|مخرج|صدگان/.test(text),text);
    if([2,6].includes(c)){
     const inv=/[−+]\s*___|___\s*[−+]/.test(q.fig?.[1]||'');
     if(j<5)assert(!inv);
     if(inv)assert(q.guided&&q.hint);
     if(q.bridge){
      const [a,b,z,h]=q.bridge;
      assert.equal(a+h,b);assert(z>b);assert.equal(z-a,+q.a);
     }
    }
   }
  }
 }
 const profile={grade:'2',prior:0,prefs:{book:'m2',hero:0,hat:0},records:{}};
 const plan=D.mathScope(profile);
 for(let n=0;n<50;n++){
  const today=D.dailySet('2','m',seed+n,false,plan);
  assert(today.every(q=>q.source==='m2-1'&&q.hint&&q.sourceStage===1));dailies+=today.length;
 }
 profile.records['m2-2.1']={best:5};
 profile.records['m2-2.2']={best:4};
 profile.records['m2-3.1']={best:-1};
 const day={seed,scope:D.mathScope(profile)};
 assert.deepEqual(day.scope,[1,2,0,0,0,0,0,0]);
 const limited=D.questions('dm',day,'2');
 assert(limited.every(q=>['m2-1','m2-2'].includes(q.source)&&q.sourceStage<=2&&!q.guided));
 profile.records['m2-3.1'].best=10;
 assert.deepEqual(D.questions('dm',day,'2'),limited);
 const old=D.dailySet('2','m',seed,false,null);
 profile.seed=seed;
 profile.records.dm={seed,answers:[old[0].a,null,old[2].a,null,null],done:false};
 D.bindState(profile,'2','grade2');
 const migrated=D.questions('dm',profile.records.dm,'2');
 assert.deepEqual(migrated[0],old[0]);assert.deepEqual(migrated[2],old[2]);
 assert([1,3,4].every(i=>+migrated[i].source[3]<=3));
}
const sample=D.guide2({fig:['formula','87 − ___ = 43']},'m2-2',2);
assert.deepEqual(sample.bridge,[43,83,87,40]);assert(!sample.hint.includes('44'));
console.log({checked,dailies,bridge:sample.bridge});
