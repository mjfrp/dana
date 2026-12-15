'use strict';
const assert=require('node:assert/strict');
for(const s of ['curriculum','science','math','draw','quest','daily','journey'])require('../static/'+s+'.js');
const D=globalThis.Dana;
assert.deepEqual(D.hatCost,D.outfits.map(x=>x[0]));
const old={grade:'5',records:{},prefs:{hero:1,book:'m5',hat:2},prior:15};
D.bindState(old,'5','player');
assert(D.owns(old,1,2));assert(D.owns(old,0,2));assert(!D.owns(old,1,8));
old.prior+=40;
D.bindState(old,'5','player');
assert(!D.owns(old,1,3));
for(const f of ['۳ / ۴ = ___ / ۸','1 / ___ = ٣⁄٦','? / ۵ = ۳／۵','۱∕۲ = ۲ / □']){
 const html=D.pretty(f);
 assert.equal((html.match(/class="fraction"/g)||[]).length,2);
 assert(!/[\/⁄∕／]/.test(html.replace(/<[^>]*>/g,'')));
}
assert.equal(D.pretty('۳٫۵ × ۲'),'۳٫۵ × ۲');
for(let seed=0;seed<500;seed++){
 const qs=D.dailySet('5','m',seed,true);
 assert.equal(qs.length,5);
 assert.equal(new Set(qs.map(q=>q.source)).size,5);
 assert(qs.every(q=>q.source!=='m5-5'&&!/[0-9۰-۹][.٫][0-9۰-۹]/.test(JSON.stringify([q.a,q.choices,q.why,q.text]))));
}
let migrated=0;
for(let seed=0;seed<80;seed++){
 const rec={seed,avoid:[],answers:Array(10).fill(null),coins:1};
 const q=D.questions('m5-3.8',rec,'5');
 const pos=q.findIndex(x=>x.legacyKey);
 if(pos===-1)continue;
 rec.answers[pos]=String(Number(q[pos].a)/10);
 const s={grade:'5',records:{'m5-3.8':rec},prefs:{hero:0,book:'m5',hat:0},prior:0};
 assert(D.bindState(s,'5','test'));
 assert.equal(rec.answers[pos],q[pos].a);assert.equal(D.balance(s,'5'),1);
 migrated++;
}
assert(migrated>0);
console.log('Passed: legacy closet, '+migrated+' restored distance problems, fractions, and 500 early daily sets.');
